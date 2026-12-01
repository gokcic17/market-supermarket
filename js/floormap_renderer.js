/**
 * floormap_renderer.js
 * スーパーマーケットを真上から見た平面図（北・左・右の壁際コーナー／白い通路／中央ゴンドラ島／レジ・入り口・テナント）
 * および全35品目インデックスリストを描画するモジュール
 */

window.FloorMapRenderer = (function () {
  "use strict";

  const STORE_META = {
    supermarket: {
      badge: "本館見取り図",
      title: "スーパー本館 店内平面図",
      desc: "外周の壁際コーナーと中央のゴンドラ島です。気になる棚をタップすると推移グラフ・変動要因・誰が喜び誰が困るかの詳細図鑑が開きます。"
    },
    specialty_materials: {
      badge: "専門館 A",
      title: "資材・建材専門店 店内平面図",
      desc: "金属・アルミ・木材・セメント・塩ビを配置した資材専門フロアです。"
    },
    specialty_energy: {
      badge: "専門館 B",
      title: "エネルギー・貴金属専門店 店内平面図",
      desc: "原油・燃料・天然ガス・貴金属・国内電力・石油元売を配置した専門フロアです。"
    },
    specialty_food: {
      badge: "専門館 C",
      title: "食料・繊維専門店 店内平面図",
      desc: "砂糖・コーヒー・綿花・食品メーカーを配置した食料専門フロアです。"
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

    const items = allItems.filter(function (it) {
      const matchStore = it.store === state.store;
      const matchFloor = state.floor === "all" || it.floor === state.floor;
      return matchStore && matchFloor;
    });

    if (items.length === 0) {
      blueprint.innerHTML =
        '<div class="store-floorplan-outer">' +
        '<div style="background:#FFFFFF;padding:20px;border-radius:8px;text-align:center;font-size:0.82rem;color:#6B7280;">' +
        "このフロア条件に該当する売り場はありません。「全フロア」に切り替えてください。" +
        "</div></div>";
      return;
    }

    // 店舗の平面構造（北壁際・左壁際・右壁際・中央ゴンドラ島群）へ分配
    let northItems = [];
    let leftItems = [];
    let rightItems = [];
    let gondolaGroups = [];

    if (state.store === "supermarket") {
      // 本館：1F原料系を北壁・左壁、2F日本市場系を右壁・中央島に配置
      const f1 = items.filter(function (i) { return i.floor === "1F"; });
      const f2 = items.filter(function (i) { return i.floor === "2F"; });

      northItems = f1.slice(0, 4);
      leftItems = f1.slice(4);
      rightItems = f2.slice(0, 4);
      const restF2 = f2.slice(4);

      const midSplit = Math.ceil(restF2.length / 2);
      if (restF2.length > 0) {
        gondolaGroups.push({ title: "島A：産業・インフラ", items: restF2.slice(0, midSplit) });
        if (restF2.slice(midSplit).length > 0) {
          gondolaGroups.push({ title: "島B：金融・市況", items: restF2.slice(midSplit) });
        }
      }
    } else {
      // 専門館：北壁に主要品目、左右壁と中央島に均等配置
      northItems = items.slice(0, Math.min(3, items.length));
      const rem = items.slice(northItems.length);
      const half = Math.ceil(rem.length / 2);
      leftItems = rem.slice(0, Math.ceil(half / 2));
      rightItems = rem.slice(Math.ceil(half / 2), half);
      const islandItems = rem.slice(half);
      if (islandItems.length > 0) {
        gondolaGroups.push({ title: "中央ゴンドラ島", items: islandItems });
      }
    }

    const northHtml = northItems.length > 0
      ? '<div class="plan-north-wall">' +
        '<div class="plan-zone-tag"><span>🧱 奥の壁際コーナー（生鮮・基幹棚）</span><span>NORTH WALL</span></div>' +
        '<div class="plan-north-grid">' +
        northItems.map(function (it) { return createCellHtml(it, state); }).join("") +
        "</div></div>"
      : "";

    const leftHtml =
      '<div class="plan-side-wall">' +
      '<div class="plan-zone-tag"><span>◀ 左壁棚</span></div>' +
      (leftItems.length > 0
        ? leftItems.map(function (it) { return createCellHtml(it, state); }).join("")
        : '<div style="font-size:0.64rem;color:#9CA3AF;text-align:center;padding:8px 2px;">通路</div>') +
      "</div>";

    const islandsHtml = gondolaGroups.length > 0
      ? '<div class="plan-gondola-islands">' +
        gondolaGroups.map(function (grp) {
          return (
            '<div class="gondola-island">' +
            '<div class="gondola-island-title">' + grp.title + "</div>" +
            grp.items.map(function (it) { return createCellHtml(it, state); }).join("") +
            "</div>"
          );
        }).join("") +
        "</div>"
      : '<div style="font-size:0.72rem;color:#6B7280;text-align:center;padding:12px;">中央通路エリア</div>';

    const centerAisleHtml =
      '<div class="plan-center-aisle">' +
      '<div class="aisle-label-center">── メイン通路（AISLE） ──</div>' +
      islandsHtml +
      '<div class="aisle-label-center">── レジ前通路 ──</div>' +
      "</div>";

    const rightHtml =
      '<div class="plan-side-wall">' +
      '<div class="plan-zone-tag"><span>右壁棚 ▶</span></div>' +
      (rightItems.length > 0
        ? rightItems.map(function (it) { return createCellHtml(it, state); }).join("")
        : '<div style="font-size:0.64rem;color:#9CA3AF;text-align:center;padding:8px 2px;">通路</div>') +
      "</div>";

    const tenants = [
      { id: "supermarket", label: "🛒 本館" },
      { id: "specialty_materials", label: "🏗️ 資材館" },
      { id: "specialty_energy", label: "⚡ エネルギー館" },
      { id: "specialty_food", label: "🌾 食料館" }
    ].filter(function (t) { return t.id !== state.store; });

    const tenantBtns = tenants.map(function (t) {
      return '<button type="button" class="tenant-wing-btn" data-jump-store="' + t.id + '">' + t.label + "</button>";
    }).join("");

    blueprint.innerHTML =
      '<div class="store-floorplan-outer">' +
      northHtml +
      '<div class="plan-mid-hall">' +
      leftHtml +
      centerAisleHtml +
      rightHtml +
      "</div>" +
      '<div class="plan-south-zone">' +
      '<div class="plan-checkout-row">' +
      '<div class="register-stall">🧾 レジ①</div>' +
      '<div class="register-stall">🧾 レジ②</div>' +
      '<div class="register-stall">🧾 セルフレジ</div>' +
      '<div class="entrance-door">▲ 入り口</div>' +
      "</div>" +
      '<div class="plan-tenant-wing">' +
      '<span class="tenant-wing-label">🚪 隣接専門店テナント</span>' +
      '<div class="tenant-wing-btns">' + tenantBtns + "</div>" +
      "</div>" +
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
      container.innerHTML = '<div style="padding:20px;text-align:center;color:#6B7280;font-size:0.8rem;">該当する品目がありません</div>';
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
