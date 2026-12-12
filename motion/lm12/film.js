// Levels Masterclass Part 12: Answers + cheat sheet for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666749, OFF = -0.0008, DUR = 31.0;
const B = (t) => (t - OFF) / PERIOD;
const SPR = (t, t0, cfg = SPRING.snappy) => springU(B(t), B(t0), cfg);

const WORDS = await fetch('words.json').then((r) => r.json());
const WT = (i) => WORDS[i].t0;
const HITS = [];

// ------------------------------------------------------------------ helpers
function pw(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let k = 1; k < keys.length; k++) {
    const [t1, v1] = keys[k], [t0, v0] = keys[k - 1];
    if (t <= t1) return lerp(v0, v1, (t - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
}
function tAt(keys, v) {
  for (let k = 1; k < keys.length; k++) {
    const [t1, v1] = keys[k], [t0, v0] = keys[k - 1];
    if (v <= v1 && v1 > v0) return t0 + (t1 - t0) * clamp((v - v0) / (v1 - v0));
  }
  return keys[keys.length - 1][0];
}
function series(closes, start, over = {}, seed = 1) {
  let prev = start;
  return closes.map((c, i) => {
    const o = over[i]?.o ?? prev;
    const w1 = 0.25 + 0.55 * M.hash01(i, seed), w2 = 0.25 + 0.55 * M.hash01(i + 77, seed);
    const h = over[i]?.h ?? Math.max(o, c) + w1, l = over[i]?.l ?? Math.min(o, c) - w2;
    prev = c;
    return [o, h, l, c];
  });
}
function withAlpha(ctx, a, fn) { if (a <= 0.003) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
function centerText(ctx, str, y, f, color) { text(ctx, str, W / 2, y, f, color, 'center'); }
function textW(ctx, str, f) { ctx.font = f; return ctx.measureText(str).width; }

// ------------------------------------------------------------------ data (illustrative): the three Final exam charts, frozen at candle 13, plus what happened next
// Q1 bounce: long lower wick into support, close above the zone
const Q1 = series([104.5, 103.9, 104.2, 103.2, 102.6, 101.8, 102.3, 101.5, 100.9, 101.6, 102.1, 101.4, 100.8, 101.0, 101.9, 102.8, 103.4], 104.8,
  { 8: { l: 100.3 }, 13: { o: 100.75, h: 101.1, l: 99.9 } }, 151);
// Q2 break: big candle closes above resistance on high volume
const Q2 = series([100.6, 101.4, 102.2, 102.9, 102.1, 101.6, 102.4, 103.1, 102.3, 101.8, 102.6, 103.2, 102.5, 104.3, 104.9, 104.4, 105.3], 100.2,
  { 3: { h: 103.4 }, 7: { h: 103.45 }, 11: { h: 103.4 }, 13: { o: 102.5, h: 104.5, l: 102.4 }, 15: { l: 103.7 } }, 152);
const VOL2 = [3, 4, 3, 5, 3, 2, 4, 5, 3, 2, 4, 5, 3, 11, 7, 4, 6];
// Q3 fakeout: wick dips under the trendline, close back above
const Q3 = series([100.2, 101.0, 100.5, 101.6, 102.3, 101.6, 102.7, 103.3, 102.6, 103.6, 104.4, 103.8, 104.9, 104.6, 105.3, 106.0, 106.6], 99.8,
  { 2: { l: 100.3 }, 5: { l: 101.3 }, 8: { l: 102.3 }, 11: { l: 103.3 }, 13: { o: 104.8, h: 105.0, l: 103.2 } }, 153);
const TL3 = { i0: 0, p0: 99.6, k: 0.33 };
const QZ = [
  { d: Q1, lo: 98.6, hi: 105.4, zone: [100.6, 100.0], zc: C.green, zl: 'SUPPORT', ans: 'BOUNCE', ac: C.green },
  { d: Q2, lo: 97.6, hi: 106.4, zone: [103.5, 103.0], zc: C.red, zl: 'RESISTANCE', ans: 'BREAK', ac: C.acc, vol: VOL2 },
  { d: Q3, lo: 99.0, hi: 107.6, tl: TL3, ans: 'FAKEOUT', ac: C.red },
];
const PRICE = Q1;
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
// full-size quiz chart
function quizChart(ctx, q, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, q.d, vis, { lo: q.lo, hi: q.hi, win: 18, lead: 1 });
  if (q.zone) { band(ctx, r.py, q.zone[0], q.zone[1], q.zc, 1); text(ctx, q.zl, 70, r.py(q.zone[0]) - 14, font(30, 800, UI), q.zc, 'left'); }
  if (q.tl) sline(ctx, r.px, r.py, q.tl, 0, 17.5, 1, C.acc, 6);
  if (q.vol) q.vol.forEach((v, i) => { if (i >= Math.ceil(vis)) return; const g = clamp(vis - i), h = v * 9 * g;
    ctx.fillStyle = withA(i === 13 ? C.acc : C.muted, i === 13 ? 0.95 : 0.45); ctx.fillRect(r.px(i) - r.step * 0.3, 1255 - h, r.step * 0.6, h); });
  return r;
}
// three mini cards side by side (hook of Parts 11 and 12)
function miniCards(ctx, t, t0s, extra) {
  QZ.forEach((q, j) => {
    const k = clamp(SPR(t, t0s[j], SPRING.snappy)); if (k <= 0) return;
    const x0 = 40 + j * 340, w = 320, y0 = 680 + (1 - k) * 50;
    withAlpha(ctx, k, () => {
      rrect(ctx, x0, y0, w, 500, 22); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.stroke();
      const { px, py } = miniCandles(ctx, q.d.slice(0, 14), x0 + 14, y0 + 90, w - 28, 380, q.lo, q.hi, 14);
      if (q.zone) { ctx.fillStyle = withA(q.zc, 0.22); ctx.fillRect(x0 + 6, py(q.zone[0]), w - 12, py(q.zone[1]) - py(q.zone[0])); }
      if (q.tl) { ctx.strokeStyle = C.acc; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px(0), py(q.tl.p0)); ctx.lineTo(px(13.5), py(q.tl.p0 + 13.5 * q.tl.k)); ctx.stroke(); }
      chipL(ctx, String(j + 1), x0 + 44, y0 + 46, C.fg, 1, 40);
      if (extra) extra(ctx, q, j, x0, y0, w);
    });
  });
}

// ------------------------------------------------------------------ chart
const CH = { x0: 60, x1: W - 60, y0: 640, y1: 1260 };
function drawGrid(ctx, a = 1) {
  withAlpha(ctx, a, () => {
    ctx.strokeStyle = C.grid; ctx.lineWidth = 2;
    for (let i = 0; i <= 6; i++) { const y = CH.y0 - 40 + i * (CH.y1 - CH.y0 + 80) / 6; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  });
}
function chart(ctx, data, vis, { lo, hi, win = 24, lead = 0.86, alpha = 1 }) {
  const step = (CH.x1 - CH.x0) / win;
  const off = Math.max(0, vis - win * lead);
  const py = (p) => CH.y1 - (p - lo) / (hi - lo) * (CH.y1 - CH.y0);
  const px = (i) => CH.x0 + (i - off + 0.5) * step;
  const n = Math.min(data.length, Math.ceil(vis));
  withAlpha(ctx, alpha, () => {
    for (let i = 0; i < n; i++) {
      const g = E.outCubic(clamp(vis - i));
      if (g <= 0) continue;
      const [o, h, l, c] = data[i];
      const x = px(i);
      if (x < -step || x > W + step) continue;
      const col = c >= o ? C.green : C.red;
      const cc = lerp(o, c, g), hh = lerp(Math.max(o, cc), h, g), ll = lerp(Math.min(o, cc), l, g);
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, step * 0.1);
      ctx.beginPath(); ctx.moveTo(x, py(hh)); ctx.lineTo(x, py(ll)); ctx.stroke();
      let y1 = py(Math.max(o, cc)), y2 = py(Math.min(o, cc));
      if (y2 - y1 < 4) { const m = (y1 + y2) / 2; y1 = m - 2; y2 = m + 2; }
      ctx.fillStyle = col; ctx.fillRect(x - step * 0.31, y1, step * 0.62, y2 - y1);
    }
  });
  return { px, py, step };
}
// a sloped line in chart space, drawn on from `from` toward `to` by p (0..1)
function sline(ctx, px, py, L, from, to, p, color, width = 6, dash = null) {
  if (p <= 0) return null;
  const e = lerp(from, to, clamp(p));
  const at = (i) => L.p0 + L.k * (i - L.i0);
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(px(from), py(at(from))); ctx.lineTo(px(e), py(at(e))); ctx.stroke();
  ctx.restore();
  return [px(e), py(at(e))];
}
function ringAt(ctx, x, y, t, t0, color) {
  const p = (t - t0) / 0.7;
  if (p < 0 || p > 1) return;
  withAlpha(ctx, 1 - p, () => {
    ctx.strokeStyle = color; ctx.lineWidth = 7 * (1 - p) + 2;
    ctx.beginPath(); ctx.arc(x, y, 14 + 70 * E.outCubic(p), 0, M.TAU); ctx.stroke();
  });
  withAlpha(ctx, clamp(1 - p * 1.4), () => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 11, 0, M.TAU); ctx.fill(); });
}
function dot(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, M.TAU); ctx.fillStyle = color; ctx.fill(); }
function pillAt(ctx, str, x, y, color, k, size = 44, txt = C.bg, align = 'left') {
  if (k <= 0) return;
  const f = font(size, 800, DISPLAY);
  const w = textW(ctx, str, f) + size * 0.9, h = size * 1.45;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save(); ctx.translate(x0 + w / 2, y); ctx.scale(k, k);
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = color; ctx.fill();
  text(ctx, str, 0, size * 0.36, f, txt, 'center');
  ctx.restore();
}
function checkMark(ctx, cx, cy, s, p, color) {
  if (p <= 0) return;
  const L1 = Math.hypot(0.35, 0.35), L2 = Math.hypot(0.7, 0.75), d = p * (L1 + L2);
  ctx.strokeStyle = color; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 0.5 * s, cy);
  if (d <= L1) { const q = d / L1; ctx.lineTo(cx + lerp(-0.5, -0.15, q) * s, cy + lerp(0, 0.35, q) * s); }
  else { ctx.lineTo(cx - 0.15 * s, cy + 0.35 * s); const q = (d - L1) / L2; ctx.lineTo(cx + lerp(-0.15, 0.55, q) * s, cy + lerp(0.35, -0.4, q) * s); }
  ctx.stroke(); ctx.lineCap = 'butt';
}
function crossMark(ctx, cx, cy, s, p, color) {
  if (p <= 0) return;
  ctx.strokeStyle = color; ctx.lineWidth = s * 0.18; ctx.lineCap = 'round';
  const a = clamp(p * 2), b = clamp(p * 2 - 1);
  ctx.beginPath(); ctx.moveTo(cx - s / 2, cy - s / 2); ctx.lineTo(cx + lerp(-0.5, 0.5, a) * s, cy + lerp(-0.5, 0.5, a) * s); ctx.stroke();
  if (b > 0) { ctx.beginPath(); ctx.moveTo(cx + s / 2, cy - s / 2); ctx.lineTo(cx + lerp(0.5, -0.5, b) * s, cy + lerp(-0.5, 0.5, b) * s); ctx.stroke(); }
  ctx.lineCap = 'butt';
}
function badge(ctx, cx, cy, r, k, fillC, draw) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  dot(ctx, 0, 0, r, fillC); ctx.lineWidth = 5; ctx.strokeStyle = C.bg; ctx.stroke();
  draw(ctx);
  ctx.restore();
}
function bubble(ctx, cx, cy, s, color) {          // drawn speech bubble (comment icon)
  ctx.fillStyle = color;
  rrect(ctx, cx - s * 0.6, cy - s * 0.45, s * 1.2, s * 0.8, s * 0.22); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - s * 0.3, cy + s * 0.3); ctx.lineTo(cx - s * 0.42, cy + s * 0.62); ctx.lineTo(cx - s * 0.05, cy + s * 0.3); ctx.fill();
  ctx.fillStyle = C.bg;
  [-0.28, 0, 0.28].forEach((dx) => dot(ctx, cx + dx * s, cy - s * 0.05, s * 0.08, C.bg));
}
function bookmark(ctx, cx, cy, s, color) {
  ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy - s * 0.7); ctx.lineTo(cx + s * 0.5, cy - s * 0.7); ctx.lineTo(cx + s * 0.5, cy + s * 0.7);
  ctx.lineTo(cx, cy + s * 0.35); ctx.lineTo(cx - s * 0.5, cy + s * 0.7); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function headline(ctx, t, t0, big, color, sub, y = 470) {
  const k = SPR(t, t0, SPRING.bouncy);
  if (k <= 0) return;
  const f = font(110, 900, DISPLAY);
  const L = layout(ctx, big, f, -2);
  const x0 = (W - L.width) / 2;
  L.glyphs.forEach((g, j) => {
    const kk = SPR(t, t0 + j * 0.025, SPRING.bouncy);
    if (kk > 0) M.glyph(ctx, g.ch, x0 + g.cx, y + (1 - kk) * 80, f, color, 1, kk);
  });
  if (sub) withAlpha(ctx, E.outCubic(prog(t, t0 + 0.2, t0 + 0.5)), () => centerText(ctx, sub, y + 70, font(42, 600, UI), C.muted));
}

