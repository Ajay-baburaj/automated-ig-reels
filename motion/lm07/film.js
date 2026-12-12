// Levels Masterclass Part 7: stop hunts (Malayalam) for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666728, OFF = -0.00027, DUR = 36.7;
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
// A range sitting on a support zone just above a round ₹100. Candle 13 spikes through the stops under it, then closes back inside.
const CL = [103.4, 102.4, 101.4, 100.9, 101.8, 102.7, 102.0, 101.2, 100.8, 101.6, 102.3, 101.7, 101.0, 100.5, 101.6, 102.4, 103.0];
const OV = { 3: { l: 100.15 }, 8: { l: 100.1 }, 12: { l: 100.4 }, 13: { o: 101.0, h: 101.1, l: 99.15 } };
const PRICE = series(CL, 104.0, OV, 51);
const PRE = PRICE.map((c, i) => i === 13 ? [101.0, 101.1, 99.25, 99.35] : c);
const ZR = { top: 100.6, bot: 100.05 }, LO = 98.6, HI = 104.0, WIN = 17;
// stop orders clustered just under the zone / round number (positions are illustrative)
const STOPS = Array.from({ length: 14 }, (_, k) => [7.4 + (k % 7) * 1.3 + (Math.floor(k / 7) ? 0.65 : 0), 99.82 - Math.floor(k / 7) * 0.4]);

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
// ------------------------------------------------------------------ Part 7: stop hunt / liquidity sweep
const T = {
  q: WT(0), hunt: WT(3), mind: WT(7),
  sC: WT(10) - 0.2, stops: WT(15), round: WT(20),
  sT: WT(22) - 0.2, trig: WT(28), spike: WT(31),
  sO: WT(33) - 0.2, rev: WT(35), cont: WT(37), both: WT(41),
  sL: WT(43) - 0.2, same: WT(46), no: WT(49),
  sA: WT(50) - 0.2, wick: WT(51), close: WT(54), sweep: WT(58),
  end: WT(60) - 0.2,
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
  rrect(ctx, -32, -21, 64, 42, 10); ctx.fillStyle = col; ctx.fill();
  text(ctx, 'SL', 0, 11, font(30, 900, DISPLAY), C.fg, 'center'); ctx.restore();
}
// shared chart: data, how many candles, how far candle 13's live price has fallen
function base(ctx, t, data, vis, dim13 = 1) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, data.slice(0, 13), Math.min(vis, 13), { lo: LO, hi: HI, win: WIN, lead: 1 });
  if (vis > 13) withAlpha(ctx, dim13, () => chart(ctx, data.slice(0, Math.ceil(vis)).map((c, i) => i < 13 ? [c[3], c[3], c[3], c[3]] : c), vis, { lo: LO, hi: HI, win: WIN, lead: 1, alpha: 1 }));
  band(ctx, r.py, ZR.top, ZR.bot, C.green, 1);
  text(ctx, 'SUPPORT', 70, r.py(ZR.top) - 14, font(30, 800, UI), C.green, 'left');
  return r;
}
function sceneHook(ctx, t) {
  base(ctx, t, PRE, 13.0 + E.outCubic(prog(t, 0.9, 1.9)) * 1.0 + 13 * 0 + Math.min(0, 0) - (t < 0.9 ? 13 - 13 * E.outCubic(prog(t, 0, 0.9)) : 0));
  stack(ctx, t, T.q, 'Support break ആയോ?', 'അതോ stop hunt?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
}
function sceneCluster(ctx, t) {
  const { px, py } = base(ctx, t, PRE, 13);
  stack(ctx, t, T.sC + 0.1, 'എല്ലാവരും കാണുന്ന level', 'താഴെ stops കൂട്ടമായി', C.red);
  STOPS.forEach(([i, p], k) => slTag(ctx, px(i), py(p), clamp(SPR(t, T.stops + k * 0.12, SPRING.bouncy))));
  const rk = E.inOutCubic(prog(t, T.round - 0.2, T.round + 0.5));
  if (rk > 0) { ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(0, py(100)); ctx.lineTo(W * rk, py(100)); ctx.stroke(); ctx.setLineDash([]);
    pillAt(ctx, '₹100 round number', 70, py(99.1), C.fg, clamp(SPR(t, T.round, SPRING.bouncy)), 34, C.bg, 'left'); }
  withAlpha(ctx, clamp(prog(t, T.stops + 1, T.stops + 1.5)), () => centerText(ctx, 'Research: Osler, Federal Reserve Bank of New York', 1335, font(30, 700, UI), C.muted));
}
function sceneTrigger(ctx, t) {
  const p = E.inOutSine(prog(t, T.trig - 0.6, T.spike + 0.2));
  const live = lerp(100.9, 99.25, p);
  const data = PRICE.map((c, i) => i === 13 ? [101.0, 101.1, Math.min(100.9, live), live] : c);
  const { px, py } = base(ctx, t, data, 14);
  stack(ctx, t, T.sT + 0.1, 'Price എത്തുമ്പോൾ', 'Orders trigger ആകും', C.acc);
  STOPS.forEach(([i, q], k) => {
    const hit = live <= q; const th = T.trig - 0.6 + (T.spike + 0.8 - T.trig) * clamp((100.9 - q) / 1.65);
    if (!hit) slTag(ctx, px(i), py(q), 1);
    else { ringAt(ctx, px(i), py(q), t, th, C.red); }
  });
  const sk = clamp(SPR(t, T.spike, SPRING.bouncy));
  if (sk > 0) { arrowV(ctx, px(13) + 70, py(100.6), py(99.3), C.bg, sk, 15); arrowV(ctx, px(13) + 70, py(100.6), py(99.3), C.red, sk, 9);
    pillAt(ctx, 'SPIKE', px(13) + 110, py(99.2), C.red, sk, 40, C.fg, 'left'); }
}
// two possible endings, side by side
const REV = series([101.0, 100.6, 99.5, 100.8, 101.9, 102.8], 101.4, { 2: { l: 98.9 } }, 61);
const CON = series([101.0, 100.6, 99.5, 98.6, 97.9, 97.2], 101.4, { 2: { l: 98.9 } }, 61);
function sceneOutcomes(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  stack(ctx, t, T.sO + 0.1, 'Spike-ന് ശേഷം', 'രണ്ട് വഴി', C.acc);
  [[60, REV, T.rev, 'തിരിച്ചു വരാം', C.green], [560, CON, T.cont, 'അതേ ദിശയിൽ തുടരാം', C.red]].forEach(([x0, d, t0, lab, col]) => {
    const k = clamp(SPR(t, t0 - 0.3, SPRING.snappy)); if (k <= 0) return;
    withAlpha(ctx, k, () => {
      rrect(ctx, x0, 660, 460, 560, 24); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      const py = (q) => 700 + 380 - (q - 96.8) / 6.6 * 380;
      ctx.fillStyle = withA(C.green, 0.2); ctx.fillRect(x0, py(100.6), 460, py(100.05) - py(100.6));
      miniCandles(ctx, d, x0 + 30, 700, 400, 380, 96.8, 103.4, 2 + 4 * E.outCubic(prog(t, t0, t0 + 0.9)));
      text(ctx, lab, x0 + 230, 1170, font(lab.length > 14 ? 34 : 44, 900, DISPLAY), col, 'center');
    });
  });
  pillAt(ctx, 'രണ്ടും നടക്കും', W / 2, 1335, C.acc, clamp(SPR(t, T.both, SPRING.bouncy)), 48, C.bg, 'center');
}
function sceneLesson(ctx, t) {
  const { px, py } = base(ctx, t, PRE, 13);
  stack(ctx, t, T.sL + 0.1, 'അതുകൊണ്ട്', 'Obvious സ്ഥലത്ത് SL വേണ്ട', C.acc);
  STOPS.forEach(([i, p]) => slTag(ctx, px(i), py(p), 1, withA(C.red, 0.6)));
  const k = E.outCubic(prog(t, T.no, T.no + 0.4));
  if (k > 0) { const y = py(99.85); ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(px(7.8), y); ctx.lineTo(lerp(px(7.8), px(16), k), y); ctx.stroke();
    pillAt(ctx, 'എല്ലാവരുടെയും SL ഇവിടെ', W / 2, 1335, C.red, clamp(SPR(t, T.same, SPRING.bouncy)), 40, C.fg, 'center'); }
  else pillAt(ctx, 'എല്ലാവരുടെയും SL ഇവിടെ', W / 2, 1335, C.red, clamp(SPR(t, T.same, SPRING.bouncy)), 40, C.fg, 'center');
}
function sceneAns(ctx, t) {
  const pc = E.outCubic(prog(t, T.close - 0.3, T.close + 0.5));
  const data = PRICE.map((c, i) => i === 13 ? [101.0, 101.1, 99.15, lerp(99.35, c[3], pc)] : c);
  const vis = 14 + 2 * E.outCubic(prog(t, T.sweep - 0.2, T.sweep + 0.8));
  const { px, py } = base(ctx, t, data, vis);
  stack(ctx, t, T.sA + 0.1, 'ഇവിടെ എന്ത് സംഭവിച്ചു?', '');
  ringAt(ctx, px(13), py(99.15), t, T.wick + 0.2, C.red);
  pillAt(ctx, 'Wick താഴെ', px(13) - 50, py(99.15), C.red, clamp(SPR(t, T.wick + 0.2, SPRING.bouncy)), 34, C.fg, 'right');
  pillAt(ctx, 'Close zone-ന് ഉള്ളിൽ', px(13) - 50, py(99.15) + 66, C.green, clamp(SPR(t, T.close + 0.2, SPRING.bouncy)), 34, C.bg, 'right');
  const k = clamp(SPR(t, T.sweep, SPRING.bouncy));
  if (k > 0) { ctx.save(); ctx.translate(W / 2, 1320); ctx.rotate(-0.05); ctx.scale(k, k); rrect(ctx, -200, -55, 400, 110, 18); ctx.fillStyle = C.acc; ctx.fill();
    text(ctx, 'SWEEP', 0, 25, font(72, 900, DISPLAY), C.bg, 'center'); ctx.restore(); }
}
// teaser: trendline rules
const TZ = series([100.2, 101.0, 100.4, 101.6, 102.4, 101.5, 102.6, 103.4, 102.6, 103.8, 104.5], 99.8, { 2: { l: 100.0 }, 5: { l: 101.0 }, 8: { l: 102.0 } }, 71);
function teaser(ctx, x0, y0, w, h, t) {
  const py = (q) => y0 + h - (q - 99.4) / 5.6 * h;
  const { px } = miniCandles(ctx, TZ, x0, y0, w, h, 99.4, 105, 11);
  const p = E.inOutCubic(prog(t, WT(69) - 0.1, WT(70) + 0.4));
  if (p > 0) { ctx.strokeStyle = C.acc; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px(0), py(99.6)); ctx.lineTo(lerp(px(0), px(10.5), p), lerp(py(99.6), py(99.6 + 10.5 * 0.33), p)); ctx.stroke(); }
  pillAt(ctx, 'VALID?', px(7), py(100.2), C.acc, clamp(SPR(t, WT(71), SPRING.bouncy)), 32, C.bg, 'center');
}
const END = { part: 7, cut: T.end, tQ: WT(60), tC: WT(67), tTeaser: WT(69), tStamp: WT(72), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങളുടെ SL ഇങ്ങനെ hit ആയിട്ടുണ്ടോ?', 'എന്ത് സംഭവിച്ചു?'], teaserTitle: 'Trendline pro rules…', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.sC, sceneCluster], [T.sT, sceneTrigger], [T.sO, sceneOutcomes], [T.sL, sceneLesson], [T.sA, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(1.4, 'drop', 'thud');
  h(T.hunt, 'hunt?', 'blip', { pitch: 'A4' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sC, 'cluster', 'whoosh', { len: 0.4 });
  for (let k = 0; k < 16; k += 3) h(T.stops + k * 0.12, 'sl ' + k, 'tick');
  h(T.round, 'round', 'pop', { pitch: 'E5' });
  h(T.sT, 'trigger head', 'whoosh', { len: 0.4 });
  h(T.trig, 'trigger', 'swell');
  h(T.spike, 'spike', 'impact');
  h(T.sO, 'outcomes', 'whoosh', { len: 0.4 });
  h(T.rev, 'rev', 'pop', { pitch: 'G5' });
  h(T.cont, 'cont', 'pop', { pitch: 'C5' });
  h(T.both, 'both', 'bell', { pitch: 'E6' });
  h(T.sL, 'lesson', 'whoosh', { len: 0.4 });
  h(T.no, 'cross', 'thud');
  h(T.sA, 'answer', 'riser');
  h(T.close, 'close inside', 'pop', { pitch: 'E5' });
  h(T.sweep, 'SWEEP', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(67), 'comment', 'boing');
  h(WT(69), 'teaser', 'riser');
  h(WT(72), 'PART 8', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
