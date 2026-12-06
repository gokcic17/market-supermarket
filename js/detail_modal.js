/**
 * detail_modal.js
 * 商品詳細図鑑モーダル（PC・スマホ両対応スワイプ切替・オンデマンド365日グラフ・市況ちゃん・検証フラグ表示）
 */

window.DetailModal = (function () {
  "use strict";

  const HALL_NAMES = {
    hall_commodities: "資源・コモディティ館",
    hall_global_macro: "世界通貨・金利・指数館",
    hall_materials: "建設・素材・インフラ館",
    hall_logistics_energy: "運輸・物流・電力供給館",
    hall_finance_re: "金融・不動産・商社館",
    hall_tech_auto: "ハイテク・自動車・機械館",
    hall_food_life: "食料・消費・生活・医療館",
    hall_prime_complement: "プライム主力・補完館"
  };

  let allItemsMap = {};
  let dynamicProxiesMap = {};
  let historyCache = {};
  let orderedItemIds = [];
  let currentItem = null;
  let navHistory = [];
  let modalState = { period: "1y", currency: "jpy", showMA: true };

  function setCatalogData(items, dynamicProxies) {
    allItemsMap = {};
    orderedItemIds = [];
    dynamicProxiesMap = dynamicProxies || {};
    if (Array.isArray(items)) {
      items.forEach(function (it) {
        allItemsMap[it.id] = it;
        orderedItemIds.push(it.id);
      });
    }
  }

  function setActiveSequence(ids) {
    if (Array.isArray(ids) && ids.length > 0) {
      orderedItemIds = ids.slice();
    }
  }

  function highlightKeywords(text) {
    if (!text) return "";
    let escaped = String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    escaped = escaped.replace(/(『[^』]+』|「[^」]+」)/g, '<span class="kw-term">$1</span>');
    escaped = escaped.replace(/(円安|利上げ|減産|高騰|上昇|インフレ|逼迫|干ばつ|霜害|ストライキ)/g, '<span class="kw-up">$1</span>');
    escaped = escaped.replace(/(円高|利下げ|増産|下落|デフレ|豊作|過剰|鈍化)/g, '<span class="kw-down">$1</span>');
    escaped = escaped.replace(/ (OPECプラス|FRB|ECB|日銀|LNG|WTI|TOPIX|J-REIT|NYMEX|CBOT|EV|AI|SOX|VIX) /g, ' <code class="kw-code">$1</code> ');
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

  async function loadItemHistory(itemId) {
    if (historyCache[itemId]) return historyCache[itemId];

    try {
      const resp = await fetch("data/history/" + itemId + ".json", { cache: "no-store" });
      if (resp.ok) {
        const obj = await resp.json();
        if (obj && Array.isArray(obj.history)) {
          historyCache[itemId] = obj.history;
          return obj.history;
        }
      }
    } catch (e) {}

    if (window.MARKET_HISTORY_BUNDLE && window.MARKET_HISTORY_BUNDLE[itemId]) {
      const h = window.MARKET_HISTORY_BUNDLE[itemId].history || [];
      historyCache[itemId] = h;
      return h;
    }
    return [];
  }

  async function renderChartForCurrent() {
    if (!currentItem) return;
    const targetId = currentItem.id;
    const container = document.getElementById("svg-chart-container");
    if (container) {
      container.innerHTML = '<div style="padding:36px;text-align:center;color:#64748B;font-size:0.82rem;">365日履歴データを読み込み中...</div>';
    }

    const hist = await loadItemHistory(targetId);
    if (!currentItem || currentItem.id !== targetId) return;

    window.SvgChart.render(container, hist, {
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

  function stepAdjacentItem(delta) {
    if (!currentItem || orderedItemIds.length === 0) return;
    const idx = orderedItemIds.indexOf(currentItem.id);
    const baseIdx = idx === -1 ? 0 : idx;
    const nextIdx = (baseIdx + delta + orderedItemIds.length) % orderedItemIds.length;
    const nextId = orderedItemIds[nextIdx];
    if (nextId) {
      open(nextId, modalState.currency, false);
    }
  }

  function renderModalContent(item) {
    currentItem = item;

    const backBtn = document.getElementById("modal-back-btn");
    if (navHistory.length > 0) {
      const prevItem = allItemsMap[navHistory[navHistory.length - 1]];
      backBtn.hidden = false;
      backBtn.textContent = (prevItem ? prevItem.short_name : "波及元") + "に戻る";
    } else {
      backBtn.hidden = true;
    }

    const breadcrumbs = document.getElementById("modal-breadcrumbs");
    breadcrumbs.innerHTML =
      '<span class="crumb-tag">' + item.floor + "フロア</span>" +
      '<span class="crumb-tag">' + (HALL_NAMES[item.hall] || item.hall) + "</span>" +
      '<span class="crumb-tag">' + item.category + "</span>";

    document.getElementById("modal-ticker").textContent = "CODE: " + item.ticker;
    const imp = item.importance || 3;
    document.getElementById("modal-importance").textContent = "重要度 " + "★".repeat(imp) + "☆".repeat(Math.max(0, 5 - imp));

    const wikiLink = document.getElementById("modal-wiki-link");
    if (wikiLink) {
      wikiLink.href = item.wiki_url || ("https://ja.wikipedia.org/wiki/" + encodeURIComponent(item.short_name));
    }

    document.getElementById("modal-item-name").textContent = item.name;

    const c1d = item.change_pct ? (item.change_pct["1d"] || 0) : 0;
    const mascotMood = c1d >= 1.5 ? "shock" : c1d <= -1.5 ? "sad" : "happy";
    const mascotSlot = document.getElementById("modal-mascot-svg");
    if (mascotSlot && window.ShikyoMascot) {
      mascotSlot.innerHTML = window.ShikyoMascot.getSvg(mascotMood, 68);
    }
    document.getElementById("modal-pop-comment").textContent =
      "市況ちゃんメモ：" + (item.badge ? item.badge.pop_comment : "");

    const checkNotesEl = document.getElementById("modal-check-notes");
    const notes = item.checks && Array.isArray(item.checks.notes) ? item.checks.notes : [];
    if (checkNotesEl) {
      checkNotesEl.innerHTML = notes.map(function (n) {
        return '<span class="check-note-pill">注意: ' + n + "</span>";
      }).join("");
    }

    const proxyBox = document.getElementById("modal-proxy-info-box");
    if (proxyBox) {
      const pg = item.proxy_group;
      const pInfo = pg ? dynamicProxiesMap[pg] : null;
      if (pInfo && pInfo.selected_id === item.id) {
        proxyBox.hidden = false;
        proxyBox.innerHTML = "<strong>本日のセクター注目代表に自動選出中：</strong> " + pInfo.reason;
      } else {
        proxyBox.hidden = true;
      }
    }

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
      { key: "6m", label: "6ヶ月比" },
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

    document.getElementById("modal-summary-text").innerHTML = highlightKeywords(item.summary || "");
    document.getElementById("modal-why-text").innerHTML = highlightKeywords(item.why_important || "");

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

    const wl = item.winners_losers || {};
    document.getElementById("modal-up-happy").innerHTML = highlightKeywords(wl.up_happy || "生産者・資源保有企業など");
    document.getElementById("modal-up-sad").innerHTML = highlightKeywords(wl.up_sad || "原料調達企業・一般消費者など");
    document.getElementById("modal-down-happy").innerHTML = highlightKeywords(wl.down_happy || "調達コストが下がる企業・消費者など");
    document.getElementById("modal-down-sad").innerHTML = highlightKeywords(wl.down_sad || "生産者・在庫保有企業など");

    document.getElementById("modal-history-text").innerHTML = highlightKeywords(
      item.history_story || "世界の産業発展とともに取引規模が拡大してきた重要指標です。"
    );

    const rippleContainer = document.getElementById("modal-ripple-list");
    const linkedItems = (Array.isArray(item.ripple_to) ? item.ripple_to : [])
      .map(function (id) { return allItemsMap[id]; })
      .filter(Boolean);

    rippleContainer.innerHTML = linkedItems.length === 0
      ? '<span style="font-size:0.82rem;color:#64748B;">関連品目データはありません</span>'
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

    renderChartForCurrent();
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
    const scrollArea = document.getElementById("modal-scroll-area");
    if (scrollArea) scrollArea.scrollTop = 0;
  }

  function close() {
    const modal = document.getElementById("detail-modal");
    modal.hidden = true;
    document.body.style.overflow = "";
    currentItem = null;
    navHistory = [];
  }

  function bindModalSwipeGesture() {
    const surface = document.getElementById("modal-swipe-surface");
    if (!surface) return;

    let startX = 0;
    let startY = 0;
    let tracking = false;

    const handleStart = function (x, y, target) {
      if (target && target.closest(".svg-chart-container, button, a, input")) {
        tracking = false;
        return;
      }
      tracking = true;
      startX = x;
      startY = y;
    };

    const handleEnd = function (x, y) {
      if (!tracking) return;
      tracking = false;
      const dx = x - startX;
      const dy = y - startY;
      if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        if (dx < 0) {
          stepAdjacentItem(1);
        } else {
          stepAdjacentItem(-1);
        }
      }
    };

    if (window.PointerEvent) {
      surface.addEventListener("pointerdown", function (e) {
        handleStart(e.clientX, e.clientY, e.target);
      });
      surface.addEventListener("pointerup", function (e) {
        handleEnd(e.clientX, e.clientY);
      });
      surface.addEventListener("pointercancel", function () {
        tracking = false;
      });
    } else {
      surface.addEventListener("touchstart", function (e) {
        if (!e.touches || e.touches.length !== 1) return;
        handleStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
      }, { passive: true });
      surface.addEventListener("touchend", function (e) {
        if (!e.changedTouches || e.changedTouches.length !== 1) return;
        handleEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }, { passive: true });
    }
  }

  function initEvents() {
    const modal = document.getElementById("detail-modal");
    const closeBtn = document.getElementById("modal-close-btn");
    const backBtn = document.getElementById("modal-back-btn");
    const prevBtn = document.getElementById("modal-prev-item-btn");
    const nextBtn = document.getElementById("modal-next-item-btn");

    if (closeBtn) closeBtn.addEventListener("click", close);
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) close();
      });
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { stepAdjacentItem(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { stepAdjacentItem(1); });

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        if (navHistory.length === 0) return;
        const prevItem = allItemsMap[navHistory.pop()];
        if (prevItem) {
          renderModalContent(prevItem);
          const scrollArea = document.getElementById("modal-scroll-area");
          if (scrollArea) scrollArea.scrollTop = 0;
        }
      });
    }

    document.querySelectorAll(".chart-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        modalState.period = btn.getAttribute("data-chart-period") || "1y";
        renderChartForCurrent();
      });
    });

    const maToggle = document.getElementById("modal-ma-toggle");
    if (maToggle) {
      maToggle.addEventListener("click", function () {
        modalState.showMA = !modalState.showMA;
        renderChartForCurrent();
      });
    }

    const curToggle = document.getElementById("modal-currency-toggle");
    if (curToggle) {
      curToggle.addEventListener("click", function () {
        modalState.currency = modalState.currency === "jpy" ? "raw" : "jpy";
        renderChartForCurrent();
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
      if (!modal || modal.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") stepAdjacentItem(-1);
      else if (e.key === "ArrowRight") stepAdjacentItem(1);
    });

    bindModalSwipeGesture();
  }

  return {
    setCatalogData: setCatalogData,
    setActiveSequence: setActiveSequence,
    open: open,
    close: close,
    initEvents: initEvents
  };
})();
