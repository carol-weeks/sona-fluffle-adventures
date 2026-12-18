// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Fluffle Adventures: pictures, drawn with a small "pen" that the Linux app
// (Cairo) and the web app (canvas) both give: rect, circle, ring, line, poly, text.
// Copyright (C) 2026 Carol and Josh (jhdrummer3). All drawings are original.
// Pictures are only for sighted players: everything in them is also spoken.
"use strict";
var INK = [0.13, 0.18, 0.2], WHITE = [1, 1, 1], BLACK = [0.05, 0.05, 0.05];
var PETAL_RGB = [[0.9, 0.15, 0.2], [1, 0.55, 0.1], [1, 0.85, 0.1], [0.25, 0.75, 0.3], [0.2, 0.5, 0.95], [0.3, 0.2, 0.65], [0.6, 0.3, 0.8]];
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function ellipse(p, x, y, rx, ry, c) { const pts = []; for (let i = 0; i < 24; i++) { const t = i / 24 * 2 * Math.PI; pts.push([x + Math.cos(t) * rx, y + Math.sin(t) * ry]); } p.poly(pts, c); }
// The lower part of a circle, from angle a0 to a1 (0 is the right side, going down).
function slice(p, x, y, r, a0, a1, c) { const pts = []; for (let i = 0; i <= 20; i++) { const t = a0 + (a1 - a0) * i / 20; pts.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } p.poly(pts, c); }

