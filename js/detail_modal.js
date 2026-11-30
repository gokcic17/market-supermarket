/**
 * detail_modal.js
 * 商品詳細モーダル・SVGグラフ制御・波及マップ連続遷移モジュール
 */

window.DetailModal = (function () {
  "use strict";

  const STORE_NAMES = {
    supermarket: "スーパー本館",
    specialty_materials: "資材専門店",
    specialty_energy: "エネルギー専門店",
    specialty_food: "食料専門店"
  };

  let allItemsMap = {};
  let currentItem = null;
  let navHistory = [];
  let modalState = {
    period: "1y",
    currency: "jpy",
    showMA: true
  };

  function setItemsCatalog(items) {
    allItemsMap = {};
    if (Array.isArray(items)) {
      items.forEach(function (it) {
        allItemsMap[it.id] = it;
      });
    }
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

    // 期間ボタンのactive同期
    document.querySelectorAll(".chart-tab-btn").forEach(function (btn) {
      const p = btn.getAttribute("data-chart-period");
      btn.classList.toggle("active", p === modalState.period);
    });

    // 移動平均線トグル同期
    const maBtn = document.getElementById("modal-ma-toggle");
    if (maBtn) {
      maBtn.classList.toggle("active", modalState.showMA);
      maBtn.setAttribute("aria-pressed", String(modalState.showMA));
      maBtn.textContent = modalState.showMA ? "移動平均線 ON" : "移動平均線 OFF";
    }

    // 通貨トグル同期
    const curBtn = document.getElementById("modal-currency-toggle");
    if (curBtn) {
      curBtn.classList.toggle("active", modalState.currency === "raw");
      curBtn.textContent =
        modalState.currency === "jpy"
          ? "円換算表示中 (" + currentItem.unit_label + ")"
          : "元通貨表示中 (" + currentItem.raw_unit_label + ")";
    }
  }

  function renderModalContent(item) {
    currentItem = item;

    // 戻るボタン表示制御
    const backBtn = document.getElementById("modal-back-btn");
    if (navHistory.length > 0) {
      const prevId = navHistory[navHistory.length - 1];
      const prevItem = allItemsMap[prevId];
      backBtn.hidden = false;
      backBtn.textContent = "← " + (prevItem ? prevItem.short_name : "前の商品") + "に戻る";
    } else {
      backBtn.hidden = true;
    }

    // パンくずタグ
    const breadcrumbs = document.getElementById("modal-breadcrumbs");
    const storeLabel = STORE_NAMES[item.store] || item.store;
    breadcrumbs.innerHTML =
      '<span class="crumb-tag">' +
      storeLabel +
      "</span>" +
      '<span class="crumb-tag">' +
      item.floor +
      "フロア</span>" +
      '<span class="crumb-tag">' +
      item.category +
      "</span>";

    // 基本タイトル・重要度・シール
    document.getElementById("modal-ticker").textContent = "CODE: " + item.ticker;
    const stars = "★".repeat(item.importance || 3) + "☆".repeat(Math.max(0, 5 - (item.importance || 3)));
    document.getElementById("modal-importance").textContent = "重要度 " + stars;
    document.getElementById("modal-item-name").textContent = item.name;
    document.getElementById("modal-pop-comment").textContent = "💬 店員メモ：" + (item.badge ? item.badge.pop_comment : "");

    const seal = document.getElementById("modal-badge-seal");
    const badgeType = item.badge ? item.badge.type : "normal";
    seal.className = "pop-seal modal-pop-seal seal-" + badgeType;
    seal.textContent = item.badge ? item.badge.label : "安定価格";

    // 価格表示
    const closedText = item.is_market_closed ? "（直近営業日データ）" : "";
    document.getElementById("modal-price-date").textContent = item.latest_date + " 時点" + closedText;
    document.getElementById("modal-price-jpy").textContent =
      window.SvgChart.formatNumber(item.price_jpy) + " " + item.unit_label;

    if (item.currency === "JPY") {
      document.getElementById("modal-price-raw").textContent = "国内市場指標（円建て）";
    } else {
      document.getElementById("modal-price-raw").textContent =
        "元市場価格: " + window.SvgChart.formatNumber(item.price_raw) + " " + item.raw_unit_label;
    }

    // 4期間騰落率グリッド
    const changesGrid = document.getElementById("modal-changes-grid");
    const periods = [
      { key: "1d", label: "前営業日比" },
      { key: "1w", label: "1週間比" },
      { key: "1m", label: "1ヶ月比" },
      { key: "1y", label: "1年前比" }
    ];
    changesGrid.innerHTML = periods
      .map(function (p) {
        const val = item.change_pct ? item.change_pct[p.key] : 0;
        const cls = getChangeClass(val);
        return (
          '<div class="period-change-card">' +
          '<span class="period-change-label">' +
          p.label +
          "</span>" +
          '<span class="period-change-val ' +
          cls +
          '">' +
          formatChange(val) +
          "</span>" +
          "</div>"
        );
      })
      .join("");

    // 1年レンジバー
    const stats1y = item.stats_1y || { min_jpy: item.price_jpy, max_jpy: item.price_jpy, range_pos: 0.5 };
    document.getElementById("modal-min-1y").textContent =
      window.SvgChart.formatNumber(stats1y.min_jpy) + " " + item.unit_label;
    document.getElementById("modal-max-1y").textContent =
      window.SvgChart.formatNumber(stats1y.max_jpy) + " " + item.unit_label;
    const posPct = Math.max(4, Math.min(96, (stats1y.range_pos || 0.5) * 100));
    document.getElementById("modal-range-pin").style.left = posPct.toFixed(1) + "%";

    // 解説・経済的意義
    document.getElementById("modal-summary-text").textContent = item.summary || "";
    document.getElementById("modal-why-text").textContent = item.why_important || "";

    // 波及マップ（関連商品リンク）
    const rippleContainer = document.getElementById("modal-ripple-list");
    const rippleIds = Array.isArray(item.ripple_to) ? item.ripple_to : [];
    const linkedItems = rippleIds
      .map(function (id) {
        return allItemsMap[id];
      })
      .filter(Boolean);

    if (linkedItems.length === 0) {
      rippleContainer.innerHTML = '<span style="font-size:0.84rem;color:#6B7280;">関連品目データはありません</span>';
    } else {
      rippleContainer.innerHTML = linkedItems
        .map(function (rel) {
          const c1d = rel.change_pct ? rel.change_pct["1d"] : 0;
          const cls = getChangeClass(c1d);
          return (
            '<button type="button" class="ripple-link-btn" data-ripple-id="' +
            rel.id +
            '">' +
            '<span class="ripple-floor-pill">' +
            rel.floor +
            "</span>" +
            "<span>" +
            rel.short_name +
            "</span>" +
            '<span class="ripple-change-tag ' +
            cls +
            '">' +
            formatChange(c1d) +
            "</span>" +
            "</button>"
          );
        })
        .join("");
    }

    // グラフ描画
    renderChart();
  }

  function open(itemId, defaultCurrency, isSubNavigation) {
    const item = allItemsMap[itemId];
    if (!item) return;

    if (isSubNavigation && currentItem) {
      navHistory.push(currentItem.id);
    } else {
      navHistory = [];
      if (defaultCurrency) {
        modalState.currency = defaultCurrency;
      }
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

    if (closeBtn) {
      closeBtn.addEventListener("click", close);
    }

    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) {
          close();
        }
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        if (navHistory.length === 0) return;
        const prevId = navHistory.pop();
        const prevItem = allItemsMap[prevId];
        if (prevItem) {
          renderModalContent(prevItem);
        }
      });
    }

    // グラフ期間切替
    document.querySelectorAll(".chart-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        modalState.period = btn.getAttribute("data-chart-period") || "1y";
        renderChart();
      });
    });

    // 移動平均線トグル
    const maToggle = document.getElementById("modal-ma-toggle");
    if (maToggle) {
      maToggle.addEventListener("click", function () {
        modalState.showMA = !modalState.showMA;
        renderChart();
      });
    }

    // 通貨表示トグル
    const curToggle = document.getElementById("modal-currency-toggle");
    if (curToggle) {
      curToggle.addEventListener("click", function () {
        modalState.currency = modalState.currency === "jpy" ? "raw" : "jpy";
        renderChart();
      });
    }

    // 波及マップ関連商品クリック（イベント委譲）
    const rippleList = document.getElementById("modal-ripple-list");
    if (rippleList) {
      rippleList.addEventListener("click", function (e) {
        const btn = e.target.closest(".ripple-link-btn");
        if (!btn) return;
        const targetId = btn.getAttribute("data-ripple-id");
        if (targetId) {
          open(targetId, modalState.currency, true);
        }
      });
    }

    // Escキーでモーダルを閉じる
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal && !modal.hidden) {
        close();
      }
    });
  }

  return {
    setItemsCatalog: setItemsCatalog,
    open: open,
    close: close,
    initEvents: initEvents
  };
})();
