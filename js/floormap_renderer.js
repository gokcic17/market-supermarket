/**
 * floormap_renderer.js
 * 1) 全店舗（本館＋各専門店）で全35品目を網羅しつつ、選択した専門店の得意ゾーンを主役強調
 * 2) 棚ラベルに「カテゴリ・配置の経済的理由」を表示し、固定位置で空間記憶を定着
 * 3) ダミーの入り口・重複テナント枠を廃止し、下部レジエリアを「レジ横クイズへジャンプ」ボタン化
 */

window.FloorMapRenderer = (function () {
  "use strict";

  const STORE_META = {
    supermarket: {
      badge: "本館・全35品目配置",
      title: "スーパー本館 店内構造マップ（全35品目）",
      desc: "川上の「為替・エネルギー」から川下の「日本株・産業・食卓」まで、経済の波及順に固定配置しています。",
      featuredZones: []
    },
    specialty_materials: {
      badge: "資材館・全35品目取扱",
      title: "資材・建材専門店 店内構造マップ（全35品目）",
      desc: "主役の「金属・建材棚」と「国内鉄鋼・建設・物流棚」を強調しつつ、他ジャンルを含む全35品目を同一マップで確認できます。",
      featuredZones: ["metal_materials", "jp_infra_material"]
    },
    specialty_energy: {
      badge: "エネルギー館・全35品目取扱",
      title: "エネルギー・貴金属専門店 店内構造マップ（全35品目）",
      desc: "主役の「為替・エネルギー基幹棚」と「国内電力・石油元売」を強調しつつ、全35品目を網羅しています。",
      featuredZones: ["base_energy", "jp_life_tech"]
    },
    specialty_food: {
      badge: "食料館・全35品目取扱",
      title: "食料・繊維専門店 店内構造マップ（全35品目）",
      desc: "主役の「穀物・食料原料棚（小麦・コーン・大豆・砂糖・コーヒー）」を強調しつつ、全35品目を網羅しています。",
      featuredZones: ["food_agro"]
    }
  };

  function evaluateTone(item, timeframe) {
    const pct = item.change_pct && item.change_pct[timeframe] !== undefined ? item.change_pct[timeframe] : 0;
    if (timeframe === "1d" && item.badge) {
      return { pct: pct, tone: item.badge.type, seal: item.badge.label };
    }
    const factor = timeframe === "1w" ? 1.8 : timeframe === "1m" ? 3.2 : 6.0;
    if (pct <= -2.5 * factor) return { pct: pct, tone: "bargain", seal: "大特価" };
    if (pct <= -1.0 * factor) return { pct: pct, tone: "discount", seal: "値下がり" };
    if (pct >= 2.5 * factor) return { pct: pct, tone: "surge", seal: "高騰警報" };
    if (pct >= 1.0 * factor) return { pct: pct, tone: "rising", seal: "値上がり" };
    return { pct: pct, tone: "normal", seal: "" };
  }

  function createCellHtml(item, state) {
    const m = evaluateTone(item, state.timeframe);
    const sign = m.pct > 0 ? "+" : "";
    const pctCls = m.pct > 0.05 ? "is-up" : m.pct < -0.05 ? "is-down" : "is-flat";
    const sealHtml = m.seal && m.tone !== "normal"
      ? '<span class="cell-seal">' + m.seal + "</span>"
      : "";

    return (
      '<button type="button" class="map-cell tone-' + m.tone + '" data-item-id="' + item.id + '" title="' + item.name + '">' +
      '<div class="cell-top">' +
      '<span class="cell-floor">' + item.floor + "</span>" +
      sealHtml +
      "</div>" +
      '<div class="cell-name">' + item.short_name + "</div>" +
      '<div class="cell-pct ' + pctCls + '">' + sign + m.pct.toFixed(2) + "%</div>" +
      "</button>"
    );
  }

  function renderFloorMap(allItems, state) {
    const info = STORE_META[state.store] || STORE_META.supermarket;
    document.getElementById("map-store-badge").textContent = info.badge;
    document.getElementById("floormap-heading").textContent = info.title;
    document.getElementById("map-store-desc").textContent = info.desc;

    const blueprint = document.getElementById("store-blueprint");
    if (!blueprint) return;

    // 全店舗で全35品目を取り扱い（フロアフィルタのみ適用）
    const items = allItems.filter(function (it) {
      return state.floor === "all" || it.floor === state.floor;
    });

    const byZone = function (zoneId) {
      return items.filter(function (it) { return it.zone === zoneId; });
    };

    const isFeat = function (zoneId) {
      return info.featuredZones.indexOf(zoneId) !== -1;
    };

    const baseEnergyItems = byZone("base_energy");       // 為替・原油・ガス・燃料（7品目）
    const metalMatItems = byZone("metal_materials");     // 金・銀・白金・パラジウム・銅・アルミ・木材（7品目）
    const foodAgroItems = byZone("food_agro");           // 小麦・コーン・大豆・砂糖・コーヒー・綿花（6品目）
    const jpMacroItems = byZone("jp_macro_finance");     // 日経平均・TOPIX・銀行・REIT・総合商社（5品目）
    const jpInfraItems = byZone("jp_infra_material");    // 鉄鋼・建設・セメント・非鉄電線・化学・海運（6品目）
    const jpLifeTechItems = byZone("jp_life_tech");      // 電力・石油元売・食品・半導体装置（4品目）

    // 上段（奥の壁際）：為替・エネルギー基幹棚（全産業の原価の土台）
    const northHtml = baseEnergyItems.length > 0
      ? '<div class="plan-zone-box ' + (isFeat("base_energy") ? "is-featured-zone" : "") + '">' +
        '<div class="zone-rationale-header">' +
        '<span class="zone-rationale-title">⚡ 為替・エネルギー基幹棚（1F）</span>' +
        '<span class="zone-rationale-reason">すべての輸入原価・電気・物流コストの土台</span>' +
        "</div>" +
        '<div class="plan-north-grid">' +
        baseEnergyItems.map(function (it) { return createCellHtml(it, state); }).join("") +
        "</div></div>"
      : "";

    // 左壁棚：金属・建材・実物資産棚（景気と建設インフラの先行指標）
    const leftHtml =
      '<div class="plan-side-wall ' + (isFeat("metal_materials") ? "is-featured-zone" : "") + '">' +
      '<div class="side-zone-caption">🧱 金属・建材棚<span class="side-zone-sub">景気・インフラ先行指標</span></div>' +
      (metalMatItems.length > 0
        ? metalMatItems.map(function (it) { return createCellHtml(it, state); }).join("")
        : '<div style="font-size:0.64rem;color:#9CA3AF;text-align:center;padding:8px 2px;">1F限定</div>') +
      "</div>";

    // 右壁棚：穀物・食料原料棚（食卓・飼料の川上コスト）
    const rightHtml =
      '<div class="plan-side-wall ' + (isFeat("food_agro") ? "is-featured-zone" : "") + '">' +
      '<div class="side-zone-caption">🌾 穀物・食料棚<span class="side-zone-sub">食卓・飼料の川上原価</span></div>' +
      (foodAgroItems.length > 0
        ? foodAgroItems.map(function (it) { return createCellHtml(it, state); }).join("")
        : '<div style="font-size:0.64rem;color:#9CA3AF;text-align:center;padding:8px 2px;">1F限定</div>') +
      "</div>";

    // 中央ゴンドラ島（3つの島：日本市場全体の体温計）
    const islands = [
      {
        zoneId: "jp_macro_finance",
        title: "🏦 日本株・金利・商社島",
        reason: "日本経済全体の株価・金利・資源恩恵",
        list: jpMacroItems
      },
      {
        zoneId: "jp_infra_material",
        title: "🏗️ 国内鉄鋼・建設・物流島",
        reason: "1F資材・燃料高の国内転嫁と荷動き",
        list: jpInfraItems
      },
      {
        zoneId: "jp_life_tech",
        title: "🏭 電力・元売・食品・半導体島",
        reason: "暮らしのインフラとAI成長産業",
        list: jpLifeTechItems
      }
    ].filter(function (isl) { return isl.list.length > 0; });

    const islandsHtml = islands.length > 0
      ? '<div class="plan-gondola-islands">' +
        islands.map(function (isl) {
          return (
            '<div class="gondola-island ' + (isFeat(isl.zoneId) ? "is-featured-zone" : "") + '">' +
            '<div class="gondola-island-title">' + isl.title + "</div>" +
            '<div class="gondola-island-reason">' + isl.reason + "</div>" +
            isl.list.map(function (it) { return createCellHtml(it, state); }).join("") +
            "</div>"
          );
        }).join("") +
        "</div>"
      : '<div style="font-size:0.74rem;color:#6B7280;text-align:center;padding:16px;">※ 2F日本市場の棚は「全フロア」または「2F」選択時に表示されます</div>';

    const centerAisleHtml =
      '<div class="plan-center-aisle">' +
      '<div class="aisle-label-center">── 1F（世界の原料）から 2F（日本市場）への波及通路 ──</div>' +
      islandsHtml +
      '<div class="aisle-label-center">── レジ前メイン通路 ──</div>' +
      "</div>";

    const miniMascot = window.ShikyoMascot ? window.ShikyoMascot.getSvg("greet", 36) : "🐧";

    blueprint.innerHTML =
      '<div class="store-floorplan-outer">' +
      northHtml +
      '<div class="plan-mid-hall">' +
      leftHtml +
      centerAisleHtml +
      rightHtml +
      "</div>" +
      '<button type="button" class="plan-register-cta" id="jump-to-quiz-btn">' +
      '<div class="reg-cta-left">' +
      '<span style="flex-shrink:0;">' + miniMascot + "</span>" +
      "<div>" +
      '<div class="reg-cta-title">🧾 レジ横コーナー｜市況ちゃんと経済ミニクイズ！</div>' +
      '<div class="reg-cta-sub">お買い物（相場チェック）の仕上げに3択クイズに挑戦しよう</div>' +
      "</div>" +
      "</div>" +
      '<span class="reg-cta-arrow">クイズへ移動 ↓</span>' +
      "</button>" +
      "</div>";
  }

  function renderCatalogList(allItems, state) {
    const container = document.getElementById("catalog-list-container");
    const countBadge = document.getElementById("catalog-count-badge");
    if (!container) return;

    const info = STORE_META[state.store] || STORE_META.supermarket;
    const query = (state.listSearch || "").trim().toLowerCase();

    const filtered = allItems.filter(function (it) {
      if (state.listScope === "featured" && info.featuredZones.length > 0) {
        if (info.featuredZones.indexOf(it.zone) === -1) return false;
      }
      if (state.floor !== "all" && it.floor !== state.floor) return false;

      const m = evaluateTone(it, state.timeframe);
      if (state.listFilter === "down" && m.pct >= 0) return false;
      if (state.listFilter === "up" && m.pct <= 0) return false;

      if (query) {
        const hay = (it.name + " " + it.short_name + " " + it.category + " " + it.ticker).toLowerCase();
        if (hay.indexOf(query) === -1) return false;
      }
      return true;
    });

    if (countBadge) {
      countBadge.textContent = filtered.length + " / " + allItems.length + "品目";
    }

    if (filtered.length === 0) {
      container.innerHTML = '<div style="padding:20px;text-align:center;color:#6B7280;font-size:0.82rem;">該当する品目がありません</div>';
      return;
    }

    container.innerHTML = filtered.map(function (it) {
      const m = evaluateTone(it, state.timeframe);
      const sign = m.pct > 0 ? "+" : "";
      const pctCls = m.pct > 0.05 ? "is-up" : m.pct < -0.05 ? "is-down" : "is-flat";
      const floorCls = it.floor === "1F" ? "f1" : "f2";
      const priceStr = state.currency === "raw"
        ? window.SvgChart.formatNumber(it.price_raw) + " " + it.raw_unit_label
        : window.SvgChart.formatNumber(it.price_jpy) + " " + it.unit_label;

      return (
        '<button type="button" class="catalog-row" data-item-id="' + it.id + '">' +
        '<div class="cat-row-left">' +
        '<span class="cat-floor-tag ' + floorCls + '">' + it.floor + "</span>" +
        '<div class="cat-name-wrap">' +
        '<div class="cat-item-name">' + it.name + "</div>" +
        '<div class="cat-item-sub">' + it.category + "</div>" +
        "</div>" +
        "</div>" +
        '<div class="cat-row-right">' +
        '<span class="cat-price">' + priceStr + "</span>" +
        '<span class="cat-pct-badge ' + pctCls + '">' + sign + m.pct.toFixed(2) + "%</span>" +
        "</div>" +
        "</button>"
      );
    }).join("");
  }

  function renderAll(allItems, state) {
    renderFloorMap(allItems, state);
    renderCatalogList(allItems, state);
  }

  return { renderAll: renderAll };
})();
