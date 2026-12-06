/**
 * floormap_renderer.js
 * 1) 本館・中核35（伝統スーパー平面レイアウト）と8つの専門館（マルチゴンドラレイアウト）を描画
 * 2) PC・スマホ両対応の専門館クイック移動バー＆館内直通ボタンを常設（details折り畳み廃止で操作確実化）
 * 3) 全500品目インデックスリストで全館横断検索・絞り込みを提供
 */

window.FloorMapRenderer = (function () {
  "use strict";

  const HALL_CONFIG = {
    main_35: {
      shortLabel: "本館・中核35",
      icon: "store",
      badge: "本館・中核マクロ35",
      title: "スーパー本館 店内構造マップ（基準35品目）",
      desc: "空間記憶の基準となる固定配置です。奥の「為替・エネルギー」から左右の「金属・穀物」、中央の「日本市場」への波及を一望できます。",
      layoutType: "supermarket_classic",
      proxyGroups: []
    },
    hall_commodities: {
      shortLabel: "コモディティ館",
      icon: "commodity",
      badge: "専門館①・48品目",
      title: "世界の資源・コモディティ館 フロア構成",
      desc: "地球上の一次産品（エネルギー・貴金属・産業金属・穀物油脂・嗜好品・畜産・世界資源メジャー）を川上分野別に陳列しています。",
      layoutType: "specialty_gondolas",
      proxyGroups: ["energy_proxy"]
    },
    hall_global_macro: {
      shortLabel: "通貨・金利・指数館",
      icon: "globe",
      badge: "専門館②・47品目",
      title: "世界通貨・金利・指数館 フロア構成",
      desc: "マネーの流れを測る主要・新興国通貨、米債利回り、米欧アジア株価指数、VIX恐怖指数、暗号資産の売り場です。",
      layoutType: "specialty_gondolas",
      proxyGroups: []
    },
    hall_materials: {
      shortLabel: "建設・素材・インフラ館",
      icon: "layers",
      badge: "専門館③・38品目",
      title: "建設・素材・インフラ館 フロア構成",
      desc: "1Fの金属・木材・燃料高が波及するゼネコン・サブコン・鉄鋼・電線・セメント・ガラス・化学・製紙の専門売り場です。",
      layoutType: "specialty_gondolas",
      proxyGroups: ["sec_construction", "sec_steel", "sec_nonferrous", "sec_cement", "sec_chemical"]
    },
    hall_logistics_energy: {
      shortLabel: "運輸・物流・電力館",
      icon: "bolt",
      badge: "専門館④・26品目",
      title: "運輸・物流・電力供給館 フロア構成",
      desc: "燃料コストと荷動きに直結する電力・都市ガス・石油元売・資源開発・海運・陸運宅配・鉄道・空運の専門売り場です。",
      layoutType: "specialty_gondolas",
      proxyGroups: ["sec_electric", "sec_oil", "sec_shipping"]
    },
    hall_finance_re: {
      shortLabel: "金融・不動産・商社館",
      icon: "bank",
      badge: "専門館⑤・29品目",
      title: "金融・不動産・商社館 フロア構成",
      desc: "金利上昇（利上げ）とインフレ・資源循環に敏感なメガバンク・地銀・損保生保・証券・総合不動産・J-REIT・総合商社の売り場です。",
      layoutType: "specialty_gondolas",
      proxyGroups: ["sec_bank", "sec_reit", "sec_trading"]
    },
    hall_tech_auto: {
      shortLabel: "ハイテク・自動車・機械館",
      icon: "cpu",
      badge: "専門館⑥・28品目",
      title: "ハイテク・自動車・機械館 フロア構成",
      desc: "為替（円安/円高）とAI・設備投資サイクルを映す半導体製造装置・電子部品・自動車・タイヤ・建機・FAロボットの売り場です。",
      layoutType: "specialty_gondolas",
      proxyGroups: ["sec_semi", "sec_auto", "sec_machinery"]
    },
    hall_food_life: {
      shortLabel: "食料・消費・生活・医療館",
      icon: "leaf",
      badge: "専門館⑦・32品目",
      title: "食料・消費・生活・医療館 フロア構成",
      desc: "穀物高・実質賃金・インバウンドが直撃する食品・飲料・水産・スーパー・百貨店・外食・通信IT・医薬品の売り場です。",
      layoutType: "specialty_gondolas",
      proxyGroups: ["sec_food"]
    },
    hall_prime_complement: {
      shortLabel: "プライム主力・補完館",
      icon: "building",
      badge: "専門館⑧・252品目",
      title: "プライム主力・中堅補完館（カテゴリ別棚）",
      desc: "各業種の2番手・3番手および世界主要銘柄を含む252品目をカテゴリ棚ごとに整理した大型フロアです。",
      layoutType: "specialty_gondolas",
      proxyGroups: []
    }
  };

  function uiIcon(name) {
    return window.ShikyoMascot ? window.ShikyoMascot.getUiIcon(name) : "";
  }

  function evaluateTone(item, timeframe) {
    const pct = item.change_pct && item.change_pct[timeframe] !== undefined ? item.change_pct[timeframe] : 0;
    if (timeframe === "1d" && item.badge) {
      return { pct: pct, tone: item.badge.type, seal: item.badge.label };
    }
    const factor = timeframe === "1w" ? 1.8 : timeframe === "1m" ? 3.2 : timeframe === "6m" ? 4.8 : 6.0;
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
    const fxMark = item.checks && item.checks.fx_inverted ? "為替逆転 " : "";
    const sealHtml = m.seal && m.tone !== "normal"
      ? '<span class="cell-seal">' + fxMark + m.seal + "</span>"
      : (fxMark ? '<span class="cell-seal">為替逆転</span>' : "");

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

  function renderQuickHallStrip(currentHallId) {
    const strip = document.getElementById("hall-quick-strip");
    if (!strip) return;

    const buttonsHtml = Object.keys(HALL_CONFIG).map(function (hid) {
      const cfg = HALL_CONFIG[hid];
      const isCur = hid === currentHallId;
      return (
        '<button type="button" class="quick-hall-btn' + (isCur ? " is-current" : "") + '" data-jump-hall="' + hid + '">' +
        '<span class="flat-ui-icon">' + uiIcon(cfg.icon) + "</span>" +
        "<span>" + cfg.shortLabel + "</span>" +
        "</button>"
      );
    }).join("");

    strip.innerHTML = '<span class="quick-strip-label">売り場直通:</span>' + buttonsHtml;
  }

  function renderProxyBanner(dynamicProxies, hallId) {
    const banner = document.getElementById("dynamic-proxy-banner");
    if (!banner) return;

    const cfg = HALL_CONFIG[hallId] || HALL_CONFIG.main_35;
    const pGroups = cfg.proxyGroups || [];
    if (!dynamicProxies || pGroups.length === 0) {
      banner.innerHTML = "";
      return;
    }

    const cards = pGroups.map(function (pg) {
      const entry = dynamicProxies[pg];
      if (!entry) return "";
      return (
        '<button type="button" class="proxy-auto-card" data-item-id="' + entry.selected_id + '">' +
        '<div class="proxy-auto-top">' +
        '<span class="proxy-auto-badge">自動選出代表</span>' +
        '<span style="font-size:0.66rem;font-family:monospace;color:#64748B;">' + entry.ticker + "</span>" +
        "</div>" +
        '<div class="proxy-auto-name">' + entry.selected_short_name + "</div>" +
        '<div class="proxy-auto-reason">' + entry.reason + "</div>" +
        "</button>"
      );
    }).filter(Boolean);

    if (cards.length === 0) {
      banner.innerHTML = "";
      return;
    }

    banner.innerHTML =
      '<div class="proxy-spotlight-strip">' +
      '<div class="proxy-strip-header">' +
      '<span>現在の経済状況を最もよく表す「自動選出代表銘柄」（タップで図鑑へ）</span>' +
      '<span style="font-size:0.66rem;font-weight:700;">※ 中期トレンド・1年レンジ位置から自動判定</span>' +
      "</div>" +
      '<div class="proxy-cards-row">' + cards.join("") + "</div>" +
      "</div>";
  }

  function renderMain35ClassicLayout(items, state) {
    const byZone = function (z) {
      return items.filter(function (it) { return it.zone === z; });
    };

    const baseEnergyItems = byZone("base_energy");
    const metalMatItems = byZone("metal_materials");
    const foodAgroItems = byZone("food_agro");
    const jpMacroItems = byZone("jp_macro_finance");
    const jpInfraItems = byZone("jp_infra_material");
    const jpLifeTechItems = byZone("jp_life_tech");

    const northHtml = baseEnergyItems.length > 0
      ? '<div class="plan-zone-box">' +
        '<div class="zone-rationale-header">' +
        '<span class="zone-rationale-title"><span class="flat-ui-icon">' + uiIcon("bolt") + '</span>為替・エネルギー基幹棚（1F）</span>' +
        '<span class="zone-rationale-reason">すべての輸入原価・電気・物流コストの土台</span>' +
        "</div>" +
        '<div class="plan-north-grid">' +
        baseEnergyItems.map(function (it) { return createCellHtml(it, state); }).join("") +
        "</div></div>"
      : "";

    const leftHtml =
      '<div class="plan-side-wall">' +
      '<div class="side-zone-caption">金属・建材棚<span class="side-zone-sub">景気・インフラ先行指標</span></div>' +
      (metalMatItems.length > 0
        ? metalMatItems.map(function (it) { return createCellHtml(it, state); }).join("")
        : '<div style="font-size:0.64rem;color:#94A3B8;text-align:center;padding:8px 2px;">1F限定</div>') +
      "</div>";

    const rightHtml =
      '<div class="plan-side-wall">' +
      '<div class="side-zone-caption">穀物・食料棚<span class="side-zone-sub">食卓・飼料の川上原価</span></div>' +
      (foodAgroItems.length > 0
        ? foodAgroItems.map(function (it) { return createCellHtml(it, state); }).join("")
        : '<div style="font-size:0.64rem;color:#94A3B8;text-align:center;padding:8px 2px;">1F限定</div>') +
      "</div>";

    const islands = [
      { title: "日本株・金利・商社島", reason: "日本経済全体の株価・金利・資源恩恵", list: jpMacroItems },
      { title: "国内鉄鋼・建設・物流島", reason: "1F資材・燃料高の国内転嫁と荷動き", list: jpInfraItems },
      { title: "電力・元売・食品・半導体島", reason: "暮らしのインフラとAI成長産業", list: jpLifeTechItems }
    ].filter(function (isl) { return isl.list.length > 0; });

    const islandsHtml = islands.length > 0
      ? '<div class="plan-gondola-islands">' +
        islands.map(function (isl) {
          return (
            '<div class="gondola-island">' +
            '<div class="gondola-island-title">' + isl.title + "</div>" +
            '<div class="gondola-island-reason">' + isl.reason + "</div>" +
            isl.list.map(function (it) { return createCellHtml(it, state); }).join("") +
            "</div>"
          );
        }).join("") +
        "</div>"
      : '<div style="font-size:0.74rem;color:#64748B;text-align:center;padding:16px;">※ 2F日本市場の棚は「全フロア」または「2F」選択時に表示されます</div>';

    return (
      northHtml +
      '<div class="plan-mid-hall">' +
      leftHtml +
      '<div class="plan-center-aisle">' +
      '<div class="aisle-label-center">── 1F（世界の原料）から 2F（日本市場）への波及通路 ──</div>' +
      islandsHtml +
      '<div class="aisle-label-center">── レジ前メイン通路 ──</div>' +
      "</div>" +
      rightHtml +
      "</div>"
    );
  }

  function renderSpecialtyHallLayout(items, state) {
    if (items.length === 0) {
      return '<div style="padding:24px;text-align:center;color:#64748B;font-size:0.82rem;">選択中のフロア条件（1F/2F）に一致する品目がこの館にはありません。「全フロア」に切り替えてご覧ください。</div>';
    }

    const grouped = {};
    const order = [];
    items.forEach(function (it) {
      const cat = it.category || "その他";
      if (!grouped[cat]) {
        grouped[cat] = [];
        order.push(cat);
      }
      grouped[cat].push(it);
    });

    return (
      '<div class="specialty-shelves-grid">' +
      order.map(function (cat) {
        const list = grouped[cat];
        return (
          '<div class="specialty-shelf-box">' +
          '<div class="zone-rationale-header">' +
          '<span class="zone-rationale-title"><span class="flat-ui-icon">' + uiIcon("box") + "</span>" + cat + " 棚</span>" +
          '<span class="zone-rationale-reason">' + list.length + "品目陳列</span>" +
          "</div>" +
          '<div class="specialty-shelf-items">' +
          list.map(function (it) { return createCellHtml(it, state); }).join("") +
          "</div>" +
          "</div>"
        );
      }).join("") +
      "</div>"
    );
  }

  function renderFloorMap(allItems, dynamicProxies, state) {
    const info = HALL_CONFIG[state.hall] || HALL_CONFIG.main_35;
    document.getElementById("map-store-badge").textContent = info.badge;
    document.getElementById("floormap-heading").textContent = info.title;
    document.getElementById("map-store-desc").textContent = info.desc;

    renderQuickHallStrip(state.hall);
    const exportBar = document.getElementById("main35-export-bar");
    if (exportBar) exportBar.hidden = (state.hall !== "main_35");
    renderProxyBanner(dynamicProxies, state.hall);

    const blueprint = document.getElementById("store-blueprint");
    if (!blueprint) return;

    const targetItems = allItems.filter(function (it) {
      const hallMatch = state.hall === "main_35" ? Boolean(it.is_main_map) : (it.hall === state.hall);
      const floorMatch = state.floor === "all" || it.floor === state.floor;
      return hallMatch && floorMatch;
    });

    if (window.DetailModal && targetItems.length > 0) {
      window.DetailModal.setActiveSequence(targetItems.map(function (it) { return it.id; }));
    }

    const coreBodyHtml = info.layoutType === "supermarket_classic"
      ? renderMain35ClassicLayout(targetItems, state)
      : renderSpecialtyHallLayout(targetItems, state);

    const miniMascot = window.ShikyoMascot ? window.ShikyoMascot.getSvg("greet", 38) : "";

    const otherHallsBar =
      '<div class="other-halls-box">' +
      '<div class="other-halls-title"><span class="flat-ui-icon">' + uiIcon("compass") + "</span><span>他の専門館・全500品目売り場へ移動する</span></div>" +
      '<div class="other-halls-links">' +
      Object.keys(HALL_CONFIG).map(function (hid) {
        if (hid === state.hall) return "";
        const cfg = HALL_CONFIG[hid];
        return (
          '<button type="button" class="other-hall-jump-btn" data-jump-hall="' + hid + '">' +
          '<span class="flat-ui-icon">' + uiIcon(cfg.icon) + "</span>" +
          "<span>" + cfg.badge + " へ移動</span>" +
          "</button>"
        );
      }).join("") +
      "</div>" +
      "</div>";

    blueprint.innerHTML =
      '<div class="store-floorplan-outer">' +
      coreBodyHtml +
      otherHallsBar +
      '<button type="button" class="plan-register-cta" id="jump-to-quiz-btn">' +
      '<div class="reg-cta-left">' +
      '<span style="flex-shrink:0;">' + miniMascot + "</span>" +
      "<div>" +
      '<div class="reg-cta-title">レジ横コーナー｜市況ちゃんと経済ミニクイズ！</div>' +
      '<div class="reg-cta-sub">相場チェックの仕上げに3択クイズに挑戦しよう</div>' +
      "</div>" +
      "</div>" +
      '<span class="reg-cta-arrow">クイズへ移動</span>' +
      "</button>" +
      "</div>";
  }

  function renderCatalogList(allItems, state) {
    const container = document.getElementById("catalog-list-container");
    const countBadge = document.getElementById("catalog-count-badge");
    if (!container) return;

    const query = (state.listSearch || "").trim().toLowerCase();

    const filtered = allItems.filter(function (it) {
      if (state.listScope === "main_35" && !it.is_main_map) return false;
      if (state.listScope === "current_hall") {
        if (state.hall === "main_35") {
          if (!it.is_main_map) return false;
        } else if (it.hall !== state.hall) {
          return false;
        }
      }
      if (state.floor !== "all" && it.floor !== state.floor) return false;

      const m = evaluateTone(it, state.timeframe);
      if (state.listFilter === "down" && m.pct >= 0) return false;
      if (state.listFilter === "up" && m.pct <= 0) return false;
      if (state.listFilter === "fx_inv" && !(it.checks && it.checks.fx_inverted)) return false;

      if (query) {
        const hay = (it.name + " " + it.short_name + " " + it.category + " " + it.ticker).toLowerCase();
        if (hay.indexOf(query) === -1) return false;
      }
      return true;
    });

    if (state.viewTab === "list" && window.DetailModal && filtered.length > 0) {
      window.DetailModal.setActiveSequence(filtered.map(function (it) { return it.id; }));
    }

    if (countBadge) {
      countBadge.textContent = filtered.length + " / " + allItems.length + "品目";
    }

    if (filtered.length === 0) {
      container.innerHTML = '<div style="padding:20px;text-align:center;color:#64748B;font-size:0.82rem;">該当する品目がありません</div>';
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
      const hallShort = (HALL_CONFIG[it.hall] && HALL_CONFIG[it.hall].badge.split("・")[0]) || "";
      const fxTag = it.checks && it.checks.fx_inverted ? " [為替逆転]" : "";

      return (
        '<button type="button" class="catalog-row" data-item-id="' + it.id + '">' +
        '<div class="cat-row-left">' +
        '<span class="cat-floor-tag ' + floorCls + '">' + it.floor + "</span>" +
        '<div class="cat-name-wrap">' +
        '<div class="cat-item-name">' + it.name + "</div>" +
        '<div class="cat-item-sub"><span class="cat-hall-pill">' + hallShort + "</span>" + it.category + fxTag + "</div>" +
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

  function renderAll(allItems, dynamicProxies, state) {
    renderFloorMap(allItems, dynamicProxies, state);
    renderCatalogList(allItems, state);
  }

  return { renderAll: renderAll };
})();
