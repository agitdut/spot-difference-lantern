// Procedural scene painters. Each takes (ctx, altered) where `altered` is the
// set of difference ids that differ in this panel (empty for the original).
// Everything is drawn from a fixed seed, so both panels are identical except
// for the listed differences — and every render is byte-for-byte repeatable.
import { PANEL_W as W, PANEL_H as H } from "./differences.js";

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function circ(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, col] of stops) g.addColorStop(at, col);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function stars(ctx, seed, count, ymax, colour = "#ffeec2") {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * W, y = rnd() * ymax, r = 0.8 + rnd() * 1.7;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    circ(ctx, x, y, r, colour);
  }
  ctx.globalAlpha = 1;
}
function lantern(ctx, x, y, r, body, rib) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6);
  glow.addColorStop(0, "rgba(255,196,86,0.5)");
  glow.addColorStop(1, "rgba(255,196,86,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, Math.PI * 2); ctx.fill();
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = rib; ctx.lineWidth = 1.6;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(k) * r * 0.82 + 1.5, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.34, y - r - 4, r * 0.68, 6, "#5a3a14");
  rect(ctx, x - r * 0.34, y + r - 2, r * 0.68, 6, "#5a3a14");
  line(ctx, x, y + r + 4, x, y + r + 16, "#e8b34b", 2.5);
  circ(ctx, x, y + r + 19, 3.5, "#e8b34b");
}
function stringLights(ctx, y0, sag, bulbs, skipIndex = -1) {
  ctx.strokeStyle = "rgba(20,14,40,0.85)"; ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let x = -10; x <= W + 10; x += 14) {
    const t = x / W;
    const y = y0 + Math.sin(t * Math.PI) * sag;
    if (x === -10) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const cols = ["#ffd23e", "#ff8fa3", "#7be495", "#6ec6ff", "#ffb340"];
  for (let i = 0; i < bulbs; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / bulbs;
    const x = t * W, y = y0 + Math.sin(t * Math.PI) * sag;
    line(ctx, x, y, x, y + 8, "#241a4a", 2);
    const glow = ctx.createRadialGradient(x, y + 15, 1, x, y + 15, 20);
    glow.addColorStop(0, "rgba(255,220,140,0.75)");
    glow.addColorStop(1, "rgba(255,220,140,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y + 15, 20, 0, Math.PI * 2); ctx.fill();
    circ(ctx, x, y + 15, 6.5, cols[i % cols.length]);
    circ(ctx, x - 2, y + 12.5, 2, "rgba(255,255,255,0.85)");
  }
}
function windowPane(ctx, x, y, w, h, lit) {
  rrect(ctx, x - 3, y - 3, w + 6, h + 6, 4, "#3a2a18");
  rect(ctx, x, y, w, h, lit ? "#ffd98a" : "#232046");
  if (lit) {
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w * 1.5);
    g.addColorStop(0, "rgba(255,205,110,0.4)"); g.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = g; ctx.fillRect(x - w, y - h, w * 3, h * 3);
  }
  line(ctx, x + w / 2, y, x + w / 2, y + h, "#3a2a18", 3);
  line(ctx, x, y + h / 2, x + w, y + h / 2, "#3a2a18", 3);
}

