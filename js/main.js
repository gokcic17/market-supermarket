/**
 * main.js
 * アプリケーション初期化・500品目サマリロード・9専門館切替＆スワイプ制御・乖離検証ステータス表示
 */

(function () {
  "use strict";

  const HALL_ORDER = [
    "main_35",
    "hall_commodities",
    "hall_global_macro",
    "hall_materials",
    "hall_logistics_energy",
    "hall_finance_re",
    "hall_tech_auto",
    "hall_food_life",
    "hall_prime_complement"
  ];

  const appState = {
    viewTab: "map",
    hall: "main_35",
    floor: "all",
    timeframe: "1d",
    currency: "jpy",
    listScope: "all",
    listFilter: "all",
    listSearch: ""
  };

  let marketSummaryData = null;
  let quizMasterData = null;

  async function loadMarketSummaryData() {
    try {
      const response = await fetch("data/market_summary.json", { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const json = await response.json();
      if (json && Array.isArray(json.items)) return json;
      throw new Error("Invalid market_summary.json");
    } catch (err) {
      if (window.MARKET_SUMMARY_DATA && Array.isArray(window.MARKET_SUMMARY_DATA.items)) {
        return window.MARKET_SUMMARY_DATA;
      }
      throw err;
    }
  }

  async function loadQuizMasterData() {
    try {
      const response = await fetch("data/quiz_master.json", { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      return await response.json();
    } catch (err) {
      return window.QUIZ_MASTER_DATA || { questions: [] };
    }
  }

  function updateMascotCommentary(items) {
    const svgBox = document.getElementById("header-mascot-svg");
    const textBox = document.getElementById("header-mascot-text");
    if (!svgBox || !textBox || !Array.isArray(items) || items.length === 0) return;

    const tf = appState.timeframe;
    const cleanItems = items.filter(function (it) {
      return !(it.checks && (it.checks.is_stale || it.checks.is_spike));
    });
    const pool = cleanItems.length > 0 ? cleanItems : items;
    const sorted = pool.slice().sort(function (a, b) {
      return Math.abs((b.change_pct && b.change_pct[tf]) || 0) - Math.abs((a.change_pct && a.change_pct[tf]) || 0);
    });
    const topMover = sorted[0];
    const pct = (topMover.change_pct && topMover.change_pct[tf]) || 0;
    const sign = pct > 0 ? "+" : "";

    let mood = "greet";
    let msg = "全500品目を9専門館に陳列中！左右スワイプでも移動できるペン♪";

    if (pct >= 2.0) {
      mood = "shock";
      msg = "高騰警報！「" + topMover.short_name + "」が " + sign + pct.toFixed(2) + "% 急上昇中ペン！";
    } else if (pct <= -2.0) {
      mood = "happy";
      msg = "大特価！「" + topMover.short_name + "」が " + pct.toFixed(2) + "% お買い得水準だペン！";
    } else {
      mood = "greet";
      msg = "注目は「" + topMover.short_name + "（" + sign + pct.toFixed(2) + "%）」！図鑑もスワイプでめくれるペン♪";
    }

    if (window.ShikyoMascot) {
      svgBox.innerHTML = window.ShikyoMascot.getSvg(mood, 50);
    }
    textBox.textContent = msg;
  }

  function updateHeaderMeta(meta, items) {
    const updatedAtEl = document.getElementById("meta-updated-at");
    const usdjpyEl = document.getElementById("meta-usdjpy");
    const healthEl = document.getElementById("meta-health-text");
    const statusPill = document.getElementById("market-status-pill");
    const statusText = document.getElementById("market-status-text");

    if (updatedAtEl && meta.updated_at) updatedAtEl.textContent = meta.updated_at;
    if (usdjpyEl && meta.usdjpy_latest) usdjpyEl.textContent = Number(meta.usdjpy_latest).toFixed(2) + " 円/ドル";

    if (healthEl && meta.health) {
      healthEl.textContent =
        "正常 " + (meta.success_count || items.length) + "/" + (meta.total_items || items.length) +
        "（為替逆転 " + (meta.health.fx_inverted_count || 0) + "件）";
    }

    const anyClosed = Array.isArray(items) && items.some(function (it) { return it.is_market_closed; });
    const modeLabel = meta.mode === "sample" ? "【サンプル営業中】" : "";

    if (statusPill && statusText) {
      if (anyClosed) {
        statusPill.classList.add("is-closed");
        statusText.textContent = modeLabel + "休場日（直近営業日 " + (meta.latest_business_date || "") + " 基準）";
      } else {
        statusPill.classList.remove("is-closed");
        statusText.textContent = modeLabel + "営業中（基準日 " + (meta.latest_business_date || "") + "）";
      }
    }
  }

  function switchViewTab(tabId) {
    appState.viewTab = tabId;
    document.querySelectorAll(".view-tab-btn").forEach(function (btn) {
      const isActive = btn.getAttribute("data-view-tab") === tabId;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    const mapPanel = document.getElementById("view-panel-map");
    const listPanel = document.getElementById("view-panel-list");
    if (mapPanel) mapPanel.hidden = (tabId !== "map");
    if (listPanel) listPanel.hidden = (tabId !== "list");
    refreshView();
  }

  function switchHall(hallId) {
    if (HALL_ORDER.indexOf(hallId) === -1) return;
    appState.hall = hallId;

    let activeBtn = null;
    document.querySelectorAll(".hall-tab").forEach(function (b) {
      const isActive = b.getAttribute("data-hall") === hallId;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-selected", String(isActive));
      if (isActive) activeBtn = b;
    });

    if (activeBtn && activeBtn.scrollIntoView) {
      activeBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }

    refreshView();
  }

  function stepHall(delta) {
    const idx = HALL_ORDER.indexOf(appState.hall);
    const nextIdx = (idx + delta + HALL_ORDER.length) % HALL_ORDER.length;
    switchHall(HALL_ORDER[nextIdx]);
  }

  function refreshView() {
    if (!marketSummaryData || !Array.isArray(marketSummaryData.items)) return;
    window.FloorMapRenderer.renderAll(
      marketSummaryData.items,
      marketSummaryData.dynamic_proxies || {},
      appState
    );
    updateMascotCommentary(marketSummaryData.items);
  }

  function bindMapSwipeGesture() {
    const mapZone = document.getElementById("store-blueprint");
    if (!mapZone) return;

    let startX = 0;
    let startY = 0;

    mapZone.addEventListener("touchstart", function (e) {
      if (!e.touches || e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });

    mapZone.addEventListener("touchend", function (e) {
      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      // 縦スクロール誤爆を防ぐため、横移動量が縦移動量の1.4倍以上かつ60px以上のときのみ隣館へ移動
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) {
          stepHall(1);  // 左スワイプで次の館へ
        } else {
          stepHall(-1); // 右スワイプで前の館へ
        }
      }
    }, { passive: true });
  }

  function bindControls() {
    document.querySelectorAll(".view-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const tabId = btn.getAttribute("data-view-tab");
        if (tabId) switchViewTab(tabId);
      });
    });

    document.querySelectorAll(".hall-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const hall = btn.getAttribute("data-hall");
        if (hall) switchHall(hall);
      });
    });

    const prevHallBtn = document.getElementById("prev-hall-btn");
    const nextHallBtn = document.getElementById("next-hall-btn");
    if (prevHallBtn) prevHallBtn.addEventListener("click", function () { stepHall(-1); });
    if (nextHallBtn) nextHallBtn.addEventListener("click", function () { stepHall(1); });

    document.querySelectorAll("[data-floor]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.floor = btn.getAttribute("data-floor") || "all";
        document.querySelectorAll("[data-floor]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    document.querySelectorAll("[data-timeframe]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.timeframe = btn.getAttribute("data-timeframe") || "1d";
        document.querySelectorAll("[data-timeframe]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    document.querySelectorAll("[data-currency]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.currency = btn.getAttribute("data-currency") || "jpy";
        document.querySelectorAll("[data-currency]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    document.querySelectorAll("[data-list-scope]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.listScope = btn.getAttribute("data-list-scope") || "all";
        document.querySelectorAll("[data-list-scope]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    document.querySelectorAll("[data-list-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.listFilter = btn.getAttribute("data-list-filter") || "all";
        document.querySelectorAll("[data-list-filter]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    const searchInput = document.getElementById("catalog-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        appState.listSearch = searchInput.value;
        refreshView();
      });
    }

    document.addEventListener("click", function (e) {
      if (e.target.closest("#jump-to-quiz-btn")) {
        const quizEl = document.getElementById("quiz-section");
        if (quizEl) quizEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      const jumpHallBtn = e.target.closest("[data-jump-hall]");
      if (jumpHallBtn) {
        const targetHall = jumpHallBtn.getAttribute("data-jump-hall");
        if (targetHall) switchHall(targetHall);
        return;
      }

      const itemTrigger = e.target.closest("[data-item-id]");
      if (itemTrigger) {
        const itemId = itemTrigger.getAttribute("data-item-id");
        if (itemId) window.DetailModal.open(itemId, appState.currency, false);
      }
    });

    bindMapSwipeGesture();
  }

  async function init() {
    window.DetailModal.initEvents();
    bindControls();

    try {
      const results = await Promise.all([loadMarketSummaryData(), loadQuizMasterData()]);
      marketSummaryData = results[0];
      quizMasterData = results[1];

      window.DetailModal.setCatalogData(
        marketSummaryData.items,
        marketSummaryData.dynamic_proxies || {}
      );
      updateHeaderMeta(marketSummaryData.meta || {}, marketSummaryData.items);

      if (window.QuizEngine) {
        window.QuizEngine.init(quizMasterData, marketSummaryData.items);
      }

      refreshView();
    } catch (err) {
      console.error("データ読み込みエラー:", err);
      const bp = document.getElementById("store-blueprint");
      if (bp) {
        bp.innerHTML = '<div style="padding:24px;text-align:center;color:#B91C1C;font-weight:800;">データの読み込みに失敗しました。data/market_summary.json または data/market_summary_data.js の配置を確認してください。</div>';
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
