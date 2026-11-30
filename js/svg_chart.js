/**
 * svg_chart.js
 * 外部ライブラリ不使用のインラインSVG推移グラフ描画モジュール
 */

window.SvgChart = (function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        el.setAttribute(key, String(attrs[key]));
      });
    }
    return el;
  }

  function formatNumber(val) {
    if (val === null || val === undefined || isNaN(val)) return "--";
    if (Math.abs(val) >= 1000) {
      return val.toLocaleString("ja-JP", { maximumFractionDigits: 1 });
    }
    if (Math.abs(val) >= 10) {
      return val.toLocaleString("ja-JP", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return val.toLocaleString("ja-JP", { minimumFractionDigits: 2, maximumFractionDigits: 3 });
  }

  function sliceByPeriod(history, period) {
    if (!Array.isArray(history) || history.length === 0) return [];
    const counts = {
      "1m": 22,
      "3m": 63,
      "6m": 126,
      "1y": 252
    };
    const limit = counts[period] || 252;
    return history.slice(-limit);
  }

  function computeMovingAverage(values, windowSize) {
    const result = [];
    for (let i = 0; i < values.length; i++) {
      const start = Math.max(0, i - windowSize + 1);
      let sum = 0;
      let count = 0;
      for (let j = start; j <= i; j++) {
        sum += values[j];
        count++;
      }
      result.push(sum / count);
    }
    return result;
  }

  /**
   * 推移グラフをコンテナ内にSVG描画する
   */
  function render(container, history, options) {
    if (!container) return;
    container.innerHTML = "";

    const opts = Object.assign(
      {
        period: "1y",
        currency: "jpy",
        unitLabel: "円",
        rawUnitLabel: "USD",
        showMA: true
      },
      options || {}
    );

    const series = sliceByPeriod(history, opts.period);
    if (series.length < 2) {
      container.innerHTML = '<div style="padding:32px;text-align:center;color:#6B7280;">グラフ表示に必要な履歴データが不足しています。</div>';
      return;
    }

    const field = opts.currency === "raw" ? "raw" : "jpy";
    const unit = opts.currency === "raw" ? opts.rawUnitLabel : opts.unitLabel;
    const values = series.map(function (d) {
      return Number(d[field]);
    });

    const maWindow = opts.period === "1m" ? 5 : 20;
    const maValues = opts.showMA ? computeMovingAverage(values, maWindow) : [];

    // 全体の上昇/下落トレンド色判定
    const isUpTrend = values[values.length - 1] >= values[0];
    const strokeColor = isUpTrend ? "#E11D48" : "#0284C7";
    const gradStartColor = isUpTrend ? "rgba(244, 63, 94, 0.28)" : "rgba(6, 182, 212, 0.28)";
    const gradEndColor = isUpTrend ? "rgba(244, 63, 94, 0.02)" : "rgba(6, 182, 212, 0.02)";

    // SVG座標系設定
    const width = 760;
    const height = 270;
    const padLeft = 74;
    const padRight = 24;
    const padTop = 26;
    const padBottom = 36;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    let minVal = Math.min.apply(null, values);
    let maxVal = Math.max.apply(null, values);
    if (opts.showMA && maValues.length > 0) {
      minVal = Math.min(minVal, Math.min.apply(null, maValues));
      maxVal = Math.max(maxVal, Math.max.apply(null, maValues));
    }

    const span = maxVal - minVal;
    const margin = span > 0 ? span * 0.12 : Math.max(1, maxVal * 0.05);
    const yMin = Math.max(0, minVal - margin);
    const yMax = maxVal + margin;
    const yRange = yMax - yMin || 1;

    function getX(index) {
      if (series.length === 1) return padLeft + plotW / 2;
      return padLeft + (index / (series.length - 1)) * plotW;
    }

    function getY(val) {
      return padTop + plotH - ((val - yMin) / yRange) * plotH;
    }

    const svg = createSvgEl("svg", {
      viewBox: "0 0 " + width + " " + height,
      role: "img",
      "aria-label": "価格推移グラフ"
    });

    // グラデーション定義
    const defs = createSvgEl("defs");
    const gradId = "areaGrad_" + Math.random().toString(36).slice(2, 8);
    const linearGrad = createSvgEl("linearGradient", {
      id: gradId,
      x1: "0%",
      y1: "0%",
      x2: "0%",
      y2: "100%"
    });
    linearGrad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": gradStartColor }));
    linearGrad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": gradEndColor }));
    defs.appendChild(linearGrad);
    svg.appendChild(defs);

    // Y軸水平グリッド＆目盛りラベル（5段階）
    const gridSteps = 4;
    for (let i = 0; i <= gridSteps; i++) {
      const ratio = i / gridSteps;
      const val = yMin + yRange * ratio;
      const yPos = getY(val);

      svg.appendChild(
        createSvgEl("line", {
          x1: padLeft,
          y1: yPos.toFixed(1),
          x2: width - padRight,
          y2: yPos.toFixed(1),
          stroke: "#E6E0D2",
          "stroke-width": "1",
          "stroke-dasharray": i === 0 ? "none" : "4,4"
        })
      );

      const labelText = createSvgEl("text", {
        x: padLeft - 8,
        y: (yPos + 4).toFixed(1),
        "text-anchor": "end",
        "font-size": "11",
        "font-weight": "700",
        fill: "#6B7280"
      });
      labelText.textContent = formatNumber(val);
      svg.appendChild(labelText);
    }

    // 単位ラベル（左上）
    const unitText = createSvgEl("text", {
      x: padLeft - 8,
      y: 14,
      "text-anchor": "end",
      "font-size": "10",
      "font-weight": "800",
      fill: "#575366"
    });
    unitText.textContent = "(" + unit + ")";
    svg.appendChild(unitText);

    // X軸日付ラベル（開始・中間・最新）
    const xLabelIndices = [0, Math.floor((series.length - 1) / 2), series.length - 1];
    xLabelIndices.forEach(function (idx, posIdx) {
      const xPos = getX(idx);
      const anchor = posIdx === 0 ? "start" : posIdx === 2 ? "end" : "middle";
      const dText = createSvgEl("text", {
        x: xPos.toFixed(1),
        y: height - 10,
        "text-anchor": anchor,
        "font-size": "11",
        "font-weight": "700",
        fill: "#6B7280"
      });
      dText.textContent = series[idx].date;
      svg.appendChild(dText);
    });

    // エリア塗りつぶしパス
    const lineCoords = values.map(function (v, idx) {
      return getX(idx).toFixed(1) + "," + getY(v).toFixed(1);
    });
    const areaPoints =
      padLeft.toFixed(1) +
      "," +
      (padTop + plotH).toFixed(1) +
      " " +
      lineCoords.join(" ") +
      " " +
      (padLeft + plotW).toFixed(1) +
      "," +
      (padTop + plotH).toFixed(1);

    svg.appendChild(
      createSvgEl("polygon", {
        points: areaPoints,
        fill: "url(#" + gradId + ")"
      })
    );

    // 移動平均線（破線）
    if (opts.showMA && maValues.length > 0) {
      const maCoords = maValues.map(function (v, idx) {
        return getX(idx).toFixed(1) + "," + getY(v).toFixed(1);
      });
      svg.appendChild(
        createSvgEl("polyline", {
          points: maCoords.join(" "),
          fill: "none",
          stroke: "#F59E0B",
          "stroke-width": "2",
          "stroke-dasharray": "5,4",
          "stroke-linecap": "round"
        })
      );
    }

    // メイン価格ライン
    svg.appendChild(
      createSvgEl("polyline", {
        points: lineCoords.join(" "),
        fill: "none",
        stroke: strokeColor,
        "stroke-width": "2.8",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
      })
    );

    // 期間内 最高値・最安値マーカー
    let maxIdx = 0;
    let minIdx = 0;
    values.forEach(function (v, idx) {
      if (v > values[maxIdx]) maxIdx = idx;
      if (v < values[minIdx]) minIdx = idx;
    });

    const maxPoint = createSvgEl("circle", {
      cx: getX(maxIdx).toFixed(1),
      cy: getY(values[maxIdx]).toFixed(1),
      r: "4.5",
      fill: "#E11D48",
      stroke: "#FFFFFF",
      "stroke-width": "1.5"
    });
    svg.appendChild(maxPoint);

    const minPoint = createSvgEl("circle", {
      cx: getX(minIdx).toFixed(1),
      cy: getY(values[minIdx]).toFixed(1),
      r: "4.5",
      fill: "#0284C7",
      stroke: "#FFFFFF",
      "stroke-width": "1.5"
    });
    svg.appendChild(minPoint);

    // 凡例（右上）
    const legendGroup = createSvgEl("g", {
      transform: "translate(" + (width - 210) + ", 14)"
    });
    legendGroup.appendChild(
      createSvgEl("line", { x1: 0, y1: 0, x2: 16, y2: 0, stroke: strokeColor, "stroke-width": "3" })
    );
    const l1 = createSvgEl("text", { x: 20, y: 4, "font-size": "11", "font-weight": "800", fill: "#232129" });
    l1.textContent = "終値";
    legendGroup.appendChild(l1);

    if (opts.showMA) {
      legendGroup.appendChild(
        createSvgEl("line", {
          x1: 58,
          y1: 0,
          x2: 74,
          y2: 0,
          stroke: "#F59E0B",
          "stroke-width": "2",
          "stroke-dasharray": "4,3"
        })
      );
      const l2 = createSvgEl("text", { x: 78, y: 4, "font-size": "11", "font-weight": "800", fill: "#92400E" });
      l2.textContent = maWindow + "日移動平均";
      legendGroup.appendChild(l2);
    }
    svg.appendChild(legendGroup);

    // ホバー用クロスヘア＆マーカー
    const hoverLine = createSvgEl("line", {
      x1: 0,
      y1: padTop,
      x2: 0,
      y2: padTop + plotH,
      stroke: "#232129",
      "stroke-width": "1.2",
      "stroke-dasharray": "3,3",
      visibility: "hidden"
    });
    svg.appendChild(hoverLine);

    const hoverDot = createSvgEl("circle", {
      cx: 0,
      cy: 0,
      r: "5.5",
      fill: strokeColor,
      stroke: "#FFFFFF",
      "stroke-width": "2",
      visibility: "hidden"
    });
    svg.appendChild(hoverDot);

    // インタラクション用透明オーバーレイ
    const overlay = createSvgEl("rect", {
      x: padLeft,
      y: padTop,
      width: plotW,
      height: plotH,
      fill: "transparent",
      style: "cursor: crosshair;"
    });
    svg.appendChild(overlay);

    container.appendChild(svg);

    // ツールチップ要素
    const tooltip = document.createElement("div");
    tooltip.className = "chart-tooltip";
    tooltip.style.display = "none";
    container.appendChild(tooltip);

    function handlePointerMove(clientX) {
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const scaleX = width / rect.width;
      const svgX = (clientX - rect.left) * scaleX;
      const clampedX = Math.max(padLeft, Math.min(padLeft + plotW, svgX));
      const ratio = (clampedX - padLeft) / plotW;
      const idx = Math.round(ratio * (series.length - 1));
      const safeIdx = Math.max(0, Math.min(series.length - 1, idx));

      const ptX = getX(safeIdx);
      const ptY = getY(values[safeIdx]);

      hoverLine.setAttribute("x1", ptX.toFixed(1));
      hoverLine.setAttribute("x2", ptX.toFixed(1));
      hoverLine.setAttribute("visibility", "visible");

      hoverDot.setAttribute("cx", ptX.toFixed(1));
      hoverDot.setAttribute("cy", ptY.toFixed(1));
      hoverDot.setAttribute("visibility", "visible");

      const prevVal = safeIdx > 0 ? values[safeIdx - 1] : values[safeIdx];
      const diffPct = prevVal !== 0 ? ((values[safeIdx] - prevVal) / prevVal) * 100 : 0;
      const sign = diffPct > 0 ? "+" : "";

      let html =
        "<div><strong>" +
        series[safeIdx].date +
        "</strong></div>" +
        "<div>価格: <strong>" +
        formatNumber(values[safeIdx]) +
        " " +
        unit +
        "</strong> (" +
        sign +
        diffPct.toFixed(2) +
        "%)</div>";

      if (opts.showMA && maValues[safeIdx] !== undefined) {
        html +=
          '<div style="color:#FCD34D;">' +
          maWindow +
          "日平均: " +
          formatNumber(maValues[safeIdx]) +
          " " +
          unit +
          "</div>";
      }

      tooltip.innerHTML = html;
      tooltip.style.display = "block";

      // ツールチップ位置（左右端はみ出し防止）
      const pctX = (ptX / width) * 100;
      const pctY = (ptY / height) * 100;
      tooltip.style.left = Math.max(16, Math.min(84, pctX)) + "%";
      tooltip.style.top = Math.max(24, pctY) + "%";
    }

    function hideTooltip() {
      hoverLine.setAttribute("visibility", "hidden");
      hoverDot.setAttribute("visibility", "hidden");
      tooltip.style.display = "none";
    }

    overlay.addEventListener("mousemove", function (e) {
      handlePointerMove(e.clientX);
    });
    overlay.addEventListener("mouseleave", hideTooltip);
    overlay.addEventListener(
      "touchmove",
      function (e) {
        if (e.touches && e.touches.length > 0) {
          handlePointerMove(e.touches[0].clientX);
        }
      },
      { passive: true }
    );
    overlay.addEventListener("touchend", hideTooltip);
  }

  /**
   * カード内ミニスパークライン用SVG文字列を返す
   */
  function createSparklineSvg(history, currency) {
    if (!Array.isArray(history) || history.length < 2) return "";
    const recent = history.slice(-22);
    const field = currency === "raw" ? "raw" : "jpy";
    const vals = recent.map(function (d) {
      return Number(d[field]);
    });
    const minV = Math.min.apply(null, vals);
    const maxV = Math.max.apply(null, vals);
    const range = maxV - minV || 1;
    const w = 104;
    const h = 34;
    const pad = 4;

    const pts = vals
      .map(function (v, idx) {
        const x = pad + (idx / (vals.length - 1)) * (w - pad * 2);
        const y = pad + (h - pad * 2) - ((v - minV) / range) * (h - pad * 2);
        return x.toFixed(1) + "," + y.toFixed(1);
      })
      .join(" ");

    const isUp = vals[vals.length - 1] >= vals[0];
    const color = isUp ? "#E11D48" : "#0284C7";

    return (
      '<svg viewBox="0 0 ' +
      w +
      " " +
      h +
      '" width="' +
      w +
      '" height="' +
      h +
      '" aria-hidden="true">' +
      '<polyline points="' +
      pts +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />' +
      "</svg>"
    );
  }

  return {
    render: render,
    createSparklineSvg: createSparklineSvg,
    formatNumber: formatNumber
  };
})();
