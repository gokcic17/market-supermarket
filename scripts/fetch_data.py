#!/usr/bin/env python3
"""
マーケットスーパー市況館：全500品目・二層分割・乖離チェック・ダイナミック代表自動選出スクリプト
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
    import yfinance as yf
    import pandas as pd
    HAS_LIVE_DEPS = True
except ImportError:
    HAS_LIVE_DEPS = False

from items_config import ITEMS_MASTER

JST = ZoneInfo("Asia/Tokyo")
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
HISTORY_DIR = os.path.join(DATA_DIR, "history")

SUMMARY_JSON_PATH = os.path.join(DATA_DIR, "market_summary.json")
SUMMARY_JS_PATH = os.path.join(DATA_DIR, "market_summary_data.js")
HISTORY_BUNDLE_JS_PATH = os.path.join(DATA_DIR, "market_history_bundle.js")


def load_existing_summary():
    if not os.path.exists(SUMMARY_JSON_PATH):
        return {}, {}
    try:
        with open(SUMMARY_JSON_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        items_map = {it["id"]: it for it in data.get("items", []) if "id" in it}
        prev_proxies = data.get("dynamic_proxies", {})
        return items_map, prev_proxies
    except Exception as e:
        print(f"[WARN] 既存 market_summary.json 読み込み失敗: {e}")
        return {}, {}


def load_existing_item_history(item_id):
    p = os.path.join(HISTORY_DIR, f"{item_id}.json")
    if not os.path.exists(p):
        return []
    try:
        with open(p, "r", encoding="utf-8") as f:
            obj = json.load(f)
        return obj.get("history", [])
    except Exception:
        return []


def compute_change_pct(values, lookback_days):
    if len(values) < 2:
        return 0.0
    latest = values[-1]
    idx = max(0, len(values) - 1 - lookback_days)
    base = values[idx]
    if base == 0:
        return 0.0
    return round(((latest - base) / base) * 100.0, 2)


def round_price_smart(val):
    if val >= 1000:
        return round(val, 1)
    if val >= 10:
        return round(val, 2)
    return round(val, 3)


def determine_badge(change_1d, change_1w, range_pos_1y):
    if change_1d <= -2.5 or (change_1w <= -5.0 and range_pos_1y <= 0.25):
        return {"type": "bargain", "label": "大特価！", "pop_comment": "大幅値下げ！お買い得水準に突入"}
    if change_1d <= -1.2:
        return {"type": "discount", "label": "値下がり", "pop_comment": "昨日よりお安くなっています"}
    if change_1d >= 2.5 or (change_1w >= 5.0 and range_pos_1y >= 0.75):
        return {"type": "surge", "label": "高騰警報！", "pop_comment": "仕入れ値急騰中！値動きに要注意"}
    if change_1d >= 1.2:
        return {"type": "rising", "label": "値上がり", "pop_comment": "じわじわ価格が上昇しています"}
    return {"type": "normal", "label": "安定価格", "pop_comment": "本日は落ち着いた値動きです"}


def run_quality_checks(item_cfg, c_1d, raw_c_1d, latest_date, anchor_date_str):
    flags = []
    notes = []

    # 1. 日付鮮度チェック (Staleness Check)
    is_stale = False
    try:
        d_item = datetime.date.fromisoformat(latest_date)
        d_anch = datetime.date.fromisoformat(anchor_date_str)
        if (d_anch - d_item).days >= 4:
            is_stale = True
            flags.append("stale_date")
            notes.append(f"基準日({anchor_date_str})より営業日が古い可能性あり({latest_date})")
    except Exception:
        pass

    # 2. 単日急変・先物ロールオーバー外れ値チェック (Spike / Roll Check)
    is_spike = False
    spike_threshold = 18.0 if item_cfg["category"] == "暗号資産" else 11.5
    if abs(raw_c_1d) >= spike_threshold:
        is_spike = True
        flags.append("extreme_spike")
        notes.append(f"単日変動({raw_c_1d:+.2f}%)が大きく、先物限月交代や特殊要因の可能性あり")

    # 3. 円換算 vs 元通貨の符号逆転チェック (FX Inversion Check)
    fx_inverted = False
    if item_cfg["currency"] != "JPY" and ((c_1d > 0.3 and raw_c_1d < -0.3) or (c_1d < -0.3 and raw_c_1d > 0.3)):
        fx_inverted = True
        flags.append("fx_inverted")
        if c_1d > 0 and raw_c_1d < 0:
            notes.append(f"現地価格は下落({raw_c_1d:+.2f}%)しているが、円安進行により円換算では上昇({c_1d:+.2f}%)")
        else:
            notes.append(f"現地価格は上昇({raw_c_1d:+.2f}%)しているが、円高進行により円換算では下落({c_1d:+.2f}%)")

    return {
        "is_stale": is_stale,
        "is_spike": is_spike,
        "fx_inverted": fx_inverted,
        "flags": flags,
        "notes": notes
    }


def select_dynamic_proxies(summary_items, prev_proxies):
    """
    業種グループ（proxy_group）ごとに、現在の経済動向を最もよく表している代表銘柄を自動選出する。
    ヒステリシス（スコア差が一定以上になった場合のみ交代）を設け、ノイズでの毎日入れ替わりを防ぐ。
    """
    groups = {}
    for it in summary_items:
        pg = it.get("proxy_group")
        if not pg:
            continue
        if it.get("checks", {}).get("is_stale") or it.get("checks", {}).get("is_spike"):
            continue
        groups.setdefault(pg, []).append(it)

    result = {}
    for pg, candidates in groups.items():
        if not candidates:
            continue

        scored = []
        for c in candidates:
            cp = c.get("change_pct", {})
            c1d = abs(cp.get("1d", 0.0))
            c1w = abs(cp.get("1w", 0.0))
            c1m = abs(cp.get("1m", 0.0))
            rpos = c.get("stats_1y", {}).get("range_pos", 0.5)
            extremity = abs(rpos - 0.5) * 2.0  # 0..1 (1年高値圏/安値圏に近いほど高い)

            # 1週間・1ヶ月の中期トレンド鮮明度と1年レンジ上の位置を重視
            score = round(c1w * 1.6 + c1m * 0.9 + c1d * 0.7 + extremity * 4.5, 2)
            scored.append((score, c))

        scored.sort(key=lambda x: x[0], reverse=True)
        best_score, best_item = scored[0]

        prev_entry = prev_proxies.get(pg)
        chosen_item = best_item
        chosen_score = best_score

        if prev_entry:
            prev_id = prev_entry.get("selected_id")
            prev_match = next(((s, it) for s, it in scored if it["id"] == prev_id), None)
            if prev_match is not None:
                prev_score, prev_it = prev_match
                # スコア差が2.5pt未満なら既存代表を維持（チャタリング防止）
                if best_score - prev_score < 2.5:
                    chosen_item = prev_it
                    chosen_score = prev_score

        cp = chosen_item.get("change_pct", {})
        w1 = cp.get("1w", 0.0)
        m1 = cp.get("1m", 0.0)
        rpos_pct = round(chosen_item.get("stats_1y", {}).get("range_pos", 0.5) * 100)
        reason = f"1週間比 {w1:+.2f}%・1ヶ月比 {m1:+.2f}%（1年レンジ位置 {rpos_pct}%）とセクター動向が最も鮮明"

        result[pg] = {
            "proxy_group": pg,
            "selected_id": chosen_item["id"],
            "selected_name": chosen_item["name"],
            "selected_short_name": chosen_item["short_name"],
            "ticker": chosen_item["ticker"],
            "score": chosen_score,
            "reason": reason,
            "candidate_ids": [it["id"] for _, it in scored]
        }

    return result


def build_item_records(item_cfg, raw_records, usdjpy_map, fallback_usdjpy, today_jst_str, anchor_date_str):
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
    c_6m = compute_change_pct(jpy_series, 126)
    c_1y = compute_change_pct(jpy_series, 252)
    raw_c_1d = compute_change_pct(raw_series, 1)

    recent_1y = jpy_series[-252:]
    min_1y = min(recent_1y)
    max_1y = max(recent_1y)
    range_pos_1y = round((jpy_series[-1] - min_1y) / (max_1y - min_1y), 3) if max_1y > min_1y else 0.5

    badge = determine_badge(c_1d, c_1w, range_pos_1y)
    is_closed = (latest_date != today_jst_str)
    checks = run_quality_checks(item_cfg, c_1d, raw_c_1d, latest_date, anchor_date_str)

    summary_obj = {
        "id": item_cfg["id"],
        "name": item_cfg["name"],
        "short_name": item_cfg["short_name"],
        "floor": item_cfg["floor"],
        "hall": item_cfg["hall"],
        "zone": item_cfg["zone"],
        "category": item_cfg["category"],
        "is_main_map": item_cfg.get("is_main_map", False),
        "importance": item_cfg.get("importance", 3),
        "proxy_group": item_cfg.get("proxy_group"),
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
        "change_pct": {"1d": c_1d, "1w": c_1w, "1m": c_1m, "6m": c_6m, "1y": c_1y},
        "raw_change_1d": raw_c_1d,
        "stats_1y": {"min_jpy": min_1y, "max_jpy": max_1y, "range_pos": range_pos_1y},
        "badge": badge,
        "checks": checks,
        "summary": item_cfg["summary"],
        "why_important": item_cfg["why_important"],
        "up_factors": item_cfg.get("up_factors", []),
        "down_factors": item_cfg.get("down_factors", []),
        "winners_losers": item_cfg.get("winners_losers", {}),
        "history_story": item_cfg.get("history_story", ""),
        "wiki_url": item_cfg.get("wiki_url", ""),
        "ripple_to": item_cfg.get("ripple_to", [])
    }

    history_obj = {
        "id": item_cfg["id"],
        "ticker": item_cfg["ticker"],
        "unit_label": item_cfg["unit_label"],
        "raw_unit_label": item_cfg["raw_unit_label"],
        "history": history
    }

    return summary_obj, history_obj


def write_all_outputs(summary_payload, history_bundle_map):
    os.makedirs(DATA_DIR, exist_ok=True)
    os.makedirs(HISTORY_DIR, exist_ok=True)

    with open(SUMMARY_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(summary_payload, f, ensure_ascii=False, separators=(",", ":"))

    with open(SUMMARY_JS_PATH, "w", encoding="utf-8") as f:
        f.write("// Auto-generated dual-layer summary fallback for file://\n")
        f.write("window.MARKET_SUMMARY_DATA = ")
        json.dump(summary_payload, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    for item_id, hist_obj in history_bundle_map.items():
        p = os.path.join(HISTORY_DIR, f"{item_id}.json")
        with open(p, "w", encoding="utf-8") as f:
            json.dump(hist_obj, f, ensure_ascii=False, separators=(",", ":"))

    with open(HISTORY_BUNDLE_JS_PATH, "w", encoding="utf-8") as f:
        f.write("// Auto-generated history bundle for offline file:// fallback\n")
        f.write("window.MARKET_HISTORY_BUNDLE = ")
        json.dump(history_bundle_map, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")


def generate_sample_dataset():
    now_jst = datetime.datetime.now(JST)
    today_str = now_jst.strftime("%Y-%m-%d")

    biz_dates = []
    cur = now_jst.date()
    while len(biz_dates) < 365:
        if cur.weekday() < 5:
            biz_dates.append(cur.strftime("%Y-%m-%d"))
        cur -= datetime.timedelta(days=1)
    biz_dates.reverse()
    anchor_date = biz_dates[-1]

    rng = random.Random(20261202)
    fx_val = 148.0
    usdjpy_records = []
    for d in biz_dates:
        fx_val *= (1.0 + rng.gauss(0.00015, 0.0042))
        fx_val = max(138.0, min(162.0, fx_val))
        usdjpy_records.append({"date": d, "close": round(fx_val, 3)})

    usdjpy_map = {r["date"]: r["close"] for r in usdjpy_records}
    latest_fx = usdjpy_records[-1]["close"]

    summary_items = []
    history_bundle = {}

    shocks = {
        "copper": 0.032, "wti_oil": -0.029, "wheat": 0.027,
        "jp_steel": -0.026, "gold": 0.016, "jp_bank": 0.021,
        "coffee": -0.018, "jp_kajima": 0.028, "jp_fujikura": 0.036,
        "jp_advantest": 0.031, "jp_itochu": 0.019
    }

    for cfg in ITEMS_MASTER:
        if cfg["id"] == "usdjpy":
            raw_recs = usdjpy_records
        else:
            val = cfg["sample_base"] * rng.uniform(0.90, 1.05)
            raw_recs = []
            shock_last = shocks.get(cfg["id"], 0.0)
            for i, d in enumerate(biz_dates):
                if i == len(biz_dates) - 1 and shock_last != 0.0:
                    val *= (1.0 + shock_last)
                else:
                    val *= (1.0 + rng.gauss(0.0002, 0.0108))
                val = max(cfg["sample_base"] * 0.42, val)
                raw_recs.append({"date": d, "close": val})

        s_obj, h_obj = build_item_records(cfg, raw_recs, usdjpy_map, latest_fx, today_str, anchor_date)
        s_obj["fetch_status"] = "sample"
        summary_items.append(s_obj)
        history_bundle[cfg["id"]] = h_obj

    dynamic_proxies = select_dynamic_proxies(summary_items, {})
    stale_count = sum(1 for it in summary_items if it["checks"]["is_stale"])
    spike_count = sum(1 for it in summary_items if it["checks"]["is_spike"])
    fx_inv_count = sum(1 for it in summary_items if it["checks"]["fx_inverted"])

    summary_payload = {
        "meta": {
            "version": "4.0",
            "mode": "sample",
            "updated_at": now_jst.strftime("%Y-%m-%d %H:%M:%S JST"),
            "latest_business_date": anchor_date,
            "usdjpy_latest": round(latest_fx, 2),
            "total_items": len(summary_items),
            "success_count": len(summary_items),
            "fallback_count": 0,
            "health": {
                "stale_count": stale_count,
                "spike_count": spike_count,
                "fx_inverted_count": fx_inv_count
            }
        },
        "dynamic_proxies": dynamic_proxies,
        "items": summary_items
    }

    write_all_outputs(summary_payload, history_bundle)
    print(f"[OK] 全{len(summary_items)}品目の二層サンプルデータ＆分割履歴JSONを生成しました。")


def extract_records_from_download(df_multi, ticker_symbol, is_single_ticker=False):
    try:
        if is_single_ticker:
            sub = df_multi
        else:
            if ticker_symbol not in df_multi.columns.get_level_values(0):
                return None
            sub = df_multi[ticker_symbol]

        if sub is None or sub.empty or "Close" not in sub.columns:
            return None

        records = []
        for idx, val in sub["Close"].items():
            if val is None or math.isnan(float(val)) or float(val) <= 0:
                continue
            records.append({"date": idx.strftime("%Y-%m-%d"), "close": float(val)})

        dedup = {r["date"]: r["close"] for r in records}
        sorted_records = [{"date": d, "close": dedup[d]} for d in sorted(dedup.keys())]
        if len(sorted_records) < 2:
            return None
        return sorted_records[-365:]
    except Exception:
        return None


def run_live_fetch():
    if not HAS_LIVE_DEPS:
        print("[ERROR] yfinance / pandas が未インストールです。")
        sys.exit(1)

    now_jst = datetime.datetime.now(JST)
    today_jst_str = now_jst.strftime("%Y-%m-%d")
    print(f"=== 全{len(ITEMS_MASTER)}品目 バッチ自動取得開始: {now_jst.strftime('%Y-%m-%d %H:%M:%S JST')} ===")

    existing_summary_map, prev_proxies = load_existing_summary()

    # Batch download in chunks of 100 tickers to stay fast and avoid rate limits
    all_tickers = [cfg["ticker"] for cfg in ITEMS_MASTER]
    ticker_to_records = {}
    chunk_size = 100

    for start in range(0, len(all_tickers), chunk_size):
        chunk = all_tickers[start:start + chunk_size]
        print(f"[BATCH] 取得中 ({start + 1}〜{start + len(chunk)} / {len(all_tickers)})...")
        try:
            df_chunk = yf.download(
                tickers=chunk,
                period="18mo",
                interval="1d",
                group_by="ticker",
                auto_adjust=True,
                threads=True,
                progress=False
            )
            single = (len(chunk) == 1)
            for tkr in chunk:
                recs = extract_records_from_download(df_chunk, tkr, is_single_ticker=single)
                if recs is not None:
                    ticker_to_records[tkr] = recs
        except Exception as e:
            print(f"[WARN] バッチ取得エラー ({start + 1}〜): {e}")
        time.sleep(1.5)

    # Ensure USDJPY exists
    usdjpy_recs = ticker_to_records.get("JPY=X")
    if not usdjpy_recs:
        prev_hist = load_existing_item_history("usdjpy")
        if prev_hist:
            usdjpy_recs = [{"date": h["date"], "close": h["raw"]} for h in prev_hist]
        else:
            print("[ERROR] ドル円レート(JPY=X)の取得に失敗しました。")
            sys.exit(1)

    usdjpy_map = {r["date"]: r["close"] for r in usdjpy_recs}
    latest_fx = usdjpy_recs[-1]["close"]
    anchor_date = usdjpy_recs[-1]["date"]

    summary_items = []
    history_bundle = {}
    success_count = 0
    fallback_count = 0

    for cfg in ITEMS_MASTER:
        item_id = cfg["id"]
        recs = ticker_to_records.get(cfg["ticker"])
        if recs is not None:
            s_obj, h_obj = build_item_records(cfg, recs, usdjpy_map, latest_fx, today_jst_str, anchor_date)
            summary_items.append(s_obj)
            history_bundle[item_id] = h_obj
            success_count += 1
        elif item_id in existing_summary_map:
            cached = existing_summary_map[item_id]
            cached["fetch_status"] = "cached"
            cached["is_market_closed"] = True
            summary_items.append(cached)
            prev_h = load_existing_item_history(item_id)
            if prev_h:
                history_bundle[item_id] = {
                    "id": item_id,
                    "ticker": cfg["ticker"],
                    "unit_label": cfg["unit_label"],
                    "raw_unit_label": cfg["raw_unit_label"],
                    "history": prev_h
                }
            fallback_count += 1

    if not summary_items:
        sys.exit(1)

    dynamic_proxies = select_dynamic_proxies(summary_items, prev_proxies)
    stale_count = sum(1 for it in summary_items if it.get("checks", {}).get("is_stale"))
    spike_count = sum(1 for it in summary_items if it.get("checks", {}).get("is_spike"))
    fx_inv_count = sum(1 for it in summary_items if it.get("checks", {}).get("fx_inverted"))

    summary_payload = {
        "meta": {
            "version": "4.0",
            "mode": "live",
            "updated_at": now_jst.strftime("%Y-%m-%d %H:%M:%S JST"),
            "latest_business_date": anchor_date,
            "usdjpy_latest": round(latest_fx, 2),
            "total_items": len(summary_items),
            "success_count": success_count,
            "fallback_count": fallback_count,
            "health": {
                "stale_count": stale_count,
                "spike_count": spike_count,
                "fx_inverted_count": fx_inv_count
            }
        },
        "dynamic_proxies": dynamic_proxies,
        "items": summary_items
    }

    write_all_outputs(summary_payload, history_bundle)
    print(f"=== 完了: 成功 {success_count}品目 / 前回値継承 {fallback_count}品目 (要確認: 日付古={stale_count}, 急変={spike_count}, 為替逆転={fx_inv_count}) ===")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="マーケットスーパー市況館 全500品目データ取得スクリプト")
    parser.add_argument("--generate-sample", action="store_true", help="500品目のサンプル二層データを生成する")
    args = parser.parse_args()
    if args.generate_sample:
        generate_sample_dataset()
    else:
        run_live_fetch()
