/**
 * main.js
 * アプリケーション初期化・500品目サマリロード・9専門館切替（PC/スマホ共通イベント委譲）＆スワイプ制御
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
    listSearch: "",
    mascotTipOffset: 0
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

  const ZONE_LABELS = {
    base_energy: { floor: "1F", label: "為替・エネルギー基幹棚", role: "すべての輸入原価・電気・物流コストの土台" },
    metal_materials: { floor: "1F", label: "金属・建材棚", role: "景気・インフラ先行指標" },
    food_agro: { floor: "1F", label: "穀物・食料棚", role: "食卓・飼料の川上原価" },
    jp_macro_finance: { floor: "2F", label: "日本株・金利・商社島", role: "日本経済全体の株価・金利・資源恩恵" },
    jp_infra_material: { floor: "2F", label: "国内鉄鋼・建設・物流島", role: "1F資材・燃料高の国内転嫁と荷動き" },
    jp_life_tech: { floor: "2F", label: "電力・元売・食品・半導体島", role: "暮らしのインフラとAI成長産業" }
  };

  function enrichSixMonthChanges(items) {
    if (!Array.isArray(items)) return;
    const bundle = window.MARKET_HISTORY_BUNDLE || {};
    items.forEach(function (it) {
      if (!it.change_pct) it.change_pct = {};
      if (typeof it.change_pct["6m"] === "number" && !isNaN(it.change_pct["6m"])) return;
      const histObj = bundle[it.id];
      const hist = histObj && Array.isArray(histObj.history) ? histObj.history : [];
      if (hist.length >= 2) {
        const latest = hist[hist.length - 1].jpy;
        const idx = Math.max(0, hist.length - 1 - 126);
        const base = hist[idx].jpy;
        it.change_pct["6m"] = base ? Number((((latest - base) / base) * 100).toFixed(2)) : 0;
      } else {
        it.change_pct["6m"] = 0;
      }
    });
  }

  function buildMain35SnapshotPayload() {
    const meta = (marketSummaryData && marketSummaryData.meta) || {};
    const allItems = (marketSummaryData && marketSummaryData.items) || [];
    const main35Items = allItems.filter(function (it) { return Boolean(it.is_main_map); });

    const byZone = {};
    Object.keys(ZONE_LABELS).forEach(function (zKey) {
      byZone[zKey] = {
        floor: ZONE_LABELS[zKey].floor,
        shelf_name: ZONE_LABELS[zKey].label,
        economic_role: ZONE_LABELS[zKey].role,
        items: []
      };
    });

    main35Items.forEach(function (it) {
      const cp = it.change_pct || {};
      const entry = {
        id: it.id,
        name: it.name,
        short_name: it.short_name,
        ticker: it.ticker,
        floor: it.floor,
        zone: it.zone,
        category: it.category,
        latest_date: it.latest_date,
        price_jpy: it.price_jpy,
        unit_label: it.unit_label,
        price_raw: it.price_raw,
        raw_unit_label: it.raw_unit_label,
        change_pct: {
          "1d": cp["1d"] !== undefined ? cp["1d"] : 0,
          "1w": cp["1w"] !== undefined ? cp["1w"] : 0,
          "1m": cp["1m"] !== undefined ? cp["1m"] : 0,
          "6m": cp["6m"] !== undefined ? cp["6m"] : 0,
          "1y": cp["1y"] !== undefined ? cp["1y"] : 0
        },
        range_1y: it.stats_1y || null,
        flags: (it.checks && it.checks.flags) || [],
        notes: (it.checks && it.checks.notes) || []
      };
      if (byZone[it.zone]) {
        byZone[it.zone].items.push(entry);
      }
    });

    return {
      schema: "market_supermarket_main35_snapshot_v1",
      exported_at: new Date().toISOString(),
      market_meta: {
        latest_business_date: meta.latest_business_date || "",
        updated_at: meta.updated_at || "",
        usdjpy_latest: meta.usdjpy_latest || null,
        mode: meta.mode || "live"
      },
      timeframes: ["1d", "1w", "1m", "6m", "1y"],
      item_count: main35Items.length,
      shelves: byZone
    };
  }

  function downloadMain35Json() {
    if (!marketSummaryData) return;
    const payload = buildMain35SnapshotPayload();
    const dateTag = (payload.market_meta.latest_business_date || "snapshot").replace(/[^0-9-]/g, "");
    const filename = "main35_5periods_" + dateTag + ".json";
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  async function copyMain35Json() {
    if (!marketSummaryData) return;
    const payload = buildMain35SnapshotPayload();
    const jsonText = JSON.stringify(payload, null, 2);
    const labelEl = document.getElementById("copy-main35-label");
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(jsonText);
      } else {
        const ta = document.createElement("textarea");
        ta.value = jsonText;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      if (labelEl) {
        labelEl.textContent = "コピー完了";
        setTimeout(function () { labelEl.textContent = "JSONコピー"; }, 1800);
      }
    } catch (err) {
      if (labelEl) {
        labelEl.textContent = "コピー失敗";
        setTimeout(function () { labelEl.textContent = "JSONコピー"; }, 1800);
      }
    }
  }

  function updateMascotCommentary(items) {
    const svgBox = document.getElementById("header-mascot-svg");
    const textBox = document.getElementById("header-mascot-text");
    const hallSvgBox = document.getElementById("hall-mascot-svg");
    const hallTextBox = document.getElementById("hall-mascot-text");

    if (!Array.isArray(items) || items.length === 0) return;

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
      if (svgBox) svgBox.innerHTML = window.ShikyoMascot.getSvg(mood, 48);
      if (hallSvgBox) hallSvgBox.innerHTML = window.ShikyoMascot.getSvg(mood, 46);
      if (hallTextBox) hallTextBox.textContent = window.ShikyoMascot.getHallGuide(appState.hall, appState.mascotTipOffset);
    }
    if (textBox) textBox.textContent = msg;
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

  function switchHall(hallId, shouldScrollToMap) {
    if (HALL_ORDER.indexOf(hallId) === -1) return;
    appState.hall = hallId;

    // リスト表示中だった場合はマップ表示へ戻す
    if (appState.viewTab !== "map") {
      appState.viewTab = "map";
      document.querySelectorAll(".view-tab-btn").forEach(function (btn) {
        const isActive = btn.getAttribute("data-view-tab") === "map";
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
      const mapPanel = document.getElementById("view-panel-map");
      const listPanel = document.getElementById("view-panel-list");
      if (mapPanel) mapPanel.hidden = false;
      if (listPanel) listPanel.hidden = true;
    }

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

    if (shouldScrollToMap) {
      const mapPanel = document.getElementById("view-panel-map");
      if (mapPanel && mapPanel.scrollIntoView) {
        mapPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  function stepHall(delta) {
    const idx = HALL_ORDER.indexOf(appState.hall);
    const nextIdx = (idx + delta + HALL_ORDER.length) % HALL_ORDER.length;
    switchHall(HALL_ORDER[nextIdx], false);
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
    // ビューポート全体（見出し〜マップ本体）で横スワイプ／ドラッグを捕捉
    const swipeTarget = document.getElementById("view-panel-map") || document.getElementById("store-blueprint");
    if (!swipeTarget) return;

    let startX = 0;
    let startY = 0;
    let tracking = false;

    const onStart = function (x, y, target) {
      // 横スクロールバー領域での操作は除外
      if (target && target.closest(".hall-tabs-scroll, input, select, textarea")) {
        tracking = false;
        return;
      }
      tracking = true;
      startX = x;
      startY = y;
    };

    const onEnd = function (x, y) {
      if (!tracking) return;
      tracking = false;
      const dx = x - startX;
      const dy = y - startY;
      // 42px以上の横移動かつ縦スクロールより明確に横方向の場合に隣館へ移動
      if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        if (dx < 0) {
          stepHall(1);
        } else {
          stepHall(-1);
        }
      }
    };

    if (window.PointerEvent) {
      swipeTarget.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        onStart(e.clientX, e.clientY, e.target);
      });
      swipeTarget.addEventListener("pointerup", function (e) {
        onEnd(e.clientX, e.clientY);
      });
      swipeTarget.addEventListener("pointercancel", function () {
        tracking = false;
      });
    } else {
      swipeTarget.addEventListener("touchstart", function (e) {
        if (!e.touches || e.touches.length !== 1) return;
        onStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
      }, { passive: true });
      swipeTarget.addEventListener("touchend", function (e) {
        if (!e.changedTouches || e.changedTouches.length !== 1) return;
        onEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }, { passive: true });
    }
  }

  function bindControls() {
    // すべてのクリック操作をdocumentレベルのイベント委譲に統一（PC/スマホ・動的再描画後も100%反応）
    document.addEventListener("click", function (e) {
      const target = e.target;
      if (!(target instanceof Element)) return;

      // 1. ビュー切替タブ
      const viewTabBtn = target.closest("[data-view-tab]");
      if (viewTabBtn) {
        const tabId = viewTabBtn.getAttribute("data-view-tab");
        if (tabId) switchViewTab(tabId);
        return;
      }

      // 2. 上部9専門館タブ
      const hallTabBtn = target.closest("[data-hall]");
      if (hallTabBtn) {
        const hall = hallTabBtn.getAttribute("data-hall");
        if (hall) switchHall(hall, false);
        return;
      }

      // 3. 館内直通ジャンプボタン（コモディティ館などへの遷移ボタン）
      const jumpHallBtn = target.closest("[data-jump-hall]");
      if (jumpHallBtn) {
        e.preventDefault();
        const targetHall = jumpHallBtn.getAttribute("data-jump-hall");
        if (targetHall) switchHall(targetHall, true);
        return;
      }

      // 4. 前後の館ボタン
      if (target.closest("#prev-hall-btn")) {
        stepHall(-1);
        return;
      }
      if (target.closest("#next-hall-btn")) {
        stepHall(1);
        return;
      }

      // 5. 市況ちゃん豆知識切替
      if (target.closest("#next-mascot-tip-btn")) {
        appState.mascotTipOffset += 1;
        if (marketSummaryData && marketSummaryData.items) {
          updateMascotCommentary(marketSummaryData.items);
        }
        return;
      }

      // 6. フロア・比較期間・通貨切替
      const floorBtn = target.closest("[data-floor]");
      if (floorBtn) {
        appState.floor = floorBtn.getAttribute("data-floor") || "all";
        document.querySelectorAll("[data-floor]").forEach(function (b) {
          b.classList.toggle("active", b === floorBtn);
        });
        refreshView();
        return;
      }

      const tfBtn = target.closest("[data-timeframe]");
      if (tfBtn) {
        appState.timeframe = tfBtn.getAttribute("data-timeframe") || "1d";
        document.querySelectorAll("[data-timeframe]").forEach(function (b) {
          b.classList.toggle("active", b === tfBtn);
        });
        refreshView();
        return;
      }

      const curBtn = target.closest("[data-currency]");
      if (curBtn) {
        appState.currency = curBtn.getAttribute("data-currency") || "jpy";
        document.querySelectorAll("[data-currency]").forEach(function (b) {
          b.classList.toggle("active", b === curBtn);
        });
        refreshView();
        return;
      }

      // 7. リストスコープ・フィルタ
      const scopeBtn = target.closest("[data-list-scope]");
      if (scopeBtn) {
        appState.listScope = scopeBtn.getAttribute("data-list-scope") || "all";
        document.querySelectorAll("[data-list-scope]").forEach(function (b) {
          b.classList.toggle("active", b === scopeBtn);
        });
        refreshView();
        return;
      }

      const filterBtn = target.closest("[data-list-filter]");
      if (filterBtn) {
        appState.listFilter = filterBtn.getAttribute("data-list-filter") || "all";
        document.querySelectorAll("[data-list-filter]").forEach(function (b) {
          b.classList.toggle("active", b === filterBtn);
        });
        refreshView();
        return;
      }

      // 8. 本館35品目 JSONダウンロード／コピー
      if (target.closest("#btn-download-main35-json")) {
        downloadMain35Json();
        return;
      }
      if (target.closest("#btn-copy-main35-json")) {
        copyMain35Json();
        return;
      }

      // 9. クイズへ移動
      if (target.closest("#jump-to-quiz-btn")) {
        const quizEl = document.getElementById("quiz-section");
        if (quizEl) quizEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      // 9. 品目詳細モーダル起動
      const itemTrigger = target.closest("[data-item-id]");
      if (itemTrigger) {
        const itemId = itemTrigger.getAttribute("data-item-id");
        if (itemId) window.DetailModal.open(itemId, appState.currency, false);
      }
    });

    const searchInput = document.getElementById("catalog-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        appState.listSearch = searchInput.value;
        refreshView();
      });
    }

    bindMapSwipeGesture();
  }

  async function init() {
    if (window.ShikyoMascot && window.ShikyoMascot.hydrateUiIcons) {
      window.ShikyoMascot.hydrateUiIcons(document);
    }
    window.DetailModal.initEvents();
    bindControls();

    try {
      const results = await Promise.all([loadMarketSummaryData(), loadQuizMasterData()]);
      marketSummaryData = results[0];
      quizMasterData = results[1];
      enrichSixMonthChanges(marketSummaryData.items);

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
