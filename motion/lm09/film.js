// Levels Masterclass Part 9: trendline break is not a trend change (Malayalam) for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666728, OFF = -0.00027, DUR = 35.2;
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
// HOOK: an uptrend whose trendline breaks, but price stays above the last swing low (103.2): no lower low yet.
const HK = series([100.5, 100.4, 101.3, 102.2, 102.9, 102.4, 101.9, 102.8, 103.7, 104.4, 103.7, 103.5, 104.6, 105.7, 104.9, 104.0, 103.7], 100.9,
  { 1: { l: 100.0 }, 6: { l: 101.6 }, 9: { h: 104.7 }, 11: { l: 103.2 }, 13: { h: 106.1 }, 14: { l: 104.3 }, 15: { l: 103.8 }, 16: { l: 103.35 } }, 101);
const HL = { i0: 1, p0: 100, k: 0.32 };
// SEQ: the textbook change of trend: break -> lower high -> lower low
const SEQ = series([100.6, 101.6, 102.5, 101.9, 103.0, 104.0, 104.8, 104.0, 103.5, 104.6, 105.6, 106.4, 105.4, 104.4, 103.9, 104.7, 105.3, 104.4, 103.4, 102.6], 100.2,
  { 3: { l: 101.6 }, 8: { l: 103.2 }, 11: { h: 106.8 }, 12: { l: 104.9 }, 16: { h: 105.6 }, 19: { l: 102.4 } }, 103);
