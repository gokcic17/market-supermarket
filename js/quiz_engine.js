/**
 * quiz_engine.js
 * レジ横ミニクイズエンジン（ライブ相場クイズ＋経済知識クイズ＋大きめ市況ちゃん90pxリアクション）
 */

window.QuizEngine = (function () {
  "use strict";

  const STORAGE_KEY = "market_supermarket_quiz_stats_v4";
  let masterQuestions = [];
  let marketItems = [];
  let currentQuestion = null;
  let answered = false;
  let lastQuestionKey = "";
  let stats = { streak: 0, totalAnswered: 0, totalCorrect: 0 };

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) Object.assign(stats, JSON.parse(raw));
    } catch (e) {}
  }

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {}
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function generateLiveMarketQuestion() {
    // 外れ値・旧日付を除外した信頼できる品目プールからライブ問題を生成
    const cleanPool = (marketItems || []).filter(function (it) {
      if (!it.checks) return true;
      return !it.checks.is_stale && !it.checks.is_spike;
    });
    if (cleanPool.length < 6) return null;

    const generators = [
      function () {
        const sortedAsc = cleanPool.slice().sort(function (a, b) {
          return (a.change_pct["1d"] || 0) - (b.change_pct["1d"] || 0);
        });
        const target = sortedAsc[0];
        const targetPct = target.change_pct["1d"] || 0;
        if (targetPct >= -0.3) return null;

        const options = shuffleArray([target].concat(shuffleArray(sortedAsc.slice(6)).slice(0, 2)));
        return {
          key: "live_drop_" + target.id,
          isLive: true,
          category: "本日の特売チェック（全500品目）",
          question: "全500品目の売り場データで、前営業日比で最も大きく値下がりしている品目はどれ？",
          choices: options.map(function (o) { return o.name + "（" + o.floor + "・" + o.category + "）"; }),
          answer_index: options.findIndex(function (o) { return o.id === target.id; }),
          explanation: "正解は「" + target.name + "」です！最新価格は " + window.SvgChart.formatNumber(target.price_jpy) + " " + target.unit_label + "（前営業日比 " + targetPct.toFixed(2) + "%）です。",
          related_item_id: target.id
        };
      },
      function () {
        const sortedDesc = cleanPool.slice().sort(function (a, b) {
          return (b.change_pct["1d"] || 0) - (a.change_pct["1d"] || 0);
        });
        const target = sortedDesc[0];
        const targetPct = target.change_pct["1d"] || 0;
        if (targetPct <= 0.3) return null;

        const options = shuffleArray([target].concat(shuffleArray(sortedDesc.slice(6)).slice(0, 2)));
        return {
          key: "live_surge_" + target.id,
          isLive: true,
          category: "本日の高騰警報チェック（全500品目）",
          question: "全500品目の売り場データで、前営業日比の上昇率が最も高い品目はどれ？",
          choices: options.map(function (o) { return o.name + "（" + o.floor + "・" + o.category + "）"; }),
          answer_index: options.findIndex(function (o) { return o.id === target.id; }),
          explanation: "正解は「" + target.name + "」です！前営業日比 +" + targetPct.toFixed(2) + "% の上昇で、現在 " + window.SvgChart.formatNumber(target.price_jpy) + " " + target.unit_label + " です。",
          related_item_id: target.id
        };
      },
      function () {
        const corePool = cleanPool.filter(function (it) { return it.is_main_map && it.stats_1y; });
        if (corePool.length < 4) return null;
        const sortedRange = corePool.slice().sort(function (a, b) {
          return b.stats_1y.range_pos - a.stats_1y.range_pos;
        });
        const target = sortedRange[0];
        const options = shuffleArray([target].concat(shuffleArray(sortedRange.slice(-6)).slice(0, 2)));
        const posPct = Math.round(target.stats_1y.range_pos * 100);
        return {
          key: "live_high1y_" + target.id,
          isLive: true,
          category: "1年レンジ位置クイズ",
          question: "本館35品目の中で、過去1年間の最安値〜最高値の幅において現在もっとも『1年最高値圏』に近いのはどれ？",
          choices: options.map(function (o) { return o.name; }),
          answer_index: options.findIndex(function (o) { return o.id === target.id; }),
          explanation: "正解は「" + target.name + "」です！1年レンジの下から " + posPct + "% の高値水準に位置しています。",
          related_item_id: target.id
        };
      }
    ];

    const shuffled = shuffleArray(generators);
    for (let i = 0; i < shuffled.length; i++) {
      const q = shuffled[i]();
      if (q && q.key !== lastQuestionKey) return q;
    }
    return null;
  }

  function pickNextQuestion() {
    if (Math.random() < 0.45) {
      const liveQ = generateLiveMarketQuestion();
      if (liveQ) {
        lastQuestionKey = liveQ.key;
        return liveQ;
      }
    }

    if (masterQuestions.length > 0) {
      let pool = masterQuestions.filter(function (q) { return q.id !== lastQuestionKey; });
      if (pool.length === 0) pool = masterQuestions;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      lastQuestionKey = chosen.id;

      const indexed = chosen.choices.map(function (text, idx) {
        return { text: text, isCorrect: idx === chosen.answer_index };
      });
      const shuffledChoices = shuffleArray(indexed);
      return {
        key: chosen.id,
        isLive: false,
        category: chosen.category || "経済・市況知識",
        question: chosen.question,
        choices: shuffledChoices.map(function (c) { return c.text; }),
        answer_index: shuffledChoices.findIndex(function (c) { return c.isCorrect; }),
        explanation: chosen.explanation,
        related_item_id: chosen.related_item_id
      };
    }

    return generateLiveMarketQuestion();
  }

  function render() {
    const container = document.getElementById("quiz-content");
    if (!container) return;

    if (!currentQuestion) {
      currentQuestion = pickNextQuestion();
      answered = false;
    }
    if (!currentQuestion) {
      container.innerHTML = '<p style="font-size:0.84rem;color:#6B7280;">クイズデータを準備中です。</p>';
      return;
    }

    const accuracy = stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 0;
    const badgeClass = currentQuestion.isLive ? "type-live" : "type-knowledge";
    const badgeLabel = currentQuestion.isLive ? "📊 ライブ相場クイズ" : "🎓 経済知識クイズ";
    // クイズコーナーの市況ちゃんは大きく（90px）表示
    const bigIdleMascot = window.ShikyoMascot ? window.ShikyoMascot.getSvg("greet", 90) : "🐧";

    const choicesHtml = currentQuestion.choices.map(function (choiceText, idx) {
      return (
        '<button type="button" class="quiz-choice-btn" data-choice-index="' + idx + '">' +
        '<span class="quiz-choice-num">' + (idx + 1) + "</span>" +
        "<span>" + choiceText + "</span>" +
        "</button>"
      );
    }).join("");

    container.innerHTML =
      '<div class="quiz-score-bar">' +
      '<div class="quiz-stats-group">' +
      '<span class="quiz-streak-pill">🔥 ' + stats.streak + " 連続正解中</span>" +
      "<span>通算: " + stats.totalCorrect + " / " + stats.totalAnswered + "問 (" + accuracy + "%)</span>" +
      "</div>" +
      '<button type="button" class="quiz-reset-btn" id="quiz-reset-btn">成績リセット</button>' +
      "</div>" +
      '<div class="quiz-body-grid">' +
      '<div class="quiz-question-card">' +
      '<div class="quiz-type-row">' +
      '<span class="quiz-type-badge ' + badgeClass + '">' + badgeLabel + "</span>" +
      '<span class="quiz-category-label">' + currentQuestion.category + "</span>" +
      "</div>" +
      '<p class="quiz-question-text">' + currentQuestion.question + "</p>" +
      '<div class="quiz-choices-list" id="quiz-choices-list">' + choicesHtml + "</div>" +
      "</div>" +
      '<div id="quiz-feedback-area">' +
      '<div class="quiz-mascot-stage">' +
      '<span class="quiz-mascot-big">' + bigIdleMascot + "</span>" +
      '<div style="font-size:0.84rem;font-weight:800;color:#334155;line-height:1.5;">' +
      "3択から答えを選んでね！<br>市況ちゃんが解説と関連商品の図鑑を案内するペン♪" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>";
  }

  function handleAnswer(selectedIndex) {
    if (answered || !currentQuestion) return;
    answered = true;

    const isCorrect = selectedIndex === currentQuestion.answer_index;
    stats.totalAnswered += 1;
    if (isCorrect) {
      stats.totalCorrect += 1;
      stats.streak += 1;
    } else {
      stats.streak = 0;
    }
    saveStats();

    const accuracy = Math.round((stats.totalCorrect / stats.totalAnswered) * 100);
    const statsGroup = document.querySelector(".quiz-stats-group");
    if (statsGroup) {
      statsGroup.innerHTML =
        '<span class="quiz-streak-pill">🔥 ' + stats.streak + " 連続正解中</span>" +
        "<span>通算: " + stats.totalCorrect + " / " + stats.totalAnswered + "問 (" + accuracy + "%)</span>";
    }

    document.querySelectorAll("#quiz-choices-list .quiz-choice-btn").forEach(function (btn, idx) {
      btn.disabled = true;
      if (idx === currentQuestion.answer_index) btn.classList.add("is-correct");
      else if (idx === selectedIndex && !isCorrect) btn.classList.add("is-wrong");
    });

    const feedbackArea = document.getElementById("quiz-feedback-area");
    if (feedbackArea) {
      const relItem = marketItems.find(function (it) { return it.id === currentQuestion.related_item_id; });
      const relBtn = relItem
        ? '<button type="button" class="quiz-related-btn" data-quiz-jump-id="' + relItem.id + '">📖 「' + relItem.short_name + '」の詳細図鑑を開く</button>'
        : "";
      const reactMascot = window.ShikyoMascot
        ? window.ShikyoMascot.getSvg(isCorrect ? "happy" : "shock", 88)
        : "🐧";

      feedbackArea.innerHTML =
        '<div class="quiz-feedback-box ' + (isCorrect ? "" : "is-incorrect") + '">' +
        '<div class="quiz-verdict-row">' +
        '<span class="quiz-mascot-big">' + reactMascot + "</span>" +
        '<div class="quiz-verdict ' + (isCorrect ? "is-ok" : "is-ng") + '">' +
        (isCorrect ? "⭕ 大正解！お見事ペン！" : "❌ おしい！正解は「" + currentQuestion.choices[currentQuestion.answer_index] + "」") +
        "</div>" +
        "</div>" +
        '<p class="quiz-explanation">' + currentQuestion.explanation + "</p>" +
        '<div class="quiz-action-row">' +
        relBtn +
        '<button type="button" class="quiz-next-btn" id="quiz-next-btn">次の問題へ ➔</button>' +
        "</div>" +
        "</div>";
    }
  }

  function bindEvents() {
    const section = document.getElementById("quiz-section");
    if (!section) return;

    section.addEventListener("click", function (e) {
      const choiceBtn = e.target.closest(".quiz-choice-btn");
      if (choiceBtn && !answered) {
        const idx = Number(choiceBtn.getAttribute("data-choice-index"));
        if (!isNaN(idx)) handleAnswer(idx);
        return;
      }

      if (e.target.closest("#quiz-next-btn")) {
        currentQuestion = pickNextQuestion();
        answered = false;
        render();
        return;
      }

      if (e.target.closest("#quiz-reset-btn")) {
        stats = { streak: 0, totalAnswered: 0, totalCorrect: 0 };
        saveStats();
        render();
        return;
      }

      const jumpBtn = e.target.closest("[data-quiz-jump-id]");
      if (jumpBtn) {
        const itemId = jumpBtn.getAttribute("data-quiz-jump-id");
        if (itemId && window.DetailModal) window.DetailModal.open(itemId, "jpy", false);
      }
    });
  }

  function init(quizMasterJson, items) {
    loadStats();
    masterQuestions = quizMasterJson && Array.isArray(quizMasterJson.questions) ? quizMasterJson.questions : [];
    marketItems = Array.isArray(items) ? items : [];
    currentQuestion = pickNextQuestion();
    answered = false;
    bindEvents();
    render();
  }

  return { init: init, render: render };
})();
