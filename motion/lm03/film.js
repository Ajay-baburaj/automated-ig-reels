// Levels Masterclass Part 3: breakout vs fakeout (Malayalam) for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666728, OFF = -0.00027, DUR = 35.5;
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

// ------------------------------------------------------------------ data (illustrative)
// Part 2's chart (the tired bottom zone that breaks) + two textbook close-ups: a fakeout and a real breakdown.
const PRICE = series(
  [104.6, 106.2, 107.8, 109.2, 107.4, 105.2, 103.8, 102.6, 101.6, 100.8, 101.2, 102.9, 104.6, 106.3, 108.1, 107.0, 104.9, 103.0,
    101.6, 100.9, 101.5, 100.7, 101.3, 100.6, 101.1, 100.5, 102.3, 104.4, 106.6, 108.8, 107.2, 104.4, 101.9, 100.4, 98.6, 97.4],
  103.2,
  { 4: { o: 109.2, h: 110.5 }, 10: { l: 100.0 }, 15: { h: 110.4 }, 19: { l: 100.1 }, 21: { l: 100.0 }, 23: { l: 99.95 }, 25: { l: 100.0 },
    30: { h: 110.5 }, 33: { l: 99.9 } }, 12);
const LEAD = [105.0, 104.2, 103.1, 102.4, 101.6, 101.0, 101.5, 101.0, 100.5];
const FAKE = series([...LEAD, 100.7, 102.4, 103.8, 105.0, 105.9], 105.6, { 8: { l: 100.0 }, 9: { o: 100.5, h: 101.0, l: 98.3 } }, 4);
const REAL = series([...LEAD, 99.0, 97.8, 97.1, 96.6, 96.9], 105.6, { 8: { l: 100.0 }, 9: { o: 100.5, h: 100.8, l: 98.8 }, 10: { l: 97.4 } }, 4);
const Z2 = { top: 100.8, bot: 99.9 };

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
// ------------------------------------------------------------------ Part 3: breakout vs fakeout
const T = {
  brk: WT(4), real: WT(6), fake: WT(9), mind: WT(11),
  sF: WT(14) - 0.3, wick: WT(14), cand: WT(19), inside: WT(22), back: WT(26),
  sR: WT(30) - 0.2, body: WT(32), out: WT(34), next: WT(37), dir: WT(39),
  sW: WT(42) - 0.2, close: WT(45),
  sA: WT(47) - 0.2, two: WT(49), low: WT(51), sofar: WT(54),
  end: WT(57) - 0.2,
};
function win(t, a, b, f = 0.18) { return clamp(prog(t, a, a + f)) * (1 - clamp(prog(t, b - f, b))); }
function chain(ctx, t, segs) {     // whip between consecutive scenes
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function numChip(ctx, n, x, y, col, k) { chipL(ctx, String(n), x, y, col, k, 40); }

// ---- hook: Part 2's chart breaks
function sceneHook(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = t < T.brk - 0.1 ? lerp(0, 34, E.outCubic(prog(t, 0, 1.4))) : 34 + 2 * E.outCubic(prog(t, T.brk - 0.1, T.brk + 0.6));
  const { px, py } = chart(ctx, PRICE, vis, { lo: 96, hi: 112, win: 36, lead: 1 });
  band(ctx, py, Z2.top, Z2.bot, C.acc, E.outCubic(prog(t, 0.6, 1.2)));
  recall(ctx, t, 'Part 2: തളർന്ന zone');
  stack(ctx, t, T.real - 0.3, 'Real breakout', 'അതോ fakeout?');
  pillAt(ctx, 'REAL?', px(23), py(97.0), C.green, clamp(SPR(t, T.real, SPRING.bouncy)), 40, C.bg, 'center');
  pillAt(ctx, 'FAKE?', px(23) + 210, py(97.0), C.red, clamp(SPR(t, T.fake, SPRING.bouncy)), 40, C.fg, 'center');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
}
// ---- close-up lesson chart (fake or real)
const LO = 96.5, HI = 106.5;
function closeUp(ctx, t, data, vis, col, lo = LO, hi = HI) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, data, vis, { lo, hi, win: 14, lead: 1 });
  band(ctx, r.py, Z2.top, Z2.bot, col, 1);
  return r;
}
function sceneFake(ctx, t) {
  const vis = t < T.wick - 0.05 ? 9 * E.outCubic(prog(t, T.sF - 0.2, T.sF + 0.5))
    : t < T.back - 0.3 ? 9 + E.outCubic(prog(t, T.wick - 0.05, T.inside + 0.3)) : 10 + 4 * E.outCubic(prog(t, T.back - 0.3, T.back + 0.7));
  const { px, py } = closeUp(ctx, t, FAKE, vis, C.acc);
  stack(ctx, t, T.sF + 0.1, 'Fakeout എങ്ങനെ?', 'FAKEOUT', C.red);
  const x = px(9);
  ringAt(ctx, x, py(98.3), t, T.wick + 0.3, C.red);
  numChip(ctx, 1, x + 62, py(98.3), C.red, SPR(t, T.wick + 0.2, SPRING.bouncy));
  numChip(ctx, 2, x - 62, py(100.7), C.acc, SPR(t, T.inside, SPRING.bouncy));
  legend(ctx, 0, 1, 'Wick level-ന് പുറത്ത്', C.red, SPR(t, T.wick + 0.3, SPRING.bouncy));
  legend(ctx, 1, 2, 'Close zone-ന് ഉള്ളിൽ', C.acc, SPR(t, T.inside + 0.1, SPRING.bouncy));
  const ap = E.outCubic(prog(t, T.back, T.back + 0.6));
  if (ap > 0) { outlinedUp(ctx, px(11.5), py(101.6), py(105.4), ap); numChip(ctx, 3, px(11.5) - 70, py(104.4), C.green, SPR(t, T.back + 0.2, SPRING.bouncy));
    legend(ctx, 2, 3, 'Price വേഗം തിരിച്ച്', C.green, SPR(t, T.back + 0.3, SPRING.bouncy)); }
}
function legend(ctx, row, n, str, col, k, y0 = 1150) {
  k = clamp(k); if (k <= 0) return;
  const y = y0 + row * 72;
  withAlpha(ctx, k, () => { chipL(ctx, String(n), 110 - (1 - k) * 40, y, col, 1, 40); text(ctx, str, 160 - (1 - k) * 40, y + 15, font(44, 800, UI), C.fg, 'left'); });
}
function outlinedUp(ctx, x, y1, y2, p) { arrowV(ctx, x, y1, y2, C.bg, p, 17); arrowV(ctx, x, y1, y2, C.fg, p, 10); }
function sceneReal(ctx, t) {
  const vis = t < T.body - 0.05 ? 9 : t < T.next - 0.1 ? 9 + E.outCubic(prog(t, T.body - 0.05, T.out + 0.3)) : 10 + 3 * E.outCubic(prog(t, T.next - 0.1, T.dir + 0.5));
  const { px, py } = closeUp(ctx, t, REAL, vis, C.acc, 95, 105);
  stack(ctx, t, T.sR + 0.1, 'ഇനി യഥാർത്ഥം', 'REAL BREAKOUT', C.green);
  const x = px(9), k = clamp(SPR(t, T.out, SPRING.bouncy));
  if (k > 0) { ctx.strokeStyle = C.fg; ctx.lineWidth = 4; ctx.strokeRect(x - 34, py(100.5) - 4, 68, py(99.0) - py(100.5) + 8); }
  numChip(ctx, 1, x - 66, py(99.6), C.green, SPR(t, T.out, SPRING.bouncy));
  legend(ctx, 0, 1, 'Body zone-ന് പുറത്ത് close', C.green, SPR(t, T.out + 0.1, SPRING.bouncy), 1225);
  legend(ctx, 1, 2, 'അടുത്ത candle-ഉം താഴേക്ക്', C.green, SPR(t, T.dir, SPRING.bouncy), 1225);
  const ap = E.outCubic(prog(t, T.dir, T.dir + 0.6));
  if (ap > 0) { arrowV(ctx, px(12.2), py(99.2), py(96.4), C.bg, ap, 17); arrowV(ctx, px(12.2), py(99.2), py(96.4), C.fg, ap, 10); }
  numChip(ctx, 2, px(10) + 80, py(98.0) - 60, C.green, SPR(t, T.next, SPRING.bouncy));
}
// ---- the rule: wait for the close
function sceneWait(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const py = (p) => CH.y1 - (p - LO) / (HI - LO) * (CH.y1 - CH.y0);
  band(ctx, py, Z2.top, Z2.bot, C.acc, 1);
  stack(ctx, t, T.sW + 0.1, 'നിയമം', 'Candle close വരെ കാത്തിരിക്കൂ', C.acc, 60, 60);
  const done = t >= T.close;
  const c = done ? lerp(99.6, 99.1, E.outCubic(prog(t, T.close, T.close + 0.4))) : 100.6 + 1.2 * Math.sin((t - T.sW) * 6.5);
  const o = 101.9, lowS = Math.min(98.6, c - 0.3), hiS = 102.4, x = W / 2 - 110, col = c >= o ? C.green : C.red;
  ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, py(hiS)); ctx.lineTo(x, py(lowS)); ctx.stroke();
  ctx.fillStyle = col; ctx.fillRect(x - 80, py(o), 160, py(c) - py(o));
  // timer ring
  const cx = W / 2 + 230, cy = py(103.2), p = clamp(prog(t, T.sW + 0.2, T.close));
  ctx.lineWidth = 14; ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.arc(cx, cy, 80, 0, M.TAU); ctx.stroke();
  ctx.strokeStyle = done ? C.green : C.acc; ctx.beginPath(); ctx.arc(cx, cy, 80, -Math.PI / 2, -Math.PI / 2 + M.TAU * p); ctx.stroke();
  if (done) checkMark(ctx, cx, cy, 70, clamp(prog(t, T.close, T.close + 0.3)), C.green);
  else text(ctx, String(Math.max(1, Math.ceil((1 - p) * 3))), cx, cy + 26, font(72, 900, DISPLAY), C.fg, 'center');
  pillAt(ctx, 'CLOSE', cx, cy + 130, C.green, clamp(SPR(t, T.close, SPRING.bouncy)), 40, C.bg, 'center');
}
// ---- answer: back to Part 2's break, zoomed in
function sceneAns(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const e = E.inOutCubic(prog(t, T.sA, T.sA + 0.9)), z = 1.8 ** e;
  const FX = CH.x0 + 33 * (CH.x1 - CH.x0) / 36, FY = CH.y1 - (100.2 - 96) / 16 * (CH.y1 - CH.y0), TX = lerp(FX, W * 0.55, e), TY = lerp(FY, 960, e);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 600, W, 720); ctx.clip(); ctx.translate(TX, TY); ctx.scale(z, z); ctx.translate(-FX, -FY);
  const { px, py } = chart(ctx, PRICE, 36, { lo: 96, hi: 112, win: 36, lead: 1 });
  band(ctx, py, Z2.top, Z2.bot, C.acc, 1);
  ctx.restore();
  const X = (x) => TX + (x - FX) * z, Y = (y) => TY + (y - FY) * z;
  stack(ctx, t, T.sA + 0.1, 'അപ്പോൾ ഉത്തരം?', '');
  [34, 35].forEach((i, j) => {
    const k = clamp(SPR(t, T.two + j * 0.35, SPRING.bouncy)); if (k <= 0) return;
    const [o, , , c] = PRICE[i];
    withAlpha(ctx, k, () => { ctx.strokeStyle = C.fg; ctx.lineWidth = 5; ctx.strokeRect(X(px(i)) - 30, Y(py(o)) - 6, 60, Y(py(c)) - Y(py(o)) + 12); });
  });
  pillAt(ctx, 'രണ്ട് bodies-ഉം zone-ന് താഴെ', W / 2, 550, C.card, clamp(SPR(t, T.low, SPRING.bouncy)), 40, C.fg, 'center');
  pillAt(ctx, 'ഇതുവരെ: REAL BREAKOUT', W / 2, 1335, C.green, clamp(SPR(t, T.sofar, SPRING.bouncy)), 48, C.bg, 'center');
}
// ---- end card: volume teaser
const VOLS = [3, 4, 3, 5, 4, 3, 4, 3, 4, 5, 4, 12, 9, 7];
const TZ = series([101, 101.6, 101.1, 101.8, 101.3, 101.9, 101.4, 102.0, 101.6, 102.1, 101.7, 104.0, 105.0, 105.6], 100.8, {}, 9);
function teaser(ctx, x0, y0, w, h, t) {
  const hc = h * 0.66, vk = E.outCubic(prog(t, WT(68) - 0.3, WT(68) + 0.6));
  const py = (q) => y0 + hc - (q - 100) / 6.5 * hc;
  ctx.fillStyle = withA(C.acc, 0.2); ctx.fillRect(x0, py(102.3), w, py(101.9) - py(102.3));
  const { px } = miniCandles(ctx, TZ, x0, y0, w, hc, 100, 106.5);
  const step = w / TZ.length;
  VOLS.forEach((v, i) => {
    const hh = v / 12 * (h - hc - 10) * (i === 11 || i === 12 ? vk : Math.min(1, vk * 3));
    ctx.fillStyle = i === 11 ? C.acc : withA(C.muted, 0.6); ctx.fillRect(px(i) - step * 0.3, y0 + h - hh, step * 0.6, hh);
  });
  pillAt(ctx, 'VOLUME?', px(6), y0 + hc + 25, C.acc, clamp(SPR(t, WT(68), SPRING.bouncy)), 32, C.bg, 'center');
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
const END = { part: 3, cut: T.end, tQ: WT(57), tC: WT(62), tTeaser: WT(64), tStamp: WT(69), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Breakout-ൽ നിങ്ങൾ എപ്പോൾ', 'വിശ്വസിക്കും, എന്തുകൊണ്ട്?'], teaserTitle: 'ഒരു clue കൂടി ഉണ്ട്…', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.sF, sceneFake], [T.sR, sceneReal], [T.sW, sceneWait], [T.sA, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}

runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.brk, 'break', 'impact');
  h(T.real, 'real?', 'pop', { pitch: 'E5' });
  h(T.fake, 'fake?', 'pop', { pitch: 'A4' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sF, 'to fake', 'whoosh', { len: 0.4 });
  h(T.wick + 0.2, 'wick', 'thud');
  h(T.inside, 'inside', 'pop', { pitch: 'C5' });
  h(T.back, 'snap back', 'swell');
  h(T.sR, 'to real', 'whoosh', { len: 0.4 });
  h(T.out, 'body out', 'thud');
  h(T.next, 'next', 'tick');
  h(T.dir, 'continue', 'blip', { pitch: 'G4' });
  h(T.sW, 'rule', 'whoosh', { len: 0.4 });
  h(T.close, 'close', 'bell', { pitch: 'E6' });
  h(T.sA, 'answer', 'riser');
  h(T.two, 'body 1', 'tick'); h(T.two + 0.35, 'body 2', 'tick');
  h(T.sofar, 'real', 'bell', { pitch: 'A5' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(62), 'comment', 'boing');
  h(WT(64), 'teaser', 'riser');
  h(WT(68), 'volume', 'impact');
  h(WT(69), 'PART 4', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
