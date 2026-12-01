/**
 * detail_modal.js
 * 商品詳細図鑑モーダル（SVGグラフ・一般的上昇/下落要因・利害関係・歴史・Wikipedia・波及マップ）
 */

window.DetailModal = (function () {
  "use strict";

  const ZONE_NAMES = {
    base_energy: "為替・エネルギー基幹棚",
    metal_materials: "金属・建材・実物資産棚",
    food_agro: "穀物・食料原料棚",
    jp_macro_finance: "日本株・金利・商社島",
    jp_infra_material: "国内鉄鋼・建設・物流棚",
    jp_life_tech: "国内電力・食品・半導体棚"
  };

  let allItemsMap = {};
  let currentItem = null;
  let navHistory = [];
  let modalState = { period: "1y", currency: "jpy", showMA: true };

  function setItemsCatalog(items) {
    allItemsMap = {};
    if (Array.isArray(items)) {
      items.forEach(function (it) { allItemsMap[it.id] = it; });
    }
  }

  function highlightKeywords(text) {
    if (!text) return "";
    let escaped = String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // 重要キーワードや専門用語を視覚装飾（シンタックスハイライト風）
    escaped = escaped.replace(/(『[^』]+』|「[^」]+」)/g, '<span class="kw-term">$1</span>');
    escaped = escaped.replace(/(円安|利上げ|減産|高騰|上昇|インフレ|逼迫|干ばつ|霜害|ストライキ)/g, '<span class="kw-up">$1</span>');
    escaped = escaped.replace(/(円高|利下げ|増産|下落|デフレ|豊作|過剰|鈍化)/g, '<span class="kw-down">$1</span>');
    escaped = escaped.replace(/(OPECプラス|FRB|ECB|日銀|LNG|WTI|TOPIX|J-REIT|NYMEX|CBOT|EV|AI)/g, '<code class="kw-code">$1</code>');
    return escaped;
  }

  function formatChange(pct) {
    if (pct === null || pct === undefined || isNaN(pct)) return "0.00%";
    const sign = pct > 0 ? "+" : "";
    return sign + pct.toFixed(2) + "%";
  }

  function getChangeClass(pct) {
    if (pct > 0.05) return "is-up";
    if (pct < -0.05) return "is-down";
    return "is-flat";
  }

  function renderChart() {
    if (!currentItem) return;
    const container = document.getElementById("svg-chart-container");
    window.SvgChart.render(container, currentItem.history, {
      period: modalState.period,
      currency: modalState.currency,
      unitLabel: currentItem.unit_label,
      rawUnitLabel: currentItem.raw_unit_label,
      showMA: modalState.showMA
    });

    document.querySelectorAll(".chart-tab-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-chart-period") === modalState.period);
    });

    const maBtn = document.getElementById("modal-ma-toggle");
    if (maBtn) {
      maBtn.classList.toggle("active", modalState.showMA);
      maBtn.setAttribute("aria-pressed", String(modalState.showMA));
      maBtn.textContent = modalState.showMA ? "移動平均線 ON" : "移動平均線 OFF";
    }

    const curBtn = document.getElementById("modal-currency-toggle");
    if (curBtn) {
      curBtn.classList.toggle("active", modalState.currency === "raw");
      curBtn.textContent = modalState.currency === "jpy"
        ? "円換算表示中 (" + currentItem.unit_label + ")"
        : "元通貨表示中 (" + currentItem.raw_unit_label + ")";
    }
  }

  function renderModalContent(item) {
    currentItem = item;

    const backBtn = document.getElementById("modal-back-btn");
    if (navHistory.length > 0) {
      const prevItem = allItemsMap[navHistory[navHistory.length - 1]];
      backBtn.hidden = false;
      backBtn.textContent = "← " + (prevItem ? prevItem.short_name : "前の商品") + "に戻る";
    } else {
      backBtn.hidden = true;
    }

    const breadcrumbs = document.getElementById("modal-breadcrumbs");
    breadcrumbs.innerHTML =
      '<span class="crumb-tag">' + item.floor + "フロア</span>" +
      '<span class="crumb-tag">' + (ZONE_NAMES[item.zone] || item.category) + "</span>" +
      '<span class="crumb-tag">' + item.category + "</span>";

    document.getElementById("modal-ticker").textContent = "CODE: " + item.ticker;
    const imp = item.importance || 3;
    document.getElementById("modal-importance").textContent = "重要度 " + "★".repeat(imp) + "☆".repeat(Math.max(0, 5 - imp));

    const wikiLink = document.getElementById("modal-wiki-link");
    if (wikiLink) {
      wikiLink.href = item.wiki_url || ("https://ja.wikipedia.org/wiki/" + encodeURIComponent(item.short_name));
    }

    document.getElementById("modal-item-name").textContent = item.name;

    // 市況ちゃんの表情連動メモ
    const c1d = item.change_pct ? (item.change_pct["1d"] || 0) : 0;
    const mascotMood = c1d >= 1.5 ? "shock" : c1d <= -1.5 ? "sad" : "happy";
    const mascotSlot = document.getElementById("modal-mascot-svg");
    if (mascotSlot && window.ShikyoMascot) {
      mascotSlot.innerHTML = window.ShikyoMascot.getSvg(mascotMood, 42);
    }
    document.getElementById("modal-pop-comment").textContent =
      "市況ちゃんメモ：" + (item.badge ? item.badge.pop_comment : "");

    const seal = document.getElementById("modal-badge-seal");
    const badgeType = item.badge ? item.badge.type : "normal";
    seal.className = "pop-seal modal-pop-seal seal-" + badgeType;
    seal.textContent = item.badge ? item.badge.label : "安定価格";

    const closedText = item.is_market_closed ? "（直近営業日データ）" : "";
    document.getElementById("modal-price-date").textContent = item.latest_date + " 時点" + closedText;
    document.getElementById("modal-price-jpy").textContent =
      window.SvgChart.formatNumber(item.price_jpy) + " " + item.unit_label;

    document.getElementById("modal-price-raw").textContent =
      item.currency === "JPY"
        ? "国内市場指標（円建て）"
        : "元市場価格: " + window.SvgChart.formatNumber(item.price_raw) + " " + item.raw_unit_label;

    const changesGrid = document.getElementById("modal-changes-grid");
    const periods = [
      { key: "1d", label: "前営業日比" },
      { key: "1w", label: "1週間比" },
      { key: "1m", label: "1ヶ月比" },
      { key: "1y", label: "1年前比" }
    ];
    changesGrid.innerHTML = periods.map(function (p) {
      const val = item.change_pct ? item.change_pct[p.key] : 0;
      return (
        '<div class="period-change-card">' +
        '<span class="period-change-label">' + p.label + "</span>" +
        '<span class="period-change-val ' + getChangeClass(val) + '">' + formatChange(val) + "</span>" +
        "</div>"
      );
    }).join("");

    const stats1y = item.stats_1y || { min_jpy: item.price_jpy, max_jpy: item.price_jpy, range_pos: 0.5 };
    document.getElementById("modal-min-1y").textContent = window.SvgChart.formatNumber(stats1y.min_jpy) + " " + item.unit_label;
    document.getElementById("modal-max-1y").textContent = window.SvgChart.formatNumber(stats1y.max_jpy) + " " + item.unit_label;
    const posPct = Math.max(4, Math.min(96, (stats1y.range_pos || 0.5) * 100));
    document.getElementById("modal-range-pin").style.left = posPct.toFixed(1) + "%";

    // 基本解説（キーワード装飾付き）
    document.getElementById("modal-summary-text").innerHTML = highlightKeywords(item.summary || "");
    document.getElementById("modal-why-text").innerHTML = highlightKeywords(item.why_important || "");

    // 一般的な上昇要因・下落要因
    const upList = document.getElementById("modal-up-factors-list");
    const downList = document.getElementById("modal-down-factors-list");
    const upFactors = Array.isArray(item.up_factors) ? item.up_factors : [];
    const downFactors = Array.isArray(item.down_factors) ? item.down_factors : [];

    upList.innerHTML = upFactors.length > 0
      ? upFactors.map(function (f) { return "<li>" + highlightKeywords(f) + "</li>"; }).join("")
      : "<li>需要の増加や供給制約、円安進行などが重なると上昇しやすくなります。</li>";

    downList.innerHTML = downFactors.length > 0
      ? downFactors.map(function (f) { return "<li>" + highlightKeywords(f) + "</li>"; }).join("")
      : "<li>供給の増加や需要鈍化、円高進行などが重なると下落しやすくなります。</li>";

    const upBox = document.getElementById("modal-up-factor-box");
    const downBox = document.getElementById("modal-down-factor-box");
    if (upBox && downBox) {
      upBox.classList.toggle("is-active-direction", c1d > 0.2);
      downBox.classList.toggle("is-active-direction", c1d < -0.2);
    }

    // 利害関係（誰が喜び誰が困るか）
    const wl = item.winners_losers || {};
    document.getElementById("modal-up-happy").innerHTML = highlightKeywords(wl.up_happy || "生産者・資源保有企業など");
    document.getElementById("modal-up-sad").innerHTML = highlightKeywords(wl.up_sad || "原料調達企業・一般消費者など");
    document.getElementById("modal-down-happy").innerHTML = highlightKeywords(wl.down_happy || "調達コストが下がる企業・消費者など");
    document.getElementById("modal-down-sad").innerHTML = highlightKeywords(wl.down_sad || "生産者・在庫保有企業など");

    // 歴史ストーリー
    document.getElementById("modal-history-text").innerHTML = highlightKeywords(
      item.history_story || "世界の産業発展とともに取引規模が拡大してきた重要指標です。"
    );

    // 波及マップ
    const rippleContainer = document.getElementById("modal-ripple-list");
    const linkedItems = (Array.isArray(item.ripple_to) ? item.ripple_to : [])
      .map(function (id) { return allItemsMap[id]; })
      .filter(Boolean);

    rippleContainer.innerHTML = linkedItems.length === 0
      ? '<span style="font-size:0.82rem;color:#6B7280;">関連品目データはありません</span>'
      : linkedItems.map(function (rel) {
          const r1d = rel.change_pct ? rel.change_pct["1d"] : 0;
          return (
            '<button type="button" class="ripple-link-btn" data-ripple-id="' + rel.id + '">' +
            '<span class="ripple-floor-pill">' + rel.floor + "</span>" +
            "<span>" + rel.short_name + "</span>" +
            '<span class="ripple-change-tag ' + getChangeClass(r1d) + '">' + formatChange(r1d) + "</span>" +
            "</button>"
          );
        }).join("");

    renderChart();
  }

  function open(itemId, defaultCurrency, isSubNavigation) {
    const item = allItemsMap[itemId];
    if (!item) return;

    if (isSubNavigation && currentItem) {
      navHistory.push(currentItem.id);
    } else {
      navHistory = [];
      if (defaultCurrency) modalState.currency = defaultCurrency;
    }

    renderModalContent(item);
    const modal = document.getElementById("detail-modal");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const scrollArea = modal.querySelector(".modal-scroll-area");
    if (scrollArea) scrollArea.scrollTop = 0;
  }

  function close() {
    const modal = document.getElementById("detail-modal");
    modal.hidden = true;
    document.body.style.overflow = "";
    currentItem = null;
    navHistory = [];
  }

  function initEvents() {
    const modal = document.getElementById("detail-modal");
    const closeBtn = document.getElementById("modal-close-btn");
    const backBtn = document.getElementById("modal-back-btn");

    if (closeBtn) closeBtn.addEventListener("click", close);
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) close();
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        if (navHistory.length === 0) return;
        const prevItem = allItemsMap[navHistory.pop()];
        if (prevItem) {
          renderModalContent(prevItem);
          const scrollArea = modal.querySelector(".modal-scroll-area");
          if (scrollArea) scrollArea.scrollTop = 0;
        }
      });
    }

    document.querySelectorAll(".chart-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        modalState.period = btn.getAttribute("data-chart-period") || "1y";
        renderChart();
      });
    });

    const maToggle = document.getElementById("modal-ma-toggle");
    if (maToggle) {
      maToggle.addEventListener("click", function () {
        modalState.showMA = !modalState.showMA;
        renderChart();
      });
    }

    const curToggle = document.getElementById("modal-currency-toggle");
    if (curToggle) {
      curToggle.addEventListener("click", function () {
        modalState.currency = modalState.currency === "jpy" ? "raw" : "jpy";
        renderChart();
      });
    }

    const rippleList = document.getElementById("modal-ripple-list");
    if (rippleList) {
      rippleList.addEventListener("click", function (e) {
        const btn = e.target.closest(".ripple-link-btn");
        if (!btn) return;
        const targetId = btn.getAttribute("data-ripple-id");
        if (targetId) open(targetId, modalState.currency, true);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal && !modal.hidden) close();
    });
  }

  return { setItemsCatalog: setItemsCatalog, open: open, close: close, initEvents: initEvents };
})();
