// Continuous SL hit - take a break for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666749, OFF = -0.0008, DUR = 29.0;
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
const PRICE = series([100.6, 101.4, 100.9, 101.8, 102.6, 101.9, 102.8, 103.5, 102.7, 103.4, 104.3, 103.6, 102.9, 103.8, 104.6, 103.9, 104.8, 105.5, 104.7, 105.6, 106.3, 105.8], 100.0, {}, 23);
const LO = 99.2, HI = 107.4, WIN = 22;
const TRADES = [[2, 1], [5, 0], [8, 1], [12, 0], [15, 1], [19, 1]];
const STREAK = Array.from({ length: 7 }, (_, k) => [100 + k * 147, 700 + k * 80]);
const EQ = [0, 1.2, 0.6, 1.9, 1.3, 2.8, 2.2, 3.6, 3.0, 4.4];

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
// ------------------------------------------------------------------ Motivation: continuous SL hits -> stop, backtest, journal
const T = {
  sB: WT(4) - 0.2, stop: WT(5), brk: WT(7),
  sC: WT(9) - 0.2, bt: WT(12),
  sD: WT(14) - 0.2, wrong: WT(15), jr: WT(17),
  sE: WT(19) - 0.2, part: WT(21), but: WT(22), chase: WT(24), no: WT(25),
  sG: WT(26) - 0.2, risk: WT(29), ok: WT(31),
  sH: WT(33) - 0.2, lim: WT(37), hit: WT(40), quit: WT(43),
  sF: WT(44) - 0.2, fr: WT(49), cm: WT(50),
};
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function slTag(ctx, x, y, k, col = C.red) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  rrect(ctx, -36, -24, 72, 48, 10); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'SL', 0, 12, font(32, 900, DISPLAY), C.fg, 'center'); ctx.restore();
}
function swap(ctx, t, ta, A, tb, B) {
  withAlpha(ctx, 1 - prog(t, tb - 0.3, tb - 0.05), () => stack(ctx, t, ta, A[0], A[1], A[2] || C.acc));
  if (t >= tb - 0.05) stack(ctx, t, tb, B[0], B[1], B[2] || C.acc);
}
function bigPill(ctx, s, x, y, k, col, txt, size = 60, rot = 0) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const f = font(size, 900, DISPLAY), w = textW(ctx, s, f) + 80;
  rrect(ctx, -w / 2, -size * 0.8, w, size * 1.6, 22); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, s, 0, size * 0.36, f, txt, 'center'); ctx.restore();
}
// ---------------------------------------------------------------- A: the losing streak (frame 0 already shows it)
function streak(ctx, t, dim = 1) {
  const n = 3 + 3 * E.outCubic(prog(t, 0.25, 1.9));
  ctx.strokeStyle = withA(C.red, dim); ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.beginPath();
  ctx.moveTo(...STREAK[0]);
  for (let k = 0; k < 6 && k < n; k++) {
    const [x0, y0] = STREAK[k], [x1, y1] = STREAK[k + 1], f = clamp(n - k);
    const mx = x0 + 70, my = y0 - 45;
    if (f < 0.5) ctx.lineTo(lerp(x0, mx, f * 2), lerp(y0, my, f * 2));
    else { ctx.lineTo(mx, my); ctx.lineTo(lerp(mx, x1, f * 2 - 1), lerp(my, y1, f * 2 - 1)); }
  }
  ctx.stroke();
  let cnt = 0;
  for (let k = 1; k <= 6; k++) {
    const tk = k <= 3 ? -1 : 0.25 + (k - 3) * 0.55 - 0.3;
    const sk = clamp(SPR(t, tk, SPRING.bouncy)); if (sk > 0.5) cnt++;
    withAlpha(ctx, dim, () => slTag(ctx, STREAK[k][0], STREAK[k][1] + 50, sk));
  }
  return cnt;
}
function sceneA(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const cnt = streak(ctx, t);
  bigPill(ctx, `SL HIT × ${cnt}`, W / 2, 1300, 1 + 0.12 * Math.max(0, 1 - (t % 0.55) * 4) * (t < 1.9 ? 1 : 0), C.red, C.fg, 56, -0.04);
  stack(ctx, t, -1, 'തുടർച്ചയായി', 'SL hit ആകുന്നുണ്ടോ?', C.red);
}
// ---------------------------------------------------------------- B: stop, take a break
function sceneB(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  withAlpha(ctx, 0.22, () => streak(ctx, 3));
  const k = clamp(SPR(t, T.stop - 0.05, SPRING.bouncy)), cx = W / 2, cy = 960;
  if (k > 0) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 210, 0, M.TAU); ctx.fillStyle = C.card; ctx.fill();
    ctx.lineWidth = 16; ctx.strokeStyle = C.dim; ctx.stroke();
    const r = E.inOutSine(prog(t, T.brk, T.brk + 1.0));
    if (r > 0) { ctx.strokeStyle = C.green; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 210, -Math.PI / 2, -Math.PI / 2 + M.TAU * r); ctx.stroke(); ctx.lineCap = 'butt'; }
    ctx.fillStyle = C.fg; rrect(ctx, -75, -95, 50, 190, 14); ctx.fill(); rrect(ctx, 25, -95, 50, 190, 14); ctx.fill();
    ctx.restore();
  }
  bigPill(ctx, 'TAKE A BREAK', W / 2, 1290, clamp(SPR(t, T.brk + 0.1, SPRING.bouncy)), C.green, C.bg, 56);
  swap(ctx, t, T.sB + 0.1, ['ഒന്ന് നിർത്തൂ.', '', C.fg], T.brk - 0.1, ['ഒന്ന് നിർത്തൂ.', 'ഒരു break എടുക്കൂ', C.green]);
}
// ---------------------------------------------------------------- C: backtest the strategy
function sceneC(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const { px, py } = chart(ctx, PRICE, 22, { lo: LO, hi: HI, win: WIN, lead: 1, alpha: 0.85 });
  const cp = E.inOutSine(prog(t, T.bt - 0.4, T.sD - 0.35)), cx = lerp(px(0) - 20, px(21) + 20, cp);
  if (cp > 0) { ctx.strokeStyle = C.acc; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, 650); ctx.lineTo(cx, 1250); ctx.stroke();
    ctx.fillStyle = withA(C.bg, 0.55); ctx.fillRect(cx, 640, W - cx, 630); }
  let win = 0, loss = 0;
  TRADES.forEach(([i, ok]) => {
    if (cx < px(i)) return; ok ? win++ : loss++;
    const tt = T.bt - 0.4 + (T.sD - 0.35 - T.bt + 0.4) * (px(i) - px(0) + 20) / (px(21) - px(0) + 40), y = py(PRICE[i][1]) - 55;
    if (ok) checkMark(ctx, px(i), y, 46, E.outCubic(prog(t, tt, tt + 0.25)), C.green); else crossMark(ctx, px(i), y, 40, E.outCubic(prog(t, tt, tt + 0.25)), C.red);
  });
  pillAt(ctx, 'BACKTEST', 70, 690, C.acc, clamp(SPR(t, T.sC + 0.2, SPRING.bouncy)), 40, C.bg, 'left');
  const tk = clamp(SPR(t, T.bt, SPRING.bouncy));
  pillAt(ctx, `WIN ${win}`, W / 2 - 30, 1310, C.green, tk, 48, C.bg, 'right');
  pillAt(ctx, `LOSS ${loss}`, W / 2 + 30, 1310, C.red, tk, 48, C.fg, 'left');
  stack(ctx, t, T.sC + 0.1, 'നിങ്ങളുടെ strategy', 'backtest ചെയ്യൂ');
}
// ---------------------------------------------------------------- D: the journal shows what's going wrong
const ROWS = [['Rules follow ചെയ്തു', false], ['Entry നേരത്തെ', true], ['SL line-ൽ തന്നെ', false], ['Revenge trade', false], ['Entry നേരത്തെ', true]];
function sceneD(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const ck = clamp(SPR(t, T.sD + 0.05, SPRING.snappy)); if (ck <= 0) return;
  withAlpha(ctx, ck, () => {
    const y0 = 650 + (1 - ck) * 60;
    rrect(ctx, 70, y0, W - 140, 600, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, 'TRADE JOURNAL', 110, y0 + 62, font(38, 900, DISPLAY), C.acc, 'left');
    ROWS.forEach(([note, bad], r) => {
      const rk = clamp(SPR(t, T.sD + 0.25 + r * 0.14, SPRING.snappy)); if (rk <= 0) return;
      const y = y0 + 150 + r * 95;
      withAlpha(ctx, rk, () => {
        text(ctx, `#${r + 1}`, 110, y + 14, font(36, 800, UI), C.muted, 'left');
        pillAt(ctx, 'SL', 190, y, C.red, 1, 32, C.fg, 'left');
        text(ctx, note, 300, y + 14, font(40, 800, UI), C.fg, 'left');
        const hk = E.outCubic(prog(t, T.wrong + (r === 4 ? 0.2 : 0), T.wrong + 0.4 + (r === 4 ? 0.2 : 0)));
        if (bad && hk > 0) { ctx.strokeStyle = C.acc; ctx.lineWidth = 6; rrect(ctx, 95, y - 42, (W - 230) * hk, 84, 16); ctx.stroke(); }
      });
    });
  });
  bigPill(ctx, 'ഒരേ തെറ്റ് വീണ്ടും!', W / 2, 1310, clamp(SPR(t, T.jr, SPRING.bouncy)), C.acc, C.bg, 50, -0.03);
  stack(ctx, t, T.sD + 0.1, 'എവിടെയാണ് തെറ്റുന്നത്?', 'Journal-ൽ നോക്കൂ');
}
// ---------------------------------------------------------------- E: loss is part of it, but don't chase it
function sceneE(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.6);
  const dim = 1 - 0.65 * prog(t, T.but - 0.2, T.but + 0.2);
  const n = (EQ.length - 1) * E.inOutSine(prog(t, T.sE + 0.1, T.part + 0.3));
  const P = (k) => [110 + k * (W - 220) / (EQ.length - 1), 1080 - EQ[k] / 4.4 * 400];
  withAlpha(ctx, dim, () => {
    ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let k = 0; k < EQ.length - 1 && k < n; k++) {
      const f = clamp(n - k), [x0, y0] = P(k), [x1, y1] = P(k + 1);
      ctx.strokeStyle = EQ[k + 1] >= EQ[k] ? C.green : C.red; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, f), lerp(y0, y1, f)); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    pillAt(ctx, 'Loss ഉണ്ടായിട്ടും മുന്നോട്ട്', W / 2, 1180, C.green, clamp(SPR(t, T.part, SPRING.bouncy)), 44, C.bg, 'center');
  });
  const rk = clamp(SPR(t, T.chase - 0.1, SPRING.bouncy));
  bigPill(ctx, 'REVENGE TRADE', W / 2, 880, rk, C.red, C.fg, 70, -0.04);
  const xk = E.outCubic(prog(t, T.no, T.no + 0.35));
  if (xk > 0) crossMark(ctx, W / 2, 880, 260, xk, C.fg);
  swap(ctx, t, T.sE + 0.1, ['Loss trading-ന്റെ', 'ഭാഗമാണ്', C.green], T.but, ['പക്ഷേ loss-ന് പിന്നാലെ', 'ഓടരുത്', C.red]);
}
// ---------------------------------------------------------------- G: risk only what you can afford to lose
function sceneG(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const x0 = 100, x1 = W - 100, y = 820, h = 130;
  const bk = clamp(SPR(t, T.sG + 0.15, SPRING.snappy));
  withAlpha(ctx, bk, () => {
    text(ctx, 'CAPITAL', x0, y - 24, font(40, 900, DISPLAY), C.fg, 'left');
    rrect(ctx, x0, y, (x1 - x0) * bk, h, 22); ctx.fillStyle = withA(C.green, 0.85); ctx.fill();
  });
  const r = E.outCubic(prog(t, T.risk - 0.2, T.risk + 0.4)), rw = 110 * r;
  if (r > 0) {
    ctx.save(); rrect(ctx, x0, y, x1 - x0, h, 22); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(x1 - rw, y, rw, h); ctx.restore();
    ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x1 - 55, y + h + 10); ctx.lineTo(x1 - 55, y + h + 70); ctx.stroke();
    pillAt(ctx, 'ഒരു trade-ലെ SL', x1 - 20, y + h + 110, C.red, r, 42, C.fg, 'right');
  }
  const ok = clamp(SPR(t, T.ok, SPRING.bouncy));
  if (ok > 0) { bigPill(ctx, 'ഇത് പോയാലും OK', W / 2, 1220, ok, C.green, C.bg, 56); }
  stack(ctx, t, T.sG + 0.1, 'SL: നഷ്ടപ്പെടുത്താൻ', 'പറ്റുന്ന തുക മാത്രം', C.acc);
}
// ---------------------------------------------------------------- H: a total loss limit for the day
function sceneH(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const x0 = 100, x1 = W - 100, y = 820, h = 130, seg = (x1 - x0) / 3;
  const bk = clamp(SPR(t, T.sH + 0.15, SPRING.snappy));
  withAlpha(ctx, bk, () => {
    text(ctx, "TODAY'S LOSS", x0, y - 24, font(40, 900, DISPLAY), C.fg, 'left');
    rrect(ctx, x0, y, x1 - x0, h, 22); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 4; ctx.stroke();
  });
  const lk = E.outCubic(prog(t, T.lim - 0.2, T.lim + 0.3));
  if (lk > 0) { ctx.strokeStyle = C.acc; ctx.lineWidth = 7; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(x1, y - 30); ctx.lineTo(x1, lerp(y - 30, y + h + 30, lk)); ctx.stroke(); ctx.setLineDash([]);
    pillAt(ctx, 'DAILY LIMIT', x1, y - 70, C.acc, lk, 36, C.bg, 'right'); }
  const ts = [T.sH + 0.5, T.lim + 0.35, T.hit];
  ts.forEach((t0, k) => {
    const f = E.outCubic(prog(t, t0, t0 + 0.35)); if (f <= 0) return;
    ctx.save(); rrect(ctx, x0, y, x1 - x0, h, 22); ctx.clip();
    ctx.fillStyle = C.red; ctx.fillRect(x0 + k * seg + 4, y + 4, (seg - 8) * f, h - 8); ctx.restore();
    slTag(ctx, x0 + (k + 0.5) * seg, y + h / 2, clamp(SPR(t, t0 + 0.1, SPRING.bouncy)), C.bg);
  });
  const qk = clamp(SPR(t, T.quit - 0.05, SPRING.bouncy));
  bigPill(ctx, 'ഇന്നത്തേക്ക് STOP', W / 2, 1180, qk, C.red, C.fg, 70, -0.05);
  swap(ctx, t, T.sH + 0.1, ['ഒരു ദിവസത്തെ', 'total loss limit വെക്കൂ'], T.hit - 0.1, ['Limit എത്തിയാൽ', 'അന്ന് trading നിർത്തൂ', C.red]);
}
// ---------------------------------------------------------------- F: mention a friend + save / follow
function sceneF(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  stack(ctx, t, T.sF + 0.1, 'തുടർച്ചയായി SL hit ആകുന്ന', 'ഒരു friend ഉണ്ടോ?');
  const ck = clamp(SPR(t, T.sF + 0.5, SPRING.snappy));
  if (ck > 0) withAlpha(ctx, ck, () => {
    const y0 = 700 + (1 - ck) * 50;
    rrect(ctx, 80, y0, W - 160, 230, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.stroke();
    dot(ctx, 170, y0 + 115, 52, C.dim);
    text(ctx, '@', 170, y0 + 135, font(56, 900, DISPLAY), C.fg, 'center');
    const s = '@your_friend', nch = Math.floor(s.length * clamp(prog(t, T.fr - 0.3, T.fr + 0.5)));
    text(ctx, s.slice(0, nch), 260, y0 + 100, font(54, 900, DISPLAY), C.acc, 'left');
    if (Math.floor(t * 2.5) % 2 === 0) { ctx.fillStyle = C.fg; ctx.fillRect(260 + textW(ctx, s.slice(0, nch), font(54, 900, DISPLAY)) + 6, y0 + 52, 5, 60); }
    withAlpha(ctx, clamp(prog(t, T.fr + 0.4, T.fr + 0.7)), () => text(ctx, 'ഇത് നിനക്കുള്ളതാണ്', 260, y0 + 175, font(40, 800, UI), C.fg, 'left'));
  });
  const c = SPR(t, T.cm - 0.1, SPRING.bouncy);
  if (c > 0) {
    const f = font(46, 800, UI), s = 'Comment-ൽ mention ചെയ്യൂ', w = textW(ctx, s, f) + 140;
    ctx.save(); ctx.translate(W / 2, 1040); ctx.scale(c, c);
    rrect(ctx, -w / 2, -44, w, 88, 44); ctx.fillStyle = C.acc; ctx.fill();
    bubble(ctx, -w / 2 + 64, -2, 54, C.bg); text(ctx, s, -w / 2 + 116, 16, f, C.bg, 'left'); ctx.restore();
  }
  const sv = SPR(t, DUR - 2.3, SPRING.bouncy);
  if (sv > 0) { ctx.save(); ctx.translate(W / 2 - 200, 1260); ctx.scale(sv, sv);
    bookmark(ctx, -110, -20, 56, C.acc); text(ctx, 'Save', 10, 6, font(66, 900, DISPLAY), C.fg, 'center'); ctx.restore(); }
  const fk = SPR(t, DUR - 1.9, SPRING.bouncy);
  withAlpha(ctx, clamp(fk), () => text(ctx, 'Follow', W / 2 + 170, 1266 + (1 - fk) * 20, font(66, 900, DISPLAY), C.acc, 'center'));
}
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneA], [T.sB, sceneB], [T.sC, sceneC], [T.sD, sceneD], [T.sE, sceneE], [T.sG, sceneG], [T.sH, sceneH], [T.sF, sceneF]]);
}
runFilm(scene, (h) => {
  h(0.02, 'open', 'whoosh', { len: 0.3 });
  for (let k = 4; k <= 6; k++) h(0.25 + (k - 3) * 0.55 - 0.3, 'sl ' + k, 'thud');
  h(T.sB, 'stop', 'whoosh', { len: 0.35 });
  h(T.stop, 'pause', 'impact');
  h(T.brk, 'break', 'swell');
  h(T.sC, 'backtest', 'whoosh', { len: 0.35 });
  h(T.bt, 'replay', 'riser');
  h(T.sD, 'journal', 'whoosh', { len: 0.35 });
  h(T.wrong, 'mistake', 'pop', { pitch: 'E5' });
  h(T.jr, 'same', 'bell', { pitch: 'A5' });
  h(T.sE, 'equity', 'whoosh', { len: 0.35 });
  h(T.chase, 'revenge', 'impact');
  h(T.no, 'no', 'thud');
  h(T.sG, 'risk', 'whoosh', { len: 0.35 });
  h(T.risk, 'slice', 'pop', { pitch: 'C5' });
  h(T.ok, 'ok', 'bell', { pitch: 'E6' });
  h(T.sH, 'daily', 'whoosh', { len: 0.35 });
  h(T.sH + 0.5, 'loss1', 'thud');
  h(T.lim + 0.35, 'loss2', 'thud');
  h(T.hit, 'loss3', 'thud');
  h(T.quit, 'STOP', 'impact');
  h(T.sF, 'friend', 'whoosh', { len: 0.35 });
  h(T.fr, 'type', 'tick');
  h(T.cm, 'comment', 'boing');
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