// ---------------------------------------------------------------- market ---
export function paintMarket(ctx, alt) {
  sky(ctx, [[0, "#191242"], [0.55, "#33205e"], [0.8, "#5c2a5e"], [1, "#7a3450"]]);
  stars(ctx, 7101, 90, 260);
  // moon (difference: crescent -> full)
  circ(ctx, 500, 74, 34, "#f7e8bd");
  circ(ctx, 488, 64, 7, "#e6d29c"); circ(ctx, 512, 88, 5, "#e6d29c");
  if (!alt.has("moon-full")) circ(ctx, 522, 62, 30, "#221650");
  // distant rooftops
  poly(ctx, [[0, 300], [70, 238], [150, 300], [230, 250], [330, 300], [420, 242], [510, 300], [592, 256], [592, 360], [0, 360]], "#2a1c52");
  // main roof ridge the cat sits on
  poly(ctx, [[300, 252], [398, 196], [500, 252], [500, 272], [300, 272]], "#40255e");
  for (let x = 312; x < 496; x += 24) line(ctx, x, 258, x + 12, 240, "rgba(255,180,120,0.16)", 5);
  if (!alt.has("cat-gone")) {
    // sitting cat silhouette with tail + glowing eyes
    ellipse(ctx, 398, 200, 17, 20, "#14102e");
    circ(ctx, 398, 176, 13, "#14102e");
    poly(ctx, [[388, 168], [386, 152], [398, 162]], "#14102e");
    poly(ctx, [[408, 168], [410, 152], [398, 162]], "#14102e");
    ctx.strokeStyle = "#14102e"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(412, 214); ctx.quadraticCurveTo(442, 208, 438, 182); ctx.stroke();
    circ(ctx, 393, 176, 2.4, "#ffd23e"); circ(ctx, 403, 176, 2.4, "#ffd23e");
  }
  // kite (difference: colours flip sides)
  const kiteL = alt.has("kite-flip") ? "#ffd23e" : "#e84a5f";
  const kiteR = alt.has("kite-flip") ? "#e84a5f" : "#ffd23e";
  poly(ctx, [[470, 158], [470, 234], [438, 196]], kiteL);
  poly(ctx, [[470, 158], [502, 196], [470, 234]], kiteR);
  line(ctx, 470, 158, 470, 234, "#2b1d08", 2);
  ctx.strokeStyle = "rgba(255,240,210,0.7)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(470, 234); ctx.quadraticCurveTo(452, 268, 466, 300); ctx.stroke();
  for (const [bx, by] of [[462, 254], [460, 276], [466, 296]]) {
    poly(ctx, [[bx - 7, by], [bx + 7, by], [bx, by + 8]], "#8fe3d4");
  }
  // side buildings with windows
  rect(ctx, 0, 268, 150, 280, "#3d2758");
  rect(ctx, 452, 288, 140, 260, "#38234f");
  poly(ctx, [[-8, 272], [75, 224], [158, 272]], "#241640");
  poly(ctx, [[444, 292], [522, 248], [600, 292]], "#201338");
  windowPane(ctx, 58, 308, 40, 46, !alt.has("window-dark")); // difference
  windowPane(ctx, 96, 392, 34, 40, true);
  windowPane(ctx, 18, 404, 30, 36, false);
  windowPane(ctx, 492, 330, 38, 44, true);
  windowPane(ctx, 540, 404, 32, 38, true);
  // hanging sign boards
  rrect(ctx, 486, 392, 44, 66, 6, "#7a2e35");
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 26px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("茶", 508, 424); ctx.fillText("市", 508, 452);
  // lantern strings + hero lanterns
  stringLights(ctx, 34, 44, 13);
  // bulb string: index 5 sits at x=252 (difference: it vanishes)
  stringLights(ctx, 96, 30, 11, alt.has("bulb-gone") ? 4 : -1);
  lantern(ctx, 96, 92, 30, alt.has("lantern-teal") ? "#1fb6a6" : "#e84a3c",
    alt.has("lantern-teal") ? "#0d6e64" : "#8f2418"); // difference
  lantern(ctx, 196, 66, 20, "#ffb340", "#9c6414");
  lantern(ctx, 356, 60, 22, "#ff8fa3", "#a34a5e");
  lantern(ctx, 548, 150, 24, "#e84a3c", "#8f2418");
  lantern(ctx, 40, 196, 18, "#ffb340", "#9c6414");
  // centre stall + striped awning (difference: middle stripe)
  rect(ctx, 196, 330, 212, 160, "#4a2c3a");
  rect(ctx, 210, 372, 184, 14, "#6b4226");
  const stripeCols = ["#e84a3c", "#f6ecd7", "#e84a3c", "#f6ecd7", "#e84a3c", "#f6ecd7", "#e84a3c"];
  if (alt.has("awning-stripe")) stripeCols[3] = "#1fb6a6";
  for (let i = 0; i < 7; i++) {
    const x = 182 + i * 34;
    poly(ctx, [[x, 330], [x + 34, 330], [x + 42, 262], [x + 8, 262]], stripeCols[i]);
    circ(ctx, x + 17, 330, 17, stripeCols[i]);
  }
  rect(ctx, 182, 254, 238, 10, "#5a3a14");
  // goods on the counter: fruit pyramids, bottles, bowls
  const fruit = ["#ff9d2e", "#e84a5f", "#7be495", "#ffd23e"];
  for (let pile = 0; pile < 3; pile++) {
    const bx = 238 + pile * 62;
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 3 - row; i++) {
        circ(ctx, bx + i * 19 + row * 9, 362 - row * 15, 10, fruit[(pile + row + i) % 4]);
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    rrect(ctx, 222 + i * 44, 404, 18, 42, 6, ["#6ec6ff", "#7be495", "#ff8fa3", "#ffd23e"][i]);
    rect(ctx, 228 + i * 44, 392, 6, 14, "#d9c9a3");
  }
  // side stalls
  poly(ctx, [[8, 470], [140, 470], [126, 428], [22, 428]], "#1f7a6d");
  rect(ctx, 22, 470, 104, 78, "#3a2440");
  poly(ctx, [[452, 478], [584, 478], [570, 438], [466, 438]], "#8f5aa8");
  rect(ctx, 466, 478, 104, 70, "#33203c");
  for (let i = 0; i < 5; i++) circ(ctx, 42 + i * 22, 492, 9, fruit[i % 4]);
  for (let i = 0; i < 4; i++) rrect(ctx, 482 + i * 24, 492, 16, 30, 4, ["#ffb340", "#6ec6ff", "#e84a5f", "#7be495"][i]);
  // ground + jars (difference: an extra blue jar)
  rect(ctx, 0, 500, W, 48, "#241640");
  for (let x = 10; x < W; x += 46) ellipse(ctx, x + 18, 524, 20, 6, "rgba(255,205,140,0.13)");
  const jar = (x, col) => {
    ellipse(ctx, x, 452, 17, 24, col);
    rect(ctx, x - 8, 424, 16, 10, "#5a3a14");
    ellipse(ctx, x - 6, 444, 5, 11, "rgba(255,255,255,0.35)");
  };
  jar(104, "#b8542e"); jar(196, "#8f5aa8");
  if (alt.has("extra-jar")) jar(150, "#2e7fc2");
  jar(430, "#b8542e"); jar(476, "#1f7a6d");
  // shopper silhouettes
  for (const [x, col] of [[262, "#171233"], [352, "#1d1540"]]) {
    circ(ctx, x, 446, 11, col);
    poly(ctx, [[x - 13, 548], [x - 8, 458], [x + 8, 458], [x + 13, 548]], col);
  }
}