// ------------------------------------------------------------------ chrome: handle + karaoke subtitles
const CHUNKS = [];
function buildChunks(ctx) {
  const f = font(60, 700, UI), maxW = W - 150;
  let clause = [];
  const emit = () => {
    if (!clause.length) return;
    let n = Math.ceil(clause.length / 4);
    const fits = (k) => { const sz = Math.ceil(clause.length / k); for (let j = 0; j < clause.length; j += sz)
      if (textW(ctx, clause.slice(j, j + sz).map((q) => WORDS[q].show).join(' '), f) > maxW) return false; return true; };
    while (!fits(n)) n++;
    const sz = Math.ceil(clause.length / n);
    for (let j = 0; j < clause.length; j += sz) CHUNKS.push(clause.slice(j, j + sz));
    clause = [];
  };
  WORDS.forEach((w, i) => { clause.push(i); if (/[.?,]$/.test(w.show)) emit(); });
  emit();
}
function subtitles(ctx, t) {
  const idx = CHUNKS.findIndex((ch, k) => t >= WORDS[ch[0]].t0 - 0.08 && (k + 1 >= CHUNKS.length || t < WORDS[CHUNKS[k + 1][0]].t0 - 0.08));
  if (idx < 0) return;
  const ch = CHUNKS[idx];
  const endT = WORDS[ch[ch.length - 1]].t1 + 0.6;
  const fadeOut = clamp((endT + 0.3 - t) / 0.3);
  const f = font(60, 700, UI), fb = font(60, 800, UI);
  const words = ch.map((k) => WORDS[k]);
  const gap = 18;
  const widths = words.map((w) => textW(ctx, w.show, fb));
  const total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  let x = (W - total) / 2;
  const y = 1430;
  const enter = E.outCubic(prog(t, WORDS[ch[0]].t0 - 0.08, WORDS[ch[0]].t0 + 0.12));
  withAlpha(ctx, fadeOut, () => {
    words.forEach((w, j) => {
      const said = t >= w.t0;
      const now = t >= w.t0 && t < w.t1 + 0.05;
      const col = w.latin ? (said ? C.acc : mix(C.acc, C.bg, 0.55)) : (said ? C.fg : C.dim);
      const pop = now ? 1 + 0.06 * bump(t, w.t0 + 0.08, 0.16) : 1;
      ctx.save();
      ctx.translate(x + widths[j] / 2, y + (1 - enter) * 30); ctx.scale(pop, pop);
      ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = C.bg; ctx.font = said ? fb : f; ctx.textAlign = 'center';
      ctx.strokeText(w.show, 0, 0);
      ctx.fillStyle = col; ctx.fillText(w.show, 0, 0);
      ctx.restore();
      x += widths[j] + gap;
    });
  });
}
function chrome(ctx, t) {
  centerText(ctx, '@thepremium_chaser', 300, font(34, 500, UI), C.muted);
  centerText(ctx, 'Illustrative chart · Education only, not advice', 345, font(26, 500, UI), C.dim);
  subtitles(ctx, t);
}

