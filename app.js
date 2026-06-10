const STORAGE_KEYS = {
  metrics: "mochi-meter-metrics",
  history: "mochi-meter-history",
};

const PRESETS = {
  balanced: {
    steps: 8600,
    rem: 1.9,
    active: 34,
  },
  desk: {
    steps: 2800,
    rem: 1.5,
    active: 10,
  },
  night: {
    steps: 6200,
    rem: 0.8,
    active: 18,
  },
  reset: {
    steps: 12400,
    rem: 2.2,
    active: 52,
  },
};

const METRICS = {
  steps: {
    goal: 10000,
    stretch: 14000,
    weight: 0.4,
    label: "Steps",
    promptLabel: "steps",
    format: (value) => Math.round(value).toLocaleString(),
    liveFormat: (value) => Math.round(value).toLocaleString(),
    shortGoal: "10,000 step goal",
    low: "A short walk would give Mochi more energy.",
    mid: "You are close. A little extra movement would perk Mochi up.",
    high: "Movement is carrying Mochi well today.",
  },
  rem: {
    goal: 2.0,
    stretch: 2.6,
    weight: 0.35,
    label: "REM sleep",
    promptLabel: "sleep",
    format: (value) => `${value.toFixed(1)} h`,
    liveFormat: (value) => `${value.toFixed(1)} h`,
    shortGoal: "2.0 h target",
    low: "REM is low, so Mochi is missing some emotional recovery.",
    mid: "Sleep is almost there. A calmer wind-down could help tonight.",
    high: "Sleep is giving Mochi a steady, cozy mood.",
  },
  active: {
    goal: 40,
    stretch: 60,
    weight: 0.25,
    label: "Active minutes",
    promptLabel: "active minutes",
    format: (value) => `${Math.round(value)} min`,
    liveFormat: (value) => `${Math.round(value)} min`,
    shortGoal: "40 min target",
    low: "A quick burst of activity would help Mochi feel stronger.",
    mid: "Mochi could use one more small burst of movement.",
    high: "Mochi feels lively and ready to play.",
  },
};

const STATE_COPY = {
  thriving: {
    label: "Thriving",
    ring: "#80d1a6",
    title: "Sunbeam energy",
  },
  content: {
    label: "Content",
    ring: "#f3c66b",
    title: "Soft-and-steady day",
  },
  droopy: {
    label: "Droopy",
    ring: "#97bde8",
    title: "Low-battery day",
  },
  sick: {
    label: "Needs care",
    ring: "#aaaaba",
    title: "Tender recovery cue",
  },
};

const elements = {
  petStage: document.getElementById("petStage"),
  stateTag: document.getElementById("stateTag"),
  petThought: document.getElementById("petThought"),
  scoreRing: document.getElementById("scoreRing"),
  scoreValue: document.getElementById("scoreValue"),
  diaryTitle: document.getElementById("diaryTitle"),
  diaryLine: document.getElementById("diaryLine"),
  gentlePrompt: document.getElementById("gentlePrompt"),
  saveSnapshot: document.getElementById("saveSnapshot"),
  historyList: document.getElementById("historyList"),
  historyEmpty: document.getElementById("historyEmpty"),
  presetButtons: Array.from(document.querySelectorAll("[data-preset]")),
  inputs: {
    steps: document.getElementById("stepsInput"),
    rem: document.getElementById("remInput"),
    active: document.getElementById("activeInput"),
  },
  liveValues: {
    steps: document.getElementById("stepsLiveValue"),
    rem: document.getElementById("remLiveValue"),
    active: document.getElementById("activeLiveValue"),
  },
  metricViews: {
    steps: {
      score: document.getElementById("stepsScore"),
      caption: document.getElementById("stepsCaption"),
      fill: document.getElementById("stepsFill"),
      value: document.getElementById("stepsValue"),
    },
    rem: {
      score: document.getElementById("remScore"),
      caption: document.getElementById("remCaption"),
      fill: document.getElementById("remFill"),
      value: document.getElementById("remValue"),
    },
    active: {
      score: document.getElementById("activeScore"),
      caption: document.getElementById("activeCaption"),
      fill: document.getElementById("activeFill"),
      value: document.getElementById("activeValue"),
    },
  },
};

