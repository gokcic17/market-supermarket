/**
 * main.js
 * アプリケーション初期化・データロード（JSON fetch + ローカルJSフォールバック）・状態一元管理
 */

(function () {
  "use strict";

  const appState = {
    store: "supermarket",
    floor: "all",
    timeframe: "1d",
    currency: "jpy",
    listScope: "all",
    listFilter: "all",
    listSearch: ""
  };

  let marketData = null;
  let quizMasterData = null;

  async function loadMarketData() {
    try {
      const response = await fetch("data/market.json", { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const json = await response.json();
      if (json && Array.isArray(json.items)) return json;
      throw new Error("Invalid market.json");
    } catch (err) {
      if (window.MARKET_DATA && Array.isArray(window.MARKET_DATA.items)) {
        return window.MARKET_DATA;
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

  function updateHeaderMeta(meta, items) {
    const updatedAtEl = document.getElementById("meta-updated-at");
    const usdjpyEl = document.getElementById("meta-usdjpy");
    const statusPill = document.getElementById("market-status-pill");
    const statusText = document.getElementById("market-status-text");

    if (updatedAtEl && meta.updated_at) updatedAtEl.textContent = meta.updated_at;
    if (usdjpyEl && meta.usdjpy_latest) usdjpyEl.textContent = Number(meta.usdjpy_latest).toFixed(2) + " 円/ドル";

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

  function switchStore(storeId) {
    appState.store = storeId;
    document.querySelectorAll(".store-tab").forEach(function (b) {
      const isActive = b.getAttribute("data-store") === storeId;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-selected", String(isActive));
    });
    refreshView();
  }

  function refreshView() {
    if (!marketData || !Array.isArray(marketData.items)) return;
    window.FloorMapRenderer.renderAll(marketData.items, appState);
  }

  function bindControls() {
    // 店舗切替タブ
    document.querySelectorAll(".store-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const store = btn.getAttribute("data-store");
        if (store) switchStore(store);
      });
    });

    // フロア切替
    document.querySelectorAll("[data-floor]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.floor = btn.getAttribute("data-floor") || "all";
        document.querySelectorAll("[data-floor]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    // 時間軸切替
    document.querySelectorAll("[data-timeframe]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.timeframe = btn.getAttribute("data-timeframe") || "1d";
        document.querySelectorAll("[data-timeframe]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    // 通貨表示切替
    document.querySelectorAll("[data-currency]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.currency = btn.getAttribute("data-currency") || "jpy";
        document.querySelectorAll("[data-currency]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    // 全品目リスト範囲切替
    document.querySelectorAll("[data-list-scope]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.listScope = btn.getAttribute("data-list-scope") || "all";
        document.querySelectorAll("[data-list-scope]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    // 全品目リスト騰落フィルタ
    document.querySelectorAll("[data-list-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.listFilter = btn.getAttribute("data-list-filter") || "all";
        document.querySelectorAll("[data-list-filter]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    // 全品目リスト検索
    const searchInput = document.getElementById("catalog-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        appState.listSearch = searchInput.value;
        refreshView();
      });
    }

    // 見取り図ブロック・目録行・テナント入口クリック（イベント委譲）
    document.addEventListener("click", function (e) {
      const tenantBtn = e.target.closest("[data-jump-store]");
      if (tenantBtn) {
        const targetStore = tenantBtn.getAttribute("data-jump-store");
        if (targetStore) switchStore(targetStore);
        return;
      }

      const itemTrigger = e.target.closest("[data-item-id]");
      if (itemTrigger) {
        const itemId = itemTrigger.getAttribute("data-item-id");
        if (itemId) window.DetailModal.open(itemId, appState.currency, false);
      }
    });
  }

  async function init() {
    window.DetailModal.initEvents();
    bindControls();

    try {
      const results = await Promise.all([loadMarketData(), loadQuizMasterData()]);
      marketData = results[0];
      quizMasterData = results[1];

      window.DetailModal.setItemsCatalog(marketData.items);
      updateHeaderMeta(marketData.meta || {}, marketData.items);

      if (window.QuizEngine) {
        window.QuizEngine.init(quizMasterData, marketData.items);
      }

      refreshView();
    } catch (err) {
      console.error("データ読み込みエラー:", err);
      const bp = document.getElementById("store-blueprint");
      if (bp) {
        bp.innerHTML = '<div style="padding:24px;text-align:center;color:#B91C1C;font-weight:800;">データの読み込みに失敗しました。data/market.json または data/market_data.js の配置を確認してください。</div>';
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
