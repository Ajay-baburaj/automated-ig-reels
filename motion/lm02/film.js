// Levels Masterclass Part 2: strong vs weak levels (Malayalam) for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666699, OFF = 0.00056, DUR = 46.0;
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
// Zone 1 (top, ~109.6-110.6): three well-spaced touches, each followed by a sharp drop.
// Zone 2 (bottom, ~99.9-100.8): tested again and again with small bounces, then breaks (Part 3 teaser).
const PRICE = series(
  [104.6, 106.2, 107.8, 109.2, 107.4, 105.2, 103.8, 102.6, 101.6, 100.8, 101.2, 102.9, 104.6, 106.3, 108.1, 107.0, 104.9, 103.0,
    101.6, 100.9, 101.5, 100.7, 101.3, 100.6, 101.1, 100.5, 102.3, 104.4, 106.6, 108.8, 107.2, 104.4, 101.9, 100.4, 98.6, 97.4],
  103.2,
  { 4: { o: 109.2, h: 110.5 }, 10: { l: 100.0 }, 15: { h: 110.4 }, 19: { l: 100.1 }, 21: { l: 100.0 }, 23: { l: 99.95 }, 25: { l: 100.0 },
    30: { h: 110.5 }, 33: { l: 99.9 } }, 12);
const Z1 = { top: 110.6, bot: 109.6 }, Z2 = { top: 100.8, bot: 99.9 };
const LO = 96, HI = 112, WIN = 36;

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
    centerText(ctx, l1, 455 + (1 - k) * 40, font(s1, 900, DISPLAY), C.fg);
    centerText(ctx, l2, 545 + (1 - k) * 40, font(s2, 900, DISPLAY), c2);
  });
  return k;
}
// end card: series badge, open question + comment pill, next-part teaser card, Save / Follow
function endCard(ctx, t, o) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  pillAt(ctx, `LEVELS MASTERCLASS · PART ${o.part}`, W / 2, 420, C.card, clamp(SPR(t, o.cut + 0.05)), 32, C.acc, 'center');
  const q = SPR(t, o.tQ - 0.1, SPRING.bouncy);
  withAlpha(ctx, clamp(q), () => {
    centerText(ctx, o.q[0], 520 + (1 - q) * 40, font(58, 900, DISPLAY), C.fg);
    centerText(ctx, o.q[1], 600 + (1 - q) * 40, font(62, 900, DISPLAY), C.acc);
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
// ------------------------------------------------------------------ Part 2: strong vs weak
const T = {
  zone: WT(3), q: WT(7), one: WT(12), two: WT(13), mind: WT(14),
  s1: WT(17) - 0.25, react: WT(22), drop: WT(27),
  s2: WT(30) - 0.2, spaced: WT(32), time: WT(33),
  s3: WT(39) - 0.2, tf: WT(41), rnd: WT(46),
  s4: WT(48) - 0.25, small: WT(51), weak: WT(59),
  s5: WT(60) - 0.15, ans1: WT(62), ans2: WT(63), tired: WT(64),
  end: WT(67) - 0.2,
};
function cam(t) {
  const s = pw(t, [[0, 1], [T.s1 - 0.3, 1], [T.s1 + 0.5, 1.12], [T.s4 - 0.4, 1.12], [T.s4 + 0.4, 1.12], [T.s5 - 0.2, 1.12], [T.s5 + 0.6, 1]]);
  const fy = pw(t, [[0, 950], [T.s1 - 0.3, 950], [T.s1 + 0.5, 760], [T.s4 - 0.4, 760], [T.s4 + 0.4, 1120], [T.s5 - 0.2, 1120], [T.s5 + 0.6, 950]]);
  return { s, fy };
}
function win(t, a, b, f = 0.18) { return clamp(prog(t, a, a + f)) * (1 - clamp(prog(t, b - f, b))); }
function outlinedArrow(ctx, x, y1, y2, col, p) { arrowV(ctx, x, y1, y2, C.bg, p, 17); arrowV(ctx, x, y1, y2, col, p, 10); }

function sceneMain(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = lerp(0, 34, E.outCubic(prog(t, 0, 2.2)));
  const { s, fy } = cam(t);
  // zone colours: neutral -> focus -> verdict
  const f1 = t < T.s4 ? 1 : t < T.s5 ? 0.35 : 1, f2 = t < T.s1 ? 1 : t < T.s4 ? 0.35 : 1;
  const z1c = t >= T.ans1 ? mix(C.acc, C.green, clamp(prog(t, T.ans1, T.ans1 + 0.3))) : C.acc;
  const z2c = t >= T.ans2 ? mix(C.acc, C.red, clamp(prog(t, T.ans2, T.ans2 + 0.3))) : C.acc;
  const zk = E.outCubic(prog(t, T.zone - 0.2, T.zone + 0.4));
  ctx.save(); ctx.translate(W / 2, fy); ctx.scale(s, s); ctx.translate(-W / 2, -fy);
  const { px, py } = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  const pulse = t > T.weak && t < T.ans2 ? 0.25 * Math.sin((t - T.weak) * 9) : 0;
  band(ctx, py, Z1.top, Z1.bot, z1c, zk * f1);
  band(ctx, py, Z2.top, Z2.bot, z2c, zk * (f2 + pulse), 1, t > T.weak ? [6, 14] : [16, 10]);
  // sign 1: sharp reaction arrows after each top touch
  const a1 = win(t, T.s1, T.s2 + 0.6);
  if (a1 > 0) withAlpha(ctx, a1, () => [4, 15, 30].forEach((i, j) => {
    const p = E.outCubic(prog(t, T.react + j * 0.45, T.react + j * 0.45 + 0.5));
    outlinedArrow(ctx, px(i + 2.6), py(109.6), py(103.6), C.fg, p);
  }));
  // sign 2: well-spaced touches
  const a2 = win(t, T.s2, T.s3 + 0.2);
  if (a2 > 0) withAlpha(ctx, a2, () => {
    [4, 15, 30].forEach((i, j) => { ringAt(ctx, px(i), py(PRICE[i][1]), t, T.spaced + j * 0.25, C.acc); dot(ctx, px(i), py(PRICE[i][1]), 10 * E.outBack(prog(t, T.spaced + j * 0.25, T.spaced + j * 0.25 + 0.3)), C.acc); });
    [[4, 15], [15, 30]].forEach(([a, b], j) => {
      const k = E.outCubic(prog(t, T.time + j * 0.3, T.time + j * 0.3 + 0.4));
      if (k <= 0) return;
      const y = py(111.4), m = (px(a) + px(b)) / 2, hw = (px(b) - px(a)) / 2 * k;
      arrowH(ctx, m - hw, m + hw, y, C.fg, 5);
      withAlpha(ctx, k, () => text(ctx, 'ഇടവേള', m, y - 22, font(34, 800, UI), C.fg, 'center'));
    });
  });
  // sign 3: higher timeframe + round number
  const a3 = win(t, T.s3, T.s4);
  if (a3 > 0) withAlpha(ctx, a3, () => {
    hline(ctx, py(110), C.fg, 4, 0.9, E.inOutCubic(prog(t, T.rnd - 0.2, T.rnd + 0.5)), [4, 10]);
  });
  // warning: quick, shallow retests on zone 2
  const a4 = win(t, T.s4, T.s5 + 0.3);
  if (a4 > 0) withAlpha(ctx, a4, () => {
    [19, 21, 23, 25].forEach((i, j) => {
      const t0 = T.small + j * 0.55;
      ringAt(ctx, px(i), py(PRICE[i][2]), t, t0, C.red);
      dot(ctx, px(i), py(PRICE[i][2]), 9 * E.outBack(prog(t, t0, t0 + 0.3)), C.red);
    });
    const n = [0, 1, 2, 3].filter((j) => t >= T.small + j * 0.55).length;
    if (n > 0) pillAt(ctx, `Test × ${n}`, (px(19) + px(25)) / 2, py(98.6), C.red, clamp(SPR(t, T.small, SPRING.bouncy)) * (1 + 0.12 * Math.max(0, 1 - (t - T.small - (n - 1) * 0.55) / 0.2)), 40, C.fg, 'center');
    const k = E.outCubic(prog(t, WT(52), WT(52) + 0.5));
    if (k > 0) { const m = (px(19) + px(25)) / 2, hw = (px(25) - px(19)) / 2 * k; arrowH(ctx, m - hw - 10, m + hw + 10, py(97.3), C.fg, 5); }
  });
  ctx.restore();

  // ---- overlay copy (camera-free)
  recall(ctx, t, 'Part 1: level = zone');
  // hook
  const zl = clamp(SPR(t, T.one, SPRING.bouncy)) * (1 - prog(t, T.s1 - 0.2, T.s1)), zr = clamp(SPR(t, T.two, SPRING.bouncy)) * (1 - prog(t, T.s1 - 0.2, T.s1));
  const c = cam(t), Y = (p) => c.fy + ((CH.y1 - (p - LO) / (HI - LO) * (CH.y1 - CH.y0)) - c.fy) * c.s;
  chipL(ctx, '1', W - 78, Y(110.1), C.acc, zl, 52);
  chipL(ctx, '2', W - 78, Y(100.35), C.acc, zr, 52);
  withAlpha(ctx, 1 - prog(t, T.s1 - 0.2, T.s1), () => stack(ctx, t, T.q, 'ഏത് zone ആണ്', 'കൂടുതൽ strong?'));
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)) * (1 - prog(t, T.s1 - 0.2, T.s1)), 40, C.fg, 'center');
  // sign headers
  withAlpha(ctx, win(t, T.s1, T.s2), () => stack(ctx, t, T.s1 + 0.05, 'STRONG · അടയാളം 1', 'ശക്തമായ reaction', C.green));
  withAlpha(ctx, win(t, T.s2, T.s3), () => stack(ctx, t, T.s2 + 0.05, 'STRONG · അടയാളം 2', 'അകലത്തിലുള്ള touches', C.green));
  withAlpha(ctx, win(t, T.s3, T.s4), () => stack(ctx, t, T.s3 + 0.05, 'STRONG · അടയാളം 3', 'വലിയ timeframe', C.green));
  const b3 = win(t, T.s3, T.s4);
  if (b3 > 0) withAlpha(ctx, b3, () => {
    pillAt(ctx, 'Daily chart-ലും കാണാം', W / 2, 1335, C.card, clamp(SPR(t, T.tf, SPRING.bouncy)), 40, C.fg, 'center');
    pillAt(ctx, '₹110 · round number', 70, Y(112.1), C.fg, clamp(SPR(t, T.rnd, SPRING.bouncy)), 40, C.bg, 'left');
  });
  // warning
  if (t > T.s4 - 0.1 && t < T.s5) withAlpha(ctx, 1 - prog(t, T.s5 - 0.2, T.s5), () => warnBand(ctx, t, T.s4 + 0.1, 'ശ്രദ്ധിക്കുക!'));
  withAlpha(ctx, win(t, T.s4, T.s5), () => {
    centerText(ctx, 'ചെറിയ bounces · വീണ്ടും വീണ്ടും', 580, font(46, 800, UI), C.fg);
    pillAt(ctx, 'Level ദുർബലം', W / 2, 1335, C.red, clamp(SPR(t, T.weak, SPRING.bouncy)), 46, C.fg, 'center');
  });
  // reveal
  if (t > T.s5 - 0.1) {
    stack(ctx, t, T.s5, 'അപ്പോൾ ഉത്തരം?', '', C.acc);
    badge(ctx, W - 78, Y(110.1), 52, clamp(SPR(t, T.ans1, SPRING.bouncy)), C.green, (cx) => checkMark(cx, 0, 0, 46, clamp(prog(t, T.ans1 + 0.1, T.ans1 + 0.4)), C.bg));
    pillAt(ctx, 'STRONG', 70, Y(112.1), C.green, clamp(SPR(t, T.ans1 + 0.1, SPRING.bouncy)), 46, C.bg, 'left');
    badge(ctx, W - 78, Y(100.35), 52, clamp(SPR(t, T.ans2, SPRING.bouncy)), C.red, (cx) => crossMark(cx, 0, 0, 40, clamp(prog(t, T.ans2 + 0.1, T.ans2 + 0.4)), C.bg));
    pillAt(ctx, 'തളർന്ന zone', 70, Y(98.6), C.red, clamp(SPR(t, T.tired, SPRING.bouncy)), 46, C.fg, 'left');
  }
}

