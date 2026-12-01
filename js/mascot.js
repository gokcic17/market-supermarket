/**
 * mascot.js
 * オレンジ系ペンギン店員マスコット「市況ちゃん」インラインSVGレンダラー（4表情差分対応）
 */

window.ShikyoMascot = (function () {
  "use strict";

  function getSvg(mood, size) {
    const px = size || 56;
    const m = mood || "greet";

    let eyesHtml = "";
    let beakHtml = "";
    let wingHtml = "";
    let badgeHtml = "";

    if (m === "happy") {
      // ニッコリ笑顔＋チャートクリップボード持ち
      eyesHtml =
        '<path d="M29 44 Q33 39 37 44" fill="none" stroke="#232129" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M51 44 Q55 39 59 44" fill="none" stroke="#232129" stroke-width="2.6" stroke-linecap="round"/>';
      beakHtml =
        '<path d="M40 46 Q44 43 48 46 Q44 54 40 46 Z" fill="#FF9F1C" stroke="#232129" stroke-width="2"/>' +
        '<path d="M41 48 Q44 53 47 48 Z" fill="#F43F5E"/>';
      wingHtml =
        '<path d="M22 57 Q11 49 16 41 Q21 45 25 53 Z" fill="#3B3330" stroke="#232129" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M66 57 Q74 52 72 46 Q67 49 63 55 Z" fill="#3B3330" stroke="#232129" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<rect x="65" y="34" width="16" height="20" rx="2.5" fill="#FFFDF7" stroke="#232129" stroke-width="2"/>' +
        '<rect x="69" y="32" width="8" height="3.5" rx="1" fill="#9CA3AF" stroke="#232129" stroke-width="1.4"/>' +
        '<polyline points="68,49 71,44 74,46 78,39" fill="none" stroke="#E11D48" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (m === "shock") {
      // 高騰・急変びっくり顔
      eyesHtml =
        '<circle cx="33" cy="43" r="4.2" fill="#FFFFFF" stroke="#232129" stroke-width="2"/>' +
        '<circle cx="33" cy="43" r="1.6" fill="#232129"/>' +
        '<circle cx="55" cy="43" r="4.2" fill="#FFFFFF" stroke="#232129" stroke-width="2"/>' +
        '<circle cx="55" cy="43" r="1.6" fill="#232129"/>';
      beakHtml =
        '<ellipse cx="44" cy="49" rx="4.2" ry="5" fill="#FF9F1C" stroke="#232129" stroke-width="2"/>' +
        '<ellipse cx="44" cy="49.5" rx="2.2" ry="3" fill="#E11D48"/>';
      wingHtml =
        '<path d="M24 58 Q18 47 26 45 Q29 51 28 58 Z" fill="#3B3330" stroke="#232129" stroke-width="2.2"/>' +
        '<path d="M64 58 Q70 47 62 45 Q59 51 60 58 Z" fill="#3B3330" stroke="#232129" stroke-width="2.2"/>';
      badgeHtml =
        '<path d="M13 24 L17 29 L12 31 L16 36" fill="none" stroke="#E11D48" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M75 24 L71 29 L76 31 L72 36" fill="none" stroke="#E11D48" stroke-width="2.2" stroke-linecap="round"/>';
    } else if (m === "sad") {
      // 値下がり・しょんぼり顔
      eyesHtml =
        '<path d="M29 38 L37 40" stroke="#232129" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M59 38 L51 40" stroke="#232129" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="33" cy="44" r="3.4" fill="#232129"/>' +
        '<circle cx="32" cy="43" r="1.1" fill="#FFFFFF"/>' +
        '<circle cx="55" cy="44" r="3.4" fill="#232129"/>' +
        '<circle cx="54" cy="43" r="1.1" fill="#FFFFFF"/>';
      beakHtml =
        '<path d="M40 50 Q44 46 48 50 Q44 52 40 50 Z" fill="#FF9F1C" stroke="#232129" stroke-width="2"/>';
      wingHtml =
        '<path d="M23 58 Q22 69 31 70 Q32 63 28 57 Z" fill="#3B3330" stroke="#232129" stroke-width="2.2"/>' +
        '<path d="M65 58 Q66 69 57 70 Q56 63 60 57 Z" fill="#3B3330" stroke="#232129" stroke-width="2.2"/>';
      badgeHtml =
        '<path d="M64 34 Q67 39 64 41 Q61 39 64 34 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="1.2"/>';
    } else {
      // greet: いらっしゃいませ案内ポーズ
      eyesHtml =
        '<circle cx="33" cy="43" r="3.6" fill="#232129"/>' +
        '<circle cx="32" cy="41.8" r="1.3" fill="#FFFFFF"/>' +
        '<circle cx="55" cy="43" r="3.6" fill="#232129"/>' +
        '<circle cx="54" cy="41.8" r="1.3" fill="#FFFFFF"/>';
      beakHtml =
        '<path d="M40 46 Q44 43 48 46 Q44 53 40 46 Z" fill="#FF9F1C" stroke="#232129" stroke-width="2"/>';
      wingHtml =
        '<path d="M22 57 Q10 47 16 39 Q22 44 25 53 Z" fill="#3B3330" stroke="#232129" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M66 57 Q76 64 71 70 Q65 66 63 59 Z" fill="#3B3330" stroke="#232129" stroke-width="2.2" stroke-linejoin="round"/>';
    }

    return (
      '<svg viewBox="0 0 88 88" width="' + px + '" height="' + px + '" class="shikyo-penguin-svg" aria-hidden="true">' +
      // 足
      '<path d="M27 77 Q33 74 39 77 L38 82 Q33 80 28 82 Z" fill="#FF9F1C" stroke="#232129" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M49 77 Q55 74 61 77 L60 82 Q55 80 50 82 Z" fill="#FF9F1C" stroke="#232129" stroke-width="2" stroke-linejoin="round"/>' +
      // 胴体（こげ茶×クリームのペンギンボディ）
      '<ellipse cx="44" cy="48" rx="23" ry="30" fill="#3B3330" stroke="#232129" stroke-width="2.6"/>' +
      '<path d="M26 42 Q26 28 36 28 Q41 28 44 33 Q47 28 52 28 Q62 28 62 42 Q64 73 44 73 Q24 73 26 42 Z" fill="#FFF8E7"/>' +
      // ほっぺ
      '<ellipse cx="28" cy="48" rx="3.8" ry="2.3" fill="#FDA4AF" opacity="0.85"/>' +
      '<ellipse cx="60" cy="48" rx="3.8" ry="2.3" fill="#FDA4AF" opacity="0.85"/>' +
      // オレンジのサンバイザー
      '<path d="M22 28 Q23 15 44 15 Q65 15 66 28 Z" fill="#FF6B2B" stroke="#232129" stroke-width="2.4"/>' +
      '<path d="M19 28 Q44 22 69 28 Q66 33 44 31 Q22 33 19 28 Z" fill="#FF8C42" stroke="#232129" stroke-width="2.2" stroke-linejoin="round"/>' +
      // 表情（目・くちばし）
      eyesHtml +
      beakHtml +
      // オレンジのエプロン＆ポケット＆名札
      '<path d="M29 53 H59 L62 73 Q44 76 26 73 Z" fill="#FF6B2B" stroke="#232129" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<path d="M29 53 L25 47 M59 53 L63 47" stroke="#FF6B2B" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M36 62 H52 V67 Q44 71 36 67 Z" fill="#FF8C42" stroke="#232129" stroke-width="1.8"/>' +
      '<rect x="50" y="55.5" width="7.5" height="3.8" rx="1" fill="#FFFFFF" stroke="#232129" stroke-width="1.3"/>' +
      // 翼・小物・感情エフェクト
      wingHtml +
      badgeHtml +
      "</svg>"
    );
  }

  return { getSvg: getSvg };
})();