// ---------------------------------------------------------------- harbor ---
function gull(ctx, x, y, s) {
  ctx.strokeStyle = "#3a3f5e"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y);
  ctx.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 14 * s, y);
  ctx.stroke();
}
function sailBoat(ctx, x, y, s, sail, patch) {
  line(ctx, x, y - 96 * s, x, y, "#4a3220", 4 * s);
  poly(ctx, [[x + 4 * s, y - 92 * s], [x + 4 * s, y - 8 * s], [x + 52 * s, y - 8 * s]], sail);
  poly(ctx, [[x - 4 * s, y - 84 * s], [x - 4 * s, y - 8 * s], [x - 40 * s, y - 8 * s]], "#f2e4c8");
  if (patch) rrect(ctx, x + 16 * s, y - 52 * s, 20 * s, 20 * s, 3, "#e84a5f");
  poly(ctx, [[x - 46 * s, y], [x + 58 * s, y], [x + 42 * s, y + 20 * s], [x - 30 * s, y + 20 * s]], "#7a3b26");
  rect(ctx, x - 46 * s, y - 4 * s, 104 * s, 6 * s, "#9c5a34");
}
export function paintHarbor(ctx, alt) {
  sky(ctx, [[0, "#7fb2d9"], [0.4, "#f2c48d"], [0.62, "#ffb37a"], [0.66, "#f79d6b"], [1, "#2e6f8e"]]);
  // sun (difference: stripes across it)
  const sg = ctx.createRadialGradient(118, 118, 6, 118, 118, 110);
  sg.addColorStop(0, "rgba(255,224,150,0.9)"); sg.addColorStop(1, "rgba(255,190,110,0)");
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(118, 118, 110, 0, Math.PI * 2); ctx.fill();
  circ(ctx, 118, 118, 44, "#ffd98a");
  circ(ctx, 118, 118, 38, "#ffe9b0");
  if (alt.has("sun-stripes")) {
    ctx.save();
    ctx.beginPath(); ctx.arc(118, 118, 38, 0, Math.PI * 2); ctx.clip();
    for (const y of [98, 116, 134]) rect(ctx, 76, y, 84, 8, "#f79d6b");
    ctx.restore();
  }
  // clouds
  for (const [x, y, s] of [[250, 70, 1], [420, 52, 0.8], [90, 210, 0.7], [350, 150, 0.6]]) {
    ellipse(ctx, x, y, 44 * s, 15 * s, "rgba(255,244,224,0.9)");
    ellipse(ctx, x + 26 * s, y + 5 * s, 32 * s, 12 * s, "rgba(255,238,214,0.9)");
    ellipse(ctx, x - 28 * s, y + 6 * s, 28 * s, 11 * s, "rgba(255,238,214,0.85)");
  }
  gull(ctx, 210, 120, 1); gull(ctx, 452, 108, 0.8); gull(ctx, 150, 262, 0.7);
  if (!alt.has("gull-gone")) gull(ctx, 330, 92, 1.15); // difference
  // far headland
  poly(ctx, [[0, 356], [120, 316], [250, 352], [380, 330], [592, 362], [592, 392], [0, 392]], "#5e7d99");
  // sea
  const sea = ctx.createLinearGradient(0, 356, 0, H);
  sea.addColorStop(0, "#3f8fae"); sea.addColorStop(1, "#1d5675");
  ctx.fillStyle = sea; ctx.fillRect(0, 356, W, H - 356);
  const rnd = seeded(4242);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = 366 + rnd() * 168, w = 14 + rnd() * 34;
    ctx.globalAlpha = 0.16 + rnd() * 0.3;
    rrect(ctx, x, y, w, 3.5, 2, i % 3 ? "#bfe6f2" : "#ffd9a0");
  }
  ctx.globalAlpha = 1;
  // sun glitter path
  for (let i = 0; i < 12; i++) {
    ctx.globalAlpha = 0.5 - i * 0.03;
    rrect(ctx, 92 + (i % 3) * 16, 368 + i * 14, 40 - i * 1.6, 4, 2, "#ffd98a");
  }
  ctx.globalAlpha = 1;
  // lighthouse on its rock (differences: band colour, lamp lit)
  poly(ctx, [[462, 392], [500, 344], [548, 344], [580, 392], [580, 420], [462, 420]], "#4c4a63");
  poly(ctx, [[492, 348], [498, 168], [526, 168], [532, 348]], "#f2ead8");
  const band = alt.has("lighthouse-band") ? "#1fb6a6" : "#d94040";
  poly(ctx, [[495, 262], [529, 262], [531, 300], [493, 300]], band);
  poly(ctx, [[497, 196], [527, 196], [528, 226], [496, 226]], band);
  rect(ctx, 506, 312, 13, 24, "#33304d");
  windowPane(ctx, 505, 238, 14, 18, true);
  rect(ctx, 490, 158, 44, 10, "#33304d");
  const lampLit = alt.has("lamp-lit");
  if (lampLit) {
    const lg = ctx.createRadialGradient(512, 140, 2, 512, 140, 66);
    lg.addColorStop(0, "rgba(255,230,150,0.95)"); lg.addColorStop(1, "rgba(255,230,150,0)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(512, 140, 66, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[500, 140], [396, 104], [396, 176]], "rgba(255,230,150,0.28)");
  }
  rrect(ctx, 498, 124, 28, 32, 4, lampLit ? "#ffe27a" : "#9fb6c4");
  line(ctx, 512, 124, 512, 156, "#33304d", 3);
  poly(ctx, [[494, 124], [512, 102], [530, 124]], "#33304d");
  // big boat (difference: sail patch) + flag boat (difference: flag colour)
  sailBoat(ctx, 238, 356, 1.05, "#fdf6e3", !alt.has("sail-patch"));
  sailBoat(ctx, 392, 330, 0.72, "#cfe6f2", false);
  const flag = alt.has("flag-colour") ? "#1fb6a6" : "#e84a5f";
  poly(ctx, [[392, 238], [392, 260], [422, 249]], flag);
  sailBoat(ctx, 120, 392, 0.55, "#f6ecd7", false);
  if (alt.has("boat-extra")) sailBoat(ctx, 330, 424, 0.5, "#ffd9a0", false); // difference
  // dock, crates (difference: one crate), buoy (difference: colour)
  rect(ctx, 372, 478, 220, 14, "#6b4a2e");
  for (let x = 384; x < 584; x += 34) rect(ctx, x, 492, 10, 40, "#54391f");
  for (let x = 372; x < 592; x += 26) line(ctx, x, 478, x, 492, "#54391f", 2);
  const crate = (x, y, s) => {
    rect(ctx, x, y, 44 * s, 40 * s, "#a9743f");
    ctx.strokeStyle = "#6b4a2e"; ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, 44 * s - 4, 40 * s - 4);
    line(ctx, x, y, x + 44 * s, y + 40 * s, "#6b4a2e", 2.5);
    line(ctx, x + 44 * s, y, x, y + 40 * s, "#6b4a2e", 2.5);
  };
  crate(500, 438, 1); crate(506, 400, 0.85);
  if (!alt.has("crate-gone")) crate(430, 438, 1);
  const buoyCol = alt.has("buoy-colour") ? "#7b4fd9" : "#e84a3c";
  poly(ctx, [[78, 462], [114, 462], [104, 424], [88, 424]], buoyCol);
  rect(ctx, 84, 438, 24, 9, "#f6ecd7");
  circ(ctx, 96, 418, 7, "#ffd23e");
  ellipse(ctx, 96, 470, 30, 6, "rgba(255,255,255,0.35)");
  // barrels + rope coil on the dock
  for (const x of [556, 392]) {
    rrect(ctx, x, 442, 30, 38, 8, "#7a4a26");
    line(ctx, x, 454, x + 30, 454, "#54391f", 3);
    line(ctx, x, 468, x + 30, 468, "#54391f", 3);
  }
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(472, 472, 18, 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(472, 472, 10, 4, 0, 0, Math.PI * 2); ctx.stroke();
}

