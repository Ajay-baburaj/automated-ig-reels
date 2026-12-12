// Levels Masterclass Part 10: Confluence for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666748, OFF = -0.00079, DUR = 34.2;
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
// An uptrend: old resistance at ₹100 broke, price is pulling back to where the rising trendline, the ₹100 zone and the round number meet (C).
const CL = [96.4, 97.3, 98.4, 99.5, 99.9, 98.9, 98.2, 99.3, 100.6, 101.7, 102.9, 103.8, 103.1, 102.2, 101.4, 100.8, 100.5, 101.3, 102.4];
const OV = { 3: { h: 100.25 }, 4: { h: 100.3 }, 6: { l: 97.55 }, 11: { h: 104.1 }, 16: { l: 100.1 }, 17: { o: 100.5, l: 99.85 } };
const PRICE = series(CL, 95.9, OV, 131);
const TL = { i0: 0, p0: 96.0, k: 0.25 }, Z = { top: 100.35, bot: 99.7 }, ZA = { top: 104.25, bot: 103.75 };
const LO = 95.2, HI = 105.6, WIN = 20, EXIT = 99.15;
const SPOT = { A: [11, 104.0], B: [6, 97.5], C: [16.6, 100.15] };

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
// ------------------------------------------------------------------ Part 10: confluence
const T = {
  a: WT(6), b: WT(7), c: WT(9), mind: WT(10),
  sV: WT(13) - 0.2, conf: WT(19),
  sL: WT(20) - 0.2, z: WT(21), tl: WT(24), rn: WT(26),
  sW: WT(28) - 0.2, r1: WT(29), r2: WT(30), r3: WT(31), sure: WT(35),
  sK: WT(39) - 0.2, wait: WT(41), wrong: WT(42), exit: WT(44),
  sA: WT(47) - 0.2, ans: WT(48), all: WT(49),
  end: WT(52) - 0.2,
};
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
function rnLine(ctx, py, a) {
  withAlpha(ctx, a, () => { ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(0, py(100)); ctx.lineTo(W, py(100)); ctx.stroke(); ctx.setLineDash([]); });
}
// the full chart with every tool drawn (opacities per tool)
function full(ctx, data, vis, aZ = 1, aT = 1, aR = 1, aA = 1) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, data, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  if (aA > 0) band(ctx, r.py, ZA.top, ZA.bot, C.muted, aA);
  if (aZ > 0) band(ctx, r.py, Z.top, Z.bot, C.green, aZ);
  if (aR > 0) rnLine(ctx, r.py, aR);
  if (aT > 0) sline(ctx, r.px, r.py, TL, 0, 19.5, aT, C.acc, 6);
  return r;
}
function letters(ctx, t, px, py, kA, kB, kC, dimAB = 1) {
  withAlpha(ctx, dimAB, () => { chipL(ctx, 'A', px(SPOT.A[0]), py(SPOT.A[1]) - 70, C.fg, kA, 50); chipL(ctx, 'B', px(SPOT.B[0]), py(SPOT.B[1]) + 75, C.fg, kB, 50); });
  chipL(ctx, 'C', px(SPOT.C[0]), py(SPOT.C[1]) + 80, dimAB < 1 ? C.green : C.fg, kC, 50);
}
// ---------------------------------------------------------------- hook: which zone is strongest?
function sceneHook(ctx, t) {
  const { px, py } = full(ctx, PRICE, 17);
  letters(ctx, t, px, py, clamp(SPR(t, T.a - 0.05, SPRING.bouncy)), clamp(SPR(t, T.b - 0.05, SPRING.bouncy)), clamp(SPR(t, T.c - 0.05, SPRING.bouncy)));
  stack(ctx, t, -1, 'ഏറ്റവും strong zone ഏത്?', 'A, B അതോ C?');
  recall(ctx, t, 'Part 9: trendline break');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
}
// ---------------------------------------------------------------- what confluence is
function sceneVenn(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const cx = W / 2, cy = 930, R = 190;
  [[-120, -80, C.green, 'Zone', -1], [120, -80, C.acc, 'Trendline', 1], [0, 120, C.fg, '₹100', 0]].forEach(([dx, dy, col, lab, side], j) => {
    const k = clamp(SPR(t, T.sV + 0.25 + j * 0.35, SPRING.snappy)); if (k <= 0) return;
    const x = cx + dx * k, y = cy + dy * k;
    ctx.beginPath(); ctx.arc(x, y, R * k, 0, M.TAU); ctx.fillStyle = withA(col, 0.16); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke();
    const lx = x + side * 120, ly = dy < 0 ? y - 110 : y + 140;
    withAlpha(ctx, k, () => text(ctx, lab, lx, ly, font(46, 900, DISPLAY), col, 'center'));
  });
  bigPill(ctx, 'CONFLUENCE', cx, cy - 10, clamp(SPR(t, T.conf, SPRING.bouncy)), C.acc, C.bg, 48, -0.04);
  stack(ctx, t, T.sV + 0.1, 'ഒരേ സ്ഥലത്ത്', 'പല കാരണങ്ങൾ');
}
// ---------------------------------------------------------------- the checklist, drawn tool by tool
function sceneList(ctx, t) {
  const pz = E.outCubic(prog(t, T.z - 0.3, T.z + 0.2)), pt = E.inOutCubic(prog(t, T.tl - 0.4, T.tl + 0.5)), pr = E.outCubic(prog(t, T.rn - 0.3, T.rn + 0.2));
  const { px, py } = full(ctx, PRICE, 17, pz, pt, pr, 0);
  chipL(ctx, '1', 110, py(Z.top) - 50, C.green, clamp(SPR(t, T.z, SPRING.bouncy)), 40);
  pillAt(ctx, 'Horizontal zone', 160, py(Z.top) - 50, C.green, clamp(SPR(t, T.z + 0.1, SPRING.bouncy)), 34, C.bg, 'left');
  chipL(ctx, '2', px(3), py(TL.p0 + 3 * TL.k) + 60, C.acc, clamp(SPR(t, T.tl, SPRING.bouncy)), 40);
  pillAt(ctx, 'Trendline', px(3) + 50, py(TL.p0 + 3 * TL.k) + 60, C.acc, clamp(SPR(t, T.tl + 0.1, SPRING.bouncy)), 34, C.bg, 'left');
  chipL(ctx, '3', px(9.6), py(100) + 50, C.fg, clamp(SPR(t, T.rn, SPRING.bouncy)), 40);
  pillAt(ctx, '₹100', px(9.6) + 50, py(100) + 50, C.fg, clamp(SPR(t, T.rn + 0.1, SPRING.bouncy)), 34, C.bg, 'left');
  ringAt(ctx, px(SPOT.C[0]), py(SPOT.C[1]), t, T.rn + 0.4, C.acc);
  stack(ctx, t, T.sL + 0.1, 'Confluence', 'checklist');
}
// ---------------------------------------------------------------- each tool must measure something different; it's a hint, not proof
const TOOLS = [['Horizontal zone', 'പഴയ reaction', C.green], ['Trendline', 'Trend-ന്റെ ദിശ', C.acc], ['₹100', 'എല്ലാവരും കാണുന്ന number', C.fg]];
function sceneWarn(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  TOOLS.forEach(([a, b, col], r) => {
    const k = clamp(SPR(t, [T.r1, T.r2, T.r3][r] - 0.4, SPRING.snappy)); if (k <= 0) return;
    const y = 690 + r * 175 + (1 - k) * 40;
    withAlpha(ctx, k, () => {
      rrect(ctx, 80, y, W - 160, 145, 24); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      chipL(ctx, String(r + 1), 160, y + 72, col, 1, 40);
      text(ctx, a, 230, y + 62, font(44, 900, DISPLAY), col, 'left');
      text(ctx, b, 230, y + 112, font(36, 700, UI), C.fg, 'left');
    });
  });
  bigPill(ctx, 'ഉറപ്പല്ല · സൂചന മാത്രം', W / 2, 1290, clamp(SPR(t, T.sure, SPRING.bouncy)), C.red, C.fg, 52, -0.03);
  stack(ctx, t, T.sW + 0.1, 'ഓരോ tool-ഉം', 'വേറെ കാര്യം നോക്കണം');
}
// ---------------------------------------------------------------- wait for the close; know your exit
function sceneClose(ctx, t) {
  const vis = 17 + E.inOutSine(prog(t, T.sK + 0.2, T.wait + 0.1)) + E.outCubic(prog(t, T.wait + 0.4, T.wait + 0.9));
  const { px, py } = full(ctx, PRICE, vis, 1, 1, 0.6, 0);
  const ck = clamp(SPR(t, T.wait, SPRING.bouncy));
  pillAt(ctx, 'Close zone-ന് മുകളിൽ', px(17) + 30, py(98.2), C.green, ck, 36, C.bg, 'right');
  const ek = E.outCubic(prog(t, T.exit - 0.3, T.exit + 0.3));
  if (ek > 0) { hline(ctx, py(EXIT), C.red, 6, 1, ek, [22, 14]); pillAt(ctx, 'തെറ്റിയാൽ EXIT', 70, py(EXIT) + 46, C.red, clamp(SPR(t, T.exit, SPRING.bouncy)), 36, C.fg, 'left'); }
  pillAt(ctx, 'ഉദാഹരണം മാത്രം', W / 2, 1335, C.card, clamp(SPR(t, T.exit + 0.3, SPRING.bouncy)), 34, C.muted, 'center');
  swap(ctx, t, T.sK + 0.1, ['Candle close', 'കാത്തിരിക്കൂ'], T.wrong, ['തെറ്റിയാൽ', 'എവിടെ exit?', C.red]);
}
// ---------------------------------------------------------------- answer: C
function sceneAns(ctx, t) {
  const d = clamp(1 - 0.7 * prog(t, T.ans - 0.2, T.ans + 0.2));
  const { px, py } = full(ctx, PRICE, 17, 1, 1, 1, d);
  letters(ctx, t, px, py, 1, 1, 1, d);
  ringAt(ctx, px(SPOT.C[0]), py(SPOT.C[1]), t, T.ans, C.green);
  [['ZONE', C.green], ['TRENDLINE', C.acc], ['₹100', C.fg]].forEach(([s, col], j) => {
    const k = clamp(SPR(t, T.all + j * 0.18, SPRING.bouncy)), x = W / 2 + (j - 1) * 320, y = 1320;
    pillAt(ctx, s, x + 22, y, col, k, 40, C.bg, 'center');
    badge(ctx, x + 22 - textW(ctx, s, font(40, 800, UI)) / 2 - 52, y - 2, 28, k, C.green, (c) => checkMark(c, 0, 0, 26, 1, C.bg));
  });
  stack(ctx, t, T.sA + 0.1, 'ഉത്തരം: C', 'മൂന്നും ഒരേ സ്ഥലത്ത്', C.green);
}
// teaser: final exam, three frozen charts with a question mark
function teaser(ctx, x0, y0, w, h, t) {
  const pw3 = (w - 40) / 3;
  [[[101, 100.4, 99.8, 99.4, 99.9], 7], [[99.5, 100.1, 100.6, 100.9, 101.3], 8], [[100.8, 100.2, 99.9, 99.3, 98.9], 9]].forEach(([cl, seed], j) => {
    const x = x0 + j * (pw3 + 20);
    miniCandles(ctx, series(cl, 101.2, {}, 140 + seed), x, y0, pw3, h - 40, 98, 102.5, 5);
    ctx.fillStyle = withA(C.acc, 0.25); ctx.fillRect(x, y0 + (h - 40) * 0.55, pw3, 26);
    const k = clamp(SPR(t, WT(60) + j * 0.15, SPRING.bouncy));
    if (k > 0) chipL(ctx, '?', x + pw3 / 2, y0 + 40, C.acc, k, 40);
  });
}
const END = { part: 10, cut: T.end, tQ: WT(52), tC: WT(57), tTeaser: WT(59), tStamp: WT(61), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ confluence-ന്', 'എന്ത് നോക്കും, എന്തുകൊണ്ട്?'], teaserTitle: 'Final exam: bounce, break, fakeout?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.sV, sceneVenn], [T.sL, sceneList], [T.sW, sceneWarn], [T.sK, sceneClose], [T.sA, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.a, 'A', 'pop', { pitch: 'C5' });
  h(T.b, 'B', 'pop', { pitch: 'E5' });
  h(T.c, 'C', 'pop', { pitch: 'G5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sV, 'venn', 'whoosh', { len: 0.4 });
  for (let j = 0; j < 3; j++) h(T.sV + 0.25 + j * 0.35, 'circle ' + j, 'tick');
  h(T.conf, 'CONFLUENCE', 'impact');
  h(T.sL, 'list', 'whoosh', { len: 0.4 });
  h(T.z, '1 zone', 'pop', { pitch: 'C5' });
  h(T.tl, '2 trendline', 'pop', { pitch: 'E5' });
  h(T.rn, '3 round', 'pop', { pitch: 'G5' });
  h(T.sW, 'warn', 'whoosh', { len: 0.4 });
  h(T.sure, 'not proof', 'thud');
  h(T.sK, 'close', 'whoosh', { len: 0.4 });
  h(T.wait, 'close above', 'bell', { pitch: 'E6' });
  h(T.exit, 'exit', 'thud');
  h(T.sA, 'answer', 'riser');
  h(T.ans, 'C', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(57), 'comment', 'boing');
  h(WT(59), 'teaser', 'riser');
  h(WT(61), 'PART 11', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