function teaser(ctx, x0, y0, w, h, t) {
  const vis = 33 + 3 * E.outCubic(prog(t, WT(77) - 0.2, WT(77) + 0.7));
  const lo = 96, hi = 112, py = (q) => y0 + h - (q - lo) / (hi - lo) * h;
  ctx.fillStyle = withA(C.red, 0.22); ctx.fillRect(x0, py(Z2.top), w, py(Z2.bot) - py(Z2.top));
  const { px } = miniCandles(ctx, PRICE, x0, y0, w, h, lo, hi, vis);
  pillAt(ctx, 'REAL?', px(21), py(97.4), C.green, clamp(SPR(t, WT(79), SPRING.bouncy)), 34, C.bg, 'center');
  pillAt(ctx, 'FAKE?', px(28.5), py(97.4), C.red, clamp(SPR(t, WT(81), SPRING.bouncy)), 34, C.fg, 'center');
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
const END = { part: 2, cut: T.end, tQ: WT(67), tC: WT(73), tTeaser: WT(75), tStamp: WT(83), tSave: DUR - 2.4, tFollow: DUR - 2.0,
  q: ['Strong level കണ്ടെത്താൻ', 'നിങ്ങൾ എന്ത് നോക്കും?'], teaserTitle: 'ഈ zone break ആയി…', teaser };
function scene(ctx, t) { whipTo(ctx, t, T.end, (c) => sceneMain(c, t), (c) => endCard(c, t, END)); }

runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.zone, 'zones', 'swell');
  h(T.q, 'question', 'tick');
  h(T.one, '1', 'pop', { pitch: 'C5' });
  h(T.two, '2', 'pop', { pitch: 'E5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s1, 'sign 1', 'whoosh', { len: 0.5 });
  [0, 1, 2].forEach((j) => h(T.react + j * 0.45, 'drop ' + j, 'thud'));
  h(T.s2, 'sign 2', 'whoosh', { len: 0.4 });
  [0, 1, 2].forEach((j) => h(T.spaced + j * 0.25, 'touch ' + j, 'tick'));
  h(T.time, 'spans', 'swell');
  h(T.s3, 'sign 3', 'whoosh', { len: 0.4 });
  h(T.tf, 'daily', 'pop', { pitch: 'E5' });
  h(T.rnd, 'round', 'pop', { pitch: 'G5' });
  h(T.s4 + 0.1, 'warning', 'impact');
  [0, 1, 2, 3].forEach((j) => h(T.small + j * 0.55, 'retest ' + j, 'blip', { pitch: ['C5', 'D5', 'E5', 'F5'][j] }));
  h(T.weak, 'weak', 'thud');
  h(T.s5, 'answer?', 'riser');
  h(T.ans1, 'zone 1 strong', 'bell', { pitch: 'E6' });
  h(T.ans2, 'zone 2 out', 'thud');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(73), 'comment', 'boing');
  h(WT(75), 'teaser', 'riser');
  h(WT(77), 'break', 'impact');
  h(WT(79), 'real', 'pop', { pitch: 'E5' });
  h(WT(81), 'fake', 'pop', { pitch: 'A4' });
  h(WT(83), 'PART 3', 'bell', { pitch: 'A5' });
  h(DUR - 2.4, 'save', 'pop', { pitch: 'E5' });
});