// ---------------------------------------------------------------- garden ---
function gear(ctx, x, y, r, teeth, col, missingTooth) {
  ctx.fillStyle = col;
  for (let i = 0; i < teeth; i++) {
    if (i === missingTooth) continue;
    const a = (i / teeth) * Math.PI * 2;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(a);
    ctx.fillRect(r - 4, -7, 16, 14);
    ctx.restore();
  }
  circ(ctx, x, y, r, col);
  circ(ctx, x, y, r * 0.42, "#17352e");
  circ(ctx, x, y, r * 0.2, "#d9b45c");
}
function tree(ctx, x, y, s, leaf) {
  poly(ctx, [[x - 10 * s, y], [x - 4 * s, y - 90 * s], [x + 4 * s, y - 90 * s], [x + 10 * s, y]], "#4a3421");
  line(ctx, x, y - 70 * s, x - 34 * s, y - 104 * s, "#4a3421", 7 * s);
  line(ctx, x, y - 78 * s, x + 36 * s, y - 112 * s, "#4a3421", 7 * s);
  for (const [dx, dy, r] of [[0, -128, 46], [-40, -104, 34], [40, -106, 36], [-16, -88, 30], [20, -86, 30]]) {
    circ(ctx, x + dx * s, y + dy * s, r * s, leaf);
  }
  const rnd = seeded(Math.round(x * 10 + y));
  for (let i = 0; i < 16; i++) {
    circ(ctx, x + (rnd() - 0.5) * 110 * s, y - (80 + rnd() * 80) * s, 3.2 * s, "#ffd9a0");
  }
}
export function paintGarden(ctx, alt) {
  sky(ctx, [[0, "#123a3a"], [0.5, "#1d5c50"], [0.78, "#2e7d5b"], [1, "#1c4a38"]]);
  stars(ctx, 90210, 50, 200, "#c9ffe8");
  // fireflies (difference: one near the top right blinks out)
  const rnd = seeded(777);
  for (let i = 0; i < 22; i++) {
    const x = 20 + rnd() * (W - 40), y = 60 + rnd() * 330;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 12);
    g.addColorStop(0, "rgba(220,255,160,0.8)"); g.addColorStop(1, "rgba(220,255,160,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
    circ(ctx, x, y, 2.2, "#eaffb0");
  }
  if (!alt.has("firefly-gone")) {
    const g = ctx.createRadialGradient(512, 110, 0, 512, 110, 26);
    g.addColorStop(0, "rgba(220,255,160,0.95)"); g.addColorStop(1, "rgba(220,255,160,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(512, 110, 26, 0, Math.PI * 2); ctx.fill();
    circ(ctx, 512, 110, 4.5, "#f4ffc4");
  }
  // clock tower (difference: the hands)
  rect(ctx, 252, 150, 88, 250, "#5e5648");
  for (let y = 168; y < 396; y += 30) line(ctx, 252, y, 340, y, "rgba(0,0,0,0.18)", 3);
  poly(ctx, [[240, 152], [296, 92], [352, 152]], "#7a3b26");
  circ(ctx, 296, 88, 7, "#d9b45c");
  circ(ctx, 296, 128, 46, "#8a6a2f");
  circ(ctx, 296, 128, 40, "#f6ecd7");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 296 + Math.sin(a) * 32, 128 - Math.cos(a) * 32,
      296 + Math.sin(a) * 37, 128 - Math.cos(a) * 37, "#4a3a20", i % 3 ? 2 : 4);
  }
  const hourA = alt.has("clock-hands") ? 2.6 : -0.9;
  const minA = alt.has("clock-hands") ? -1.8 : 0.7;
  line(ctx, 296, 128, 296 + Math.sin(hourA) * 20, 128 - Math.cos(hourA) * 20, "#33304d", 6);
  line(ctx, 296, 128, 296 + Math.sin(minA) * 30, 128 - Math.cos(minA) * 30, "#33304d", 4);
  circ(ctx, 296, 128, 5, "#b8542e");
  windowPane(ctx, 282, 212, 28, 40, true);
  rrect(ctx, 276, 330, 40, 70, 16, "#4a3421");
  circ(ctx, 306, 368, 4, "#d9b45c");
  gear(ctx, 362, 210, 26, 9, "#a87f35", -1);
  gear(ctx, 230, 268, 20, 8, "#8a6a2f", -1);
  // trees (owl + winding key live on the left one)
  tree(ctx, 92, 400, 1.15, "#256b4a");
  tree(ctx, 508, 408, 1.05, "#1f5c40");
  if (!alt.has("owl-gone")) {
    ellipse(ctx, 92, 202, 17, 22, "#7a5a38");
    circ(ctx, 92, 182, 14, "#8a6a42");
    poly(ctx, [[80, 172], [78, 158], [90, 168]], "#7a5a38");
    poly(ctx, [[104, 172], [106, 158], [94, 168]], "#7a5a38");
    circ(ctx, 86, 182, 6, "#f6ecd7"); circ(ctx, 98, 182, 6, "#f6ecd7");
    circ(ctx, 86, 182, 3, "#1c1c2e"); circ(ctx, 98, 182, 3, "#1c1c2e");
    poly(ctx, [[88, 190], [96, 190], [92, 197]], "#e8a13c");
    ellipse(ctx, 92, 210, 10, 13, "#c9a86a");
  }
  // winding key on a post (difference: it turns)
  rect(ctx, 76, 340, 12, 66, "#5e5648");
  ctx.save();
  ctx.translate(82, 330);
  ctx.rotate(alt.has("key-turn") ? Math.PI / 2 : 0);
  ctx.strokeStyle = "#d9b45c"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(-17, 0, 13, 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(17, 0, 13, 10, 0, 0, Math.PI * 2); ctx.stroke();
  line(ctx, -6, 0, 6, 0, "#d9b45c", 7);
  ctx.restore();
  circ(ctx, 82, 330, 6, "#8a6a2f");
  // butterfly (difference: it moves)
  const bx = alt.has("butterfly-move") ? 478 : 452;
  const by = alt.has("butterfly-move") ? 228 : 250;
  ellipse(ctx, bx - 14, by - 8, 15, 10, "#ff8fa3", -0.6);
  ellipse(ctx, bx + 14, by - 8, 15, 10, "#ff8fa3", 0.6);
  ellipse(ctx, bx - 11, by + 8, 11, 8, "#c77dff", 0.5);
  ellipse(ctx, bx + 11, by + 8, 11, 8, "#c77dff", -0.5);
  ellipse(ctx, bx, by, 4, 14, "#33304d");
  line(ctx, bx, by - 12, bx - 9, by - 24, "#33304d", 2);
  line(ctx, bx, by - 12, bx + 9, by - 24, "#33304d", 2);
  // hedge + flower beds
  rect(ctx, 0, 404, W, 60, "#1c4a38");
  const rnd2 = seeded(31337);
  for (let i = 0; i < 40; i++) circ(ctx, rnd2() * W, 408 + rnd2() * 46, 12 + rnd2() * 12, i % 2 ? "#256b4a" : "#2e7d5b");
  // roses (difference: one rose's colour)
  const rose = (x, y, col) => {
    circ(ctx, x, y, 11, col); circ(ctx, x, y, 6.5, "rgba(255,255,255,0.28)");
    circ(ctx, x, y, 3, col);
  };
  rose(104, 438, "#e84a5f"); rose(196, 430, "#ff8fa3"); rose(150, 462, "#e84a5f");
  rose(150, 418, alt.has("rose-colour") ? "#ffd23e" : "#e84a5f");
  rose(420, 434, "#ff8fa3"); rose(486, 446, "#e84a5f"); rose(388, 458, "#ffd23e");
  for (let i = 0; i < 14; i++) {
    const x = 30 + rnd2() * (W - 60), y = 420 + rnd2() * 36;
    circ(ctx, x, y, 4.5, ["#ffd23e", "#c77dff", "#6ec6ff"][i % 3]);
  }
  // fountain (difference: a falling drop)
  ellipse(ctx, 296, 452, 92, 26, "#8a94a6");
  ellipse(ctx, 296, 446, 84, 21, "#4fb3c9");
  ellipse(ctx, 296, 444, 60, 14, "#7fd4e8");
  rect(ctx, 288, 384, 16, 62, "#8a94a6");
  ellipse(ctx, 296, 386, 34, 10, "#aab4c4");
  circ(ctx, 296, 362, 9, "#aab4c4");
  ctx.strokeStyle = "rgba(190,240,255,0.9)"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  for (const dx of [-52, -30, 30, 52]) {
    ctx.beginPath();
    ctx.moveTo(296, 358);
    ctx.quadraticCurveTo(296 + dx * 0.7, 372, 296 + dx, 438);
    ctx.stroke();
  }
  line(ctx, 296, 354, 296, 330, "rgba(190,240,255,0.95)", 4);
  circ(ctx, 296, 326, 5, "#d9f6ff");
  if (!alt.has("fountain-drop")) {
    ellipse(ctx, 296, 368, 6, 10, "#bfefff");
    circ(ctx, 294, 364, 2.2, "#ffffff");
  }
  // big gear half-buried right (difference: a missing tooth)
  gear(ctx, 512, 330, 34, 10, "#b08a3e", alt.has("gear-tooth") ? 2 : -1);
  // mushrooms (difference: an extra one)
  const mushroom = (x, y, s, col) => {
    rrect(ctx, x - 5 * s, y, 10 * s, 18 * s, 4, "#f2e4c8");
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x, y + 2 * s, 16 * s, Math.PI, 0); ctx.fill();
    circ(ctx, x - 6 * s, y - 7 * s, 3 * s, "#fff3d6");
    circ(ctx, x + 6 * s, y - 10 * s, 2.4 * s, "#fff3d6");
  };
  mushroom(404, 474, 1, "#e84a3c"); mushroom(84, 486, 0.85, "#c77dff");
  if (alt.has("mushroom-extra")) mushroom(452, 468, 1.1, "#2e9dc2");
  // stone path (difference: one stone's pattern)
  rect(ctx, 0, 478, W, 70, "#17352e");
  const stones = [[120, 512], [210, 500], [300, 516], [396, 502], [486, 514]];
  for (const [x, y] of stones) {
    ellipse(ctx, x, y, 42, 17, "#7d8698");
    ellipse(ctx, x, y - 3, 38, 14, "#99a3b5");
  }
  if (alt.has("stone-pattern")) {
    ctx.strokeStyle = "#4c5568"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(210, 497, 22, 8, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(210, 497, 11, 4, 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    for (const dx of [-18, 0, 18]) circ(ctx, 210 + dx, 497, 3.4, "#4c5568");
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd2() * W, y = 486 + rnd2() * 54;
    line(ctx, x, y, x - 3, y - 10, "#2e7d5b", 2.4);
    line(ctx, x, y, x + 3, y - 12, "#359668", 2.4);
  }
}

export const PAINTERS = { market: paintMarket, harbor: paintHarbor, garden: paintGarden };