const initialMetrics = loadStoredMetrics();
let currentMetrics = { ...initialMetrics };
let selectedPreset = detectPreset(currentMetrics);

function loadStoredMetrics() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.metrics) || "null");
    if (!parsed) {
      return { ...PRESETS.balanced };
    }

    return {
      steps: clampNumber(Number(parsed.steps), 0, 20000, PRESETS.balanced.steps),
      rem: clampNumber(Number(parsed.rem), 0, 3.5, PRESETS.balanced.rem),
      active: clampNumber(Number(parsed.active), 0, 120, PRESETS.balanced.active),
    };
  } catch {
    return { ...PRESETS.balanced };
  }
}

function loadHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function clampNumber(value, min, max, fallback) {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, value));
}

function detectPreset(metrics) {
  return Object.entries(PRESETS).find(([, preset]) => {
    return (
      preset.steps === Math.round(metrics.steps) &&
      preset.active === Math.round(metrics.active) &&
      Math.abs(preset.rem - metrics.rem) < 0.05
    );
  })?.[0] || "";
}

function metricProgress(name, value) {
  const config = METRICS[name];
  const ratio = value / config.goal;

  if (ratio <= 1) {
    return Math.max(0, ratio);
  }

  const headroom = (value - config.goal) / (config.stretch - config.goal || config.goal);
  return Math.min(1.12, 1 + headroom * 0.12);
}

function analyzeMetrics(metrics) {
  const progress = Object.fromEntries(
    Object.entries(metrics).map(([name, value]) => [name, metricProgress(name, value)])
  );

  let score =
    progress.steps * METRICS.steps.weight * 100 +
    progress.rem * METRICS.rem.weight * 100 +
    progress.active * METRICS.active.weight * 100;

  if (metrics.steps < 3000) {
    score -= 10;
  }

  if (metrics.rem < 1.0) {
    score -= 12;
  }

  if (metrics.active < 12) {
    score -= 8;
  }

  score = Math.round(clampNumber(score, 0, 100, 0));

  let state = "sick";
  if (score >= 82) {
    state = "thriving";
  } else if (score >= 64) {
    state = "content";
  } else if (score >= 42) {
    state = "droopy";
  }

  const weakest = Object.entries(progress).sort((a, b) => a[1] - b[1])[0][0];
  const strongest = Object.entries(progress).sort((a, b) => b[1] - a[1])[0][0];

  return {
    score,
    state,
    weakest,
    strongest,
    progress,
  };
}

function buildThought(analysis) {
  const weakLabel = METRICS[analysis.weakest].promptLabel;

  if (analysis.state === "thriving") {
    return "Mochi is glowing. Movement and recovery feel balanced today.";
  }

  if (analysis.state === "content") {
    return `Mochi is doing okay, but a little more ${weakLabel} would help.`;
  }

  if (analysis.state === "droopy") {
    return `Mochi looks sleepy. ${METRICS[analysis.weakest].label} is pulling the mood down.`;
  }

  return `Mochi is asking for care. ${METRICS[analysis.weakest].label} looks especially low right now.`;
}

function buildDiaryLine(analysis) {
  const strongestLabel = METRICS[analysis.strongest].label;
  const weakestLabel = METRICS[analysis.weakest].promptLabel;

  if (analysis.state === "thriving") {
    return `Your ${strongestLabel} is carrying the day, and Mochi feels bright because of it.`;
  }

  if (analysis.state === "content") {
    return `Mochi has a decent base today, but nudging ${weakestLabel} would make the pet feel safer and steadier.`;
  }

  if (analysis.state === "droopy") {
    return `There is enough here for recovery, but ${weakestLabel} is dipping enough for Mochi to notice.`;
  }

  return `Mochi is acting as an early signal that ${weakestLabel} has been rough and might be worth checking.`;
}

function buildPrompt(analysis) {
  if (analysis.state === "thriving") {
    return "Mochi is in good shape. Keep the sleep and movement balance going.";
  }

  const progress = analysis.progress[analysis.weakest];
  const metric = METRICS[analysis.weakest];

  if (progress >= 0.92) {
    return metric.high;
  }

  if (progress >= 0.65) {
    return metric.mid;
  }

  return metric.low;
}

