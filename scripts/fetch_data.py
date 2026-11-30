#!/usr/bin/env python3
"""
スーパーマーケット見立て市況ビューワー：365日自動データ取得・加工スクリプト
- Yahoo Finance から直近365営業日分の履歴を取得（リトライ・セッションフォールバック・前回値継承付き）
- ドル円レートで日本円＋日本単位換算を自動計算
- 休場日（土日祝）でも騰落率が0.0%に劣化しない営業日ベース比較
- 公開経済RSSからニュースを収集し、品目キーワードと紐づけたチラシJSONを生成
- CORS回避用の market_data.js / flyer_data.js も同時出力
"""

import argparse
import datetime
import json
import math
import os
import random
import sys
import time
from zoneinfo import ZoneInfo

try:
    import feedparser
    import requests
    import yfinance as yf
    HAS_LIVE_DEPS = True
except ImportError:
    HAS_LIVE_DEPS = False

try:
    from curl_cffi import requests as curl_requests
    HAS_CURL_CFFI = True
except ImportError:
    HAS_CURL_CFFI = False

from items_config import ITEMS_MASTER, RSS_FEEDS

JST = ZoneInfo("Asia/Tokyo")
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
MARKET_JSON_PATH = os.path.join(DATA_DIR, "market.json")
MARKET_JS_PATH = os.path.join(DATA_DIR, "market_data.js")
FLYER_JSON_PATH = os.path.join(DATA_DIR, "flyer.json")
FLYER_JS_PATH = os.path.join(DATA_DIR, "flyer_data.js")


def create_yf_session():
    """curl_cffi によるブラウザ偽装セッションを生成（利用可能な場合）"""
    if not HAS_CURL_CFFI:
        return None
    try:
        return curl_requests.Session(impersonate="chrome")
    except Exception:
        return None


