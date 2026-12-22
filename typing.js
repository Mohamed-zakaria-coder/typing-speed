// Typing Speed Test — game state, timer, stats, and personal bests.

(() => {
  "use strict";

  const WORDS = [
    "Hello",
    "Welcome",
    "Bootstrap",
    "Tailwind",
    "Python",
    "Html",
    "CSS",
    "React",
    "Redux",
    "Node",
    "JavaScript",
    "Function",
    "Variable",
    "Async",
    "Promise",
    "Debug",
    "Server",
    "Client",
    "Markup",
    "Styles",
    "Logic",
    "Algorithm",
    "Testing",
    "Deployment",
    "Refactor",
    "Modernize",
    "Enhance",
  ];

  const DIFFICULTIES = {
    easy: { label: "Easy", seconds: 6 },
    normal: { label: "Normal", seconds: 4 },
    hard: { label: "Hard", seconds: 2 },
  };

  const STORAGE_KEY = "typing-speed-bests-v1";

  const els = {
    startView: document.getElementById("start-view"),
    gameView: document.getElementById("game-view"),
    resultView: document.getElementById("result-view"),
    difficultyButtons: [
      ...document.querySelectorAll(".difficulty-card[data-difficulty]"),
    ],
    bestLabels: [...document.querySelectorAll("[data-best]")],
    gameDifficulty: document.getElementById("game-difficulty"),
    timer: document.getElementById("timer"),
    timerFill: document.getElementById("timer-fill"),
    timerValue: document.getElementById("timer-value"),
    progressTrack: document.getElementById("progress-track"),
    progressFill: document.getElementById("progress-fill"),
    wordNumber: document.getElementById("word-number"),
    wordTotal: document.getElementById("word-total"),
    scoreValue: document.getElementById("score-value"),
    scoreTotal: document.getElementById("score-total"),
    wordStage: document.getElementById("word-stage"),
    targetWord: document.getElementById("target-word"),
    input: document.getElementById("type-input"),
    liveStatus: document.getElementById("live-status"),
    resultEyebrow: document.getElementById("result-eyebrow"),
    resultTitle: document.getElementById("result-title"),
    resultMessage: document.getElementById("result-message"),
    resultWpm: document.getElementById("result-wpm"),
    resultAccuracy: document.getElementById("result-accuracy"),
    resultScore: document.getElementById("result-score"),
    resultBest: document.getElementById("result-best"),
    resultStatus: document.getElementById("result-status"),
    retryBtn: document.getElementById("retry-btn"),
    changeBtn: document.getElementById("change-btn"),
  };

  const state = {
    difficulty: "normal",
    seconds: 4,
    words: [],
    index: 0,
    currentWord: "",
    score: 0,
    correctKeystrokes: 0,
    wrongKeystrokes: 0,
    completedChars: 0,
    currentPrefix: 0,
    typingStartedAt: 0,
    roundEndedAt: 0,
    wordEndsAt: 0,
    lastInputValue: "",
    timerId: null,
    running: false,
    finished: true,
  };

  let bests = {};

  /* ---------- Personal bests ---------- */

  function readBests() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return {};

      const clean = {};
      for (const key of Object.keys(DIFFICULTIES)) {
        const record = parsed[key];
        if (!record || typeof record !== "object") continue;

        const wpm = Number(record.wpm);
        const accuracy = Number(record.accuracy);
        if (!Number.isFinite(wpm) || !Number.isFinite(accuracy)) continue;

        clean[key] = {
          wpm: Math.max(0, Math.round(wpm)),
          accuracy: Math.min(100, Math.max(0, Math.round(accuracy))),
        };
      }
      return clean;
    } catch {
      return {};
    }
  }

  function writeBests() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bests));
    } catch {
      // Storage can be unavailable in private mode; the game still works.
    }
  }

  function populateBests() {
    els.bestLabels.forEach((label) => {
      const record = bests[label.dataset.best];
      if (record && (record.wpm > 0 || record.accuracy > 0)) {
        label.textContent = `Best: ${record.wpm} WPM · ${record.accuracy}%`;
        label.classList.add("has-best");
      } else {
        label.textContent = "No personal best yet";
        label.classList.remove("has-best");
      }
    });
  }

  /* ---------- Views ---------- */

  function showView(name) {
    els.startView.hidden = name !== "start";
    els.gameView.hidden = name !== "game";
    els.resultView.hidden = name !== "result";
    window.scrollTo(0, 0);
  }

  function startRound(difficultyKey) {
    const config = DIFFICULTIES[difficultyKey];
    if (!config) return;

    stopTimer();
    state.difficulty = difficultyKey;
    state.seconds = config.seconds;
    state.words = shuffle([...WORDS]);
    state.index = 0;
    state.currentWord = "";
    state.score = 0;
    state.correctKeystrokes = 0;
    state.wrongKeystrokes = 0;
    state.completedChars = 0;
    state.currentPrefix = 0;
    state.typingStartedAt = 0;
    state.roundEndedAt = 0;
    state.lastInputValue = "";
    state.running = true;
    state.finished = false;

    const total = state.words.length;
    els.gameDifficulty.textContent = config.label;
    els.wordTotal.textContent = String(total);
    els.scoreTotal.textContent = String(total);
    els.scoreValue.textContent = "0";
    els.progressTrack.setAttribute("aria-valuemax", String(total));
    updateProgress(0);

    els.input.disabled = false;
    els.input.value = "";
    els.input.classList.remove("is-valid", "is-invalid");
    showView("game");
    renderWord();
    els.input.focus();
  }

  function renderWord() {
    state.currentWord = state.words[state.index];
    state.currentPrefix = 0;
    state.lastInputValue = "";
    els.wordNumber.textContent = String(state.index + 1);
    els.targetWord.replaceChildren(
      ...state.currentWord.split("").map((char) => {
        const span = document.createElement("span");
        span.className = "char";
        span.textContent = char;
        return span;
      })
    );
    els.input.value = "";
    els.input.classList.remove("is-valid", "is-invalid");
    els.liveStatus.textContent = `Word ${state.index + 1} of ${
      state.words.length
    }: ${state.currentWord}.`;
    startWordTimer();
    els.input.focus();
  }

  function updateProgress(score) {
    const total = state.words.length || 1;
    els.progressFill.style.transform = `scaleX(${score / total})`;
    els.progressTrack.setAttribute("aria-valuenow", String(score));
  }

  /* ---------- Timer ---------- */

  function startWordTimer() {
    stopTimer();
    state.wordEndsAt = performance.now() + state.seconds * 1000;
    els.timerValue.textContent = `${state.seconds}s`;
    els.timerFill.style.transform = "scaleX(1)";
    els.timer.classList.remove("is-low");
    state.timerId = window.setInterval(updateTimer, 100);
  }

  function stopTimer() {
    if (state.timerId) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateTimer() {
    if (!state.running || state.finished) return;

    const duration = state.seconds * 1000;
    const remainingMs = Math.max(0, state.wordEndsAt - performance.now());
    const secondsLeft = Math.max(0, Math.ceil(remainingMs / 1000));
    const lowThreshold = Math.min(2000, duration * 0.35);

    els.timerValue.textContent = `${secondsLeft}s`;
    els.timerFill.style.transform = `scaleX(${remainingMs / duration})`;
    els.timer.classList.toggle(
      "is-low",
      remainingMs > 0 && remainingMs <= lowThreshold
    );

    if (remainingMs <= 0) {
      finishRound("timeout");
    }
  }

  /* ---------- Typing ---------- */

  function commonPrefixLength(a, b) {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
    return i;
  }

  function trackKeystrokes(oldValue, newValue, target) {
    if (newValue === oldValue) return;

    if (newValue.length === oldValue.length) {
      for (let i = 0; i < newValue.length; i += 1) {
        if (oldValue[i] === newValue[i] || /\s/.test(newValue[i])) continue;
        if (
          i < target.length &&
          newValue[i].toLowerCase() === target[i].toLowerCase()
        ) {
          state.correctKeystrokes += 1;
        } else {
          state.wrongKeystrokes += 1;
        }
      }
      return;
    }

    if (newValue.length < oldValue.length) return;

    let common = 0;
    const limit = Math.min(oldValue.length, newValue.length);
    while (common < limit && oldValue[common] === newValue[common]) {
      common += 1;
    }

    for (let i = common; i < newValue.length; i += 1) {
      const char = newValue[i];
      if (/\s/.test(char)) continue;

      if (
        i < target.length &&
        char.toLowerCase() === target[i].toLowerCase()
      ) {
        state.correctKeystrokes += 1;
      } else {
        state.wrongKeystrokes += 1;
      }
    }
  }

  function paintChars(value, target) {
    const chars = els.targetWord.children;
    for (let i = 0; i < chars.length; i += 1) {
      chars[i].classList.remove("is-correct", "is-wrong");
      if (i < value.length) {
        const matches = value[i].toLowerCase() === target[i].toLowerCase();
        chars[i].classList.add(matches ? "is-correct" : "is-wrong");
      }
    }
  }

  function handleInput() {
    if (state.finished || !state.running) return;

    const value = els.input.value;
    const target = state.currentWord;
    if (!target) return;

    if (!state.typingStartedAt && value.length > 0) {
      state.typingStartedAt = performance.now();
    }

    trackKeystrokes(state.lastInputValue, value, target);
    state.lastInputValue = value;

    const lowerValue = value.toLowerCase();
    const lowerTarget = target.toLowerCase();
    const isPrefix = lowerTarget.startsWith(lowerValue);

    els.input.classList.toggle("is-valid", value.length > 0 && isPrefix);
    els.input.classList.toggle("is-invalid", value.length > 0 && !isPrefix);

    paintChars(value, target);
    state.currentPrefix = commonPrefixLength(lowerValue, lowerTarget);

    if (value.trimEnd().toLowerCase() === lowerTarget) {
      completeWord();
    }
  }

  function completeWord() {
    if (state.finished) return;

    stopTimer();
    state.completedChars += state.currentWord.length;
    state.score += 1;
    els.scoreValue.textContent = String(state.score);
    updateProgress(state.score);
    state.index += 1;

    if (state.index >= state.words.length) {
      finishRound("complete");
    } else {
      renderWord();
    }
  }

  /* ---------- Result ---------- */

  function finishRound(reason) {
    if (state.finished) return;

    state.finished = true;
    state.running = false;
    state.roundEndedAt = performance.now();
    stopTimer();
    els.input.disabled = true;

    const total = state.words.length;
    const score = state.score;
    const keystrokes = state.correctKeystrokes + state.wrongKeystrokes;
    const accuracy =
      keystrokes > 0
        ? Math.round((state.correctKeystrokes / keystrokes) * 100)
        : 0;
    const elapsedMs = state.typingStartedAt
      ? Math.max(1, state.roundEndedAt - state.typingStartedAt)
      : 0;
    const correctChars =
      state.completedChars + (reason === "timeout" ? state.currentPrefix : 0);
    const wpm = elapsedMs
      ? Math.round(correctChars / 5 / (elapsedMs / 60000))
      : 0;

    let isNewBest = false;
    if (score > 0 && keystrokes > 0) {
      const previous = bests[state.difficulty] || { wpm: 0, accuracy: 0 };
      const next = {
        wpm: Math.max(previous.wpm, wpm),
        accuracy: Math.max(previous.accuracy, accuracy),
      };
      if (next.wpm > previous.wpm || next.accuracy > previous.accuracy) {
        bests[state.difficulty] = next;
        writeBests();
        isNewBest = true;
      }
    }

    const difficultyLabel = DIFFICULTIES[state.difficulty].label;

    if (reason === "complete") {
      els.resultEyebrow.textContent = `${difficultyLabel} · Round complete`;
      els.resultTitle.textContent = "Round complete!";
      els.resultMessage.textContent = `You typed all ${total} words before the clock ran out. Try a harder level or push for a faster WPM.`;
    } else {
      const ratio = total ? score / total : 0;
      els.resultEyebrow.textContent = `${difficultyLabel} · Time's up`;
      els.resultTitle.textContent =
        ratio >= 0.75
          ? "Great pace!"
          : ratio >= 0.5
            ? "Solid effort!"
            : ratio >= 0.25
              ? "Good start!"
              : "Keep practicing!";
      els.resultMessage.textContent = `Time ran out on “${state.currentWord}”. You completed ${score} of ${total} words.`;
    }

    els.resultWpm.textContent = String(wpm);
    els.resultAccuracy.textContent = `${accuracy}%`;
    els.resultScore.textContent = `${score} / ${total}`;
    els.resultBest.hidden = !isNewBest;

    populateBests();
    showView("result");
    els.resultTitle.focus();
    els.resultStatus.textContent = `${els.resultTitle.textContent} ${score} of ${total} words. ${wpm} words per minute. ${accuracy} percent accuracy.`;
  }

  /* ---------- Helpers ---------- */

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  /* ---------- Events ---------- */

  function init() {
    bests = readBests();
    populateBests();
    showView("start");

    els.difficultyButtons.forEach((button) => {
      button.addEventListener("click", () => {
        startRound(button.dataset.difficulty);
      });
    });

    els.input.addEventListener("input", handleInput);
    els.input.addEventListener("paste", (event) => event.preventDefault());
    els.input.addEventListener("drop", (event) => event.preventDefault());
    els.input.addEventListener("dragover", (event) => event.preventDefault());

    els.wordStage.addEventListener("click", () => {
      if (state.running && !state.finished) els.input.focus();
    });

    els.retryBtn.addEventListener("click", () => {
      startRound(state.difficulty);
    });

    els.changeBtn.addEventListener("click", () => {
      stopTimer();
      state.running = false;
      state.finished = true;
      els.input.disabled = true;
      els.input.value = "";
      showView("start");
      populateBests();
      els.difficultyButtons[0].focus();
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && state.running && !state.finished) {
        updateTimer();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
