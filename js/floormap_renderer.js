/**
 * floormap_renderer.js
 * スーパーの平面見取り図（壁際コーナー・中央ゴンドラ島・レジ・入り口・テナント入口）と
 * 全35品目インデックスリスト（目録）を描画するモジュール
 */

window.FloorMapRenderer = (function () {
  "use strict";

  const STORE_META = {
    supermarket: {
      badge: "本館見取り図",
      title: "スーパー本館 店内ご案内図",
      desc: "壁際の基幹コーナーと中央の定番ゴンドラ棚です。ブロックをタップすると推移グラフ・利害関係・歴史・Wikipediaが開きます。"
    },
    specialty_materials: {
      badge: "専門館 A",
      title: "資材・建材専門店 店内ご案内図",
      desc: "建築・インフラ・製造業に直結する非鉄・アルミ・木材・セメント・塩ビの専門フロアです。"
    },
    specialty_energy: {
      badge: "専門館 B",
      title: "エネルギー・貴金属専門店 店内ご案内図",
      desc: "燃料油・ブレント原油・希少貴金属・国内電力・石油元売を並べた専門フロアです。"
    },
    specialty_food: {
      badge: "専門館 C",
      title: "食料・繊維専門店 店内ご案内図",
      desc: "砂糖・コーヒー・綿花から国内食品メーカーまで、食卓と衣料の川上〜川下を並べた専門フロアです。"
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

  function createBlockHtml(item, state) {
    const m = evaluateTone(item, state.timeframe);
    const sign = m.pct > 0 ? "+" : "";
    const pctCls = m.pct > 0.05 ? "is-up" : m.pct < -0.05 ? "is-down" : "is-flat";
    const sealHtml = m.seal && m.tone !== "normal"
      ? '<span class="block-seal-dot">' + m.seal + "</span>"
      : "";

    return (
      '<button type="button" class="shelf-block tone-' + m.tone + '" data-item-id="' + item.id + '">' +
      '<div class="block-top-row">' +
      '<span class="block-floor-pill">' + item.floor + "</span>" +
      sealHtml +
      "</div>" +
      '<div class="block-name">' + item.short_name + "</div>" +
      '<div class="block-pct ' + pctCls + '">' + sign + m.pct.toFixed(2) + "%</div>" +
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

    const storeItems = allItems.filter(function (it) {
      const matchStore = it.store === state.store;
      const matchFloor = state.floor === "all" || it.floor === state.floor;
      return matchStore && matchFloor;
    });

    // 外周壁際棚（priority === "high" または本館以外の1F基幹）と中央ゴンドラ島に振り分け
    const wallItems = storeItems.filter(function (it) { return it.priority === "high"; });
    const gondolaItems = storeItems.filter(function (it) { return it.priority !== "high"; });

    // もし専門館などで wallItems が0件の場合は前半を壁際・後半を中央島に自動配置
    let northWall = wallItems;
    let centerIsland = gondolaItems;
    if (northWall.length === 0 && storeItems.length > 0) {
      const half = Math.ceil(storeItems.length / 2);
      northWall = storeItems.slice(0, half);
      centerIsland = storeItems.slice(half);
    }

    const wallHtml = northWall.length > 0
      ? '<div class="blueprint-zone zone-wall-north">' +
        '<div class="zone-header">' +
        '<span class="zone-label">🧱 奥壁際・基幹コーナー（主要・注目指標）</span>' +
        '<span class="zone-hint">' + northWall.length + "棚</span>" +
        "</div>" +
        '<div class="map-blocks-grid">' +
        northWall.map(function (it) { return createBlockHtml(it, state); }).join("") +
        "</div>" +
        "</div>"
      : "";

    const islandHtml = centerIsland.length > 0
      ? '<div class="blueprint-zone">' +
        '<div class="zone-header">' +
        '<span class="zone-label">🛒 中央ゴンドラ陳列棚（業種・個別コモディティ）</span>' +
        '<span class="zone-hint">' + centerIsland.length + "棚</span>" +
        "</div>" +
        '<div class="map-gondola-grid">' +
        centerIsland.map(function (it) { return createBlockHtml(it, state); }).join("") +
        "</div>" +
        "</div>"
      : "";

    const emptyNotice = storeItems.length === 0
      ? '<div style="padding:20px;text-align:center;color:#6B7280;font-size:0.84rem;">このフロア条件に該当する棚はありません。「全フロア」に切り替えてください。</div>'
      : "";

    // 他の専門店テナントへの案内ボタン
    const tenants = [
      { id: "supermarket", label: "🛒 本館" },
      { id: "specialty_materials", label: "🏗️ 資材館" },
      { id: "specialty_energy", label: "⚡ エネルギー館" },
      { id: "specialty_food", label: "🌾 食料館" }
    ].filter(function (t) { return t.id !== state.store; });

    const tenantBtnsHtml = tenants.map(function (t) {
      return '<button type="button" class="tenant-jump-btn" data-jump-store="' + t.id + '">' + t.label + "</button>";
    }).join("");

    blueprint.innerHTML =
      wallHtml +
      islandHtml +
      emptyNotice +
      '<div class="blueprint-south-bar">' +
      '<div class="facility-box">🧾 レジ・サービスカウンター<br><span style="font-size:0.66rem;font-weight:700;">（下部にミニクイズ設置）</span></div>' +
      '<div class="entrance-gate">▲ 正面入り口<br><span style="font-size:0.66rem;font-weight:700;">ENTRANCE</span></div>' +
      '<div class="tenant-links-box">' +
      '<span class="tenant-title">🚪 隣接専門テナント入口（館内移動）</span>' +
      '<div class="tenant-btn-row">' + tenantBtnsHtml + "</div>" +
      "</div>" +
      "</div>";
  }

  function renderCatalogList(allItems, state) {
    const container = document.getElementById("catalog-list-container");
    const countBadge = document.getElementById("catalog-count-badge");
    if (!container) return;

    const query = (state.listSearch || "").trim().toLowerCase();

    const filtered = allItems.filter(function (it) {
      if (state.listScope === "store" && it.store !== state.store) return false;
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
