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
    badgeFilter: "all",
    searchQuery: ""
  };

  let marketData = null;
  let flyerData = null;
  let quizMasterData = null;

  /**
   * market.json を非同期取得し、ローカル(file://)等で失敗時は window.MARKET_DATA へフォールバック
   */
  async function loadMarketData() {
    try {
      const response = await fetch("data/market.json", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("HTTP status " + response.status);
      }
      const json = await response.json();
      if (json && Array.isArray(json.items)) {
        return json;
      }
      throw new Error("Invalid market.json format");
    } catch (err) {
      if (window.MARKET_DATA && Array.isArray(window.MARKET_DATA.items)) {
        return window.MARKET_DATA;
      }
      throw err;
    }
  }

  /**
   * flyer.json を非同期取得し、失敗時は window.FLYER_DATA へフォールバック
   */
  async function loadFlyerData() {
    try {
      const response = await fetch("data/flyer.json", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("HTTP status " + response.status);
      }
      return await response.json();
    } catch (err) {
      return window.FLYER_DATA || null;
    }
  }

  /**
   * quiz_master.json を非同期取得し、失敗時は window.QUIZ_MASTER_DATA へフォールバック
   */
  async function loadQuizMasterData() {
    try {
      const response = await fetch("data/quiz_master.json", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("HTTP status " + response.status);
      }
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

    if (updatedAtEl && meta.updated_at) {
      updatedAtEl.textContent = meta.updated_at;
    }
    if (usdjpyEl && meta.usdjpy_latest) {
      usdjpyEl.textContent = Number(meta.usdjpy_latest).toFixed(2) + " 円/ドル";
    }

    const anyClosed = Array.isArray(items) && items.some(function (it) {
      return it.is_market_closed;
    });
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

  function refreshView() {
    if (!marketData || !Array.isArray(marketData.items)) return;
    window.ShelfRenderer.renderAll(marketData.items, appState);
    if (window.FlyerBoard) {
      window.FlyerBoard.setCurrency(appState.currency);
    }
  }

  function bindControls() {
    // 店舗切替タブ
    document.querySelectorAll(".store-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const store = btn.getAttribute("data-store");
        if (!store) return;
        appState.store = store;

        document.querySelectorAll(".store-tab").forEach(function (b) {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });
        refreshView();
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

    // バッジ絞り込み
    document.querySelectorAll("[data-badge-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        appState.badgeFilter = btn.getAttribute("data-badge-filter") || "all";
        document.querySelectorAll("[data-badge-filter]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        refreshView();
      });
    });

    // 検索入力
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        appState.searchQuery = searchInput.value;
        refreshView();
      });
    }

    // 商品カードクリック＆キーボード操作（イベント委譲）
    document.addEventListener("click", function (e) {
      const card = e.target.closest(".product-card");
      if (card) {
        const itemId = card.getAttribute("data-item-id");
        if (itemId) {
          window.DetailModal.open(itemId, appState.currency, false);
        }
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest(".product-card");
        if (card) {
          e.preventDefault();
          const itemId = card.getAttribute("data-item-id");
          if (itemId) {
            window.DetailModal.open(itemId, appState.currency, false);
          }
        }
      }
    });
  }

  async function init() {
    window.DetailModal.initEvents();
    bindControls();

    try {
      const results = await Promise.all([
        loadMarketData(),
        loadFlyerData(),
        loadQuizMasterData()
      ]);
      marketData = results[0];
      flyerData = results[1];
      quizMasterData = results[2];

      window.DetailModal.setItemsCatalog(marketData.items);
      updateHeaderMeta(marketData.meta || {}, marketData.items);

      if (window.FlyerBoard) {
        window.FlyerBoard.init(flyerData, marketData.items, appState.currency);
      }
      if (window.QuizEngine) {
        window.QuizEngine.init(quizMasterData, marketData.items);
      }

      refreshView();
    } catch (err) {
      console.error("市況データの読み込みに失敗しました:", err);
      const shelf = document.getElementById("shelf-container");
      if (shelf) {
        shelf.innerHTML =
          '<div class="empty-shelf-message">' +
          "<h3>データの読み込みに失敗しました</h3>" +
          "<p>data/market.json または data/market_data.js が正しく配置されているか確認してください。</p>" +
          "</div>";
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
