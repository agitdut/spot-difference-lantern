// Pointer + keyboard input helpers: panel coordinates and hit testing.
import { PANEL_W, PANEL_H } from "./differences.js";

// Convert a mouse/touch event on a panel canvas to panel-space coordinates.
export function panelPoint(event, canvas) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * PANEL_W,
    y: ((event.clientY - box.top) / box.height) * PANEL_H,
  };
}

// Nearest unfound difference within its click radius of (x, y), else null.
export function differenceAt(level, foundIds, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of level.differences) {
    if (foundIds.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

// True when (x, y) lands on an already-found difference (a free re-click).
export function alreadyFoundAt(level, foundIds, x, y) {
  return level.differences.some(
    (d) => foundIds.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
}

export function clampRing(ring) {
  ring.x = Math.max(16, Math.min(PANEL_W - 16, ring.x));
  ring.y = Math.max(16, Math.min(PANEL_H - 16, ring.y));
  return ring;
}

export const RING_KEYS = {
  ArrowLeft: [-26, 0],
  ArrowRight: [26, 0],
  ArrowUp: [0, -26],
  ArrowDown: [0, 26],
};