function render() {
  const analysis = analyzeMetrics(currentMetrics);
  const stateCopy = STATE_COPY[analysis.state];

  elements.petStage.dataset.state = analysis.state;
  elements.stateTag.textContent = stateCopy.label;
  elements.stateTag.className = `state-pill is-${analysis.state}`;
  elements.petThought.textContent = buildThought(analysis);
  elements.scoreRing.style.setProperty("--score", `${analysis.score}%`);
  elements.scoreRing.style.setProperty("--ring-color", stateCopy.ring);
  elements.scoreValue.textContent = analysis.score;
  elements.diaryTitle.textContent = stateCopy.title;
  elements.diaryLine.textContent = buildDiaryLine(analysis);
  elements.gentlePrompt.textContent = buildPrompt(analysis);

  Object.entries(currentMetrics).forEach(([name, value]) => {
    const config = METRICS[name];
    const progressPercent = Math.round(Math.min(analysis.progress[name], 1) * 100);
    const liveValue = config.liveFormat(value);
    const detailView = elements.metricViews[name];

    elements.inputs[name].value = value;
    elements.inputs[name].style.setProperty(
      "--fill",
      `${(Number(value) - Number(elements.inputs[name].min)) /
        (Number(elements.inputs[name].max) - Number(elements.inputs[name].min)) * 100}%`
    );
    elements.liveValues[name].textContent = liveValue;

    detailView.score.textContent = `${progressPercent}%`;
    detailView.caption.textContent = buildMetricCaption(name, analysis.progress[name]);
    detailView.fill.style.width = `${progressPercent}%`;
    detailView.value.textContent = config.format(value);
  });

  elements.presetButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.preset === selectedPreset);
  });

  localStorage.setItem(STORAGE_KEYS.metrics, JSON.stringify(currentMetrics));
  renderHistory();
}

function buildMetricCaption(name, progress) {
  const metric = METRICS[name];

  if (progress >= 0.92) {
    return metric.high;
  }

  if (progress >= 0.65) {
    return metric.mid;
  }

  return metric.low;
}

function renderHistory() {
  const history = loadHistory().slice(0, 5);

  elements.historyEmpty.hidden = history.length > 0;
  elements.historyList.innerHTML = history
    .map((entry) => {
      const dateLabel = formatDate(entry.date);
      const summary = historySummary(entry);
      return `
        <article class="history-entry">
          <div class="history-topline">
            <strong>${dateLabel}</strong>
            <span>${entry.score}/100</span>
          </div>
          <div class="history-bar">
            <div class="history-bar-fill" style="width: ${entry.score}%"></div>
          </div>
          <p>${summary}</p>
        </article>
      `;
    })
    .join("");
}

function historySummary(entry) {
  const pieces = [
    `${Math.round(entry.metrics.steps).toLocaleString()} steps`,
    `${Number(entry.metrics.rem).toFixed(1)} h REM`,
    `${Math.round(entry.metrics.active)} min active`,
  ];

  return pieces.join(" | ");
}

function formatDate(dateValue) {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return "Saved day";
  }

  return parsed.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function applyPreset(name) {
  if (!PRESETS[name]) {
    return;
  }

  currentMetrics = { ...PRESETS[name] };
  selectedPreset = name;
  render();
}

function saveSnapshot() {
  const analysis = analyzeMetrics(currentMetrics);
  const history = loadHistory();

  history.unshift({
    date: new Date().toISOString(),
    score: analysis.score,
    metrics: { ...currentMetrics },
  });

  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history.slice(0, 5)));
  elements.saveSnapshot.textContent = "Snapshot saved";
  window.setTimeout(() => {
    elements.saveSnapshot.textContent = "Save day snapshot";
  }, 1400);
  renderHistory();
}

Object.entries(elements.inputs).forEach(([name, input]) => {
  input.addEventListener("input", (event) => {
    const value = Number(event.target.value);
    currentMetrics = {
      ...currentMetrics,
      [name]: value,
    };
    selectedPreset = detectPreset(currentMetrics);
    render();
  });
});

elements.presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    applyPreset(button.dataset.preset);
  });
});

elements.saveSnapshot.addEventListener("click", saveSnapshot);

render();