const SL = { i0: 3, p0: 101.6, k: 0.32 };
const PRICE = HK, LO = 99.2, HI = 108;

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
// ------------------------------------------------------------------ Part 9: trendline break != trend change
const T = {
  q: WT(3), mind: WT(5),
  sO: WT(8) - 0.2, rev: WT(13), side: WT(14), fake: WT(17),
  sS: WT(18) - 0.2, brk: WT(26), lh: WT(30), ll: WT(34),
  sN: WT(35) - 0.2,
  sA: WT(41) - 0.2, yes: WT(42), no: WT(45), sure: WT(49),
  end: WT(51) - 0.2,
};
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function dash(ctx, x0, x1, y, col, w = 4) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]); }
function hookChart(ctx, t, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, HK, vis, { lo: LO, hi: HI, win: 17, lead: 1 });
  sline(ctx, r.px, r.py, HL, 0.5, 16.5, E.inOutCubic(prog(t, 0.3, 1.2)), C.acc, 6);
  return r;
}
function sceneHook(ctx, t) {
  const { px, py } = hookChart(ctx, t, 17 * E.outCubic(prog(t, 0, 1.3)));
  ringAt(ctx, px(15), py(104.0), t, WT(1) + 0.1, C.red);
  stack(ctx, t, T.q - 1.0, 'Trendline break ആയി', 'Trend മാറിയോ?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
}
const OUT = [
  ['Reversal', C.red, [104, 104.8, 105.4, 104.6, 103.6, 103.9, 102.8, 101.9, 101.2]],
  ['Sideways', C.acc, [104, 104.8, 105.4, 104.6, 103.8, 104.7, 103.9, 104.6, 104.0]],
  ['Fakeout', C.green, [104, 104.8, 105.4, 104.6, 103.8, 104.9, 105.8, 106.5, 107.2]],
];
function sceneOut(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  stack(ctx, t, T.sO + 0.1, 'Break-ന് ശേഷം', '3 വഴികൾ', C.acc);
  OUT.forEach(([lab, col, cl], j) => {
    const t0 = [T.rev, T.side, T.fake][j], k = clamp(SPR(t, t0 - 0.35, SPRING.snappy)); if (k <= 0) return;
    const x0 = 40 + j * 340, w = 320;
    withAlpha(ctx, k, () => {
      rrect(ctx, x0, 660 + (1 - k) * 50, w, 560, 22); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      const d = series(cl, 103.4, {}, 110 + j);
      const lo = 100.5, hi = 108, y0 = 720 + (1 - k) * 50, h = 380;
      const { px } = miniCandles(ctx, d, x0 + 16, y0, w - 32, h, lo, hi, 4 + 5 * E.outCubic(prog(t, t0 - 0.2, t0 + 0.7)));
      const py = (q) => y0 + h - (q - lo) / (hi - lo) * h;
      ctx.strokeStyle = withA(C.fg, 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px(0) - 10, py(102.6)); ctx.lineTo(px(8.5), py(102.6 + 8.5 * 0.45)); ctx.stroke();
      text(ctx, lab, x0 + w / 2, 1170 + (1 - k) * 50, font(46, 900, DISPLAY), col, 'center');
    });
  });
}
function sceneSeq(ctx, t, dim = 0) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = t < T.brk - 0.3 ? 13 * E.outCubic(prog(t, T.sS - 0.2, T.sS + 0.8)) : t < T.lh - 0.3 ? 13 + 1 * E.outCubic(prog(t, T.brk - 0.3, T.brk + 0.3))
    : t < T.ll - 0.4 ? 14 + 3 * E.inOutSine(prog(t, T.lh - 0.3, T.lh + 0.3)) : 17 + 3 * E.inOutSine(prog(t, T.ll - 0.4, T.ll + 0.4));
  const { px, py } = chart(ctx, SEQ, vis, { lo: LO, hi: HI, win: 20, lead: 1 });
  sline(ctx, px, py, SL, 0, 15, 1, C.acc, 6);
  const a = dim ? 0.35 : 1;
  withAlpha(ctx, a, () => {
    const kb = clamp(SPR(t, T.brk, SPRING.bouncy)), kh = clamp(SPR(t, T.lh, SPRING.bouncy)), kl = clamp(SPR(t, T.ll, SPRING.bouncy));
    if (kh > 0) { dash(ctx, px(11), px(19.5), py(106.8), withA(C.muted, 0.8), 3); }
    if (kl > 0) { dash(ctx, px(8), px(19.5), py(103.2), withA(C.muted, 0.8), 3); }
    chipL(ctx, '1', px(13), py(103.0), C.red, kb, 42); pillAt(ctx, 'BREAK', px(13) - 50, py(102.0), C.red, kb, 34, C.fg, 'right');
    chipL(ctx, '2', px(16), py(106.4), C.red, kh, 42); pillAt(ctx, 'LOWER HIGH', px(16), py(107.3), C.red, kh, 34, C.fg, 'center');
    chipL(ctx, '3', px(19), py(101.6), C.red, kl, 42); pillAt(ctx, 'LOWER LOW', px(19) - 50, py(100.8), C.red, kl, 34, C.fg, 'right');
  });
}
function sceneSeqHead(ctx, t) {
  sceneSeq(ctx, t);
  stack(ctx, t, T.sS + 0.1, 'Trend മാറി എന്ന് പറയാൻ', 'ഈ ക്രമം', C.acc);
}
function sceneNot(ctx, t) {
  sceneSeq(ctx, t, 1);
  stack(ctx, t, T.sN + 0.1, 'Line break മാത്രം കൊണ്ട്', 'Trend മാറില്ല', C.red);
}
function sceneAns(ctx, t) {
  const { px, py } = hookChart(ctx, 9, 17);
  stack(ctx, t, T.sA + 0.1, 'ഇവിടെ?', '');
  const ky = clamp(SPR(t, T.yes, SPRING.bouncy)), kn = clamp(SPR(t, T.no, SPRING.bouncy));
  badge(ctx, px(15), py(107.0), 40, ky, C.green, (c) => checkMark(c, 0, 0, 34, clamp(prog(t, T.yes + 0.1, T.yes + 0.4)), C.bg));
  pillAt(ctx, 'Break ഉണ്ട്', px(15) - 55, py(107.0), C.green, ky, 34, C.bg, 'right');
  if (kn > 0) { dash(ctx, px(11), W, py(103.2), C.muted, 4); text(ctx, 'last swing low', px(11), py(103.2) + 40, font(30, 800, UI), C.muted, 'left'); }
  badge(ctx, px(16) - 20, py(101.9), 40, kn, C.red, (c) => crossMark(c, 0, 0, 28, clamp(prog(t, T.no + 0.1, T.no + 0.4)), C.bg));
  pillAt(ctx, 'Lower low ഇല്ല', px(16) - 75, py(101.9), C.red, kn, 34, C.fg, 'right');
  pillAt(ctx, 'ഇതുവരെ ഉറപ്പില്ല', W / 2, 1335, C.acc, clamp(SPR(t, T.sure, SPRING.bouncy)), 50, C.bg, 'center');
}
// teaser: confluence spot
function teaser(ctx, x0, y0, w, h, t) {
  const py = (q) => y0 + h - (q - 99) / 7 * h;
  const d = series([104.8, 103.6, 102.4, 101.6, 102.6, 103.5, 102.7, 101.9, 101.3, 102.4, 103.4], 105.4, { 3: { l: 101.0 }, 8: { l: 101.05 } }, 121);
  const { px } = miniCandles(ctx, d, x0, y0, w, h, 99, 106, 11);
  ctx.fillStyle = withA(C.acc, 0.2); ctx.fillRect(x0, py(101.4), w, py(100.9) - py(101.4));
  ctx.strokeStyle = C.acc; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px(0), py(99.2)); ctx.lineTo(px(10.5), py(99.2 + 10.5 * 0.2)); ctx.stroke();
  const k = E.outCubic(prog(t, WT(60), WT(60) + 0.5));
  if (k > 0) { ctx.strokeStyle = C.fg; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px(8), py(101.1), 18 + 26 * k, 0, M.TAU); ctx.stroke(); }
}
const END = { part: 9, cut: T.end, tQ: WT(51), tC: WT(57), tTeaser: WT(59), tStamp: WT(62), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Trend മാറിയെന്ന് ഉറപ്പിക്കാൻ', 'നിങ്ങൾ എന്ത് കാത്തിരിക്കും?'], teaserTitle: 'ഏറ്റവും ശക്തമായ zone…', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.sO, sceneOut], [T.sS, sceneSeqHead], [T.sN, sceneNot], [T.sA, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(WT(1) + 0.1, 'break', 'impact');
  h(T.q, 'question', 'tick');
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sO, 'outcomes', 'whoosh', { len: 0.4 });
  h(T.rev - 0.35, 'rev', 'pop', { pitch: 'C5' });
  h(T.side - 0.35, 'side', 'pop', { pitch: 'E5' });
  h(T.fake - 0.35, 'fake', 'pop', { pitch: 'G5' });
  h(T.sS, 'sequence', 'whoosh', { len: 0.4 });
  h(T.brk, '1 break', 'thud');
  h(T.lh, '2 LH', 'thud');
  h(T.ll, '3 LL', 'impact');
  h(T.sN, 'not', 'whoosh', { len: 0.4 });
  h(T.sA, 'answer', 'riser');
  h(T.yes, 'break yes', 'bell', { pitch: 'E6' });
  h(T.no, 'no LL', 'thud');
  h(T.sure, 'not sure', 'pop', { pitch: 'A5' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(57), 'comment', 'boing');
  h(WT(59), 'teaser', 'riser');
  h(WT(62), 'PART 10', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
