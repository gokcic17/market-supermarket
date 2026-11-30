/**
 * shelf_renderer.js
 * 選択中の店舗・フロア・時間軸に応じたエンド陳列＆カテゴリ別商品棚の描画ロジック
 */

window.ShelfRenderer = (function () {
  "use strict";

  const STORE_META = {
    supermarket: {
      badge: "本館定番フロア",
      title: "スーパー本館（世界の重要原料＆日本の看板指標）",
      desc: "世界経済と物価の大きな流れを掴むための厳選ラインナップ。上段は特に注目度の高い大型商品棚です。"
    },
    specialty_materials: {
      badge: "専門館 A",
      title: "資材・建材専門店（金属・木材・鉄鋼・セメント・塩ビ）",
      desc: "建設現場やインフラ・製造業のコストに直結する資材関連の品目を集めた専門フロアです。"
    },
    specialty_energy: {
      badge: "専門館 B",
      title: "エネルギー・貴金属専門店（原油・燃料油・貴金属・電力）",
      desc: "発電・輸送燃料と、産業・安全資産の貴金属をじっくり比較できる専門フロアです。"
    },
    specialty_food: {
      badge: "専門館 C",
      title: "食料・繊維専門店（穀物・砂糖・コーヒー・綿花・食品メーカー）",
      desc: "スーパーの食卓に並ぶ食品・飲料・衣料の川上から川下までを追う専門フロアです。"
    }
  };

  const TIMEFRAME_LABELS = {
    "1d": "前営業日比",
    "1w": "1週間比",
    "1m": "1ヶ月比",
    "1y": "1年前比"
  };

  /**
   * カテゴリ別の親しみやすいインラインSVGアイコンを返す
   */
  function getCategorySvgIcon(category) {
    if (category.indexOf("為替") !== -1) {
      return '<svg viewBox="0 0 32 32" width="24" height="24"><circle cx="13" cy="16" r="9" fill="#FFD166" stroke="#232129" stroke-width="2"/><circle cx="20" cy="16" r="9" fill="#67E8F9" stroke="#232129" stroke-width="2"/><text x="20" y="20" text-anchor="middle" font-size="11" font-weight="900" fill="#232129">¥</text></svg>';
    }
    if (category.indexOf("エネルギー") !== -1 || category.indexOf("石油") !== -1) {
      return '<svg viewBox="0 0 32 32" width="24" height="24"><rect x="8" y="6" width="16" height="20" rx="3" fill="#FB923C" stroke="#232129" stroke-width="2"/><line x1="8" y1="12" x2="24" y2="12" stroke="#232129" stroke-width="2"/><line x1="8" y1="20" x2="24" y2="20" stroke="#232129" stroke-width="2"/></svg>';
    }
    if (category.indexOf("貴金属") !== -1) {
      return '<svg viewBox="0 0 32 32" width="24" height="24"><polygon points="6,23 11,11 21,11 26,23" fill="#FACC15" stroke="#232129" stroke-width="2" stroke-linejoin="round"/></svg>';
    }
    if (category.indexOf("産業金属") !== -1 || category.indexOf("電線") !== -1 || category.indexOf("鉄鋼") !== -1) {
      return '<svg viewBox="0 0 32 32" width="24" height="24"><path d="M8 7 H24 V11 H18 V21 H24 V25 H8 V21 H14 V11 H8 Z" fill="#60A5FA" stroke="#232129" stroke-width="2" stroke-linejoin="round"/></svg>';
    }
    if (category.indexOf("建材") !== -1 || category.indexOf("建設") !== -1 || category.indexOf("不動産") !== -1) {
      return '<svg viewBox="0 0 32 32" width="24" height="24"><rect x="7" y="9" width="18" height="17" rx="2" fill="#A7F3D0" stroke="#232129" stroke-width="2"/><path d="M5 11 L16 4 L27 11" fill="none" stroke="#232129" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
    if (category.indexOf("穀物") !== -1 || category.indexOf("食料") !== -1 || category.indexOf("食品") !== -1 || category.indexOf("嗜好") !== -1) {
      return '<svg viewBox="0 0 32 32" width="24" height="24"><ellipse cx="16" cy="16" rx="7" ry="10" fill="#FDE047" stroke="#232129" stroke-width="2"/><line x1="16" y1="7" x2="16" y2="25" stroke="#232129" stroke-width="1.8"/></svg>';
    }
    if (category.indexOf("海運") !== -1) {
      return '<svg viewBox="0 0 32 32" width="24" height="24"><polygon points="4,19 28,19 24,25 8,25" fill="#38BDF8" stroke="#232129" stroke-width="2"/><rect x="10" y="11" width="12" height="8" fill="#F43F5E" stroke="#232129" stroke-width="2"/></svg>';
    }
    if (category.indexOf("半導体") !== -1) {
      return '<svg viewBox="0 0 32 32" width="24" height="24"><rect x="9" y="9" width="14" height="14" rx="2" fill="#C084FC" stroke="#232129" stroke-width="2"/><line x1="13" y1="5" x2="13" y2="9" stroke="#232129" stroke-width="2"/><line x1="19" y1="5" x2="19" y2="9" stroke="#232129" stroke-width="2"/><line x1="13" y1="23" x2="13" y2="27" stroke="#232129" stroke-width="2"/><line x1="19" y1="23" x2="19" y2="27" stroke="#232129" stroke-width="2"/></svg>';
    }
    // デフォルト（日本株・商社・銀行・電力等）
    return '<svg viewBox="0 0 32 32" width="24" height="24"><polyline points="5,23 12,15 18,18 27,8" fill="none" stroke="#FF6B2B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="27" cy="8" r="3" fill="#232129"/></svg>';
  }

  /**
   * 選択時間軸での騰落率とシール種別を算出する
   */
  function evaluateDisplayMetrics(item, timeframe) {
    const pct = item.change_pct && item.change_pct[timeframe] !== undefined ? item.change_pct[timeframe] : 0;
    const rangePos = item.stats_1y ? item.stats_1y.range_pos : 0.5;

    // 1dのときはPython側で判定済みのバッジを優先利用し、他期間では動的にしきい値判定
    if (timeframe === "1d" && item.badge) {
      return {
        pct: pct,
        tone: item.badge.type,
        sealLabel: item.badge.label,
        popComment: item.badge.pop_comment
      };
    }

    const scaleFactor = timeframe === "1w" ? 1.8 : timeframe === "1m" ? 3.2 : 6.0;
    if (pct <= -2.5 * scaleFactor) {
      return {
        pct: pct,
        tone: "bargain",
        sealLabel: "期間大特価！",
        popComment: TIMEFRAME_LABELS[timeframe] + "で大幅値下がり中"
      };
    }
    if (pct <= -1.0 * scaleFactor) {
      return {
        pct: pct,
        tone: "discount",
        sealLabel: "値下がり圏",
        popComment: TIMEFRAME_LABELS[timeframe] + "でお買い得水準"
      };
    }
    if (pct >= 2.5 * scaleFactor) {
      return {
        pct: pct,
        tone: "surge",
        sealLabel: "期間高騰！",
        popComment: TIMEFRAME_LABELS[timeframe] + "で急ピッチ上昇"
      };
    }
    if (pct >= 1.0 * scaleFactor) {
      return {
        pct: pct,
        tone: "rising",
        sealLabel: "上昇トレンド",
        popComment: TIMEFRAME_LABELS[timeframe] + "で値上がり傾向"
      };
    }

    return {
      pct: pct,
      tone: "normal",
      sealLabel: rangePos <= 0.15 ? "1年安値圏" : rangePos >= 0.85 ? "1年高値圏" : "安定推移",
      popComment: item.badge ? item.badge.pop_comment : "落ち着いた値動きです"
    };
  }

  function createProductCardHtml(item, state, forceCompact) {
    const isHigh = !forceCompact && item.priority === "high";
    const metrics = evaluateDisplayMetrics(item, state.timeframe);
    const sign = metrics.pct > 0 ? "+" : "";
    const changeClass = metrics.pct > 0.05 ? "is-up" : metrics.pct < -0.05 ? "is-down" : "is-flat";

    const displayPrice =
      state.currency === "raw"
        ? window.SvgChart.formatNumber(item.price_raw)
        : window.SvgChart.formatNumber(item.price_jpy);
    const displayUnit = state.currency === "raw" ? item.raw_unit_label : item.unit_label;

    const rangePos = item.stats_1y ? item.stats_1y.range_pos : 0.5;
    let rangeTagHtml = "";
    if (rangePos <= 0.15) {
      rangeTagHtml = '<span class="mini-tag tag-range-low">1年安値圏</span>';
    } else if (rangePos >= 0.85) {
      rangeTagHtml = '<span class="mini-tag tag-range-high">1年高値圏</span>';
    }

    const highExtraHtml = isHigh
      ? '<div class="high-priority-extra">' +
        '<p class="card-summary-snippet">' +
        item.summary +
        "</p>" +
        '<div class="mini-sparkline-box">' +
        window.SvgChart.createSparklineSvg(item.history, state.currency) +
        "</div>" +
        "</div>"
      : "";

    return (
      '<article class="product-card tone-' +
      metrics.tone +
      (isHigh ? " is-high-priority" : "") +
      '" data-item-id="' +
      item.id +
      '" tabindex="0" role="button" aria-label="' +
      item.name +
      'の詳細を見る">' +
      '<span class="pop-seal seal-' +
      metrics.tone +
      '">' +
      metrics.sealLabel +
      "</span>" +
      '<div class="card-top">' +
      '<div class="item-icon-box" aria-hidden="true">' +
      getCategorySvgIcon(item.category) +
      "</div>" +
      "<div>" +
      '<div class="card-meta-tags">' +
      '<span class="mini-tag">' +
      item.floor +
      "</span>" +
      '<span class="mini-tag">' +
      item.category +
      "</span>" +
      rangeTagHtml +
      "</div>" +
      '<h3 class="card-title">' +
      item.name +
      "</h3>" +
      "</div>" +
      "</div>" +
      '<div class="card-price-row">' +
      '<div class="price-tag-main">' +
      '<span class="price-number">' +
      displayPrice +
      "</span>" +
      '<span class="price-unit">' +
      displayUnit +
      "</span>" +
      "</div>" +
      '<span class="change-pill ' +
      changeClass +
      '">' +
      sign +
      metrics.pct.toFixed(2) +
      "%</span>" +
      "</div>" +
      highExtraHtml +
      '<div class="card-pop-footer">' +
      '<span class="pop-voice">💬 ' +
      metrics.popComment +
      "</span>" +
      '<span class="card-detail-cue">推移を見る ›</span>' +
      "</div>" +
      "</article>"
    );
  }

  /**
   * 店舗バナー・エンド陳列・カテゴリ棚をすべて再描画する
   */
  function renderAll(allItems, state) {
    // 1. 店舗案内バナー更新
    const storeInfo = STORE_META[state.store] || STORE_META.supermarket;
    const bannerEl = document.getElementById("store-banner");
    if (bannerEl) {
      bannerEl.setAttribute("data-store-theme", state.store);
    }
    document.getElementById("store-banner-badge").textContent = storeInfo.badge;
    document.getElementById("store-banner-title").textContent = storeInfo.title;
    document.getElementById("store-banner-desc").textContent = storeInfo.desc;

    // 2. 店舗＆フロアで一次フィルタ
    const storeFiltered = allItems.filter(function (it) {
      const matchStore = it.store === state.store;
      const matchFloor = state.floor === "all" || it.floor === state.floor;
      return matchStore && matchFloor;
    });

    // 3. 本日の目玉コーナー（エンド陳列）：選択期間で下落TOP2 ＆ 上昇TOP2 を抽出
    const endcapGrid = document.getElementById("endcap-grid");
    const periodNote = document.getElementById("endcap-period-note");
    if (periodNote) {
      periodNote.textContent = TIMEFRAME_LABELS[state.timeframe] + "で大きく動いたお買い得品・高騰警戒品";
    }

    if (endcapGrid) {
      if (storeFiltered.length === 0) {
        endcapGrid.innerHTML =
          '<div style="grid-column:1/-1;color:#6B7280;font-size:0.86rem;">このフロア条件に該当する商品はありません。</div>';
      } else {
        const sortedAsc = storeFiltered.slice().sort(function (a, b) {
          return (a.change_pct[state.timeframe] || 0) - (b.change_pct[state.timeframe] || 0);
        });
        const sortedDesc = storeFiltered.slice().sort(function (a, b) {
          return (b.change_pct[state.timeframe] || 0) - (a.change_pct[state.timeframe] || 0);
        });

        const picks = [];
        const pickedIds = {};

        // 値下がり目玉（最大2件）
        sortedAsc.slice(0, 2).forEach(function (it) {
          if (!pickedIds[it.id]) {
            picks.push(it);
            pickedIds[it.id] = true;
          }
        });
        // 値上がり警戒（最大2件）
        sortedDesc.slice(0, 2).forEach(function (it) {
          if (!pickedIds[it.id]) {
            picks.push(it);
            pickedIds[it.id] = true;
          }
        });

        endcapGrid.innerHTML = picks
          .map(function (it) {
            return createProductCardHtml(it, state, true);
          })
          .join("");
      }
    }

    // 4. バッジ絞り込み＆テキスト検索を適用
    const query = (state.searchQuery || "").trim().toLowerCase();
    const visibleItems = storeFiltered.filter(function (it) {
      const m = evaluateDisplayMetrics(it, state.timeframe);
      if (state.badgeFilter === "down" && m.pct >= 0) return false;
      if (state.badgeFilter === "up" && m.pct <= 0) return false;

      if (query) {
        const hay = [
          it.name,
          it.short_name,
          it.category,
          it.ticker,
          it.summary,
          (it.keywords || []).join(" ")
        ]
          .join(" ")
          .toLowerCase();
        if (hay.indexOf(query) === -1) return false;
      }
      return true;
    });

    // 5. カテゴリ別にグルーピングして商品棚を描画
    const shelfContainer = document.getElementById("shelf-container");
    if (!shelfContainer) return;

    if (visibleItems.length === 0) {
      shelfContainer.innerHTML =
        '<div class="empty-shelf-message">' +
        "<h3>該当する商品が見つかりませんでした</h3>" +
        "<p>フロア切替を「全フロア」にするか、検索キーワード・絞り込み条件をリセットしてみてください。</p>" +
        "</div>";
      return;
    }

    const categoryOrder = [];
    const categoryGroups = {};
    visibleItems.forEach(function (it) {
      if (!categoryGroups[it.category]) {
        categoryGroups[it.category] = [];
        categoryOrder.push(it.category);
      }
      categoryGroups[it.category].push(it);
    });

    shelfContainer.innerHTML = categoryOrder
      .map(function (catName) {
        const groupItems = categoryGroups[catName];
        const floorTag = groupItems[0].floor;
        const floorClass = floorTag === "1F" ? "floor-1f" : "floor-2f";

        // 上段（priority === "high"）と通常段（priority !== "high"）に分離
        const upperItems = groupItems.filter(function (i) {
          return i.priority === "high";
        });
        const normalItems = groupItems.filter(function (i) {
          return i.priority !== "high";
        });

        let bodyHtml = "";
        if (upperItems.length > 0) {
          bodyHtml +=
            "<div>" +
            '<div class="shelf-tier-label">👑 上段プライム棚（主要・注目品目）</div>' +
            '<div class="shelf-grid">' +
            upperItems
              .map(function (it) {
                return createProductCardHtml(it, state, false);
              })
              .join("") +
            "</div>" +
            '<div class="shelf-plank" aria-hidden="true"></div>' +
            "</div>";
        }

        if (normalItems.length > 0) {
          bodyHtml +=
            "<div>" +
            (upperItems.length > 0 ? '<div class="shelf-tier-label">📦 定番陳列棚</div>' : "") +
            '<div class="shelf-grid">' +
            normalItems
              .map(function (it) {
                return createProductCardHtml(it, state, false);
              })
              .join("") +
            "</div>" +
            '<div class="shelf-plank" aria-hidden="true"></div>' +
            "</div>";
        }

        return (
          '<section class="shelf-section">' +
          '<div class="shelf-header">' +
          '<div class="shelf-title-group">' +
          '<span class="shelf-floor-tag ' +
          floorClass +
          '">' +
          floorTag +
          "</span>" +
          '<h3 class="shelf-category-name">' +
          catName +
          "コーナー</h3>" +
          "</div>" +
          '<span class="shelf-count">陳列 ' +
          groupItems.length +
          " 品目</span>" +
          "</div>" +
          '<div class="shelf-body">' +
          bodyHtml +
          "</div>" +
          "</section>"
        );
      })
      .join("");
  }

  return {
    renderAll: renderAll
  };
})();
