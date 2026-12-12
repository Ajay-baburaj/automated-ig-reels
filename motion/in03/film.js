// Indicators Masterclass Part 3: EMA crossover for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666698, OFF = 0.0007, DUR = 40.9;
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

// ------------------------------------------------------------------ data (illustrative, generated)
function ema(d, n) { const k = 2 / (n + 1); const out = []; d.forEach((c, i) => out.push(i ? c[3] * k + out[i - 1] * (1 - k) : c[3])); return out; }
const gen = (n, f, seed) => series(Array.from({ length: n }, (_, i) => f(i)), f(0) - 0.3, {}, seed);
function crosses(a, b, from) { const r = []; for (let i = Math.max(1, from); i < a.length; i++) { const s0 = a[i - 1] - b[i - 1], s1 = a[i] - b[i]; if (s0 <= 0 && s1 > 0) r.push([1, i]); if (s0 >= 0 && s1 < 0) r.push([-1, i]); } return r; }
// sideways range: the hook freezes on an up-cross, the answer shows it failing
const PRICE = gen(118, (i) => 100 + 2.6 * Math.sin(i * 0.33) + 0.8 * Math.sin(i * 1.7) + 0.4 * Math.sin(i * 0.07), 81);
const F20 = ema(PRICE, 20), S50 = ema(PRICE, 50), XR = crosses(F20, S50, 55);
const XUP = 98, XDN = 109, RWIN = 45;
const RLO = 95.2, RHI = 104.8;
// V-shaped move: the up-cross arrives well after the low
const VD = gen(110, (i) => (i < 70 ? 112 - 0.2 * i : 98 + 0.42 * (i - 70)) + 0.9 * Math.sin(i * 0.9) + 0.5 * Math.sin(i * 2.1), 23);
const VF = ema(VD, 20), VS = ema(VD, 50), VX = 88, VLOW = 68, VWIN = 50;
const VLO = Math.min(...VD.slice(60).map((c) => c[2])) - 1, VHI = Math.max(...VD.slice(60).map((c) => c[1])) + 1.5;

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
  pillAt(ctx, s, x + 24, y, col, k, 40, good ? C.bg : C.fg, 'center');
  badge(ctx, x + 24 - textW(ctx, s, font(40, 800, DISPLAY)) / 2 - 54, y - 2, 28, k, good ? C.green : C.red,
    (c) => (good ? checkMark(c, 0, 0, 26, 1, C.bg) : crossMark(c, 0, 0, 22, 1, C.fg)));
}
// ------------------------------------------------------------------ Indicators Masterclass Part 3: the 20/50 EMA crossover
const T = {
  l20: WT(1), l50: WT(3), x: WT(5), buy: WT(8),
  s2: WT(15) - 0.2, cup: WT(20), sw2: WT(24),
  s3: WT(28) - 0.2, late: WT(30), move: WT(32),
  s4: WT(38) - 0.2, fk: WT(40), fake: WT(45),
  s5: WT(47) - 0.2, entry: WT(49), filt: WT(54),
  s6: WT(56) - 0.2, side: WT(58), xdn: WT(60), ans: WT(61),
  end: WT(63) - 0.2,
};
function range(ctx, vis, a = 1) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: RLO, hi: RHI, win: RWIN, lead: 1 });
  pline(ctx, r.px, r.py, S50, vis - 1, BLUE, 7, a, 30); pline(ctx, r.px, r.py, F20, vis - 1, C.acc, 7, a, 30);
  return r;
}
function vchart(ctx, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, VD, vis, { lo: VLO, hi: VHI, win: VWIN, lead: 1 });
  pline(ctx, r.px, r.py, VS, vis - 1, BLUE, 7, 1, 40); pline(ctx, r.px, r.py, VF, vis - 1, C.acc, 7, 1, 40);
  return r;
}
function legend(ctx, t, t1, t2, a = 'Fast · 20 EMA', b = 'Slow · 50 EMA') {
  pillAt(ctx, a, 70, 690, C.card, t1 < 0 ? 1 : pop(t, t1), 32, C.acc, 'left');
  pillAt(ctx, b, 70 + textW(ctx, a, font(32, 800, DISPLAY)) + 60, 690, C.card, t2 < 0 ? 1 : pop(t, t2), 32, BLUE, 'left');
}
// ---------------------------------------------------------------- hook: the 20 crossed above the 50. Buy?
function sceneHook(ctx, t) {
  const r = range(ctx, XUP + 1);
  legend(ctx, t, T.l20, T.l50, '20 EMA', '50 EMA');
  ringAt(ctx, r.px(XUP), r.py(F20[XUP]), t, T.x, C.green);
  pillAt(ctx, 'CROSS UP', r.px(XUP) - 20, r.py(F20[XUP]) + 80, C.green, pop(t, T.x), 34, C.bg, 'right');
  pillAt(ctx, 'BUY?', W / 2, 1300, C.green, pop(t, T.buy), 46, C.bg, 'center');
  stack(ctx, t, -1, 'ഇവിടെ buy ചെയ്താൽ', 'എന്ത് സംഭവിക്കും?');
}
// ---------------------------------------------------------------- what a crossover means
function sceneDef(ctx, t) {
  const vis = 76 + 34 * E.inOutSine(prog(t, T.s2 + 0.2, T.cup - 0.1));
  const r = vchart(ctx, vis);
  legend(ctx, t, -1, -1);
  if (vis > VX + 0.5) {
    ringAt(ctx, r.px(VX), r.py(VF[VX]), t, T.cup, C.green);
    pillAt(ctx, 'Uptrend സൂചന', r.px(VX) + 30, r.py(VF[VX]) + 70, C.green, pop(t, T.cup), 34, C.bg, 'left');
  }
  swap(ctx, t, T.s2 + 0.1, ['Fast EMA മുകളിലേക്ക്', 'cross = uptrend സൂചന', C.green], T.sw2, ['താഴേക്ക് cross', '= downtrend സൂചന', C.red]);
}
// ---------------------------------------------------------------- it comes late
function sceneLate(ctx, t) {
  const r = vchart(ctx, VD.length);
  legend(ctx, t, -1, -1);
  const xl = r.px(VLOW), xc = r.px(VX), yl = r.py(VD[VLOW][2]), yc = r.py(VD[VX][3]);
  const km = E.outCubic(prog(t, T.move - 0.3, T.move + 0.5));
  if (km > 0) {
    ctx.fillStyle = withA(C.red, 0.13 * km); ctx.fillRect(xl, 730, xc - xl, CH.y1 - 700);
    withAlpha(ctx, km, () => { hline(ctx, yl, C.fg, 3, 1, 1, [8, 8]); });
    arrowV(ctx, xc + 40, yl, yc, C.red, km, 8);
    pillAt(ctx, 'ഈ move കഴിഞ്ഞു', xc + 70, (yl + yc) / 2, C.red, pop(t, T.move + 0.3), 32, C.fg, 'left');
  }
  dot(ctx, xl, yl + 16, 11, C.fg);
  pillAt(ctx, 'Low', xl, yl + 60, C.fg, pop(t, T.s3 + 0.4), 30, C.bg, 'center');
  ringAt(ctx, xc, r.py(VF[VX]), t, T.late - 0.2, C.acc);
  dot(ctx, xc, r.py(VF[VX]), 11 * pop(t, T.late - 0.2), C.acc);
  bigPill(ctx, 'LATE', r.px(VLOW - 1), r.py(VHI - 6.5), pop(t, T.late), C.red, C.fg, 60, -0.05);
  stack(ctx, t, T.s3 + 0.1, 'Crossover', 'late ആണ്', C.red);
}
// ---------------------------------------------------------------- sideways: cross after cross
function sceneSide(ctx, t) {
  const r = range(ctx, 95);
  legend(ctx, t, -1, -1, '20 EMA', '50 EMA');
  XR.filter(([, i]) => i < 95 && i > 95 - RWIN).forEach(([d, i], j) => {
    const k = pop(t, T.fk + j * 0.35); if (k <= 0) return;
    const x = r.px(i), y = r.py(F20[i]);
    ringAt(ctx, x, y, t, T.fk + j * 0.35, C.red);
    pillAt(ctx, 'fake', x, y + (d > 0 ? 80 : -80), C.red, k, 30, C.fg, 'center');
  });
  bigPill(ctx, 'FAKE SIGNALS', W / 2, 1290, pop(t, T.fake), C.red, C.fg, 56, -0.03);
  stack(ctx, t, T.s4 + 0.1, 'Sideways market-ൽ', 'cross വീണ്ടും വീണ്ടും', C.red);
}
// ---------------------------------------------------------------- a filter, not an entry
function sceneFilter(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  [[T.entry, 'ENTRY signal', 'ഇവിടെ കയറാനുള്ള signal', false, 720], [T.filt, 'Trend FILTER', 'ഏത് ദിശയിൽ നോക്കണം', true, 980]].forEach(([t0, a, b, good, y0]) => {
    const k = clamp(SPR(t, t0 - 0.5, SPRING.snappy)); if (k <= 0) return;
    const y = y0 + (1 - k) * 40, col = good ? C.green : C.red;
    withAlpha(ctx, k, () => {
      rrect(ctx, 80, y, W - 160, 200, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = pop(t, t0) > 0.5 ? col : C.dim; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, a, 140, y + 88, font(56, 900, DISPLAY), C.fg, 'left');
      text(ctx, b, 140, y + 146, font(36, 700, UI), C.muted, 'left');
    });
    badge(ctx, W - 180, y + 100, 52, pop(t, t0), col, (c) => (good ? checkMark(c, 0, 0, 50, 1, C.bg) : crossMark(c, 0, 0, 42, 1, C.fg)));
    if (!good) { const ks = E.outCubic(prog(t, t0, t0 + 0.35)); if (ks > 0) { ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(130, y + 70); ctx.lineTo(130 + (textW(ctx, a, font(56, 900, DISPLAY)) + 20) * ks, y + 70); ctx.stroke(); } }
  });
  stack(ctx, t, T.s5 + 0.1, 'Crossover =', 'filter മാത്രം');
}
// ---------------------------------------------------------------- answer: sideways, the cross failed
function sceneAns(ctx, t) {
  const vis = XUP + 1 + (XDN + 4 - XUP - 1) * E.inOutSine(prog(t, T.s6 + 0.3, T.xdn - 0.1));
  const r = range(ctx, vis);
  legend(ctx, t, -1, -1, '20 EMA', '50 EMA');
  const kx = pop(t, T.s6 + 0.2);
  if (kx > 0) { dot(ctx, r.px(XUP), r.py(F20[XUP]), 11 * kx, C.green); pillAt(ctx, 'CROSS UP', r.px(XUP) - 20, r.py(F20[XUP]) + 80, C.green, kx, 30, C.bg, 'right'); }
  if (vis > XDN + 0.5) {
    ringAt(ctx, r.px(XDN), r.py(F20[XDN]), t, T.xdn, C.red);
    pillAt(ctx, 'CROSS DOWN', r.px(XDN) - 20, r.py(F20[XDN]) - 80, C.red, pop(t, T.xdn), 30, C.fg, 'right');
  }
  pillAt(ctx, 'Flat EMAs = SIDEWAYS', W / 2 - 170, 1295, C.card, pop(t, T.side), 32, C.fg, 'center');
  bigPill(ctx, 'FAKE', W / 2 + 200, 1290, pop(t, T.ans), C.red, C.fg, 60, -0.04);
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം: sideways', 'Cross fake ആയി', C.red);
}
// teaser: an uptrend whose pullbacks pause at the EMA
const TZ = gen(46, (i) => 100 + 0.22 * i + 1.1 * Math.sin(i * 0.6), 12);
function teaser(ctx, x0, y0, w, h, t) {
  const sl = TZ.slice(16), e = ema(TZ, 10).slice(16), m = miniCandles(ctx, sl, x0, y0, w, h, 101.5, 111.5);
  pline(ctx, m.px, m.py, e, (sl.length - 1) * E.inOutCubic(prog(t, WT(71), WT(71) + 1)), C.acc, 5);
}
const END = { series: 'INDICATORS MASTERCLASS', part: 3, cut: T.end, tQ: WT(63), tC: WT(69), tTeaser: WT(71), tStamp: WT(72), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ crossover-ൽ trade', 'എടുത്തിട്ടുണ്ടോ? എന്ത് സംഭവിച്ചു?'], teaserTitle: 'EMA = moving support?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneDef], [T.s3, sceneLate], [T.s4, sceneSide], [T.s5, sceneFilter], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.l20, '20', 'pop', { pitch: 'C5' });
  h(T.l50, '50', 'pop', { pitch: 'E5' });
  h(T.x, 'cross', 'bell', { pitch: 'E6' });
  h(T.buy, 'buy?', 'pop', { pitch: 'G5' });
  h(WT(12), 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'def', 'whoosh', { len: 0.4 });
  h(T.cup, 'uptrend hint', 'pop', { pitch: 'G5' });
  h(T.s3, 'late', 'whoosh', { len: 0.4 });
  h(T.late, 'LATE', 'thud');
  h(T.move, 'move', 'riser');
  h(T.s4, 'side', 'whoosh', { len: 0.4 });
  for (let j = 0; j < 4; j++) h(T.fk + j * 0.35, 'fake ' + j, 'tick');
  h(T.fake, 'FAKE SIGNALS', 'impact');
  h(T.s5, 'filter', 'whoosh', { len: 0.4 });
  h(T.entry, 'entry no', 'thud');
  h(T.filt, 'filter yes', 'bell', { pitch: 'E6' });
  h(T.s6, 'answer', 'riser');
  h(T.xdn, 'cross down', 'pop', { pitch: 'C5' });
  h(T.ans, 'FAKE', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(69), 'comment', 'boing');
  h(WT(71), 'teaser', 'riser');
  h(WT(72), 'PART 4', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
