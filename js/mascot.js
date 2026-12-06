/**
 * mascot.js
 * 1) フラット統一UIアイコンセット（全画面の絵文字置換・単色2px線画SVG）
 * 2) オレンジ系ペンギン店員マスコット「市況ちゃん」インラインSVG（4表情）＆9専門館別解説・豆知識エンジン
 */

window.ShikyoMascot = (function () {
  "use strict";

  const FLAT_UI_ICONS = {
    store: '<svg viewBox="0 0 24 24"><path d="M3 9l2-5h14l2 5"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/></svg>',
    commodity: '<svg viewBox="0 0 24 24"><polygon points="12 3 21 8 21 16 12 21 3 16 3 8 12 3"/><line x1="12" y1="12" x2="21" y2="8"/><line x1="12" y1="12" x2="12" y2="21"/><line x1="12" y1="12" x2="3" y2="8"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18"/></svg>',
    layers: '<svg viewBox="0 0 24 24"><polygon points="12 3 2 8 12 13 22 8 12 3"/><polyline points="2 13 12 18 22 13"/><polyline points="2 18 12 23 22 18"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/></svg>',
    bank: '<svg viewBox="0 0 24 24"><polygon points="12 3 2 8 22 8 12 3"/><line x1="5" y1="8" x2="5" y2="18"/><line x1="10" y1="8" x2="10" y2="18"/><line x1="14" y1="8" x2="14" y2="18"/><line x1="19" y1="8" x2="19" y2="18"/><line x1="2" y1="19" x2="22" y2="19"/></svg>',
    cpu: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="2" x2="9" y2="6"/><line x1="15" y1="2" x2="15" y2="6"/><line x1="9" y1="18" x2="9" y2="22"/><line x1="15" y1="18" x2="15" y2="22"/><line x1="2" y1="9" x2="6" y2="9"/><line x1="2" y1="15" x2="6" y2="15"/><line x1="18" y1="9" x2="22" y2="9"/><line x1="18" y1="15" x2="22" y2="15"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M20 4C11 4 5 9 5 17c0 1.5.4 2.8 1 4 3-5 8-8 14-9-1 5-5 9-11 9"/><path d="M4 20l6-6"/></svg>',
    building: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="1"/><line x1="9" y1="7" x2="10" y2="7"/><line x1="14" y1="7" x2="15" y2="7"/><line x1="9" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="15" y2="11"/><line x1="9" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="15" y2="15"/></svg>',
    map: '<svg viewBox="0 0 24 24"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21 3 6"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
    list: '<svg viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>',
    swap: '<svg viewBox="0 0 24 24"><polyline points="17 2 21 6 17 10"/><line x1="3" y1="6" x2="21" y2="6"/><polyline points="7 22 3 18 7 14"/><line x1="21" y1="18" x2="3" y2="18"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.5" y2="16.5"/></svg>',
    trendUp: '<svg viewBox="0 0 24 24"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    trendDown: '<svg viewBox="0 0 24 24"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>',
    quiz: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7"/><circle cx="12" cy="16.5" r="0.6" fill="currentColor"/></svg>',
    undo: '<svg viewBox="0 0 24 24"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>',
    close: '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 0-3 3V4z"/><line x1="8" y1="8" x2="15" y2="8"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><polyline points="7 15 11 11 14 14 20 8"/></svg>',
    box: '<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
    bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/></svg>',
    sliders: '<svg viewBox="0 0 24 24"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
    scale: '<svg viewBox="0 0 24 24"><line x1="12" y1="3" x2="12" y2="20"/><line x1="5" y1="7" x2="19" y2="7"/><path d="M5 7l-3 6h6l-3-6z"/><path d="M19 7l-3 6h6l-3-6z"/><line x1="8" y1="20" x2="16" y2="20"/></svg>',
    history: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    userCheck: '<svg viewBox="0 0 24 24"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><polyline points="16 11 18 13 22 9"/></svg>',
    compass: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
  };

  const HALL_GUIDES = {
    main_35: [
      "ここは本館・中核35売り場だペン！奥の1F（為替・エネルギー）が動くと、左右の金属・穀物を経て中央の2F日本市場へ波及するペン♪",
      "上部の専門館タブか「専門館クイック移動」から、コモディティ館など8つの専門館へ一発ジャンプできるペン！"
    ],
    hall_commodities: [
      "資源・コモディティ館へようこそ！原油・金・銅・小麦・コーヒーなど48品目の一次産品を陳列中だペン！",
      "銅（ドクター・カッパー）は世界の建設・製造業の景気を映す鏡、金（GOLD）は実質金利や地政学リスクのバロメーターだペン！"
    ],
    hall_global_macro: [
      "世界通貨・金利・指数館だペン！ドル円や新興国通貨、米国債10年利回り、世界の株価指数とVIX恐怖指数を一覧できるペン！",
      "米10年債利回りが急上昇すると、ハイテク株や新興国通貨に逆風が吹きやすいのが相場のセオリーだペン。"
    ],
    hall_materials: [
      "建設・素材・インフラ館だペン！ゼネコン・サブコン・鉄鋼・電線・セメント・化学など38品目が並ぶ売り場だペン！",
      "1Fの銅・鉄鉱石・木材・燃料価格の変化が、時間差で資材単価や工事採算にどう波及するか見比べてみようペン！"
    ],
    hall_logistics_energy: [
      "運輸・物流・電力供給館へようこそ！電力・都市ガス・石油元売・海運・陸運・鉄道・空運の26品目を陳列しているペン！",
      "原油価格（WTI・ブレント）と為替の掛け算が、燃料サーチャージや電気・ガス料金の原価に直結するペン。"
    ],
    hall_finance_re: [
      "金融・不動産・商社館だペン！メガバンク・地銀・損保・J-REIT・総合商社など29品目が集まっているペン！",
      "金利上昇局面では銀行の利ざや改善が期待される一方、借入比率の高い不動産・REITは利払い負担が意識されやすいペン。"
    ],
    hall_tech_auto: [
      "ハイテク・自動車・機械館だペン！半導体製造装置・電子部品・自動車・建機・FAロボットの28品目をチェックだペン！",
      "輸出比率が高いセクターなので、ドル円やユーロ円のトレンドと世界設備投資サイクルの両面を見るのがコツだペン！"
    ],
    hall_food_life: [
      "食料・消費・生活・医療館へようこそ！食品・飲料・スーパー・百貨店・外食・通信・医薬品の32品目を陳列中だペン！",
      "穀物や食用油の相場変動、そして国内の実質賃金やインバウンド消費の勢いが業績を左右する売り場だペン！"
    ],
    hall_prime_complement: [
      "プライム主力・中堅補完館だペン！各業種の2番手・3番手や世界主要銘柄を含む252品目をカテゴリ別に整理しているペン！",
      "トップ企業だけでなく補完銘柄まで並べて見ると、セクター全体の底堅さや出遅れ修正の動きがよくわかるペン！"
    ]
  };

  function getUiIcon(name) {
    return FLAT_UI_ICONS[name] || FLAT_UI_ICONS.store;
  }

  function hydrateUiIcons(root) {
    const scope = root || document;
    scope.querySelectorAll(".flat-ui-icon[data-ui-icon]").forEach(function (el) {
      const key = el.getAttribute("data-ui-icon");
      el.innerHTML = getUiIcon(key);
    });
  }

  function getHallGuide(hallId, tipOffset) {
    const list = HALL_GUIDES[hallId] || HALL_GUIDES.main_35;
    const idx = Math.abs(tipOffset || 0) % list.length;
    return list[idx];
  }

  function getSvg(mood, size) {
    const px = size || 56;
    const m = mood || "greet";

    let eyesHtml = "";
    let beakHtml = "";
    let wingHtml = "";
    let badgeHtml = "";

    if (m === "happy") {
      eyesHtml =
        '<path d="M29 44 Q33 39 37 44" fill="none" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M51 44 Q55 39 59 44" fill="none" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/>';
      beakHtml =
        '<path d="M40 46 Q44 43 48 46 Q44 54 40 46 Z" fill="#F59E0B" stroke="#1E293B" stroke-width="2"/>' +
        '<path d="M41 48 Q44 53 47 48 Z" fill="#E11D48"/>';
      wingHtml =
        '<path d="M22 57 Q11 49 16 41 Q21 45 25 53 Z" fill="#334155" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M66 57 Q74 52 72 46 Q67 49 63 55 Z" fill="#334155" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<rect x="65" y="34" width="16" height="20" rx="2" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.8"/>' +
        '<polyline points="68,49 71,44 74,46 78,39" fill="none" stroke="#E11D48" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (m === "shock") {
      eyesHtml =
        '<circle cx="33" cy="43" r="4.2" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>' +
        '<circle cx="33" cy="43" r="1.6" fill="#1E293B"/>' +
        '<circle cx="55" cy="43" r="4.2" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>' +
        '<circle cx="55" cy="43" r="1.6" fill="#1E293B"/>';
      beakHtml =
        '<ellipse cx="44" cy="49" rx="4.2" ry="5" fill="#F59E0B" stroke="#1E293B" stroke-width="2"/>' +
        '<ellipse cx="44" cy="49.5" rx="2.2" ry="3" fill="#E11D48"/>';
      wingHtml =
        '<path d="M24 58 Q18 47 26 45 Q29 51 28 58 Z" fill="#334155" stroke="#1E293B" stroke-width="2"/>' +
        '<path d="M64 58 Q70 47 62 45 Q59 51 60 58 Z" fill="#334155" stroke="#1E293B" stroke-width="2"/>';
      badgeHtml =
        '<path d="M13 24 L17 29 L12 31 L16 36" fill="none" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M75 24 L71 29 L76 31 L72 36" fill="none" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>';
    } else if (m === "sad") {
      eyesHtml =
        '<path d="M29 38 L37 40" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M59 38 L51 40" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="33" cy="44" r="3.4" fill="#1E293B"/>' +
        '<circle cx="55" cy="44" r="3.4" fill="#1E293B"/>';
      beakHtml =
        '<path d="M40 50 Q44 46 48 50 Q44 52 40 50 Z" fill="#F59E0B" stroke="#1E293B" stroke-width="2"/>';
      wingHtml =
        '<path d="M23 58 Q22 69 31 70 Q32 63 28 57 Z" fill="#334155" stroke="#1E293B" stroke-width="2"/>' +
        '<path d="M65 58 Q66 69 57 70 Q56 63 60 57 Z" fill="#334155" stroke="#1E293B" stroke-width="2"/>';
      badgeHtml =
        '<path d="M64 34 Q67 39 64 41 Q61 39 64 34 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="1.2"/>';
    } else {
      eyesHtml =
        '<circle cx="33" cy="43" r="3.5" fill="#1E293B"/>' +
        '<circle cx="32" cy="41.8" r="1.2" fill="#FFFFFF"/>' +
        '<circle cx="55" cy="43" r="3.5" fill="#1E293B"/>' +
        '<circle cx="54" cy="41.8" r="1.2" fill="#FFFFFF"/>';
      beakHtml =
        '<path d="M40 46 Q44 43 48 46 Q44 53 40 46 Z" fill="#F59E0B" stroke="#1E293B" stroke-width="2"/>';
      wingHtml =
        '<path d="M22 57 Q10 47 16 39 Q22 44 25 53 Z" fill="#334155" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M66 57 Q76 64 71 70 Q65 66 63 59 Z" fill="#334155" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>';
    }

    return (
      '<svg viewBox="0 0 88 88" width="' + px + '" height="' + px + '" class="shikyo-penguin-svg" aria-hidden="true">' +
      '<path d="M27 77 Q33 74 39 77 L38 82 Q33 80 28 82 Z" fill="#F59E0B" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M49 77 Q55 74 61 77 L60 82 Q55 80 50 82 Z" fill="#F59E0B" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
      '<ellipse cx="44" cy="48" rx="23" ry="30" fill="#334155" stroke="#1E293B" stroke-width="2.4"/>' +
      '<path d="M26 42 Q26 28 36 28 Q41 28 44 33 Q47 28 52 28 Q62 28 62 42 Q64 73 44 73 Q24 73 26 42 Z" fill="#FFFBEB"/>' +
      '<ellipse cx="28" cy="48" rx="3.8" ry="2.2" fill="#FDA4AF"/>' +
      '<ellipse cx="60" cy="48" rx="3.8" ry="2.2" fill="#FDA4AF"/>' +
      '<path d="M22 28 Q23 15 44 15 Q65 15 66 28 Z" fill="#EA580C" stroke="#1E293B" stroke-width="2.2"/>' +
      '<path d="M19 28 Q44 22 69 28 Q66 33 44 31 Q22 33 19 28 Z" fill="#F97316" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>' +
      eyesHtml +
      beakHtml +
      '<path d="M29 53 H59 L62 73 Q44 76 26 73 Z" fill="#EA580C" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M29 53 L25 47 M59 53 L63 47" stroke="#EA580C" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M36 62 H52 V67 Q44 71 36 67 Z" fill="#F97316" stroke="#1E293B" stroke-width="1.6"/>' +
      '<rect x="50" y="55.5" width="7.5" height="3.8" rx="1" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.2"/>' +
      wingHtml +
      badgeHtml +
      "</svg>"
    );
  }

  return {
    getSvg: getSvg,
    getUiIcon: getUiIcon,
    hydrateUiIcons: hydrateUiIcons,
    getHallGuide: getHallGuide
  };
})();