def load_existing_market_data():
    """前回の market.json が存在すれば読み込み、品目IDをキーにした辞書を返す"""
    if not os.path.exists(MARKET_JSON_PATH):
        return {}
    try:
        with open(MARKET_JSON_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        items = data.get("items", [])
        return {item["id"]: item for item in items if "id" in item}
    except Exception as e:
        print(f"[WARN] 既存 market.json の読み込みに失敗しました: {e}")
        return {}


def fetch_ticker_history(ticker_symbol, session=None, max_retries=3):
    """
    指定ティッカーの直近約1年半（365営業日確保用）の日足終値履歴を取得する。
    戻り値: [{"date": "YYYY-MM-DD", "close": float}, ...] (日付昇順)
    """
    for attempt in range(1, max_retries + 1):
        try:
            if session is not None and attempt == 1:
                try:
                    ticker = yf.Ticker(ticker_symbol, session=session)
                    df = ticker.history(period="18mo", interval="1d", auto_adjust=True)
                except Exception:
                    ticker = yf.Ticker(ticker_symbol)
                    df = ticker.history(period="18mo", interval="1d", auto_adjust=True)
            else:
                ticker = yf.Ticker(ticker_symbol)
                df = ticker.history(period="18mo", interval="1d", auto_adjust=True)

            if df is None or df.empty or "Close" not in df.columns:
                raise ValueError("取得データが空です")

            records = []
            for idx, row in df.iterrows():
                close_val = row["Close"]
                if close_val is None or math.isnan(float(close_val)) or float(close_val) <= 0:
                    continue
                date_str = idx.strftime("%Y-%m-%d")
                records.append({
                    "date": date_str,
                    "close": float(close_val)
                })

            dedup = {r["date"]: r["close"] for r in records}
            sorted_records = [
                {"date": d, "close": dedup[d]}
                for d in sorted(dedup.keys())
            ]

            if len(sorted_records) < 2:
                raise ValueError(f"有効な営業日数が不足しています ({len(sorted_records)}件)")

            return sorted_records[-365:]

        except Exception as e:
            print(f"[WARN] {ticker_symbol} 取得リトライ ({attempt}/{max_retries}): {e}")
            if attempt < max_retries:
                time.sleep(random.uniform(1.5, 3.2))

    return None


def compute_change_pct(values, lookback_days):
    """指定営業日数前と比較した騰落率（%）を小数第2位で返す"""
    if len(values) < 2:
        return 0.0
    latest = values[-1]
    idx = max(0, len(values) - 1 - lookback_days)
    base = values[idx]
    if base == 0:
        return 0.0
    return round(((latest - base) / base) * 100.0, 2)


def determine_badge(change_1d, change_1w, range_pos_1y):
    """騰落率と1年レンジ位置からスーパーの特売・高騰シール種別を自動判定"""
    if change_1d <= -2.5 or (change_1w <= -5.0 and range_pos_1y <= 0.25):
        return {
            "type": "bargain",
            "label": "大特価！",
            "pop_comment": "大幅値下げ！お買い得水準に突入"
        }
    if change_1d <= -1.2:
        return {
            "type": "discount",
            "label": "値下がり",
            "pop_comment": "昨日よりお安くなっています"
        }
    if change_1d >= 2.5 or (change_1w >= 5.0 and range_pos_1y >= 0.75):
        return {
            "type": "surge",
            "label": "高騰警報！",
            "pop_comment": "仕入れ値急騰中！値動きに要注意"
        }
    if change_1d >= 1.2:
        return {
            "type": "rising",
            "label": "値上がり",
            "pop_comment": "じわじわ価格が上昇しています"
        }
    return {
        "type": "normal",
        "label": "安定価格",
        "pop_comment": "本日は落ち着いた値動きです"
    }


def round_price_smart(val):
    """価格の大きさに応じて見やすい桁数で丸める"""
    if val >= 1000:
        return round(val, 1)
    if val >= 10:
        return round(val, 2)
    return round(val, 3)


def build_item_payload(item_cfg, raw_records, usdjpy_map, fallback_usdjpy, today_jst_str):
    """生の終値履歴と為替マップから、フロントエンド用の完成品目データを構築"""
    history = []
    last_fx = fallback_usdjpy
    sorted_fx_dates = sorted(usdjpy_map.keys())

    for rec in raw_records:
        d = rec["date"]
        raw_scaled = rec["close"] * item_cfg["scale"]

        if item_cfg["currency"] == "JPY":
            fx_rate = 1.0
        else:
            if d in usdjpy_map:
                fx_rate = usdjpy_map[d]
                last_fx = fx_rate
            else:
                prev_dates = [fd for fd in sorted_fx_dates if fd <= d]
                if prev_dates:
                    fx_rate = usdjpy_map[prev_dates[-1]]
                    last_fx = fx_rate
                else:
                    fx_rate = last_fx

        jpy_converted = raw_scaled * fx_rate * item_cfg["unit_factor"]
        history.append({
            "date": d,
            "raw": round_price_smart(raw_scaled),
            "jpy": round_price_smart(jpy_converted)
        })

    jpy_series = [h["jpy"] for h in history]
    raw_series = [h["raw"] for h in history]

    latest_date = history[-1]["date"]
    prev_date = history[-2]["date"] if len(history) >= 2 else latest_date

    c_1d = compute_change_pct(jpy_series, 1)
    c_1w = compute_change_pct(jpy_series, 5)
    c_1m = compute_change_pct(jpy_series, 21)
    c_1y = compute_change_pct(jpy_series, 252)
    raw_c_1d = compute_change_pct(raw_series, 1)

    recent_1y = jpy_series[-252:]
    min_1y = min(recent_1y)
    max_1y = max(recent_1y)
    if max_1y > min_1y:
        range_pos_1y = round((jpy_series[-1] - min_1y) / (max_1y - min_1y), 3)
    else:
        range_pos_1y = 0.5

    badge = determine_badge(c_1d, c_1w, range_pos_1y)
    is_closed = (latest_date != today_jst_str)

    return {
        "id": item_cfg["id"],
        "name": item_cfg["name"],
        "short_name": item_cfg["short_name"],
        "floor": item_cfg["floor"],
        "store": item_cfg["store"],
        "category": item_cfg["category"],
        "priority": item_cfg["priority"],
        "importance": item_cfg["importance"],
        "ticker": item_cfg["ticker"],
        "currency": item_cfg["currency"],
        "unit_label": item_cfg["unit_label"],
        "raw_unit_label": item_cfg["raw_unit_label"],
        "latest_date": latest_date,
        "prev_date": prev_date,
        "is_market_closed": is_closed,
        "fetch_status": "ok",
        "price_jpy": jpy_series[-1],
        "prev_price_jpy": jpy_series[-2] if len(jpy_series) >= 2 else jpy_series[-1],
        "price_raw": raw_series[-1],
        "change_pct": {
            "1d": c_1d,
            "1w": c_1w,
            "1m": c_1m,
            "1y": c_1y
        },
        "raw_change_1d": raw_c_1d,
        "stats_1y": {
            "min_jpy": min_1y,
            "max_jpy": max_1y,
            "range_pos": range_pos_1y
        },
        "badge": badge,
        "summary": item_cfg["summary"],
        "why_important": item_cfg["why_important"],
        "ripple_to": item_cfg["ripple_to"],
        "keywords": item_cfg["keywords"],
        "history": history
    }


def fetch_news_and_build_flyer(items_list, now_jst):
    """公開RSSから経済ニュースを取得し、品目キーワードと紐づけたチラシJSONを生成"""
    raw_articles = []
    headers = {
        "User-Agent": "Mozilla/5.0 (compatible; MarketSupermarketBot/1.0)"
    }

    for feed_info in RSS_FEEDS:
        try:
            resp = requests.get(feed_info["url"], headers=headers, timeout=10)
            resp.raise_for_status()
            parsed = feedparser.parse(resp.content)
            for entry in parsed.entries[:25]:
                title = getattr(entry, "title", "").strip()
                link = getattr(entry, "link", "").strip()
                summary = getattr(entry, "summary", "").strip()
                published = getattr(entry, "published", now_jst.strftime("%Y-%m-%d %H:%M"))
                if not title or not link:
                    continue
                raw_articles.append({
                    "source": feed_info["source"],
                    "title": title,
                    "link": link,
                    "summary": summary[:160],
                    "published": published
                })
        except Exception as e:
            print(f"[WARN] RSS取得スキップ ({feed_info['source']}): {e}")

    seen_titles = set()
    matched_news = []
    for art in raw_articles:
        if art["title"] in seen_titles:
            continue
        seen_titles.add(art["title"])

        text_blob = f"{art['title']} {art['summary']}"
        related_ids = []
        matched_keywords = []
        for item in items_list:
            for kw in item.get("keywords", []):
                if kw in text_blob:
                    if item["id"] not in related_ids:
                        related_ids.append(item["id"])
                    if kw not in matched_keywords:
                        matched_keywords.append(kw)

        if related_ids:
            matched_news.append({
                "source": art["source"],
                "title": art["title"],
                "link": art["link"],
                "published": art["published"],
                "related_item_ids": related_ids,
                "matched_keywords": matched_keywords[:4]
            })

    sorted_by_1d = sorted(
        items_list,
        key=lambda x: abs(x["change_pct"]["1d"]),
        reverse=True
    )
    daily_top3 = []
    for item in sorted_by_1d[:3]:
        c1d = item["change_pct"]["1d"]
        direction = "急騰" if c1d >= 0 else "値下がり"
        rel_articles = [
            n for n in matched_news if item["id"] in n["related_item_ids"]
        ][:2]
        headline = (
            f"【{direction} {c1d:+.2f}%】{item['name']}が"
            f"{item['price_jpy']:,.2f}{item['unit_label']}に！"
        )
        daily_top3.append({
            "item_id": item["id"],
            "name": item["name"],
            "floor": item["floor"],
            "store": item["store"],
            "price_jpy": item["price_jpy"],
            "unit_label": item["unit_label"],
            "change_1d": c1d,
            "badge_label": item["badge"]["label"],
            "headline": headline,
            "pop_note": item["badge"]["pop_comment"],
            "related_news": rel_articles
        })

    sorted_by_1w_desc = sorted(
        items_list,
        key=lambda x: x["change_pct"]["1w"],
        reverse=True
    )
    top_gainers = [
        {
            "item_id": it["id"],
            "name": it["name"],
            "floor": it["floor"],
            "price_jpy": it["price_jpy"],
            "unit_label": it["unit_label"],
            "change_1w": it["change_pct"]["1w"]
        }
        for it in sorted_by_1w_desc[:3]
    ]
    top_losers = [
        {
            "item_id": it["id"],
            "name": it["name"],
            "floor": it["floor"],
            "price_jpy": it["price_jpy"],
            "unit_label": it["unit_label"],
            "change_1w": it["change_pct"]["1w"]
        }
        for it in reversed(sorted_by_1w_desc[-3:])
    ]

    is_weekend = now_jst.weekday() in (4, 5, 6)

    return {
        "updated_at": now_jst.strftime("%Y-%m-%d %H:%M:%S JST"),
        "is_weekend_mode": is_weekend,
        "daily_top3": daily_top3,
        "weekly_review": {
            "top_gainers": top_gainers,
            "top_losers": top_losers
        },
        "news_feed": matched_news[:20]
    }


def write_outputs(market_payload, flyer_payload):
    """JSONファイルとCORS回避用JSファイルの両方を書き出す"""
    os.makedirs(DATA_DIR, exist_ok=True)

    with open(MARKET_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(market_payload, f, ensure_ascii=False, indent=2)

    with open(MARKET_JS_PATH, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by fetch_data.py (CORS fallback for local file://)\n")
        f.write("window.MARKET_DATA = ")
        json.dump(market_payload, f, ensure_ascii=False, indent=2)
        f.write(";\n")

    with open(FLYER_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(flyer_payload, f, ensure_ascii=False, indent=2)

    with open(FLYER_JS_PATH, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by fetch_data.py (CORS fallback for local file://)\n")
        f.write("window.FLYER_DATA = ")
        json.dump(flyer_payload, f, ensure_ascii=False, indent=2)
        f.write(";\n")


def generate_sample_dataset():
    """初回動作確認用のリアルな365営業日ダミーデータを生成する"""
    now_jst = datetime.datetime.now(JST)
    today_str = now_jst.strftime("%Y-%m-%d")

    biz_dates = []
    cur = now_jst.date()
    while len(biz_dates) < 365:
        if cur.weekday() < 5:
            biz_dates.append(cur.strftime("%Y-%m-%d"))
        cur -= datetime.timedelta(days=1)
    biz_dates.reverse()

    rng = random.Random(20261130)

    fx_val = 146.0
    usdjpy_records = []
    for d in biz_dates:
        fx_val *= (1.0 + rng.gauss(0.00015, 0.0045))
        fx_val = max(135.0, min(162.0, fx_val))
        usdjpy_records.append({"date": d, "close": round(fx_val, 3)})

    usdjpy_map = {r["date"]: r["close"] for r in usdjpy_records}
    latest_fx = usdjpy_records[-1]["close"]

    items_output = []
    for idx, cfg in enumerate(ITEMS_MASTER):
        if cfg["id"] == "usdjpy":
            raw_recs = usdjpy_records
        else:
            val = cfg["sample_base"] * rng.uniform(0.88, 1.05)
            raw_recs = []
            shock_last_day = 0.0
            if cfg["id"] == "copper":
                shock_last_day = 0.031
            elif cfg["id"] == "wti_oil":
                shock_last_day = -0.028
            elif cfg["id"] == "wheat":
                shock_last_day = 0.026
            elif cfg["id"] == "jp_steel":
                shock_last_day = -0.026
            elif cfg["id"] == "gold":
                shock_last_day = 0.015

            for i, d in enumerate(biz_dates):
                if i == len(biz_dates) - 1 and shock_last_day != 0.0:
                    val *= (1.0 + shock_last_day)
                else:
                    val *= (1.0 + rng.gauss(0.0002, 0.011))
                val = max(cfg["sample_base"] * 0.45, val)
                raw_recs.append({"date": d, "close": val})

        built = build_item_payload(cfg, raw_recs, usdjpy_map, latest_fx, today_str)
        built["fetch_status"] = "sample"
        items_output.append(built)

    market_payload = {
        "meta": {
            "version": "1.0",
            "mode": "sample",
            "updated_at": now_jst.strftime("%Y-%m-%d %H:%M:%S JST"),
            "latest_business_date": biz_dates[-1],
            "usdjpy_latest": round(latest_fx, 2),
            "total_items": len(items_output),
            "success_count": len(items_output),
            "fallback_count": 0
        },
        "items": items_output
    }

    sample_news = [
        {
            "source": "NHKニュース（経済）",
            "title": "銅の国際価格が急伸 データセンター向け電線需要が拡大",
            "link": "https://www3.nhk.or.jp/news/",
            "published": now_jst.strftime("%Y-%m-%d 06:30"),
            "related_item_ids": ["copper", "jp_nonferrous"],
            "matched_keywords": ["銅", "データセンター", "電線"]
        },
        {
            "source": "Yahoo!ニュース（経済）",
            "title": "WTI原油先物が反落 世界的な在庫増加と需要一服で",
            "link": "https://news.yahoo.co.jp/categories/business",
            "published": now_jst.strftime("%Y-%m-%d 06:15"),
            "related_item_ids": ["wti_oil", "brent_oil", "jp_oil"],
            "matched_keywords": ["WTI", "原油"]
        },
        {
            "source": "Googleニュース（日本・経済）",
            "title": "シカゴ小麦相場が上昇 主要輸出国の乾燥懸念で買い優勢",
            "link": "https://news.google.com/",
            "published": now_jst.strftime("%Y-%m-%d 05:50"),
            "related_item_ids": ["wheat", "jp_food"],
            "matched_keywords": ["小麦", "穀物"]
        },
        {
            "source": "NHKニュース（経済）",
            "title": "国内鉄鋼各社 建設向け鋼材の需給動向を注視",
            "link": "https://www3.nhk.or.jp/news/",
            "published": now_jst.strftime("%Y-%m-%d 05:30"),
            "related_item_ids": ["jp_steel", "jp_construction"],
            "matched_keywords": ["鉄鋼", "鋼材", "建設"]
        }
    ]

    sorted_by_1d = sorted(
        items_output,
        key=lambda x: abs(x["change_pct"]["1d"]),
        reverse=True
    )
    daily_top3 = []
    for item in sorted_by_1d[:3]:
        c1d = item["change_pct"]["1d"]
        direction = "急騰" if c1d >= 0 else "値下がり"
        rel_articles = [
            n for n in sample_news if item["id"] in n["related_item_ids"]
        ][:2]
        daily_top3.append({
            "item_id": item["id"],
            "name": item["name"],
            "floor": item["floor"],
            "store": item["store"],
            "price_jpy": item["price_jpy"],
            "unit_label": item["unit_label"],
            "change_1d": c1d,
            "badge_label": item["badge"]["label"],
            "headline": f"【{direction} {c1d:+.2f}%】{item['name']}が{item['price_jpy']:,.2f}{item['unit_label']}に！",
            "pop_note": item["badge"]["pop_comment"],
            "related_news": rel_articles
        })

    sorted_by_1w_desc = sorted(
        items_output,
        key=lambda x: x["change_pct"]["1w"],
        reverse=True
    )
    flyer_payload = {
        "updated_at": now_jst.strftime("%Y-%m-%d %H:%M:%S JST"),
        "is_weekend_mode": now_jst.weekday() in (4, 5, 6),
        "daily_top3": daily_top3,
        "weekly_review": {
            "top_gainers": [
                {
                    "item_id": it["id"],
                    "name": it["name"],
                    "floor": it["floor"],
                    "price_jpy": it["price_jpy"],
                    "unit_label": it["unit_label"],
                    "change_1w": it["change_pct"]["1w"]
                }
                for it in sorted_by_1w_desc[:3]
            ],
            "top_losers": [
                {
                    "item_id": it["id"],
                    "name": it["name"],
                    "floor": it["floor"],
                    "price_jpy": it["price_jpy"],
                    "unit_label": it["unit_label"],
                    "change_1w": it["change_pct"]["1w"]
                }
                for it in reversed(sorted_by_1w_desc[-3:])
            ]
        },
        "news_feed": sample_news
    }

    write_outputs(market_payload, flyer_payload)
    print(f"[OK] サンプルデータを生成しました: {len(items_output)}品目")


def run_live_fetch():
    """本番データ自動取得メイン処理"""
    if not HAS_LIVE_DEPS:
        print("[ERROR] 必要なライブラリが未インストールです。pip install -r scripts/requirements.txt を実行してください。")
        sys.exit(1)

    now_jst = datetime.datetime.now(JST)
    today_jst_str = now_jst.strftime("%Y-%m-%d")
    print(f"=== 市況データ自動取得開始: {now_jst.strftime('%Y-%m-%d %H:%M:%S JST')} ===")

    existing_map = load_existing_market_data()
    session = create_yf_session()

    usdjpy_cfg = next(c for c in ITEMS_MASTER if c["id"] == "usdjpy")
    usdjpy_records = fetch_ticker_history(usdjpy_cfg["ticker"], session=session)

    if usdjpy_records is None:
        if "usdjpy" in existing_map and existing_map["usdjpy"].get("history"):
            print("[WARN] ドル円取得失敗のため既存履歴から為替マップを復元します")
            usdjpy_records = [
                {"date": h["date"], "close": h["raw"]}
                for h in existing_map["usdjpy"]["history"]
            ]
        else:
            print("[ERROR] ドル円レートが取得できず、既存データも存在しません")
            sys.exit(1)

    usdjpy_map = {r["date"]: r["close"] for r in usdjpy_records}
    latest_fx = usdjpy_records[-1]["close"]
    print(f"[INFO] 基準ドル円レート ({usdjpy_records[-1]['date']}): {latest_fx:.2f} 円")

    items_output = []
    success_count = 0
    fallback_count = 0

    for idx, cfg in enumerate(ITEMS_MASTER):
        item_id = cfg["id"]
        print(f"[{idx + 1}/{len(ITEMS_MASTER)}] 取得中: {cfg['name']} ({cfg['ticker']})")

        if item_id == "usdjpy":
            raw_records = usdjpy_records
        else:
            time.sleep(random.uniform(1.0, 2.2))
            raw_records = fetch_ticker_history(cfg["ticker"], session=session)

        if raw_records is not None:
            built = build_item_payload(cfg, raw_records, usdjpy_map, latest_fx, today_jst_str)
            items_output.append(built)
            success_count += 1
        elif item_id in existing_map:
            print(f"[FALLBACK] {cfg['name']} は前回データを継承します")
            cached_item = existing_map[item_id]
            cached_item["fetch_status"] = "cached"
            cached_item["is_market_closed"] = True
            items_output.append(cached_item)
            fallback_count += 1
        else:
            print(f"[SKIP] {cfg['name']} の初回取得に失敗し、既存データもありません")

    if not items_output:
        print("[ERROR] 全品目の取得に失敗しました")
        sys.exit(1)

    latest_dates = [it["latest_date"] for it in items_output if "latest_date" in it]
    overall_latest_date = max(latest_dates) if latest_dates else today_jst_str

    market_payload = {
        "meta": {
            "version": "1.0",
            "mode": "live",
            "updated_at": now_jst.strftime("%Y-%m-%d %H:%M:%S JST"),
            "latest_business_date": overall_latest_date,
            "usdjpy_latest": round(latest_fx, 2),
            "total_items": len(items_output),
            "success_count": success_count,
            "fallback_count": fallback_count
        },
        "items": items_output
    }

    flyer_payload = fetch_news_and_build_flyer(items_output, now_jst)
    write_outputs(market_payload, flyer_payload)
    print(f"=== 完了: 成功 {success_count}品目 / 前回値継承 {fallback_count}品目 ===")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="スーパー見立て市況データ取得スクリプト")
    parser.add_argument(
        "--generate-sample",
        action="store_true",
        help="外部通信を行わず初回動作確認用のサンプルJSON/JSを生成する"
    )
    args = parser.parse_args()

    if args.generate_sample:
        generate_sample_dataset()
    else:
        run_live_fetch()