// ------------------------------------------------------------------ series kit (shared by every Levels Masterclass part)
function band(ctx, py, top, bot, color, a, edge = 1, dash = [16, 10]) {
  withAlpha(ctx, a, () => {
    const y1 = py(top), y2 = py(bot);
    ctx.fillStyle = color; ctx.globalAlpha *= 0.2; ctx.fillRect(0, y1, W, y2 - y1); ctx.globalAlpha /= 0.2;
    if (edge > 0) {
      ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(0, y1); ctx.lineTo(W, y1); ctx.moveTo(0, y2); ctx.lineTo(W, y2); ctx.stroke(); ctx.setLineDash([]);
    }
  });
}
function hline(ctx, y, color, width, a = 1, p = 1, dash = null) {
  withAlpha(ctx, a, () => {
    ctx.strokeStyle = color; ctx.lineWidth = width; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W * clamp(p), y); ctx.stroke(); ctx.setLineDash([]);
  });
}
function chipL(ctx, s, x, y, col, k, size = 46) {
  badge(ctx, x, y, size * 0.85, clamp(k), col, (c) => text(c, s, 0, size * 0.36, font(size, 900, DISPLAY), C.bg, 'center'));
}
function arrowV(ctx, x, y1, y2, col, p = 1, w = 8) {        // drawn vertical arrow from y1 toward y2
  if (p <= 0) return;
  const y = lerp(y1, y2, clamp(p)), dir = Math.sign(y2 - y1) || 1;
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y - dir * w * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - w * 2.2, y - dir * w * 3); ctx.lineTo(x + w * 2.2, y - dir * w * 3); ctx.closePath(); ctx.fill();
  ctx.lineCap = 'butt';
}
function arrowH(ctx, x1, x2, y, col, w = 6) {               // drawn horizontal double-headed span
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x1 + w * 2, y); ctx.lineTo(x2 - w * 2, y); ctx.stroke();
  [[x1, 1], [x2, -1]].forEach(([x, d]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d * w * 3, y - w * 2); ctx.lineTo(x + d * w * 3, y + w * 2); ctx.closePath(); ctx.fill(); });
}
function miniCandles(ctx, data, x0, y0, w, h, lo, hi, vis = data.length) {
  const step = w / data.length, py = (q) => y0 + h - (q - lo) / (hi - lo) * h;
  data.forEach(([o, hh, l, c], i) => {
    const g = E.outCubic(clamp(vis - i)); if (g <= 0) return;
    const x = x0 + (i + 0.5) * step, col = c >= o ? C.green : C.red, cc = lerp(o, c, g);
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, py(lerp(Math.max(o, cc), hh, g))); ctx.lineTo(x, py(lerp(Math.min(o, cc), l, g))); ctx.stroke();
    ctx.fillStyle = col; ctx.fillRect(x - step * 0.3, py(Math.max(o, cc)), step * 0.6, Math.max(3, py(Math.min(o, cc)) - py(Math.max(o, cc))));
  });
  return { py, px: (i) => x0 + (i + 0.5) * step };
}
function warnBand(ctx, t, t0, s, y = 455) {
  const wb = SPR(t, t0, SPRING.snappy);
  withAlpha(ctx, clamp(wb), () => {
    const f = font(64, 900, DISPLAY), w = textW(ctx, s, f) + 80;
    rrect(ctx, (W - w) / 2, y - 75 - (1 - wb) * 40, w, 110, 20); ctx.fillStyle = C.red; ctx.fill();
    centerText(ctx, s, y - (1 - wb) * 40, f, C.fg);
  });
}
function stack(ctx, t, t0, l1, l2, c2 = C.acc, s1 = 60, s2 = 76) {   // two-line headline
  const k = SPR(t, t0, SPRING.bouncy);
  withAlpha(ctx, clamp(k), () => {
    const fit = (str, b) => Math.min(b, b * (W - 100) / Math.max(1, textW(ctx, str, font(b, 900, DISPLAY))));
    centerText(ctx, l1, 455 + (1 - k) * 40, font(fit(l1, s1), 900, DISPLAY), C.fg);
    if (l2) centerText(ctx, l2, 545 + (1 - k) * 40, font(fit(l2, s2), 900, DISPLAY), c2);
  });
  return k;
}
// end card: series badge, open question + comment pill, next-part teaser card, Save / Follow
function endCard(ctx, t, o) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  pillAt(ctx, `LEVELS MASTERCLASS · PART ${o.part}`, W / 2, 420, C.card, clamp(SPR(t, o.cut + 0.05)), 32, C.acc, 'center');
  const q = SPR(t, o.tQ - 0.1, SPRING.bouncy);
  withAlpha(ctx, clamp(q), () => {
    const fit = (str, b) => Math.min(b, b * (W - 100) / textW(ctx, str, font(b, 900, DISPLAY)));
    centerText(ctx, o.q[0], 520 + (1 - q) * 40, font(fit(o.q[0], 58), 900, DISPLAY), C.fg);
    centerText(ctx, o.q[1], 600 + (1 - q) * 40, font(fit(o.q[1], 62), 900, DISPLAY), C.acc);
  });
  const c = SPR(t, o.tC - 0.1, SPRING.bouncy);
  if (c > 0) {
    const f = font(46, 800, UI), s = 'Comment-ൽ പറയൂ', w = textW(ctx, s, f) + 140;
    ctx.save(); ctx.translate(W / 2, 705); ctx.scale(c, c);
    rrect(ctx, -w / 2, -44, w, 88, 44); ctx.fillStyle = C.acc; ctx.fill();
    bubble(ctx, -w / 2 + 64, -2, 54, C.bg);
    text(ctx, s, -w / 2 + 116, 16, f, C.bg, 'left');
    ctx.restore();
  }
  const tk = SPR(t, o.tTeaser - 0.1, SPRING.snappy);
  if (tk > 0) {
    const cw = 900, ch = 380, cx = W / 2, cy = 1000 + (1 - tk) * 60;
    withAlpha(ctx, clamp(tk), () => {
      rrect(ctx, cx - cw / 2, cy - ch / 2, cw, ch, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(cx - cw / 2 + 20, cy - ch / 2 + 66, cw - 40, ch - 80); ctx.clip();
      o.teaser(ctx, cx - cw / 2 + 24, cy - ch / 2 + 70, cw - 48, ch - 90, t);
      ctx.restore();
      text(ctx, o.teaserTitle, cx - cw / 2 + 30, cy - ch / 2 + 50, font(36, 800, UI), C.fg, 'left');
    });
    const pk = SPR(t, o.tStamp - 0.1, SPRING.bouncy);
    if (pk > 0) {
      ctx.save(); ctx.translate(cx + cw / 2 - 70, cy - ch / 2 - 6); ctx.rotate(0.08); ctx.scale(pk, pk);
      rrect(ctx, -110, -40, 220, 80, 16); ctx.fillStyle = C.acc; ctx.fill();
      text(ctx, `PART ${o.part + 1}`, 0, 15, font(42, 900, DISPLAY), C.bg, 'center');
      ctx.restore();
    }
  }
  const sv = SPR(t, o.tSave - 0.1, SPRING.bouncy);
  if (sv > 0) {
    ctx.save(); ctx.translate(W / 2 - 200, 1290); ctx.scale(sv, sv);
    bookmark(ctx, -110, -20, 56, C.acc); text(ctx, 'Save', 10, 6, font(66, 900, DISPLAY), C.fg, 'center');
    ctx.restore();
  }
  const fk = SPR(t, o.tFollow - 0.1, SPRING.bouncy);
  withAlpha(ctx, clamp(fk), () => text(ctx, 'Follow', W / 2 + 170, 1296 + (1 - fk) * 20, font(66, 900, DISPLAY), C.acc, 'center'));
}
function whipTo(ctx, t, tc, a, b) {
  if (t < tc - 0.17) return a(ctx);
  if (t >= tc + 0.17) return b(ctx);
  const p = E.inOutCubic(prog(t, tc - 0.17, tc + 0.17));
  ctx.save(); ctx.translate(-p * W, 0); a(ctx); ctx.restore();
  ctx.save(); ctx.translate((1 - p) * W, 0); b(ctx); ctx.restore();
}
function recall(ctx, t, s) {         // 3-second "remember Part N?" cue at the very top
  const a = clamp(prog(t, 0, 0.2)) * (1 - prog(t, 2.6, 3.0));
  pillAt(ctx, s, W / 2, 395, C.card, a, 30, C.muted, 'center');
}
function runFilm(scene, hits) {
  M.film({
    fonts: [font(100, 900, DISPLAY), font(60, 700, UI)], hits: HITS, samples: 8,
    async init(ctx) { buildChunks(ctx); hits((t, label, sfx, opts) => HITS.push([B(t), label, sfx, opts])); },
    draw(ctx, u, t) {
      scene(ctx, t); chrome(ctx, t);
      const lp = prog(t, DUR - 0.45, DUR);
      if (lp > 0) withAlpha(ctx, E.inOutSine(lp), () => { scene(ctx, 0); chrome(ctx, 0); });
    },
  });
}
// ------------------------------------------------------------------ Part 12: answers + cheat sheet
const T = {
  a1: WT(6) - 0.2, ans1: WT(8), w1: WT(10), up1: WT(13),
  a2: WT(15) - 0.2, ans2: WT(17), c2: WT(18), v2: WT(21),
  a3: WT(24) - 0.2, ans3: WT(26), w3: WT(27), c3: WT(31), maybe: WT(35),
  sC: WT(38) - 0.2, save: WT(43), q: WT(46), cm: WT(52),
};
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function swap(ctx, t, ta, A, tb, B) {
  withAlpha(ctx, 1 - prog(t, tb - 0.3, tb - 0.05), () => stack(ctx, t, ta, A[0], A[1], A[2] || C.acc));
  if (t >= tb - 0.05) stack(ctx, t, tb, B[0], B[1], B[2] || C.acc);
}
function stamp(ctx, s, x, y, k, col, txt, size = 70, rot = -0.06) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const f = font(size, 900, DISPLAY), w = textW(ctx, s, f) + 70;
  rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 18); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, s, 0, size * 0.36, f, txt, 'center'); ctx.restore();
}
function sceneHook(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  miniCards(ctx, t, [-1, -1, -1], (c, q, j, x0, y0, w) => chipL(c, '?', x0 + w - 44, y0 + 46, C.acc, 1, 40));
  stack(ctx, t, -1, 'Final exam', 'ഉത്തരങ്ങൾ');
  pillAt(ctx, 'നിങ്ങളുടെ ഉത്തരം ശരിയായോ?', W / 2, 1295, C.card, clamp(SPR(t, WT(3), SPRING.bouncy)), 40, C.fg, 'center');
}
function answer(ctx, t, ts, n, q, tAns, txt) {
  stack(ctx, t, ts + 0.1, `Chart ${n}`, '');
  stamp(ctx, q.ans, W / 2, 560, clamp(SPR(t, tAns - 0.05, SPRING.bouncy)), q.ac, txt, 64);
}
function scene1(ctx, t) {
  const { px, py } = quizChart(ctx, QZ[0], 14 + 3 * E.inOutSine(prog(t, T.up1 - 0.8, T.up1 + 0.4)));
  ringAt(ctx, px(13), py(99.9), t, T.w1, C.acc);
  pillAt(ctx, 'Wick zone-ൽ നിന്ന് തിരിച്ചു', px(13) - 50, py(99.5), C.acc, clamp(SPR(t, T.w1, SPRING.bouncy)), 34, C.bg, 'right');
  answer(ctx, t, T.a1, 1, QZ[0], T.ans1, C.bg);
}
function scene2(ctx, t) {
  const { px, py } = quizChart(ctx, QZ[1], 14 + 3 * E.inOutSine(prog(t, T.v2, T.v2 + 1.2)));
  pillAt(ctx, 'Close level-ന് മുകളിൽ', px(13) - 50, py(105.4), C.acc, clamp(SPR(t, T.c2, SPRING.bouncy)), 34, C.bg, 'right');
  pillAt(ctx, 'Volume support', px(13) - 50, 1160, C.acc, clamp(SPR(t, T.v2, SPRING.bouncy)), 34, C.bg, 'right');
  answer(ctx, t, T.a2, 2, QZ[1], T.ans2, C.bg);
}
function scene3(ctx, t) {
  const { px, py } = quizChart(ctx, QZ[2], 14 + 3 * E.inOutSine(prog(t, T.c3 - 0.4, T.c3 + 0.8)));
  ringAt(ctx, px(13), py(103.2), t, T.w3, C.red);
  pillAt(ctx, 'Wick താഴെ', px(13) - 50, py(102.6), C.red, clamp(SPR(t, T.w3, SPRING.bouncy)), 34, C.fg, 'right');
  pillAt(ctx, 'Close തിരിച്ച് മുകളിൽ', px(13) - 50, py(106.3), C.green, clamp(SPR(t, T.c3, SPRING.bouncy)), 34, C.bg, 'right');
  pillAt(ctx, 'സാധ്യത മാത്രം, ഉറപ്പല്ല', W / 2, 1295, C.card, clamp(SPR(t, T.maybe, SPRING.bouncy)), 42, C.acc, 'center');
  answer(ctx, t, T.a3, 3, QZ[2], T.ans3, C.fg);
}
const RULES = [
  'Level ഒരു zone ആണ്, line അല്ല',
  'Strong level: touches + ശക്തമായ reaction',
  'Fakeout: wick പുറത്ത്, close ഉള്ളിൽ',
  'Volume = support, proof അല്ല',
  'Breakout candle-ൽ ഓടരുത്, retest കാക്കൂ',
  'SL zone-ന് പുറത്ത് + buffer',
  'Obvious സ്ഥലത്ത് SL വേണ്ട',
  'Trendline: 3rd touch confirm',
  'Line break മാത്രം trend change അല്ല',
  'Confluence = സൂചന, ഉറപ്പല്ല',
];
function sceneCheat(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.4);
  const ck = clamp(SPR(t, T.sC + 0.05, SPRING.snappy));
  withAlpha(ctx, ck, () => {
    const y0 = 640 + (1 - ck) * 50;
    rrect(ctx, 50, y0, W - 100, 625, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.acc; ctx.lineWidth = 4; ctx.stroke();
    RULES.forEach((s, r) => {
      const k = clamp(SPR(t, T.sC + 0.2 + r * 0.12, SPRING.snappy)); if (k <= 0) return;
      const y = y0 + 50 + r * 58;
      withAlpha(ctx, k, () => {
        chipL(ctx, String(r + 1), 108, y, r < 9 ? C.acc : C.green, 1, 30);
        text(ctx, s, 150, y + 12, font(36, 800, UI), C.fg, 'left');
      });
    });
  });
  const sk = clamp(SPR(t, T.save, SPRING.bouncy));
  if (sk > 0) { ctx.save(); ctx.translate(W - 170, 640); ctx.rotate(0.06); ctx.scale(sk, sk);
    rrect(ctx, -120, -42, 240, 84, 18); ctx.fillStyle = C.acc; ctx.fill(); bookmark(ctx, -70, -6, 40, C.bg);
    text(ctx, 'SAVE', 25, 16, font(44, 900, DISPLAY), C.bg, 'center'); ctx.restore(); }
  const c = SPR(t, T.cm - 0.1, SPRING.bouncy);
  if (c > 0) {
    const f = font(44, 800, UI), s = 'Comment-ൽ പറയൂ', w = textW(ctx, s, f) + 140;
    ctx.save(); ctx.translate(W / 2, 1318); ctx.scale(c, c);
    rrect(ctx, -w / 2, -42, w, 84, 42); ctx.fillStyle = C.acc; ctx.fill();
    bubble(ctx, -w / 2 + 64, -2, 52, C.bg); text(ctx, s, -w / 2 + 116, 16, f, C.bg, 'left'); ctx.restore();
  }
  swap(ctx, t, T.sC + 0.1, ['Levels Masterclass', 'Cheat sheet'], T.q, ['ഏത് ചോദ്യമാണ് tricky', 'ആയി തോന്നിയത്, എന്തുകൊണ്ട്?']);
}
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.a1, scene1], [T.a2, scene2], [T.a3, scene3], [T.sC, sceneCheat]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(WT(3), 'right?', 'blip', { pitch: 'C6' });
  h(T.a1, 'chart 1', 'whoosh', { len: 0.4 });
  h(T.ans1, 'BOUNCE', 'impact');
  h(T.w1, 'wick', 'tick');
  h(T.a2, 'chart 2', 'whoosh', { len: 0.4 });
  h(T.ans2, 'BREAK', 'impact');
  h(T.v2, 'volume', 'pop', { pitch: 'E5' });
  h(T.a3, 'chart 3', 'whoosh', { len: 0.4 });
  h(T.ans3, 'FAKEOUT', 'impact');
  h(T.c3, 'close back', 'pop', { pitch: 'G5' });
  h(T.maybe, 'maybe', 'blip', { pitch: 'A5' });
  h(T.sC, 'cheat sheet', 'riser');
  for (let r = 0; r < 10; r += 3) h(T.sC + 0.2 + r * 0.12, 'row ' + r, 'tick');
  h(T.save, 'save', 'bell', { pitch: 'E6' });
  h(T.q, 'question', 'whoosh', { len: 0.3 });
  h(T.cm, 'comment', 'boing');
});
