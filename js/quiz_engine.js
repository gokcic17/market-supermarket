/**
 * quiz_engine.js
 * レジ横ミニクイズエンジン
 * - market.json の最新数値から自動生成する「ライブ相場クイズ」
 * - quiz_master.json から出題する「経済知識クイズ」
 * 上記2種類をハイブリッドでランダム出題し、正誤判定・連続正解数・解説・棚ジャンプを提供
 */

window.QuizEngine = (function () {
  "use strict";

  const STORAGE_KEY = "market_supermarket_quiz_stats_v1";

  let masterQuestions = [];
  let marketItems = [];
  let currentQuestion = null;
  let answered = false;
  let lastQuestionKey = "";
  let stats = {
    streak: 0,
    totalAnswered: 0,
    totalCorrect: 0
  };

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.streak === "number") {
          stats = Object.assign(stats, parsed);
        }
      }
    } catch (e) {
      // localStorage無効環境は無視
    }
  }

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {
      // localStorage無効環境は無視
    }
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

  /**
   * market.json の最新データから動的な3択相場クイズを生成する
   */
  function generateLiveMarketQuestion() {
    if (!Array.isArray(marketItems) || marketItems.length < 4) {
      return null;
    }

    const generators = [
      // パターン1: 前日比で最も値下がりしている「大特価」品目当て
      function () {
        const sortedAsc = marketItems.slice().sort(function (a, b) {
          return (a.change_pct["1d"] || 0) - (b.change_pct["1d"] || 0);
        });
        const target = sortedAsc[0];
        const targetPct = target.change_pct["1d"] || 0;
        if (targetPct >= -0.3) return null;

        const distractors = shuffleArray(sortedAsc.slice(4)).slice(0, 2);
        const options = shuffleArray([target].concat(distractors));
        const ansIdx = options.findIndex(function (o) {
          return o.id === target.id;
        });

        return {
          key: "live_drop_" + target.id,
          isLive: true,
          category: "本日の特売チェック",
          question:
            "現在の売り場データで、前営業日比で最も大きく値下がり（お買い得化）している品目はどれ？",
          choices: options.map(function (o) {
            return o.name + "（" + o.floor + "・" + o.category + "）";
          }),
          answer_index: ansIdx,
          explanation:
            "正解は「" +
            target.name +
            "」です！最新価格は " +
            window.SvgChart.formatNumber(target.price_jpy) +
            " " +
            target.unit_label +
            "（前営業日比 " +
            targetPct.toFixed(2) +
            "%）となっています。",
          related_item_id: target.id
        };
      },

      // パターン2: 前日比で最も急騰している品目当て
      function () {
        const sortedDesc = marketItems.slice().sort(function (a, b) {
          return (b.change_pct["1d"] || 0) - (a.change_pct["1d"] || 0);
        });
        const target = sortedDesc[0];
        const targetPct = target.change_pct["1d"] || 0;
        if (targetPct <= 0.3) return null;

        const distractors = shuffleArray(sortedDesc.slice(4)).slice(0, 2);
        const options = shuffleArray([target].concat(distractors));
        const ansIdx = options.findIndex(function (o) {
          return o.id === target.id;
        });

        return {
          key: "live_surge_" + target.id,
          isLive: true,
          category: "本日の高騰警報チェック",
          question:
            "現在の売り場データで、前営業日比の上昇率が最も高い（値上がりトップの）品目はどれ？",
          choices: options.map(function (o) {
            return o.name + "（" + o.floor + "・" + o.category + "）";
          }),
          answer_index: ansIdx,
          explanation:
            "正解は「" +
            target.name +
            "」です！前営業日比 +" +
            targetPct.toFixed(2) +
            "% の上昇で、現在 " +
            window.SvgChart.formatNumber(target.price_jpy) +
            " " +
            target.unit_label +
            " をつけています。",
          related_item_id: target.id
        };
      },

      // パターン3: 1年間レンジで最も高値圏にある品目当て
      function () {
        const sortedRange = marketItems
          .filter(function (it) {
            return it.stats_1y && typeof it.stats_1y.range_pos === "number";
          })
          .sort(function (a, b) {
            return b.stats_1y.range_pos - a.stats_1y.range_pos;
          });
        if (sortedRange.length < 4) return null;

        const target = sortedRange[0];
        const lowGroup = sortedRange.slice(-6);
        const distractors = shuffleArray(lowGroup).slice(0, 2);
        const options = shuffleArray([target].concat(distractors));
        const ansIdx = options.findIndex(function (o) {
          return o.id === target.id;
        });

        const posPct = Math.round(target.stats_1y.range_pos * 100);
        return {
          key: "live_high1y_" + target.id,
          isLive: true,
          category: "1年レンジ位置クイズ",
          question:
            "過去1年間の最安値〜最高値の幅の中で、現在もっとも『1年最高値圏』に近い位置にある品目はどれ？",
          choices: options.map(function (o) {
            return o.name;
          }),
          answer_index: ansIdx,
          explanation:
            "正解は「" +
            target.name +
            "」です！1年レンジの下から " +
            posPct +
            "% の高値水準（現在 " +
            window.SvgChart.formatNumber(target.price_jpy) +
            " " +
            target.unit_label +
            "）に位置しています。",
          related_item_id: target.id
        };
      },

      // パターン4: 円換算単価の大小比較（主要1F原料）
      function () {
        const candidates = marketItems.filter(function (it) {
          return it.floor === "1F" && it.store === "supermarket" && it.price_jpy > 0;
        });
        if (candidates.length < 3) return null;

        const picked = shuffleArray(candidates).slice(0, 3);
        const sortedByPrice = picked.slice().sort(function (a, b) {
          return b.price_jpy - a.price_jpy;
        });
        const highest = sortedByPrice[0];
        const ansIdx = picked.findIndex(function (o) {
          return o.id === highest.id;
        });

        return {
          key: "live_price_cmp_" + picked.map(function (p) { return p.id; }).join("_"),
          isLive: true,
          category: "円換算プライス比較",
          question:
            "次の3品目のうち、現在の日本円換算表示の数値（1単位あたりの円価格）が最も大きいものはどれ？",
          choices: picked.map(function (o) {
            return o.name + "（単位: " + o.unit_label + "）";
          }),
          answer_index: ansIdx,
          explanation:
            "正解は「" +
            highest.name +
            "」で、" +
            window.SvgChart.formatNumber(highest.price_jpy) +
            " " +
            highest.unit_label +
            " です。単位（g・kg・Lなど）の違いを意識すると相場感覚が身につきます！",
          related_item_id: highest.id
        };
      }
    ];

    const shuffledGens = shuffleArray(generators);
    for (let i = 0; i < shuffledGens.length; i++) {
      const q = shuffledGens[i]();
      if (q && q.key !== lastQuestionKey) {
        return q;
      }
    }
    return null;
  }

  /**
   * 知識クイズとライブ相場クイズを織り交ぜて次の1問を選ぶ
   */
  function pickNextQuestion() {
    const preferLive = Math.random() < 0.45;
    if (preferLive) {
      const liveQ = generateLiveMarketQuestion();
      if (liveQ) {
        lastQuestionKey = liveQ.key;
        return liveQ;
      }
    }

    if (masterQuestions.length > 0) {
      let pool = masterQuestions.filter(function (q) {
        return q.id !== lastQuestionKey;
      });
      if (pool.length === 0) pool = masterQuestions;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      lastQuestionKey = chosen.id;

      // 選択肢の順序も毎回シャッフルして暗記防止
      const indexedChoices = chosen.choices.map(function (text, idx) {
        return { text: text, isCorrect: idx === chosen.answer_index };
      });
      const shuffledChoices = shuffleArray(indexedChoices);
      const newAnswerIdx = shuffledChoices.findIndex(function (c) {
        return c.isCorrect;
      });

      return {
        key: chosen.id,
        isLive: false,
        category: chosen.category || "経済・市況知識",
        question: chosen.question,
        choices: shuffledChoices.map(function (c) {
          return c.text;
        }),
        answer_index: newAnswerIdx,
        explanation: chosen.explanation,
        related_item_id: chosen.related_item_id
      };
    }

    const fallbackLive = generateLiveMarketQuestion();
    if (fallbackLive) {
      lastQuestionKey = fallbackLive.key;
      return fallbackLive;
    }

    return null;
  }

  function render() {
    const container = document.getElementById("quiz-content");
    if (!container) return;

    if (!currentQuestion) {
      currentQuestion = pickNextQuestion();
      answered = false;
    }

    if (!currentQuestion) {
      container.innerHTML =
        '<div class="quiz-standby-box"><p>クイズデータを準備中です。</p></div>';
      return;
    }

    const accuracy =
      stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 0;

    const badgeClass = currentQuestion.isLive ? "type-live" : "type-knowledge";
    const badgeLabel = currentQuestion.isLive ? "📊 ライブ相場クイズ" : "🎓 経済知識クイズ";

    const choicesHtml = currentQuestion.choices
      .map(function (choiceText, idx) {
        return (
          '<button type="button" class="quiz-choice-btn" data-choice-index="' +
          idx +
          '">' +
          '<span class="quiz-choice-num">' +
          (idx + 1) +
          "</span>" +
          "<span>" +
          choiceText +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    container.innerHTML =
      '<div class="quiz-score-bar">' +
      '<div class="quiz-stats-group">' +
      '<span class="quiz-streak-pill">🔥 ' +
      stats.streak +
      " 連続正解中</span>" +
      "<span>通算: " +
      stats.totalCorrect +
      " / " +
      stats.totalAnswered +
      "問 (" +
      accuracy +
      "%)</span>" +
      "</div>" +
      '<button type="button" class="quiz-reset-btn" id="quiz-reset-btn">成績リセット</button>' +
      "</div>" +
      '<div class="quiz-card-box">' +
      '<div class="quiz-type-row">' +
      '<span class="quiz-type-badge ' +
      badgeClass +
      '">' +
      badgeLabel +
      "</span>" +
      '<span class="quiz-category-label">' +
      currentQuestion.category +
      "</span>" +
      "</div>" +
      '<p class="quiz-question-text">' +
      currentQuestion.question +
      "</p>" +
      '<div class="quiz-choices-list" id="quiz-choices-list">' +
      choicesHtml +
      "</div>" +
      '<div id="quiz-feedback-area"></div>' +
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

    // 成績バー表示更新
    const accuracy = Math.round((stats.totalCorrect / stats.totalAnswered) * 100);
    const statsGroup = document.querySelector(".quiz-stats-group");
    if (statsGroup) {
      statsGroup.innerHTML =
        '<span class="quiz-streak-pill">🔥 ' +
        stats.streak +
        " 連続正解中</span>" +
        "<span>通算: " +
        stats.totalCorrect +
        " / " +
        stats.totalAnswered +
        "問 (" +
        accuracy +
        "%)</span>";
    }

    // 選択肢ボタンの色付けと無効化
    const buttons = document.querySelectorAll("#quiz-choices-list .quiz-choice-btn");
    buttons.forEach(function (btn, idx) {
      btn.disabled = true;
      if (idx === currentQuestion.answer_index) {
        btn.classList.add("is-correct");
      } else if (idx === selectedIndex && !isCorrect) {
        btn.classList.add("is-wrong");
      }
    });

    // 解説と次の問題ボタンを描画
    const feedbackArea = document.getElementById("quiz-feedback-area");
    if (feedbackArea) {
      const relatedItem = marketItems.find(function (it) {
        return it.id === currentQuestion.related_item_id;
      });
      const relatedBtnHtml = relatedItem
        ? '<button type="button" class="quiz-related-btn" data-quiz-jump-id="' +
          relatedItem.id +
          '">📦 「' +
          relatedItem.short_name +
          '」の棚・グラフを見る</button>'
        : "";

      feedbackArea.innerHTML =
        '<div class="quiz-feedback-box ' +
        (isCorrect ? "" : "is-incorrect") +
        '">' +
        '<div class="quiz-verdict ' +
        (isCorrect ? "is-ok" : "is-ng") +
        '">' +
        (isCorrect ? "⭕ 大正解！お見事です！" : "❌ 残念！正解は「" + currentQuestion.choices[currentQuestion.answer_index] + "」") +
        "</div>" +
        '<p class="quiz-explanation">' +
        currentQuestion.explanation +
        "</p>" +
        '<div class="quiz-action-row">' +
        relatedBtnHtml +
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
        if (!isNaN(idx)) {
          handleAnswer(idx);
        }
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
        if (itemId && window.DetailModal) {
          window.DetailModal.open(itemId, "jpy", false);
        }
      }
    });
  }

  function init(quizMasterJson, items) {
    loadStats();
    masterQuestions =
      quizMasterJson && Array.isArray(quizMasterJson.questions)
        ? quizMasterJson.questions
        : [];
    marketItems = Array.isArray(items) ? items : [];
    currentQuestion = pickNextQuestion();
    answered = false;
    bindEvents();
    render();
  }

  return {
    init: init,
    render: render
  };
})();
