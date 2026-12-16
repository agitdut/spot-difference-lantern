// Twin Lanterns — game state, scoring, timer, hints and scene flow.
import { LEVELS, remainingCount, unfoundDifferences } from "./differences.js";
import { drawPanel } from "./render.js";
import { panelPoint, differenceAt, alreadyFoundAt, clampRing, RING_KEYS } from "./input.js";
import { playFind, playMiss, playHint, playTick, playWin, playLose, setMuted, isMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
const leftCtx = $("leftCanvas").getContext("2d");
const rightCtx = $("rightCanvas").getContext("2d");
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const state = {
  levelIndex: 0,
  level: LEVELS[0],
  found: new Set(),
  foundAt: new Map(),
  misses: [],
  bursts: [],
  hint: null,
  ring: { x: 296, y: 274, visible: false },
  phase: "playing", // playing | paused | clear | over | won
  timeLeft: LEVELS[0].seconds,
  score: 0,
  combo: 1,
  hintsLeft: LEVELS[0].hints,
  hintReadyAt: 0,
  lastTickSecond: -1,
  totalFound: 0,
};

function alteredIds() {
  return new Set(state.level.differences.map((d) => d.id));
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function refreshHud() {
  const left = remainingCount(state.level, state.found);
  $("leftVal").textContent = left === 1 ? "1 left!" : `${left} left`;
  $("timerVal").textContent = formatTime(state.timeLeft);
  $("scoreVal").textContent = state.score.toLocaleString("en-US");
  $("combo").textContent = `×${state.combo}`;
  $("hintCount").textContent = state.hintsLeft;
  $("sceneName").textContent =
    `Scene ${state.levelIndex + 1} of ${LEVELS.length} · ${state.level.name}`;
  const frac = Math.max(0, state.timeLeft / state.level.seconds);
  $("timefill").style.width = `${frac * 100}%`;
  $("timefill").classList.toggle("low", state.timeLeft <= 20);
  $("timerPill").classList.toggle("danger", state.timeLeft <= 15 && state.phase === "playing");
  $("hintBtn").disabled =
    state.hintsLeft <= 0 || state.phase !== "playing" || performance.now() < state.hintReadyAt;
  const pips = $("pips");
  pips.innerHTML = "";
  for (const d of state.level.differences) {
    const pip = document.createElement("div");
    pip.className = "pip" + (state.found.has(d.id) ? " found" : "");
    pip.textContent = "✓";
    pips.appendChild(pip);
  }
}

function say(text) { $("msg").textContent = text; }

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.found = new Set();
  state.foundAt = new Map();
  state.misses = [];
  state.bursts = [];
  state.hint = null;
  state.phase = "playing";
  state.timeLeft = state.level.seconds;
  state.combo = 1;
  state.hintsLeft = state.level.hints;
  state.hintReadyAt = 0;
  state.lastTickSecond = -1;
  if (!keepScore) { state.score = 0; state.totalFound = 0; }
  $("overlay").classList.remove("show");
  say(`Find ${state.level.differences.length} differences in the ${state.level.name}!`);
  refreshHud();
}

function showCard(title, text, big, button, onClick) {
  $("cardTitle").textContent = title;
  $("cardText").textContent = text;
  $("cardBig").textContent = big;
  const btn = $("cardBtn");
  btn.textContent = button;
  btn.onclick = onClick;
  $("overlay").classList.add("show");
}

function levelCleared() {
  const bonus = Math.ceil(state.timeLeft) * 10;
  state.score += bonus;
  playWin();
  refreshHud();
  if (state.levelIndex + 1 < LEVELS.length) {
    state.phase = "clear";
    showCard(
      "🎉 Scene clear!",
      `Every difference in the ${state.level.name} found, with ${formatTime(state.timeLeft)} to spare (+${bonus} time bonus). The next scene hides more, smaller secrets…`,
      `Score ${state.score.toLocaleString("en-US")}`,
      `Next: ${LEVELS[state.levelIndex + 1].name} →`,
      () => startLevel(state.levelIndex + 1, true),
    );
  } else {
    state.phase = "won";
    showCard(
      "🏆 Twin Lanterns lit!",
      `You found all ${state.totalFound} differences across the market, the harbour and the clockwork garden. Sharp eyes!`,
      `Final score ${state.score.toLocaleString("en-US")}`,
      "↻ Play again",
      () => startLevel(0, false),
    );
  }
}

function timeOut() {
  state.phase = "over";
  playLose();
  const left = remainingCount(state.level, state.found);
  // Reveal the ones that got away so the loss teaches something.
  const now = performance.now();
  for (const d of unfoundDifferences(state.level, state.found)) {
    state.hint = { x: d.x, y: d.y, at: now };
  }
  showCard(
    "🌙 The lanterns dimmed…",
    `${left} difference${left === 1 ? "" : "s"} in the ${state.level.name} stayed hidden. Watch the pulsing ring — that is where one was hiding.`,
    `Score ${state.score.toLocaleString("en-US")}`,
    "↻ Try this scene again",
    () => startLevel(state.levelIndex, true),
  );
  refreshHud();
}

function markAt(x, y, canvas) {
  if (state.phase !== "playing") return;
  const now = performance.now();
  const hit = differenceAt(state.level, state.found, x, y);
  if (hit) {
    state.found.add(hit.id);
    state.foundAt.set(hit.id, now);
    state.bursts.push({ x: hit.x, y: hit.y, at: now, seed: Math.random() * 6 });
    const gained = 100 * state.combo;
    state.score += gained;
    state.totalFound += 1;
    playFind(state.combo);
    const left = remainingCount(state.level, state.found);
    say(left > 0
      ? `✨ Found — ${hit.label}! +${gained} · ${left} still hidden`
      : `✨ Found — ${hit.label}! That was the last one!`);
    state.combo = Math.min(8, state.combo + 1);
    state.hint = null;
    refreshHud();
    if (left === 0) setTimeout(levelCleared, 650);
    return;
  }
  if (alreadyFoundAt(state.level, state.found, x, y)) {
    say("Already found that one — keep hunting!");
    return;
  }
  // A genuine miss: time penalty, combo reset, red X on both panels.
  state.misses.push({ x, y, at: now });
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.combo = 1;
  playMiss();
  say("✗ Not a difference — −5 seconds!");
  if (canvas) {
    canvas.classList.remove("shake");
    void canvas.offsetWidth;
    canvas.classList.add("shake");
  }
  refreshHud();
  if (state.timeLeft <= 0) timeOut();
}

function useHint() {
  const now = performance.now();
  if (state.phase !== "playing" || state.hintsLeft <= 0 || now < state.hintReadyAt) return;
  const pool = unfoundDifferences(state.level, state.found);
  if (!pool.length) return;
  const target = pool[Math.floor(Math.random() * pool.length)];
  // Ring a neighbourhood, not the exact spot: the hunt stays yours.
  const angle = Math.random() * Math.PI * 2;
  state.hint = {
    x: target.x + Math.cos(angle) * 34,
    y: target.y + Math.sin(angle) * 34,
    at: now,
  };
  state.hintsLeft -= 1;
  state.hintReadyAt = now + 8000;
  state.score = Math.max(0, state.score - 150);
  state.combo = 1;
  playHint();
  say(`💡 A lantern glows near a hidden difference… (−150, ${state.hintsLeft} hints left)`);
  refreshHud();
}

function togglePause() {
  if (state.phase === "playing") { state.phase = "paused"; say("⏸ Paused — press P to resume."); }
  else if (state.phase === "paused") { state.phase = "playing"; say("Back to the hunt!"); }
  refreshHud();
}

for (const canvas of [$("leftCanvas"), $("rightCanvas")]) {
  canvas.addEventListener("pointerdown", (event) => {
    const p = panelPoint(event, canvas);
    state.ring.x = p.x; state.ring.y = p.y;
    markAt(p.x, p.y, canvas);
  });
}
$("hintBtn").addEventListener("click", useHint);
$("restartBtn").addEventListener("click", () => startLevel(state.levelIndex, true));
$("muteBtn").addEventListener("click", () => {
  setMuted(!isMuted());
  $("muteBtn").textContent = isMuted() ? "🔇" : "🔊";
});
window.addEventListener("keydown", (event) => {
  if (event.key === "h" || event.key === "H") useHint();
  else if (event.key === "p" || event.key === "P") togglePause();
  else if (event.key === "r" || event.key === "R") startLevel(state.levelIndex, true);
  else if (event.key === "m" || event.key === "M") $("muteBtn").click();
  else if (["1", "2", "3"].includes(event.key)) {
    // Scene jump for returning hunters; score restarts with the scene.
    startLevel(Number(event.key) - 1, false);
  }
  else if (RING_KEYS[event.key]) {
    const [dx, dy] = RING_KEYS[event.key];
    state.ring.x += dx; state.ring.y += dy;
    clampRing(state.ring);
    state.ring.visible = true;
    event.preventDefault();
  } else if (event.key === "Enter" || event.key === " ") {
    if (state.ring.visible) {
      markAt(state.ring.x, state.ring.y, null);
      event.preventDefault();
    }
  }
});

// Deterministic screenshot states: ?shot=play|harbor|garden|win
function applyShot(name) {
  const now = performance.now() - 900; // markers fully popped in frame
  const preset = (levelIndex, foundCount, timeLeft, score, combo, message) => {
    startLevel(levelIndex, false);
    state.score = score;
    state.combo = combo;
    state.timeLeft = timeLeft;
    for (const d of state.level.differences.slice(0, foundCount)) {
      state.found.add(d.id);
      state.foundAt.set(d.id, now);
    }
    state.totalFound = foundCount;
    say(message);
    refreshHud();
  };
  if (name === "play") {
    preset(0, 4, 72, 1450, 4, "✨ Found — the roof cat slipped away! +300 · 4 still hidden");
    state.bursts.push({ x: 398, y: 214, at: performance.now() - 180, seed: 1.3 });
  } else if (name === "harbor") {
    preset(1, 5, 48, 3900, 5, "✨ Found — the harbour flag changed! +400 · 4 still hidden");
    state.hint = { x: 452, y: 452, at: performance.now() - 700 };
    state.hintsLeft = 2;
    refreshHud();
  } else if (name === "garden") {
    preset(2, 6, 31, 7200, 6, "✨ Found — the clock tells another time! +500 · 4 still hidden");
    state.misses.push({ x: 180, y: 250, at: performance.now() - 150 });
  } else if (name === "win") {
    preset(2, 10, 26, 9850, 8, "✨ That was the last one!");
    state.phase = "won";
    showCard(
      "🏆 Twin Lanterns lit!",
      "You found all 27 differences across the market, the harbour and the clockwork garden. Sharp eyes!",
      "Final score 9,850",
      "↻ Play again",
      () => startLevel(0, false),
    );
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === "playing" && !shotMode) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; timeOut(); }
    refreshHud();
  }
  drawPanel(leftCtx, state, new Set(), now);
  drawPanel(rightCtx, state, alteredIds(), now);
  requestAnimationFrame(frame);
}

startLevel(0, false);
if (shotMode) applyShot(shotMode);
requestAnimationFrame(frame);

// Small handle for automated play-testing of the hunt logic.
window.twinLanterns = { state, markAt, useHint, startLevel, LEVELS };
