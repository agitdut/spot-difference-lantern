// Panel rendering: scene art plus found markers, hint pulse, miss marks,
// sparkle bursts and the keyboard ring — drawn identically on both panels.
import { PAINTERS } from "./scenes.js";

export function drawFoundMarker(ctx, d, now, freshAt) {
  const pop = Math.min(1, (now - freshAt) / 320);
  const ease = 1 - Math.pow(1 - pop, 3);
  const r = (d.r * 0.82 + 6) * (0.55 + 0.45 * ease);
  ctx.save();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#2ee66b";
  ctx.shadowColor = "rgba(46,230,107,0.9)";
  ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath(); ctx.arc(d.x, d.y, r + 4.5, 0, Math.PI * 2); ctx.stroke();
  // check badge at the ring's top right
  const bx = d.x + r * 0.72, by = d.y - r * 0.72;
  ctx.fillStyle = "#1d9e4b";
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = "#eafff0"; ctx.stroke();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 6, by + 0.5);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 6.5, by - 5);
  ctx.stroke();
  ctx.restore();
}

export function drawSparkles(ctx, bursts, now) {
  for (const burst of bursts) {
    const age = (now - burst.at) / 650;
    if (age < 0 || age > 1) continue;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + burst.seed;
      const dist = 12 + age * 58;
      const x = burst.x + Math.cos(a) * dist;
      const y = burst.y + Math.sin(a) * dist - age * 16;
      ctx.globalAlpha = 1 - age;
      ctx.fillStyle = i % 3 ? "#ffe27a" : "#7be495";
      ctx.beginPath(); ctx.arc(x, y, 3.4 - age * 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawMissMark(ctx, miss, now) {
  const age = (now - miss.at) / 700;
  if (age < 0 || age > 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - age * 0.7;
  ctx.strokeStyle = "#ff4545";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(255,60,60,0.8)";
  ctx.shadowBlur = 8;
  const s = 15;
  ctx.beginPath();
  ctx.moveTo(miss.x - s, miss.y - s); ctx.lineTo(miss.x + s, miss.y + s);
  ctx.moveTo(miss.x + s, miss.y - s); ctx.lineTo(miss.x - s, miss.y + s);
  ctx.stroke();
  ctx.fillStyle = "#ff6b6b";
  ctx.font = "800 21px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("−5s", miss.x, miss.y - 26 - age * 18);
  ctx.restore();
}

export function drawHintPulse(ctx, hint, now) {
  if (!hint) return;
  const age = (now - hint.at) / 2600;
  if (age < 0 || age > 1) return;
  for (let i = 0; i < 3; i++) {
    const phase = (age * 2.2 + i / 3) % 1;
    ctx.save();
    ctx.globalAlpha = (1 - phase) * 0.95;
    ctx.strokeStyle = "#ffd23e";
    ctx.lineWidth = 4.5;
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.arc(hint.x, hint.y, 26 + phase * 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.font = "26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("💡", hint.x, hint.y - 58 + Math.sin(now / 160) * 4);
  ctx.restore();
}

export function drawKeyboardRing(ctx, ring, now) {
  if (!ring.visible) return;
  ctx.save();
  ctx.strokeStyle = "#8fe3d4";
  ctx.lineWidth = 3.4;
  ctx.setLineDash([9, 7]);
  ctx.lineDashOffset = -now / 40;
  ctx.shadowColor = "rgba(80,220,200,0.8)";
  ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(ring.x, ring.y, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#8fe3d4";
  ctx.beginPath(); ctx.arc(ring.x, ring.y, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Paint one panel: base scene (altered on the twin), then the shared marks.
export function drawPanel(ctx, state, alteredIds, now) {
  PAINTERS[state.level.id](ctx, alteredIds);
  for (const d of state.level.differences) {
    if (state.found.has(d.id)) {
      drawFoundMarker(ctx, d, now, state.foundAt.get(d.id) || 0);
    }
  }
  drawHintPulse(ctx, state.hint, now);
  for (const miss of state.misses) drawMissMark(ctx, miss, now);
  drawSparkles(ctx, state.bursts, now);
  drawKeyboardRing(ctx, state.ring, now);
  if (state.phase === "paused") {
    ctx.fillStyle = "rgba(10,8,32,0.55)";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = "#ffd98a";
    ctx.font = "800 44px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("⏸ Paused", ctx.canvas.width / 2, ctx.canvas.height / 2);
  }
}
