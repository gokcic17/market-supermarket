/**
 * flyer_board.js
 * 新聞折込チラシボード描画モジュール
 * - 平日モード: 本日の注目TOP3（急騰・大特価ピックアップ）＋関連ニュース
 * - 週末モード: 今週の週間振り返りチラシ（週間上昇TOP3 ＆ 週間下落TOP3）＋関連ニュース
 * - flyer.json が未取得・空の場合は market.json の items からリアルタイム自動集計
 */

window.FlyerBoard = (function () {
  "use strict";

  let cachedFlyer = null;
  let cachedItems = [];
  let currentMode = "auto"; // "auto" | "daily" | "weekend"
  let currentCurrency = "jpy";

  function getItemMap(items) {
    const map = {};
    if (Array.isArray(items)) {
      items.forEach(function (it) {
        map[it.id] = it;
      });
    }
    return map;
  }

  function isWeekendToday() {
    const day = new Date().getDay();
    // 土曜(6)・日曜(0)を週末判定
    return day === 0 || day === 6;
  }

  /**
   * market.json の items からフォールバック用のチラシデータを動的構築する
   */
  function buildFallbackFlyerFromMarket(items) {
    if (!Array.isArray(items) || items.length === 0) {
      return {
        updated_at: "--",
        is_weekend_mode: isWeekendToday(),
        daily_top3: [],
        weekly_review: { top_gainers: [], top_losers: [] },
        news_feed: []
      };
    }

    const sorted1d = items.slice().sort(function (a, b) {
      return Math.abs((b.change_pct && b.change_pct["1d"]) || 0) - Math.abs((a.change_pct && a.change_pct["1d"]) || 0);
    });

    const dailyTop3 = sorted1d.slice(0, 3).map(function (it) {
      const c1d = (it.change_pct && it.change_pct["1d"]) || 0;
      const dir = c1d >= 0 ? "急騰" : "値下がり";
      const sign = c1d > 0 ? "+" : "";
      return {
        item_id: it.id,
        name: it.name,
        floor: it.floor,
        store: it.store,
        price_jpy: it.price_jpy,
        unit_label: it.unit_label,
        change_1d: c1d,
        badge_label: it.badge ? it.badge.label : "注目",
        headline: "【" + dir + " " + sign + c1d.toFixed(2) + "%】" + it.name,
        pop_note: it.badge ? it.badge.pop_comment : "注目値動き"
      };
    });

    const sorted1w = items.slice().sort(function (a, b) {
      return ((b.change_pct && b.change_pct["1w"]) || 0) - ((a.change_pct && a.change_pct["1w"]) || 0);
    });

    const topGainers = sorted1w.slice(0, 3).map(function (it) {
      return {
        item_id: it.id,
        name: it.name,
        floor: it.floor,
        price_jpy: it.price_jpy,
        unit_label: it.unit_label,
        change_1w: (it.change_pct && it.change_pct["1w"]) || 0
      };
    });

    const topLosers = sorted1w
      .slice(-3)
      .reverse()
      .map(function (it) {
        return {
          item_id: it.id,
          name: it.name,
          floor: it.floor,
          price_jpy: it.price_jpy,
          unit_label: it.unit_label,
          change_1w: (it.change_pct && it.change_pct["1w"]) || 0
        };
      });

    return {
      updated_at: items[0].latest_date || "",
      is_weekend_mode: isWeekendToday(),
      daily_top3: dailyTop3,
      weekly_review: {
        top_gainers: topGainers,
        top_losers: topLosers
      },
      news_feed: []
    };
  }

  function formatItemPrice(itemId, fallbackPrice, fallbackUnit, itemMap) {
    const it = itemMap[itemId];
    if (it) {
      if (currentCurrency === "raw") {
        return window.SvgChart.formatNumber(it.price_raw) + " " + it.raw_unit_label;
      }
      return window.SvgChart.formatNumber(it.price_jpy) + " " + it.unit_label;
    }
    return window.SvgChart.formatNumber(fallbackPrice) + " " + (fallbackUnit || "円");
  }

  function renderDailySection(flyer, itemMap) {
    const top3 = Array.isArray(flyer.daily_top3) ? flyer.daily_top3 : [];
    if (top3.length === 0) {
      return '<p style="margin:0 0 12px;font-size:0.85rem;color:#6B7280;">本日の注目ランキングデータがありません。</p>';
    }

    const medals = ["🥇 第1位", "🥈 第2位", "🥉 第3位"];
    const cardsHtml = top3
      .map(function (entry, idx) {
        const c1d = Number(entry.change_1d || 0);
        const isUp = c1d >= 0;
        const sign = c1d > 0 ? "+" : "";
        const toneClass = isUp ? "tone-up" : "tone-down";
        const pctClass = isUp ? "is-up" : "is-down";
        const priceText = formatItemPrice(entry.item_id, entry.price_jpy, entry.unit_label, itemMap);

        return (
          '<div class="flyer-rank-card ' +
          toneClass +
          '" data-flyer-jump-id="' +
          entry.item_id +
          '" role="button" tabindex="0">' +
          '<div class="flyer-rank-top">' +
          '<span class="flyer-rank-medal">' +
          (medals[idx] || "注目") +
          "</span>" +
          '<span class="flyer-rank-floor">' +
          (entry.floor || "1F") +
          "</span>" +
          "</div>" +
          '<h4 class="flyer-rank-name">' +
          entry.name +
          "</h4>" +
          '<div class="flyer-rank-price-box">' +
          '<span class="flyer-rank-price">' +
          priceText +
          "</span>" +
          '<span class="flyer-rank-pct ' +
          pctClass +
          '">' +
          sign +
          c1d.toFixed(2) +
          "%</span>" +
          "</div>" +
          '<p class="flyer-rank-pop">💬 ' +
          (entry.pop_note || entry.badge_label || "") +
          "</p>" +
          "</div>"
        );
      })
      .join("");

    return '<div class="flyer-top3-grid">' + cardsHtml + "</div>";
  }

  function renderWeekendSection(flyer, itemMap) {
    const review = flyer.weekly_review || {};
    const gainers = Array.isArray(review.top_gainers) ? review.top_gainers : [];
    const losers = Array.isArray(review.top_losers) ? review.top_losers : [];

    function buildRows(list, isUpCol) {
      if (list.length === 0) {
        return '<li style="font-size:0.8rem;color:#6B7280;padding:6px;">データなし</li>';
      }
      return list
        .map(function (row, idx) {
          const pct = Number(row.change_1w || 0);
          const sign = pct > 0 ? "+" : "";
          const pctCls = pct >= 0 ? "is-up" : "is-down";
          const priceStr = formatItemPrice(row.item_id, row.price_jpy, row.unit_label, itemMap);
          return (
            '<li class="weekend-rank-item" data-flyer-jump-id="' +
            row.item_id +
            '" role="button" tabindex="0" title="クリックで詳細モーダルを開く">' +
            '<div class="weekend-item-left">' +
            '<span class="weekend-num">' +
            (idx + 1) +
            "</span>" +
            '<span class="weekend-name">' +
            row.name +
            "</span>" +
            "</div>" +
            '<span class="weekend-pct ' +
            pctCls +
            '">' +
            priceStr +
            " (" +
            sign +
            pct.toFixed(2) +
            "%)</span>" +
            "</li>"
          );
        })
        .join("");
    }

    return (
      '<div class="flyer-weekend-grid">' +
      '<div class="weekend-col col-gainers">' +
      '<div class="weekend-col-header">🔥 今週の値上がりTOP3（1週間比）</div>' +
      '<ul class="weekend-rank-list">' +
      buildRows(gainers, true) +
      "</ul>" +
      "</div>" +
      '<div class="weekend-col col-losers">' +
      '<div class="weekend-col-header">🏷️ 今週の値下がりTOP3（1週間比）</div>' +
      '<ul class="weekend-rank-list">' +
      buildRows(losers, false) +
      "</ul>" +
      "</div>" +
      "</div>"
    );
  }

  function renderNewsList(flyer, itemMap) {
    const newsList = Array.isArray(flyer.news_feed) ? flyer.news_feed.slice(0, 5) : [];
    if (newsList.length === 0) {
      return (
        '<div class="flyer-news-box">' +
        '<h4 class="flyer-news-title">🗞️ 関連経済ニュース</h4>' +
        '<p style="margin:0;font-size:0.8rem;color:#6B7280;">現在紐づけられたニュース見出しはありません。上のランキングカードをクリックすると詳細グラフが開きます。</p>' +
        "</div>"
      );
    }

    const itemsHtml = newsList
      .map(function (art) {
        const relIds = Array.isArray(art.related_item_ids) ? art.related_item_ids : [];
        const chipsHtml = relIds
          .map(function (id) {
            const it = itemMap[id];
            const label = it ? it.short_name : id;
            return (
              '<button type="button" class="flyer-item-chip" data-flyer-jump-id="' +
              id +
              '">📦 ' +
              label +
              "の棚へ</button>"
            );
          })
          .join("");

        return (
          '<li class="flyer-news-item">' +
          '<a class="flyer-news-link" href="' +
          art.link +
          '" target="_blank" rel="noopener noreferrer">' +
          art.title +
          "</a>" +
          '<div class="flyer-news-meta">' +
          "<span>" +
          (art.source || "経済ニュース") +
          "</span>" +
          "<span>・" +
          (art.published || "") +
          "</span>" +
          chipsHtml +
          "</div>" +
          "</li>"
        );
      })
      .join("");

    return (
      '<div class="flyer-news-box">' +
      '<h4 class="flyer-news-title">🗞️ 市況連動ニュースピックアップ（タグ押下で該当商品の棚へ）</h4>' +
      '<ul class="flyer-news-list">' +
      itemsHtml +
      "</ul>" +
      "</div>"
    );
  }

  function render() {
    const container = document.getElementById("flyer-content");
    if (!container) return;

    const itemMap = getItemMap(cachedItems);
    const flyer =
      cachedFlyer && (Array.isArray(cachedFlyer.daily_top3) && cachedFlyer.daily_top3.length > 0)
        ? cachedFlyer
        : buildFallbackFlyerFromMarket(cachedItems);

    const autoWeekend =
      typeof flyer.is_weekend_mode === "boolean" ? flyer.is_weekend_mode : isWeekendToday();
    const showWeekend =
      currentMode === "weekend" ? true : currentMode === "daily" ? false : autoWeekend;

    // ヘッダーに切替タブを配置
    const headerEl = document.querySelector("#flyer-section .flyer-header");
    if (headerEl) {
      headerEl.innerHTML =
        '<div class="flyer-header-left">' +
        '<span class="corner-badge">📰 折り込みチラシ</span>' +
        '<h2 id="flyer-heading">' +
        (showWeekend ? "週末特別号！今週の市況振り返りチラシ" : "本日の注目市況チラシ＆関連ニュース") +
        "</h2>" +
        "</div>" +
        '<div class="flyer-mode-tabs" role="group" aria-label="チラシ表示切替">' +
        '<button type="button" class="flyer-mode-btn ' +
        (!showWeekend ? "active" : "") +
        '" data-flyer-mode="daily">平日・本日TOP3</button>' +
        '<button type="button" class="flyer-mode-btn ' +
        (showWeekend ? "active" : "") +
        '" data-flyer-mode="weekend">週末・週間振り返り</button>' +
        "</div>";
    }

    const mastheadClass = showWeekend ? "flyer-masthead is-weekend" : "flyer-masthead";
    const mastheadTitle = showWeekend
      ? "🎉 週末まとめ売り出し！1週間の値上がり・値下がり総決算"
      : "📢 本日の特売＆急騰速報！前日比変動TOP3";
    const stampText = showWeekend ? "WEEKEND REVIEW" : "DAILY SPECIAL";

    const mainGridHtml = showWeekend
      ? renderWeekendSection(flyer, itemMap)
      : renderDailySection(flyer, itemMap);
    const newsHtml = renderNewsList(flyer, itemMap);

    container.innerHTML =
      '<div class="flyer-sheet">' +
      '<div class="' +
      mastheadClass +
      '">' +
      '<h3 class="flyer-masthead-title"><span class="flyer-masthead-stamp">' +
      stampText +
      "</span>" +
      mastheadTitle +
      "</h3>" +
      '<span class="flyer-masthead-date">発行: ' +
      (flyer.updated_at || "") +
      "</span>" +
      "</div>" +
      mainGridHtml +
      newsHtml +
      "</div>";
  }

  function bindEvents() {
    const section = document.getElementById("flyer-section");
    if (!section) return;

    section.addEventListener("click", function (e) {
      const modeBtn = e.target.closest("[data-flyer-mode]");
      if (modeBtn) {
        currentMode = modeBtn.getAttribute("data-flyer-mode") || "auto";
        render();
        return;
      }

      const jumpTarget = e.target.closest("[data-flyer-jump-id]");
      if (jumpTarget) {
        const itemId = jumpTarget.getAttribute("data-flyer-jump-id");
        if (itemId && window.DetailModal) {
          window.DetailModal.open(itemId, currentCurrency, false);
        }
      }
    });

    section.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        const jumpTarget = e.target.closest("[data-flyer-jump-id]");
        if (jumpTarget) {
          e.preventDefault();
          const itemId = jumpTarget.getAttribute("data-flyer-jump-id");
          if (itemId && window.DetailModal) {
            window.DetailModal.open(itemId, currentCurrency, false);
          }
        }
      }
    });
  }

  function init(flyerData, marketItems, currency) {
    cachedFlyer = flyerData || null;
    cachedItems = Array.isArray(marketItems) ? marketItems : [];
    if (currency) currentCurrency = currency;
    bindEvents();
    render();
  }

  function setCurrency(currency) {
    currentCurrency = currency || "jpy";
    render();
  }

  return {
    init: init,
    setCurrency: setCurrency,
    render: render
  };
})();
