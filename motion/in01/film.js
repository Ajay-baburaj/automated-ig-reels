// Indicators Masterclass Part 1: indicator is not magic for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666728, OFF = -0.00027, DUR = 36.0;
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
// Main chart: a steady uptrend with pullbacks. Lag chart: a rise, a top, a fall (the EMA turns later than price).
const CL = [100, 100.8, 101.5, 101.1, 102.2, 103, 102.6, 103.8, 104.5, 104, 103.2, 102.5, 103.1, 104.2, 105, 105.8, 105.3, 106.4,
  107.2, 106.6, 105.8, 106.5, 107.6, 108.4, 108, 109.1, 109.8, 109.3];
const PRICE = series(CL, 99.6, {}, 211);
const LO = 98.2, HI = 111.2, WIN = 30;
const LAGD = series([100, 101, 102.1, 103, 104.2, 105, 105.9, 106.5, 106.8, 106.4, 105.6, 104.6, 103.5, 102.6, 101.6, 100.8, 100.1,
  99.5, 98.8, 98.2], 99.4, { 8: { h: 107.4 } }, 57);
const LLO = 96.8, LHI = 108.6, LWIN = 22;

// indicator maths on the illustrative data
function ema(d, n) { const k = 2 / (n + 1); const out = []; d.forEach((c, i) => out.push(i ? c[3] * k + out[i - 1] * (1 - k) : c[3])); return out; }
function bands(d, n, m) {
  const up = [], dn = [];
  d.forEach((_, i) => {
    const s = d.slice(Math.max(0, i - n + 1), i + 1).map((c) => c[3]);
    const mu = s.reduce((a, b) => a + b, 0) / s.length, sd = Math.sqrt(s.reduce((a, b) => a + (b - mu) ** 2, 0) / s.length);
    up.push(mu + m * Math.max(sd, 0.4)); dn.push(mu - m * Math.max(sd, 0.4));
  });
  return [up, dn];
}
function supertrend(d, n, m) {
  const tr = d.map((c, i) => Math.max(c[1] - c[2], i ? Math.abs(c[1] - d[i - 1][3]) : 0, i ? Math.abs(c[2] - d[i - 1][3]) : 0));
  let fu = 0, fl = 0, up = true; const val = [], dir = [];
  d.forEach((c, i) => {
    const atr = tr.slice(Math.max(0, i - n + 1), i + 1).reduce((a, b) => a + b, 0) / Math.min(n, i + 1);
    const mid = (c[1] + c[2]) / 2, bu = mid + m * atr, bl = mid - m * atr;
    if (i === 0) { fu = bu; fl = bl; } else {
      fu = (bu < fu || d[i - 1][3] > fu) ? bu : fu;
      fl = (bl > fl || d[i - 1][3] < fl) ? bl : fl;
      if (up && c[3] < fl) up = false; else if (!up && c[3] > fu) up = true;
    }
    val.push(up ? fl : fu); dir.push(up);
  });
  return { val, dir };
}
const E9 = ema(PRICE, 5), E21 = ema(PRICE, 12), BB = bands(PRICE, 8, 1.6), ST = supertrend(PRICE, 5, 1.4);
const LE = ema(LAGD, 6);
const LTOP = LAGD.reduce((b, c, i) => (c[3] > LAGD[b][3] ? i : b), 0), LETOP = LE.reduce((b, v, i) => (v > LE[b] ? i : b), 0);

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
  pillAt(ctx, `${o.series || 'LEVELS MASTERCLASS'} · PART ${o.part}`, W / 2, 420, C.card, clamp(SPR(t, o.cut + 0.05)), 32, C.acc, 'center');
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
// ------------------------------------------------------------------ Indicators Masterclass Part 1: an indicator is not magic
const T = {
  c1: WT(1), c2: WT(2), c3: WT(3), c4: WT(4), mind: WT(5),
  s2: WT(8) - 0.2, dots: WT(12), line: WT(16),
  s3: WT(18) - 0.2, lagDraw: WT(19), lag: WT(22),
  s4: WT(25) - 0.2, k1: WT(28), k1a: WT(30), k1b: WT(31), k2: WT(32), k2a: WT(34),
  s5: WT(35) - 0.2, buy: WT(40), sell: WT(43), conf: WT(44),
  s6: WT(46) - 0.2, price: WT(47), one: WT(50),
  end: WT(54) - 0.2,
};
const BLUE = '#64B5F6', PURPLE = '#BA68C8';
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function swap(ctx, t, ta, A, tb, B) {
  withAlpha(ctx, 1 - prog(t, tb - 0.3, tb - 0.05), () => stack(ctx, t, ta, A[0], A[1], A[2] || C.acc));
  if (t >= tb - 0.05) stack(ctx, t, tb, B[0], B[1], B[2] || C.acc);
}
function bigPill(ctx, s, x, y, k, col, txt, size = 56, rot = 0) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const f = font(size, 900, DISPLAY), w = textW(ctx, s, f) + 80;
  rrect(ctx, -w / 2, -size * 0.8, w, size * 1.6, 22); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, s, 0, size * 0.36, f, txt, 'center'); ctx.restore();
}
// a value series as a line in chart space, drawn on up to index `to` (fractional)
function pline(ctx, px, py, vals, to, col, w = 6, a = 1, dash = null) {
  if (to <= 0 || a <= 0) return;
  withAlpha(ctx, a, () => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(px(0), py(vals[0]));
    const n = Math.min(vals.length - 1, Math.floor(to));
    for (let i = 1; i <= n; i++) ctx.lineTo(px(i), py(vals[i]));
    const f = to - n; if (f > 0 && n + 1 < vals.length) ctx.lineTo(lerp(px(n), px(n + 1), f), py(lerp(vals[n], vals[n + 1], f)));
    ctx.stroke(); ctx.restore();
  });
}
function stLine(ctx, px, py, to, a) {
  if (a <= 0) return;
  withAlpha(ctx, a, () => {
    for (let i = 1; i <= Math.min(ST.val.length - 1, to); i++) {
      if (ST.dir[i] !== ST.dir[i - 1]) continue;
      ctx.strokeStyle = ST.dir[i] ? C.green : C.red; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px(i - 1), py(ST.val[i - 1])); ctx.lineTo(px(i), py(ST.val[i])); ctx.stroke();
    }
  });
}
// the main chart with up to four overlays (each with its own opacity)
const N = PRICE.length;
function busy(ctx, aE1, aE2, aBB, aST, vis = N) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  const n = Math.min(vis, N) - 1;
  pline(ctx, r.px, r.py, BB[0], n, PURPLE, 4, aBB, [10, 8]); pline(ctx, r.px, r.py, BB[1], n, PURPLE, 4, aBB, [10, 8]);
  stLine(ctx, r.px, r.py, n, aST);
  pline(ctx, r.px, r.py, E21, n, BLUE, 6, aE2);
  pline(ctx, r.px, r.py, E9, n, C.acc, 6, aE1);
  return r;
}
const draw = (t, t0, d = 0.45) => E.outCubic(prog(t, t0 - 0.1, t0 - 0.1 + d));
const pop = (t, t0) => clamp(SPR(t, t0, SPRING.bouncy));
// ---------------------------------------------------------------- hook: how many indicators does this chart need?
function sceneHook(ctx, t) {
  busy(ctx, draw(t, T.c1), draw(t, T.c2), draw(t, T.c3), draw(t, T.c4));
  [['EMA 5', C.acc, T.c1], ['EMA 12', BLUE, T.c2], ['Bands', PURPLE, T.c3], ['Supertrend', C.green, T.c4]].forEach(([s, col, t0], j) =>
    pillAt(ctx, s, 80 + (j % 2) * 300, 690 + Math.floor(j / 2) * 72, C.card, pop(t, t0), 32, col, 'left'));
  stack(ctx, t, -1, 'ഈ chart-ൽ എത്ര', 'indicators വേണം?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 40, C.fg, 'center');
}
// ---------------------------------------------------------------- not magic: maths on past closes
function sceneMaths(ctx, t) {
  const r = busy(ctx, 0, 0, 0, 0);
  const pd = prog(t, T.dots - 0.1, T.line - 0.2);
  for (let i = 0; i < N; i++) {
    const k = clamp((pd * N - i) * 1.5); if (k <= 0) continue;
    dot(ctx, r.px(i), r.py(PRICE[i][3]), 9 * k, C.fg);
  }
  pline(ctx, r.px, r.py, E21, (N - 1) * E.inOutCubic(prog(t, T.line - 0.2, T.line + 0.9)), C.acc, 8);
  pillAt(ctx, 'Closes-ന്റെ average = ഒരു line', W / 2, 1310, C.acc, pop(t, T.line + 0.4), 38, C.bg, 'center');
  swap(ctx, t, T.s2 + 0.1, ['Indicator', 'magic അല്ല'], T.dots, ['പഴയ price-ന്റെ', 'കണക്ക് മാത്രം']);
}
// ---------------------------------------------------------------- lag: the EMA turns after price
function sceneLag(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const n = LAGD.length;
  const vis = 9 + (n - 9) * E.inOutSine(prog(t, T.s3 + 0.2, T.lag - 0.5));
  const r = chart(ctx, LAGD, vis, { lo: LLO, hi: LHI, win: LWIN, lead: 1 });
  pline(ctx, r.px, r.py, LE, Math.min(vis, n) - 1, C.acc, 8);
  const xa = r.px(LTOP), xb = r.px(LETOP), y = r.py(LAGD[LTOP][1]) - 60;
  const kp = pop(t, T.lagDraw);
  if (kp > 0) { dot(ctx, xa, r.py(LAGD[LTOP][1]) - 14, 12 * kp, C.fg); pillAt(ctx, 'Price top', xa - 40, r.py(LAGD[LTOP][1]) + 10, C.fg, kp, 32, C.bg, 'right'); }
  if (vis > LETOP + 0.6) {
    const ke = pop(t, T.lag - 0.4);
    dot(ctx, xb, r.py(LE[LETOP]), 12 * ke, C.acc);
    pillAt(ctx, 'EMA top', xb + 20, r.py(LE[LETOP]) - 70, C.acc, ke, 32, C.bg, 'left');
  }
  const kl = pop(t, T.lag);
  if (kl > 0) {
    withAlpha(ctx, kl, () => arrowH(ctx, xa, xb, y, C.red, 6));
    bigPill(ctx, 'LAG', (xa + xb) / 2, r.py(101.6), kl, C.red, C.fg, 60, -0.05);
  }
  stack(ctx, t, T.s3 + 0.1, 'Indicator എപ്പോഴും', 'price-ന് പിന്നിൽ', C.red);
}
// ---------------------------------------------------------------- two families: trend vs momentum
function miniTrend(ctx, x, y, w, h, p) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w * p, h); ctx.clip();
  ctx.strokeStyle = C.fg; ctx.lineWidth = 4; ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const u = i / 40; ctx.lineTo(x + u * w, y + h * (0.85 - 0.7 * u) + Math.sin(u * 19) * 14); } ctx.stroke();
  ctx.strokeStyle = C.acc; ctx.lineWidth = 6; ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const u = i / 40; ctx.lineTo(x + u * w, y + h * (0.92 - 0.7 * u)); } ctx.stroke(); ctx.restore();
}
function miniOsc(ctx, x, y, w, h, p) {
  ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
  [0.2, 0.8].forEach((v) => { ctx.beginPath(); ctx.moveTo(x, y + h * v); ctx.lineTo(x + w, y + h * v); ctx.stroke(); }); ctx.setLineDash([]);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w * p, h); ctx.clip();
  ctx.strokeStyle = PURPLE; ctx.lineWidth = 6; ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const u = i / 60; ctx.lineTo(x + u * w, y + h * (0.5 - 0.38 * Math.sin(u * 11) * (0.6 + 0.4 * Math.sin(u * 3)))); } ctx.stroke(); ctx.restore();
}
function sceneTypes(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  [[T.s4 + 0.55, 'TREND', 'ദിശ കാണിക്കും', C.acc, [['EMA', T.k1a], ['Supertrend', T.k1b]], miniTrend, 690],
    [T.s4 + 0.85, 'MOMENTUM', 'വേഗത കാണിക്കും', PURPLE, [['RSI', T.k2a]], miniOsc, 990]].forEach(([t0, a, b, col, chips, mini, y0]) => {
    const k = clamp(SPR(t, t0 - 0.3, SPRING.snappy)); if (k <= 0) return;
    const y = y0 + (1 - k) * 50;
    withAlpha(ctx, k, () => {
      rrect(ctx, 70, y, W - 140, 260, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, a, 120, y + 78, font(58, 900, DISPLAY), col, 'left');
      text(ctx, b, 120, y + 132, font(36, 700, UI), C.muted, 'left');
      mini(ctx, 620, y + 40, 330, 180, E.inOutCubic(prog(t, t0, t0 + 1.0)));
    });
    let x = 120;
    chips.forEach(([s, tc]) => { pillAt(ctx, s, x, y + 200, col, pop(t, tc), 36, C.bg, 'left'); x += textW(ctx, s, font(36, 800, DISPLAY)) + 70; });
  });
  stack(ctx, t, T.s4 + 0.1, 'Indicators:', 'രണ്ട് തരം');
}
// ---------------------------------------------------------------- too many: one says buy, one says sell
function sceneMess(ctx, t) {
  ctx.save(); shake(ctx, B(t), B(T.conf), 14);
  const r = busy(ctx, 1, 1, 1, 1);
  ctx.restore();
  const kb = pop(t, T.buy), ks = pop(t, T.sell);
  pillAt(ctx, 'BUY', r.px(21) , r.py(PRICE[21][2]) + 80, C.green, kb, 40, C.bg, 'center');
  pillAt(ctx, 'SELL', r.px(24), r.py(PRICE[24][1]) - 80, C.red, ks, 40, C.fg, 'center');
  bigPill(ctx, 'CONFUSION', W / 2, 1290, pop(t, T.conf), C.red, C.fg, 62, -0.04);
  stack(ctx, t, T.s5 + 0.1, 'ഒരുപാട് indicators', 'ഒരുമിച്ച്?', C.red);
}
// ---------------------------------------------------------------- answer: price first, then one or two
function sceneAns(ctx, t) {
  const f = 1 - E.inOutCubic(prog(t, T.s6 + 0.1, T.price + 0.3));
  const r = busy(ctx, 1, f, f, f);
  ringAt(ctx, r.px(N - 1), r.py(PRICE[N - 1][3]), t, T.price, C.green);
  const k1 = pop(t, T.price), k2 = pop(t, T.one);
  pillAt(ctx, 'PRICE', W / 2 - 150, 1300, C.fg, k1, 44, C.bg, 'center');
  withAlpha(ctx, k2, () => text(ctx, '+', W / 2 - 25, 1316, font(60, 900, DISPLAY), C.fg, 'center'));
  pillAt(ctx, '1-2 indicators', W / 2 + 175, 1300, C.acc, k2, 44, C.bg, 'center');
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Price ആദ്യം', C.green);
}
// teaser: an uptrend with one EMA under it
function teaser(ctx, x0, y0, w, h, t) {
  const d = PRICE.slice(4, 24), lo = 101, hi = 109.5;
  miniCandles(ctx, d, x0, y0, w, h, lo, hi);
  const e = E21.slice(4, 24), p = E.inOutCubic(prog(t, WT(62), WT(62) + 1));
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w * p, h); ctx.clip();
  ctx.strokeStyle = C.acc; ctx.lineWidth = 6; ctx.beginPath();
  e.forEach((v, i) => ctx.lineTo(x0 + (i + 0.5) * w / e.length, y0 + h - (v - lo) / (hi - lo) * h)); ctx.stroke(); ctx.restore();
}
const END = { series: 'INDICATORS MASTERCLASS', part: 1, cut: T.end, tQ: WT(54), tC: WT(60), tTeaser: WT(62), tStamp: WT(63), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങളുടെ chart-ൽ ഏതൊക്കെ', 'indicators ഉണ്ട്, എന്തിന്?'], teaserTitle: 'EMA: trend ഒരു line-ൽ', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneMaths], [T.s3, sceneLag], [T.s4, sceneTypes], [T.s5, sceneMess], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.c1, 'ema5', 'pop', { pitch: 'C5' });
  h(T.c2, 'ema12', 'pop', { pitch: 'D5' });
  h(T.c3, 'bands', 'pop', { pitch: 'E5' });
  h(T.c4, 'supertrend', 'pop', { pitch: 'G5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'maths', 'whoosh', { len: 0.4 });
  h(T.dots, 'dots', 'tick');
  h(T.line, 'line', 'riser');
  h(T.s3, 'lag', 'whoosh', { len: 0.4 });
  h(T.lagDraw, 'price top', 'pop', { pitch: 'E5' });
  h(T.lag, 'LAG', 'thud');
  h(T.s4, 'types', 'whoosh', { len: 0.4 });
  h(T.k1, 'trend', 'pop', { pitch: 'C5' });
  h(T.k2, 'momentum', 'pop', { pitch: 'G5' });
  h(T.s5, 'mess', 'whoosh', { len: 0.4 });
  h(T.buy, 'buy', 'pop', { pitch: 'E5' });
  h(T.sell, 'sell', 'pop', { pitch: 'C5' });
  h(T.conf, 'confusion', 'impact');
  h(T.s6, 'answer', 'riser');
  h(T.price, 'price', 'bell', { pitch: 'E6' });
  h(T.one, 'one or two', 'pop', { pitch: 'G5' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(60), 'comment', 'boing');
  h(WT(62), 'teaser', 'riser');
  h(WT(63), 'PART 2', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