function sky(p, g, w, h, contrast) {
  if (contrast) { p.rect(0, 0, w, h, BLACK); return; }
  const top = [[0.62, 0.82, 1], [0.45, 0.72, 1], [1, 0.78, 0.55], [0.1, 0.12, 0.3]][g.slot];
  const grey = g.weather === "rainy" || g.weather === "snowy" || g.weather === "cool";
  p.rect(0, 0, w, h, grey ? mix(top, [0.6, 0.62, 0.66], 0.5) : top);
  if (g.slot === 3) { for (let i = 0; i < 25; i++) p.circle((i * 97) % w, (i * 53) % (h * 0.55), 1.5, WHITE); p.circle(w * 0.85, h * 0.15, 18, [1, 0.97, 0.8]); p.circle(w * 0.85 + 8, h * 0.15 - 5, 16, top); }
  else if (!grey) { p.circle(w * 0.86, h * 0.14 + (g.slot === 2 ? 20 : 0), 24, [1, 0.88, 0.3]); }
  if (grey || g.weather === "windy") for (let i = 0; i < 3; i++) { const cx = w * (0.15 + i * 0.3), cy = h * 0.12 + (i % 2) * 14; p.circle(cx, cy, 18, [0.92, 0.93, 0.96]); p.circle(cx + 18, cy - 6, 22, [0.92, 0.93, 0.96]); p.circle(cx + 38, cy, 16, [0.92, 0.93, 0.96]); }
}
function meadow(p, g, w, h, contrast) {
  const gy = h * 0.62;
  p.rect(0, gy, w, h - gy, contrast ? [0.1, 0.25, 0.1] : g.weather === "snowy" ? [0.93, 0.95, 1] : [0.45, 0.78, 0.35]);
  const cols = [[1, 0.95, 0.95], [1, 0.85, 0.1], [0.95, 0.3, 0.3], [0.6, 0.4, 0.9], [0.4, 0.55, 1], [1, 0.6, 0.8]];
  const bloom = g.petals / 7;
  for (let i = 0; i < 46; i++) {
    const x = (i * 137.5) % w, y = gy + 8 + ((i * 61) % Math.max(10, h - gy - 14));
    p.line(x, y, x, y + 7, [0.2, 0.55, 0.25], 1.5);
    p.circle(x, y, 3.2, contrast ? WHITE : mix([0.85, 0.85, 0.8], cols[i % cols.length], 0.45 + bloom * 0.55));
  }
  if (g.weather === "rainy") for (let i = 0; i < 40; i++) { const x = (i * 71) % w, y = (i * 37) % h; p.line(x, y, x - 3, y + 10, [0.5, 0.6, 0.9], 1.2); }
  if (g.weather === "snowy") for (let i = 0; i < 50; i++) p.circle((i * 83) % w, (i * 47) % h, 2.2, WHITE);
}
function house(p, g, x, y, s) {
  const k = g.kind, K = KINDS[k];
  if (k === "daisy") { p.rect(x - 50 * s, y - 60 * s, 100 * s, 60 * s, [0.98, 0.97, 0.92]); p.poly([[x - 62 * s, y - 58 * s], [x, y - 100 * s], [x + 62 * s, y - 58 * s]], [0.85, 0.72, 0.35]); p.rect(x - 12 * s, y - 34 * s, 24 * s, 34 * s, [1, 0.85, 0.1]); }
  else if (k === "bluebell") { slice(p, x, y, 62 * s, Math.PI, 2 * Math.PI, [0.4, 0.68, 0.32]); p.circle(x, y - 18 * s, 16 * s, [0.3, 0.45, 0.9]); p.circle(x - 34 * s, y - 30 * s, 8 * s, [0.85, 0.92, 1]); p.circle(x + 34 * s, y - 30 * s, 8 * s, [0.85, 0.92, 1]); }
  else if (k === "poppy") { p.rect(x - 8 * s, y - 70 * s, 16 * s, 70 * s, [0.5, 0.33, 0.18]); p.circle(x, y - 105 * s, 52 * s, [0.3, 0.6, 0.3]); p.rect(x - 32 * s, y - 92 * s, 64 * s, 32 * s, [0.65, 0.42, 0.22]); p.poly([[x - 38 * s, y - 92 * s], [x, y - 118 * s], [x + 38 * s, y - 92 * s]], [0.85, 0.2, 0.2]); }
  else if (k === "lavender") { p.poly([[x - 30 * s, y], [x - 20 * s, y - 100 * s], [x + 20 * s, y - 100 * s], [x + 30 * s, y]], [0.92, 0.88, 0.96]); p.rect(x - 9 * s, y - 28 * s, 18 * s, 28 * s, [0.5, 0.3, 0.7]); const cy = y - 96 * s;
    for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + 0.4; p.line(x, cy, x + Math.cos(t) * 55 * s, cy + Math.sin(t) * 55 * s, [0.55, 0.4, 0.25], 6 * s); } p.circle(x, cy, 7 * s, [0.4, 0.3, 0.2]); }
  else if (k === "sunflower") { p.rect(x - 55 * s, y - 55 * s, 110 * s, 55 * s, [0.8, 0.2, 0.18]); p.poly([[x - 62 * s, y - 53 * s], [x, y - 92 * s], [x + 62 * s, y - 53 * s]], [0.45, 0.3, 0.2]); p.rect(x - 12 * s, y - 32 * s, 24 * s, 32 * s, WHITE);
    for (const dx of [-75, 75]) { p.line(x + dx * s, y, x + dx * s, y - 100 * s, [0.25, 0.55, 0.2], 4 * s); p.circle(x + dx * s, y - 104 * s, 14 * s, [1, 0.8, 0.1]); p.circle(x + dx * s, y - 104 * s, 6 * s, [0.4, 0.25, 0.1]); } }
  else { p.rect(x - 16 * s, y - 50 * s, 32 * s, 50 * s, [0.97, 0.93, 0.82]); slice(p, x, y - 48 * s, 60 * s, Math.PI, 2 * Math.PI, [0.85, 0.2, 0.2]); for (const d of [[-30, -70], [10, -88], [32, -62]]) p.circle(x + d[0] * s, y + d[1] * s, 7 * s, WHITE); p.rect(x - 8 * s, y - 24 * s, 16 * s, 24 * s, [0.5, 0.35, 0.2]); }
  void K;
}
function building(p, kind, x, y, s) {
  if (kind === "church") { p.rect(x - 45 * s, y - 70 * s, 90 * s, 70 * s, [0.97, 0.95, 0.9]); p.poly([[x - 52 * s, y - 68 * s], [x, y - 100 * s], [x + 52 * s, y - 68 * s]], [0.55, 0.3, 0.25]); p.rect(x - 10 * s, y - 140 * s, 20 * s, 45 * s, [0.97, 0.95, 0.9]); p.poly([[x - 14 * s, y - 138 * s], [x, y - 165 * s], [x + 14 * s, y - 138 * s]], [0.55, 0.3, 0.25]);
    p.circle(x, y - 50 * s, 10 * s, [0.7, 0.85, 1]); p.rect(x - 12 * s, y - 30 * s, 24 * s, 30 * s, [0.55, 0.35, 0.2]); }
  else if (kind === "shop") { for (let i = 0; i < 3; i++) { const cx = x - 70 * s + i * 70 * s; p.rect(cx - 28 * s, y - 45 * s, 56 * s, 45 * s, [0.95, 0.9, 0.8]); for (let j = 0; j < 4; j++) p.rect(cx - 30 * s + j * 15 * s, y - 60 * s, 15 * s, 16 * s, j % 2 ? WHITE : [[0.9, 0.3, 0.3], [0.3, 0.6, 0.9], [0.3, 0.7, 0.4]][i]); } }
  else { p.rect(x - 60 * s, y - 70 * s, 120 * s, 70 * s, [0.85, 0.35, 0.3]); p.poly([[x - 68 * s, y - 68 * s], [x, y - 100 * s], [x + 68 * s, y - 68 * s]], [0.4, 0.3, 0.3]); p.circle(x, y - 82 * s, 7 * s, WHITE);
    for (const dx of [-38, 38]) p.rect(x + dx * s - 10 * s, y - 55 * s, 20 * s, 18 * s, [0.8, 0.9, 1]); p.rect(x - 12 * s, y - 32 * s, 24 * s, 32 * s, [0.45, 0.3, 0.2]); }
}
function fluffle(p, g, x, y, s) {
  const K = KINDS[g.kind], r = 46 * s * [0.6, 0.75, 0.88, 1][g.stage], wear = g.wear, col = id => CLOTH_COLORS[id] || [0.6, 0.6, 0.6];
  // Petal ears, the tuft, then the round fluffy body.
  p.poly([[x - r * 0.55, y - r * 0.6], [x - r * 1.15, y - r * 1.5], [x - r * 0.15, y - r * 0.95]], K.color);
  p.poly([[x + r * 0.55, y - r * 0.6], [x + r * 1.15, y - r * 1.5], [x + r * 0.15, y - r * 0.95]], K.color);
  p.poly([[x - r * 0.5, y - r * 0.75], [x - r * 0.9, y - r * 1.25], [x - r * 0.25, y - r * 0.9]], K.belly);
  p.poly([[x + r * 0.5, y - r * 0.75], [x + r * 0.9, y - r * 1.25], [x + r * 0.25, y - r * 0.9]], K.belly);
  for (let i = -1; i <= 1; i++) p.circle(x + i * r * 0.18, y - r * 1.02 - Math.abs(i) * -r * 0.06, r * 0.16, K.tuft);
  for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * Math.PI; p.circle(x + Math.cos(t) * r * 0.92, y + Math.sin(t) * r * 0.92, r * 0.2, K.color); }
  p.circle(x, y, r, K.color);
  // Feet (or shoes).
  for (const d of [-0.42, 0.42]) ellipse(p, x + d * r, y + r * 0.98, r * 0.3, r * 0.15, wear.shoes ? col(wear.shoes) : K.belly);
  // Clothes: a whole outfit, or a top and bottoms, then a coat.
  if (wear.top && wear.top === wear.bottom) slice(p, x, y, r * 0.97, 0.05 * Math.PI, 0.95 * Math.PI, col(wear.top));
  else {
    if (wear.bottom) slice(p, x, y, r * 0.97, 0.22 * Math.PI, 0.78 * Math.PI, col(wear.bottom));
    if (wear.top) { slice(p, x, y, r * 0.97, 0.05 * Math.PI, 0.22 * Math.PI, col(wear.top)); slice(p, x, y, r * 0.97, 0.78 * Math.PI, 0.95 * Math.PI, col(wear.top)); p.rect(x - r * 0.88, y + r * 0.1, r * 1.76, r * 0.22, col(wear.top)); }
  }
  if (!wear.top) ellipse(p, x, y + r * 0.35, r * 0.55, r * 0.45, K.belly);
  if (wear.coat) { slice(p, x, y, r * 0.98, 0.55 * Math.PI, 1.0 * Math.PI, col(wear.coat)); slice(p, x, y, r * 0.98, 0, 0.45 * Math.PI, col(wear.coat)); }
  // The face: big shining eyes, rosy cheeks, a little mouth.
  const sleepy = g.energy < 25, happy = (g.happy + g.full) / 2;
  for (const d of [-0.34, 0.34]) {
    if (sleepy) p.line(x + d * r - r * 0.16, y - r * 0.18, x + d * r + r * 0.16, y - r * 0.18, INK, 3 * s);
    else { p.circle(x + d * r, y - r * 0.2, r * 0.26, WHITE); p.circle(x + d * r, y - r * 0.17, r * 0.16, INK); p.circle(x + d * r + r * 0.06, y - r * 0.24, r * 0.06, WHITE); }
    p.circle(x + d * r * 1.55, y + r * 0.08, r * 0.1, [1, 0.6, 0.65]);
  }
  if (wear.extra === "sunglasses") { for (const d of [-0.34, 0.34]) p.circle(x + d * r, y - r * 0.2, r * 0.24, BLACK); p.line(x - r * 0.12, y - r * 0.22, x + r * 0.12, y - r * 0.22, BLACK, 2 * s); }
  const mo = happy >= 45 ? 1 : -1;
  for (let i = -3; i <= 3; i++) p.circle(x + i * r * 0.05, y + r * 0.16 + mo * (1 - i * i / 9) * r * 0.08, Math.max(1, r * 0.035), INK);
  if (wear.extra === "scarf") p.rect(x - r * 0.7, y + r * 0.02, r * 1.4, r * 0.14, col("scarf"));
  if (wear.extra === "necklace") for (let i = -3; i <= 3; i++) p.circle(x + i * r * 0.15, y + r * 0.36 + (1 - i * i / 9) * r * 0.08, r * 0.05, [1, 1, 1]);
  if (wear.extra === "backpack") p.rect(x + r * 0.85, y - r * 0.2, r * 0.3, r * 0.6, col("backpack"));
  if (wear.extra === "umbrella") { p.line(x + r * 1.2, y + r * 0.6, x + r * 1.2, y - r * 1.5, INK, 2 * s); slice(p, x + r * 1.2, y - r * 1.5, r * 0.8, Math.PI, 2 * Math.PI, col("umbrella")); }
  if (wear.extra === "mittens") for (const d of [-1.02, 1.02]) p.circle(x + d * r, y + r * 0.3, r * 0.14, col("mittens"));
  // Hats.
  const hat = wear.hat, hc = hat ? col(hat) : null, ty = y - r * 0.92;
  if (hat === "sunhat") { ellipse(p, x, ty, r * 0.9, r * 0.14, hc); slice(p, x, ty, r * 0.45, Math.PI, 2 * Math.PI, hc); }
  else if (hat === "beanie" || hat === "bonnet" || hat === "rainhat") { slice(p, x, ty + r * 0.1, r * 0.62, Math.PI, 2 * Math.PI, hc); if (hat === "beanie") p.circle(x, ty - r * 0.55, r * 0.13, WHITE); }
  else if (hat === "cap") { slice(p, x, ty + r * 0.05, r * 0.55, Math.PI, 2 * Math.PI, hc); ellipse(p, x + r * 0.45, ty + r * 0.03, r * 0.4, r * 0.08, hc); }
  else if (hat === "crown") for (let i = -3; i <= 3; i++) p.circle(x + i * r * 0.17, ty + Math.abs(i) * r * 0.05, r * 0.1, [[1, 0.5, 0.7], [1, 1, 1], [1, 0.85, 0.2]][(i + 3) % 3]);
  else if (hat === "bow") { p.poly([[x, ty], [x - r * 0.4, ty - r * 0.22], [x - r * 0.4, ty + r * 0.18]], hc); p.poly([[x, ty], [x + r * 0.4, ty - r * 0.22], [x + r * 0.4, ty + r * 0.18]], hc); p.circle(x, ty, r * 0.1, hc); }
}
// Meadow Buddies on the team: small round critters in their own colors.
function townBuddies(p, g, w, gy, s) {
  const T = g.town; if (!T) return;
  T.team.forEach((id, i) => {
    const b = T.buddies.find(x => x.id === id); if (!b) return;
    const info = BUDDIES.find(x => x[0] === b.sp), x = w * 0.62 + i * 46 * s, y = gy - 4 * s, r = (b.evo ? 20 : 16) * s;
    p.circle(x, y, r, info[6]); p.circle(x - r * 0.35, y - r * 0.2, r * 0.2, WHITE); p.circle(x + r * 0.35, y - r * 0.2, r * 0.2, WHITE);
    p.circle(x - r * 0.35, y - r * 0.18, r * 0.1, INK); p.circle(x + r * 0.35, y - r * 0.18, r * 0.1, INK);
    p.poly([[x - r * 0.7, y - r * 0.6], [x - r * 0.5, y - r * 1.3], [x - r * 0.2, y - r * 0.85]], info[6]); p.poly([[x + r * 0.7, y - r * 0.6], [x + r * 0.5, y - r * 1.3], [x + r * 0.2, y - r * 0.85]], info[6]);
  });
}
function meterBar(p, x, y, w, label, v, ink) {
  p.text(label, x, y - 3, 12, ink, "left");
  p.rect(x, y, w, 9, [0.85, 0.88, 0.86]);
  p.rect(x, y, w * v / 100, 9, v < 30 ? [0.9, 0.25, 0.25] : v < 60 ? [1, 0.7, 0.2] : [0.3, 0.75, 0.4]);
}
function fDraw(g, p, w, h, contrast) {
  const ink = contrast ? WHITE : INK;
  if (g.setup || !g.kind) {
    // A flower bud, wiggling, about to open.
    p.rect(0, 0, w, h, contrast ? BLACK : [0.62, 0.82, 1]); meadow(p, { petals: 0, weather: "sunny" }, w, h, contrast);
    const cx = w / 2, cy = h * 0.6; p.line(cx, cy + 50, cx, cy + 10, [0.2, 0.55, 0.25], 6);
    for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + (i - 2) * 0.4; p.poly([[cx, cy], [cx + Math.cos(t - 0.2) * 40, cy + Math.sin(t - 0.2) * 40], [cx + Math.cos(t + 0.2) * 40, cy + Math.sin(t + 0.2) * 40]], [1, 0.6, 0.8]); }
    if (g.kind) fluffle(p, Object.assign({}, g, { stage: g.stage, energy: 80, happy: 80, full: 80 }), cx, cy - 40, 0.9);
    p.text(g.name, cx, 28, 22, ink, "center");
    return;
  }
  sky(p, g, w, h, contrast); meadow(p, g, w, h, contrast);
  const s = Math.min(w / 640, h / 300), gy = h * 0.66;
  const scr = g.scr;
  if (scr === "lessons" || scr === "lesson") building(p, g.sel === "church" ? "church" : "school", w * 0.22, gy, s);
  else if (scr === "shop" || scr === "shopclothes" || scr === "shopfurn") building(p, "shop", w * 0.25, gy, s);
  else if (scr === "work" || scr === "shift") building(p, "school", w * 0.22, gy, s);
  else if (scr === "visit" || scr === "explore" || scr === "travel") { for (let i = 0; i < 3; i++) { const bx = w * (0.08 + i * 0.12); p.circle(bx, gy - 30 * s, 26 * s, [0.3, 0.6, 0.35]); } p.circle(w * 0.25, h * 0.22, 26 * s, [0.95, 0.4, 0.4]); p.line(w * 0.25 - 14 * s, h * 0.22 + 22 * s, w * 0.25 - 6 * s, h * 0.22 + 44 * s, INK, 1.5); p.line(w * 0.25 + 14 * s, h * 0.22 + 22 * s, w * 0.25 + 6 * s, h * 0.22 + 44 * s, INK, 1.5); p.rect(w * 0.25 - 9 * s, h * 0.22 + 44 * s, 18 * s, 12 * s, [0.6, 0.4, 0.2]); }
  else if (scr === "mini" && g.mini && g.mini.kind === "hide") for (const d of [-1, 0, 1]) { const bx = w * 0.45 + d * w * 0.2; p.circle(bx, gy - 6, 26 * s, [0.25, 0.6, 0.3]); p.circle(bx - 18 * s, gy, 20 * s, [0.3, 0.65, 0.32]); p.circle(bx + 18 * s, gy, 20 * s, [0.3, 0.65, 0.32]); }
  else if (scr && scr.slice(0, 2) === "t_") { building(p, scr === "t_dun" || scr === "t_dun2" ? "school" : "shop", w * 0.22, gy, s); townBuddies(p, g, w, gy, s); }
  else house(p, g, w * 0.2, gy, s);
  const px = scr === "mini" && g.mini && g.mini.kind === "hide" ? w * 0.12 : w * 0.5;
  fluffle(p, g, px, gy - 4 * s, s * 1.15);
  // Meters, and the Color Petals found.
  const mx = w - 150 * Math.max(0.8, s) - 10, mw = 130 * Math.max(0.8, s);
  p.rect(mx - 8, 18, mw + 16, 150, contrast ? [0.15, 0.15, 0.15] : [1, 1, 1]);
  const bars = [["Full", g.full], ["Happy", g.happy], ["Clean", g.clean], ["Energy", g.energy], ["Health", g.health]];
  bars.forEach((b, i) => meterBar(p, mx, 40 + i * 26, mw, b[0], b[1], contrast ? WHITE : INK));
  for (let i = 0; i < 7; i++) p.circle(18 + i * 22, 20, 8, i < g.petals ? PETAL_RGB[i] : contrast ? [0.3, 0.3, 0.3] : [0.85, 0.85, 0.85]);
  p.text("Day " + g.day + ", " + SLOTS[g.slot] + "   " + g.coins + " coins", 12, h - 10, 14, contrast ? WHITE : INK, "left");
  void ink;
}
