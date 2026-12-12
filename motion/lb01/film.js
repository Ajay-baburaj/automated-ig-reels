// Levels + Indicators Part 1 for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666748, OFF = -0.00079, DUR = 33.8;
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

// ------------------------------------------------------------------ data (illustrative, generated): a range under resistance, a volume breakout, a retest that holds
const K = [[0, 100.6], [6, 102.1], [11, 100.7], [17, 102.2], [22, 100.9], [28, 102.1], [31, 101.8], [32, 103.4], [35, 104.6], [37, 103.4], [38, 103.2], [39, 104.0], [46, 106.4]];
const PRICE = gen(47, (i) => pwl(K, i) + 0.18 * Math.sin(i * 1.9), 61);
const Z = { top: 102.6, bot: 102.1 }, BO = 32, RT = 38, N = 47, WIN = 47, LO = 99.8, HI = 107.2;
for (let i = 0; i < BO; i++) { const [o, h, l, c] = PRICE[i]; PRICE[i][1] = Math.max(o, c, Math.min(h, 102.7)); }
PRICE[BO] = [102.0, 103.6, 101.9, 103.45];
PRICE[RT] = [103.5, 103.7, 102.55, 103.3];
PRICE[RT + 1] = [103.3, 104.2, 103.2, 104.1];
const VOL = PRICE.map((_, i) => (i === BO ? 2.6 : i > BO && i < 36 ? 1.5 : i >= 36 && i <= RT ? 0.7 : 0.85 + 0.35 * M.hash01(i, 3)));
const AVG = VOL.slice(0, BO).reduce((a, b) => a + b, 0) / BO;
const RS = rsi(PRICE, 14);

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
      text(ctx, o.stamp || `PART ${o.part + 1}`, 0, 15, font(42, 900, DISPLAY), C.bg, 'center');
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
// ------------------------------------------------------------------ shared helpers (indicators series)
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
function pline(ctx, px, py, vals, to, col, w = 6, a = 1, from = 0) {
  if (to <= from || a <= 0) return;
  withAlpha(ctx, a, () => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(px(from), py(vals[from]));
    const n = Math.min(vals.length - 1, Math.floor(to));
    for (let i = from + 1; i <= n; i++) ctx.lineTo(px(i), py(vals[i]));
    const f = to - n; if (f > 0 && n + 1 < vals.length) ctx.lineTo(lerp(px(n), px(n + 1), f), py(lerp(vals[n], vals[n + 1], f)));
    ctx.stroke(); ctx.restore();
  });
}
const pop = (t, t0) => clamp(SPR(t, t0, SPRING.bouncy));
function okPill(ctx, s, x, y, k, col, good = true) {   // pill with a check / cross badge on its left
  pillAt(ctx, s, x + 24, y, col, k, 40, col === C.card || !good ? C.fg : C.bg, 'center');
  badge(ctx, x + 24 - textW(ctx, s, font(40, 800, DISPLAY)) / 2 - 54, y - 2, 28, k, good ? C.green : C.red,
    (c) => (good ? checkMark(c, 0, 0, 26, 1, C.bg) : crossMark(c, 0, 0, 22, 1, C.fg)));
}
// ------------------------------------------------------------------ indicator maths (on hand-built illustrative candles)
function gen(n, f, seed) { return series(Array.from({ length: n }, (_, i) => f(i)), f(0) - 0.3, {}, seed); }
function ema(d, n) { const k = 2 / (n + 1); const out = []; d.forEach((c, i) => out.push(i ? c[3] * k + out[i - 1] * (1 - k) : c[3])); return out; }
function rsi(d, n = 14) {
  let ag = 0, al = 0; const out = [50];
  for (let i = 1; i < d.length; i++) {
    const ch = d[i][3] - d[i - 1][3], g = Math.max(ch, 0), l = Math.max(-ch, 0);
    if (i <= n) { ag += g / n; al += l / n; } else { ag = (ag * (n - 1) + g) / n; al = (al * (n - 1) + l) / n; }
    out.push(al === 0 ? 100 : 100 - 100 / (1 + ag / al));
  }
  return out;
}
function trs(d) { return d.map((c, i) => Math.max(c[1] - c[2], i ? Math.abs(c[1] - d[i - 1][3]) : 0, i ? Math.abs(c[2] - d[i - 1][3]) : 0)); }
function atr(d, n = 14) { const tr = trs(d); let a = tr[0]; return tr.map((v, i) => (a = i ? (a * (n - 1) + v) / n : v)); }
function supertrend(d, n = 10, m = 3) {
  const A = atr(d, n); let fu = 0, fl = 0, up = true; const val = [], dir = [];
  d.forEach((c, i) => {
    const mid = (c[1] + c[2]) / 2, bu = mid + m * A[i], bl = mid - m * A[i];
    if (i === 0) { fu = bu; fl = bl; } else {
      fu = (bu < fu || d[i - 1][3] > fu) ? bu : fu; fl = (bl > fl || d[i - 1][3] < fl) ? bl : fl;
      if (up && c[3] < fl) up = false; else if (!up && c[3] > fu) up = true;
    }
    val.push(up ? fl : fu); dir.push(up);
  });
  return { val, dir };
}
function vwap(d, vol, day = d.length) {   // resets every `day` candles
  let pv = 0, v = 0; return d.map((c, i) => { if (i % day === 0) { pv = 0; v = 0; } const tp = (c[1] + c[2] + c[3]) / 3; pv += tp * vol[i]; v += vol[i]; return pv / v; });
}
function withCH(y0, y1, fn) { const a = CH.y0, b = CH.y1; CH.y0 = y0; CH.y1 = y1; try { return fn(); } finally { CH.y0 = a; CH.y1 = b; } }
// a value series in its own panel (e.g. RSI): returns py for that panel
function panel(ctx, px, vals, from, to, y0, y1, lo, hi, col, w = 5, a = 1) {
  const py = (v) => y1 - (v - lo) / (hi - lo) * (y1 - y0);
  pline(ctx, px, py, vals, to, col, w, a, from);
  return py;
}
function zoneAlong(ctx, px, py, vals, from, to, half, col, a) {   // a band that follows a moving line
  if (a <= 0 || to <= from) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.beginPath();
  const n = Math.min(vals.length - 1, Math.floor(to));
  for (let i = from; i <= n; i++) ctx.lineTo(px(i), py(vals[i] + half));
  for (let i = n; i >= from; i--) ctx.lineTo(px(i), py(vals[i] - half));
  ctx.closePath(); ctx.fillStyle = withA(col, 0.22); ctx.fill(); ctx.restore();
}
// ------------------------------------------------------------------ Levels + Indicators helpers
const PY0 = 640, PY1 = 985, RY0 = 1030, RY1 = 1250;
function pwl(K, i) { for (let k = 1; k < K.length; k++) if (i <= K[k][0]) return lerp(K[k - 1][1], K[k][1], (i - K[k - 1][0]) / (K[k][0] - K[k - 1][0])); return K[K.length - 1][1]; }
function twoPanel(ctx, data, vis, lo, hi, win, lower) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = withCH(PY0, PY1, () => chart(ctx, data, vis, { lo, hi, win, lead: 1 }));
  r.py = (p) => PY1 - (p - lo) / (hi - lo) * (PY1 - PY0);
  rrect(ctx, 40, RY0 - 14, W - 80, RY1 - RY0 + 28, 18); ctx.fillStyle = withA(C.card, 0.9); ctx.fill();
  const n = Math.min(Math.ceil(vis), data.length);
  if (lower.kind === 'rsi') {
    const ry = (v) => RY1 - (v - 10) / 90 * (RY1 - RY0); r.ry = ry;
    withAlpha(ctx, 0.6, () => { ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(50, ry(50)); ctx.lineTo(W - 50, ry(50)); ctx.stroke(); ctx.setLineDash([]); });
    text(ctx, '50', W - 60, ry(50) - 10, font(24, 800, UI), C.muted, 'right');
    pline(ctx, r.px, ry, lower.vals, Math.min(vis, data.length) - 1, PURPLE, 6, 1, 14);
    text(ctx, 'RSI 14', 60, RY0 + 26, font(28, 800, UI), PURPLE, 'left');
  } else {
    const mx = Math.max(...lower.vals), vy = (v) => RY1 - 6 - v / mx * (RY1 - RY0 - 60); r.vy = vy;
    for (let i = 0; i < n; i++) {
      const g = E.outCubic(clamp(vis - i)), c = (lower.hl && lower.hl(i)) || withA(C.muted, 0.55), y = vy(lower.vals[i] * g);
      ctx.fillStyle = c; ctx.fillRect(r.px(i) - r.step * 0.3, y, r.step * 0.6, RY1 - 6 - y);
    }
    if (lower.avg) withAlpha(ctx, 0.9, () => { ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(50, vy(lower.avg)); ctx.lineTo(W - 50, vy(lower.avg)); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, 'Average', W - 60, vy(lower.avg) - 10, font(24, 800, UI), C.fg, 'right'); });
    text(ctx, 'Volume', 60, RY0 + 26, font(28, 800, UI), C.acc, 'left');
  }
  return r;
}
function seg(ctx, pts, col, p, w = 6) {
  if (p <= 0) return; const n = pts.length - 1, e = p * n;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let k = 1; k <= n; k++) { if (k <= e) ctx.lineTo(...pts[k]); else { const f = e - (k - 1); if (f > 0) ctx.lineTo(lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f)); break; } }
  ctx.stroke(); ctx.restore();
  pts.forEach(([x, y], k) => { if (k <= e + 0.01) dot(ctx, x, y, 9, col); });
}
function heads(ctx, t, list) {   // successive two-line headlines: [[t0, l1, l2, col], ...]
  let k = 0; for (let j = 0; j < list.length; j++) if (t >= list[j][0] - 0.05) k = j;
  const [t0, a, b, c] = list[k]; stack(ctx, t, t0, a, b, c || C.acc);
}
function slLine(ctx, r, y, col, label, k, right = true) {
  if (k <= 0) return; hline(ctx, r.py(y), col, 5, 1, k, [18, 12]);
  pillAt(ctx, label, right ? W - 70 : 70, r.py(y) + 40, col, k, 30, col === C.green ? C.bg : C.fg, right ? 'right' : 'left');
}
function lineTeaser(ctx, x0, y0, w, h, t, t0, n = 6) {
  const p = prog(t, t0, t0 + 1);
  for (let j = 0; j < n; j++) { if (j / n > p) break; const y = y0 + 20 + j * (h - 30) / n; dot(ctx, x0 + 20, y, 8, C.acc); ctx.fillStyle = withA(C.fg, 0.35); ctx.fillRect(x0 + 40, y - 7, w * (0.45 + 0.35 * M.hash01(j, 4)), 14); }
}
// ------------------------------------------------------------------ Levels + Indicators Part 1: breakout + volume + RSI
const T = {
  q: WT(5), mind: WT(6),
  s2: WT(9) - 0.2, close: WT(13), wick: WT(16),
  s3: WT(19) - 0.2, vol: WT(20), avg: WT(22),
  s4: WT(24) - 0.2, r50: WT(26), div: WT(28),
  s5: WT(30) - 0.2, rt: WT(31), old: WT(34), sup: WT(36),
  s6: WT(38) - 0.2, no: WT(39), hold: WT(41), entry: WT(45),
  end: WT(46) - 0.2,
};
function main(ctx, vis, sup = false) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  const zc = sup ? C.green : C.red;
  band(ctx, r.py, Z.top, Z.bot, zc, 1);
  pillAt(ctx, sup ? 'New support' : 'Resistance zone', 70, r.py(Z.top) - 40, zc, 1, 30, sup ? C.bg : C.fg, 'left');
  return r;
}
// ---------------------------------------------------------------- hook: breakout above resistance, buy now?
function sceneHook(ctx, t) {
  const r = main(ctx, BO + 1);
  chipL(ctx, '?', r.px(BO), r.py(PRICE[BO][1]) - 80, C.acc, pop(t, T.q), 44);
  stack(ctx, t, -1, 'Resistance breakout.', 'ഇപ്പോൾ buy ചെയ്യണോ?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
// ---------------------------------------------------------------- 1: a close above the zone, not just a wick
function sceneClose(ctx, t) {
  const r = main(ctx, BO + 1);
  ringAt(ctx, r.px(BO), r.py(PRICE[BO][3]), t, T.close, C.green);
  okPill(ctx, 'Close > zone', W / 2 - 220, 1300, pop(t, T.close), C.green);
  okPill(ctx, 'Wick മാത്രം', W / 2 + 230, 1300, pop(t, T.wick), C.card, false);
  stack(ctx, t, T.s2 + 0.1, 'ആദ്യം:', 'Zone-ന് മുകളിൽ close');
}
// ---------------------------------------------------------------- 2: volume above average
function sceneVol(ctx, t) {
  const r = twoPanel(ctx, PRICE, BO + 1, LO, HI, WIN, { kind: 'vol', vals: VOL, avg: AVG, hl: (i) => (i === BO && t > T.vol - 0.1 ? C.acc : null) });
  band(ctx, r.py, Z.top, Z.bot, C.red, 0.7);
  ringAt(ctx, r.px(BO), r.vy(VOL[BO]), t, T.vol, C.acc);
  okPill(ctx, 'Volume > average', W / 2, 1300, pop(t, T.avg), C.green);
  stack(ctx, t, T.s3 + 0.1, 'രണ്ട്:', 'Volume average-ന് മുകളിൽ');
}
// ---------------------------------------------------------------- 3: RSI above 50, no divergence
function sceneRsi(ctx, t) {
  const r = twoPanel(ctx, PRICE, BO + 1, LO, HI, WIN, { kind: 'rsi', vals: RS });
  band(ctx, r.py, Z.top, Z.bot, C.red, 0.7);
  ringAt(ctx, r.px(BO), r.ry(RS[BO]), t, T.r50, C.green);
  okPill(ctx, 'RSI > 50', W / 2 - 250, 1300, pop(t, T.r50), C.green);
  okPill(ctx, 'No divergence', W / 2 + 170, 1300, pop(t, T.div), C.green);
  stack(ctx, t, T.s4 + 0.1, 'മൂന്ന്:', 'RSI 50-ന് മുകളിൽ');
}
// ---------------------------------------------------------------- 4: wait for the retest; old resistance, new support
function sceneRetest(ctx, t) {
  const vis = BO + 1 + (RT - BO) * E.inOutSine(prog(t, T.s5 + 0.2, T.rt + 0.9));
  const r = main(ctx, vis, t > T.sup);
  if (vis > RT + 0.6) ringAt(ctx, r.px(RT), r.py(PRICE[RT][2]), t, T.sup, C.green);
  pillAt(ctx, 'Retest', r.px(RT), r.py(PRICE[RT][2]) + 70, C.acc, pop(t, T.rt + 0.9), 30, C.bg, 'center');
  pillAt(ctx, 'Old resistance = new support?', W / 2, 1300, C.card, pop(t, T.old), 34, C.fg, 'center');
  stack(ctx, t, T.s5 + 0.1, 'നാല്:', 'Retest-ന് കാത്തിരിക്കൂ');
}
// ---------------------------------------------------------------- answer: not immediately; entry after the retest held
function sceneAns(ctx, t) {
  const vis = RT + 1 + (N - RT - 1) * E.inOutSine(prog(t, T.hold, T.entry + 0.8));
  const r = main(ctx, vis, true);
  okPill(ctx, 'ഉടനെ', W / 2 - 250, 1300, pop(t, T.no), C.card, false);
  okPill(ctx, 'Retest hold', W / 2 + 160, 1300, pop(t, T.hold), C.green);
  const k = pop(t, T.entry);
  if (k > 0) { dot(ctx, r.px(RT + 1), r.py(PRICE[RT + 1][3]), 11 * k, C.acc); pillAt(ctx, 'ENTRY', r.px(RT + 1), r.py(PRICE[RT + 1][1]) - 60, C.acc, k, 32, C.bg, 'center'); }
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'ഉടനെ അല്ല', C.green);
}
// teaser: an uptrend pulling back to its 20 EMA
const TZ = gen(36, (i) => 100 + 0.18 * i + 1.2 * Math.sin(i * 0.4), 13);
function teaser(ctx, x0, y0, w, h, t) {
  const m = miniCandles(ctx, TZ, x0, y0, w, h, 98.4, 108);
  pline(ctx, m.px, m.py, ema(TZ, 20), 35 * E.inOutCubic(prog(t, WT(53), WT(53) + 1)), C.acc, 5, 1, 14);
}
const END = { series: 'LEVELS + INDICATORS', part: 1, cut: T.end, tQ: WT(46), tC: WT(51), tTeaser: WT(53), tStamp: WT(54), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Breakout-ൽ നിങ്ങൾ ആദ്യം', 'എന്ത് നോക്കും?'], teaserTitle: 'Pullback + 20 EMA setup', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneClose], [T.s3, sceneVol], [T.s4, sceneRsi], [T.s5, sceneRetest], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.q, '?', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'close', 'whoosh', { len: 0.4 }); h(T.close, 'close ok', 'bell', { pitch: 'E6' }); h(T.wick, 'wick no', 'thud');
  h(T.s3, 'vol', 'whoosh', { len: 0.4 }); h(T.vol, 'spike', 'impact'); h(T.avg, 'vol ok', 'bell', { pitch: 'G6' });
  h(T.s4, 'rsi', 'whoosh', { len: 0.4 }); h(T.r50, 'rsi ok', 'pop', { pitch: 'C5' }); h(T.div, 'no div', 'pop', { pitch: 'E5' });
  h(T.s5, 'retest', 'whoosh', { len: 0.4 }); h(T.rt + 0.9, 'retest', 'tick'); h(T.sup, 'support', 'bell', { pitch: 'E6' });
  h(T.s6, 'answer', 'riser'); h(T.no, 'not now', 'thud'); h(T.hold, 'hold', 'pop', { pitch: 'G5' }); h(T.entry, 'ENTRY', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(51), 'comment', 'boing'); h(WT(53), 'teaser', 'riser'); h(WT(54), 'PART 2', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
