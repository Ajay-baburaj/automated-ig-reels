// Trendline (Malayalam) for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666717, OFF = 0.00003, DUR = 39.5;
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
// Hook chart: the right line is L2 (3 clean touches); L1 cuts through bodies; L3 is too steep and already broken.
const HOOK = series(
  [101.8, 102.6, 101.6, 102.9, 104.1, 105.3, 106.0, 105.2, 104.9, 105.3, 106.5, 107.8, 109.0, 109.6, 108.7, 108.5, 108.9,
    110.2, 111.4, 112.5, 113.1, 112.4, 113.6, 114.8],
  101.0, { 2: { l: 101.0 }, 3: { l: 101.7 }, 4: { l: 102.4 }, 9: { l: 104.5 }, 10: { l: 105.2 }, 11: { l: 106.1 }, 12: { l: 107.2 },
    15: { l: 107.9 }, 16: { l: 108.0 }, 17: { l: 108.7 } }, 21);
const HL = [
  { n: '1', i0: 2, p0: 101.0, k: 0.69, from: 0.5, to: 23.5 },
  { n: '2', i0: 2, p0: 101.0, k: 0.5, from: 0.5, to: 23.5 },
  { n: '3', i0: 9, p0: 104.5, k: 0.9, from: 7.5, to: 16.8 },
];
const HOOK_TOUCH = [2, 9, 16];

// Lesson chart: L(i) = 100 + 0.55 i, touches at 3, 10, 17 (+ a 4th at 27), breaks and closes below at 28.
const TL = { i0: 0, p0: 100, k: 0.55 };
const LV = (i) => TL.p0 + TL.k * (i - TL.i0);
const TR = series(
  [101.5, 102.4, 103.0, 102.6, 103.6, 104.9, 106.0, 107.1, 106.4, 105.9, 106.6, 107.4, 108.7, 109.9, 110.6, 110.0, 109.6, 110.4,
    111.3, 112.6, 113.5, 114.5, 115.6, 116.4, 115.9, 115.4, 115.2, 115.3, 113.6, 113.0],
  101.0, { 1: { l: 101.0 }, 3: { l: LV(3) }, 4: { l: 102.5 }, 9: { l: 105.4 }, 10: { l: LV(10) }, 11: { l: 106.3 }, 16: { l: 109.3 },
    17: { l: LV(17) }, 18: { l: 110.1 }, 26: { l: 114.6 }, 27: { l: 114.95 }, 28: { l: 113.3 } }, 4);
const TR_TOUCH = [3, 10, 17];
const TR_BREAK = 28;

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
  subtitles(ctx, t);
}

// ------------------------------------------------------------------ S1 hook + S6 reveal (same chart)
const HOOK_KEYS = [[0, 9], [2.3, 24]];
const LINE_T = [WT(4) - 0.1, WT(5) - 0.1, WT(7) - 0.1];
function sceneHook(ctx, t, reveal) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = reveal ? 24 : pw(t, HOOK_KEYS);
  const { px, py } = chart(ctx, HOOK, vis, { lo: 99.5, hi: 117.5, win: 25, lead: 1 });
  const win = reveal ? E.inOutCubic(prog(t, WT(52) - 0.05, WT(52) + 0.4)) : 0;
  HL.forEach((L, j) => {
    const p = reveal ? 1 : E.inOutCubic(prog(t, LINE_T[j], LINE_T[j] + 0.55));
    const right = j === 1;
    const col = reveal ? mix(C.acc, right ? C.green : C.red, win) : C.acc;
    const a = reveal && !right ? 1 - 0.55 * win : 1;
    let end;
    withAlpha(ctx, a, () => { end = sline(ctx, px, py, L, L.from, L.to, p, col, right ? 6 + 4 * win : 6, right ? null : (reveal ? [18, 14] : null)); });
    if (!end) return;
    // number chip at the line's end
    const k = SPR(t, reveal ? 0 : LINE_T[j] + 0.45, SPRING.bouncy);
    const cx = Math.min(end[0] + (j === 2 ? -10 : 6), W - 52), cy = end[1] - (j === 2 ? 70 : 52);
    badge(ctx, cx, cy, 46, clamp(k), col, (c) => text(c, L.n, 0, 21, font(62, 900, DISPLAY), C.bg, 'center'));
    if (reveal && !right) withAlpha(ctx, 1, () => crossMark(ctx, cx, cy, 74, E.outCubic(prog(t, WT(52) + 0.1 + j * 0.08, WT(52) + 0.45 + j * 0.08)), C.fg));
    if (reveal && right) {
      const bk = SPR(t, WT(52), SPRING.bouncy);
      badge(ctx, cx - 102, cy, 38, clamp(bk), C.fg, () => {});
      if (bk > 0) checkMark(ctx, cx - 100, cy, 44, E.outCubic(prog(t, WT(52) + 0.1, WT(52) + 0.4)), C.green);
    }
  });
  if (reveal) {
    HOOK_TOUCH.forEach((i, j) => ringAt(ctx, px(i), py(HOOK[i][2]), t, WT(55) - 0.2 + j * 0.18, C.green));
    const k = SPR(t, WT(57) - 0.1, SPRING.snappy);
    pillAt(ctx, 'ഒരു candle-ഉം മുറിക്കുന്നില്ല', W / 2, 1320, C.green, clamp(k), 42, C.bg, 'center');
  }
  // question title
  const q = SPR(t, reveal ? WT(50) - 0.1 : 0.05, SPRING.snappy);
  withAlpha(ctx, clamp(q), () => {
    const s = reveal ? 'ഉത്തരം?' : 'ശരിയായ trendline ഏത്?';
    const f = font(reveal ? 84 : 66, 900, DISPLAY);
    centerText(ctx, s, 470 + (1 - q) * 40, f, C.fg);
  });
  if (reveal) withAlpha(ctx, win, () => centerText(ctx, 'Line 2', 575, font(76, 900, DISPLAY), C.green));
  // comment ask
  if (!reveal) {
    const k = SPR(t, WT(8) - 0.08, SPRING.bouncy);
    if (k > 0) {
      const f = font(48, 800, UI), s = 'Comment: 1, 2 or 3?';
      const w = textW(ctx, s, f) + 130;
      ctx.save(); ctx.translate(W / 2, 1320); ctx.scale(k, k);
      rrect(ctx, -w / 2, -45, w, 90, 45); ctx.fillStyle = C.acc; ctx.fill();
      bubble(ctx, -w / 2 + 62, -2, 54, C.bg);
      text(ctx, s, -w / 2 + 112, 16, f, C.bg, 'left');
      ctx.restore();
    }
    const a = SPR(t, WT(10) - 0.08, SPRING.snappy);
    withAlpha(ctx, clamp(a), () => {
      const f = font(40, 700, UI), s = 'ഉത്തരം അവസാനം', w = textW(ctx, s, f) + 50;
      rrect(ctx, (W - w) / 2, 525 + (1 - a) * 20, w, 62, 31); ctx.fillStyle = C.card; ctx.fill();
      ctx.strokeStyle = C.acc; ctx.lineWidth = 3; ctx.stroke();
      centerText(ctx, s, 568 + (1 - a) * 20, f, C.acc);
    });
  }
}

// ------------------------------------------------------------------ S2-S5 the lesson (one continuous chart)
const T_BREAK_CLOSE = WT(44) + 0.15;
const TR_KEYS = [[7.5, 6], [9.0, 12], [12.0, 12], [13.6, 17.75], [15.2, 19], [21.6, 19], [23.0, 28], [T_BREAK_CLOSE, 29], [26.2, 30]];
function sceneLesson(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = pw(t, TR_KEYS);
  ctx.save();
  shake(ctx, B(t), B(T_BREAK_CLOSE), 14, 5, 0.18);
  const { px, py } = chart(ctx, TR, vis, { lo: 99, hi: 118.5, win: 24, lead: 0.86 });
  // the trendline: drawn through the first two higher lows, then extends with price
  const draw = E.inOutCubic(prog(t, WT(18) - 0.1, WT(19) + 0.5));
  const right = Math.max(10.5, vis + 0.6);
  const broke = E.inOutCubic(prog(t, T_BREAK_CLOSE, T_BREAK_CLOSE + 0.5));
  const conf = E.outCubic(prog(t, WT(28) - 0.05, WT(28) + 0.3));
  const col = mix(mix(C.acc, C.green, conf), C.red, broke);
  const wid = 6 + 3 * conf + 6 * bump(t, WT(28) + 0.15, 0.3);
  sline(ctx, px, py, TL, 1.5, right, draw, col, wid);
  // higher lows
  ringAt(ctx, px(3), py(LV(3)), t, WT(14) - 0.05, C.acc);
  ringAt(ctx, px(10), py(LV(10)), t, WT(15) - 0.05, C.acc);
  const hl = E.outCubic(prog(t, WT(14) - 0.05, WT(14) + 0.3));
  [3, 10].forEach((i, j) => {
    const k = SPR(t, WT(14 + j) - 0.05, SPRING.bouncy);
    if (k > 0 && t < 16.4) withAlpha(ctx, 1 - prog(t, 16.0, 16.4), () => pillAt(ctx, 'HL', px(i), py(LV(i)) + 66, C.acc, clamp(k), 40, C.bg, 'center'));
  });
  // third touch
  const t3 = tAt(TR_KEYS, 17.7);
  ringAt(ctx, px(17), py(LV(17)), t, t3, C.green);
  // touch counters along the line (confirm, then "more touches")
  const counters = [3, 10, 17, 27];
  counters.forEach((i, j) => {
    const on = j < 3 ? WT(28) + j * 0.12 : tAt(TR_KEYS, 27.7);
    const pulse = j < 3 ? bump(t, WT(36) + j * 0.15 + 0.1, 0.2) : 0;
    const k = SPR(t, on, SPRING.bouncy);
    if (k <= 0 || vis < i + 0.7) return;
    badge(ctx, px(i), py(LV(i)) + 60, 32 * (1 + 0.35 * pulse), clamp(k), mix(C.green, C.red, broke), (c) =>
      text(c, String(j + 1), 0, 15, font(42, 900, DISPLAY), C.bg, 'center'));
  });
  // bad line (cuts through bodies) with an X
  const badIn = E.inOutCubic(prog(t, WT(31) - 0.1, WT(31) + 0.4)), badOut = prog(t, 19.0, 19.4);
  if (badIn > 0 && badOut < 1) withAlpha(ctx, 1 - badOut, () => {
    const BL = { i0: 4, p0: 103.3, k: 0.72 };
    const end = sline(ctx, px, py, BL, 4, 18.5, badIn, C.red, 6, [20, 12]);
    if (end) crossMark(ctx, px(11), py(BL.p0 + BL.k * 7) - 4, 70, E.outCubic(prog(t, WT(32), WT(32) + 0.35)), C.fg);
  });
  // break candle ring
  ringAt(ctx, px(TR_BREAK), py(TR[TR_BREAK][3]), t, T_BREAK_CLOSE, C.red);
  ctx.restore();

  // headlines, top band (one at a time)
  if (t < WT(22) - 0.15) headline(ctx, t, WT(21) - 0.1, 'TRENDLINE', C.acc, '2 higher lows ചേർക്കൂ');
  else if (t < WT(30) - 0.15) {
    headline(ctx, t, WT(22) - 0.1, '3rd TOUCH', C.green, null);
    const k = SPR(t, WT(28) - 0.05, SPRING.bouncy);
    if (k > 0) {
      ctx.save(); ctx.translate(W / 2, 575); ctx.rotate(-0.05); ctx.scale(lerp(1.8, 1, clamp(k)), lerp(1.8, 1, clamp(k)));
      withAlpha(ctx, clamp(k * 1.5), () => {
        const f = font(52, 900, DISPLAY), w = textW(ctx, 'CONFIRMED', f) + 110;
        rrect(ctx, -w / 2, -42, w, 84, 14); ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.green; ctx.stroke();
        text(ctx, 'CONFIRMED', 28, 18, f, C.green, 'center');
      });
      ctx.restore();
      checkMark(ctx, W / 2 - textW(ctx, 'CONFIRMED', font(52, 900, DISPLAY)) / 2 - 8, 575, 44, E.outCubic(prog(t, WT(28) + 0.1, WT(28) + 0.4)), C.green);
    }
  } else if (t < WT(39) - 0.15) {
    const k = SPR(t, WT(30) - 0.1, SPRING.bouncy);
    withAlpha(ctx, clamp(k), () => {
      centerText(ctx, 'Line candles-നെ', 455 + (1 - k) * 40, font(60, 900, DISPLAY), C.fg);
      centerText(ctx, 'മുറിക്കരുത്', 540 + (1 - k) * 40, font(72, 900, DISPLAY), C.red);
    });
    const k2 = SPR(t, WT(37) - 0.1, SPRING.snappy);
    pillAt(ctx, 'കൂടുതൽ touches = കൂടുതൽ ശക്തി', W / 2, 1320, C.green, clamp(k2), 42, C.bg, 'center');
  } else {
    const k = SPR(t, WT(41) - 0.1, SPRING.bouncy);
    withAlpha(ctx, clamp(k), () => centerText(ctx, 'Line-ന് താഴെ close?', 470 + (1 - k) * 40, font(66, 900, DISPLAY), C.fg));
    const wk = SPR(t, WT(46) - 0.1, SPRING.bouncy);
    if (wk > 0) {
      const f = font(58, 900, DISPLAY), s = 'Trend ദുർബലം', w = textW(ctx, s, f) + 80;
      ctx.save(); ctx.translate(W / 2, 565); ctx.scale(clamp(wk), clamp(wk));
      rrect(ctx, -w / 2, -48, w, 96, 18); ctx.fillStyle = C.red; ctx.fill();
      text(ctx, s, 0, 20, f, C.fg, 'center');
      ctx.restore();
    }
  }
}

// ------------------------------------------------------------------ S7 end card
function sceneEnd(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.6);
  const q = SPR(t, WT(59) - 0.1, SPRING.bouncy);
  withAlpha(ctx, clamp(q), () => {
    centerText(ctx, 'നിങ്ങളുടെ guess', 500 + (1 - q) * 40, font(70, 900, DISPLAY), C.fg);
    centerText(ctx, 'ശരിയായോ?', 600 + (1 - q) * 40, font(86, 900, DISPLAY), C.acc);
  });
  const c = SPR(t, WT(62) - 0.1, SPRING.bouncy);
  if (c > 0) {
    const f = font(56, 800, UI), s = 'Comment ചെയ്യൂ', w = textW(ctx, s, f) + 150;
    ctx.save(); ctx.translate(W / 2, 760); ctx.scale(c, c);
    rrect(ctx, -w / 2, -52, w, 104, 52); ctx.fillStyle = C.acc; ctx.fill();
    bubble(ctx, -w / 2 + 70, -2, 62, C.bg);
    text(ctx, s, -w / 2 + 125, 19, f, C.bg, 'left');
    ctx.restore();
  }
  const sv = SPR(t, WT(64) - 0.1, SPRING.bouncy);
  if (sv > 0) {
    ctx.save(); ctx.translate(W / 2, 930); ctx.scale(sv, sv);
    const sf = font(64, 900, DISPLAY), sw = textW(ctx, 'Save ചെയ്യൂ', sf);
    bookmark(ctx, -sw / 2 - 20, -20, 52, C.acc);
    text(ctx, 'Save ചെയ്യൂ', 30, 4, sf, C.fg, 'center');
    ctx.restore();
  }
  const fk = SPR(t, WT(66) - 0.1, SPRING.snappy);
  withAlpha(ctx, clamp(fk), () => {
    centerText(ctx, 'അടുത്ത lesson-ന്', 1110 + (1 - fk) * 30, font(52, 700, UI), C.fg);
    centerText(ctx, 'Follow @thepremium_chaser', 1200 + (1 - fk) * 30, font(62, 900, DISPLAY), C.acc);
  });
}

// ------------------------------------------------------------------ timeline
const CUT = { s2: WT(12) - 0.15, s6: WT(50) - 0.2, s7: WT(59) - 0.25 };
function whip(ctx, t, tc, drawA, drawB, dur = 0.34) {
  const p = E.inOutCubic(prog(t, tc - dur / 2, tc + dur / 2));
  ctx.save(); ctx.translate(-p * W, 0); drawA(ctx); ctx.restore();
  ctx.save(); ctx.translate((1 - p) * W, 0); drawB(ctx); ctx.restore();
}
function scene(ctx, t) {
  if (t < CUT.s2 - 0.17) return sceneHook(ctx, t, false);
  if (t < CUT.s2 + 0.17) return whip(ctx, t, CUT.s2, (c) => sceneHook(c, t, false), (c) => sceneLesson(c, t));
  if (t < CUT.s6) return sceneLesson(ctx, t);
  if (t < CUT.s7 - 0.17) return sceneHook(ctx, t, true);
  if (t < CUT.s7 + 0.17) return whip(ctx, t, CUT.s7, (c) => sceneHook(c, t, true), (c) => sceneEnd(c, t));
  return sceneEnd(ctx, t);
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(60, 700, UI)],
  hits: HITS,
  samples: 8,
  async init(ctx) {
    buildChunks(ctx);
    const h = (t, label, sfx, opts) => HITS.push([B(t), label, sfx, opts]);
    h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
    LINE_T.forEach((lt, j) => h(lt + 0.45, `line ${j + 1}`, 'pop', { pitch: ['C5', 'E5', 'G5'][j] }));
    h(WT(8) - 0.05, 'comment ask', 'boing');
    h(WT(10) - 0.05, 'answer at the end', 'tick');
    h(CUT.s2, 'whip to lesson', 'whoosh', { len: 0.35 });
    h(WT(14), 'higher low 1', 'tick');
    h(WT(15), 'higher low 2', 'tick');
    h(WT(19), 'draw line', 'whoosh', { len: 0.5 });
    h(WT(21), 'TRENDLINE', 'bell', { pitch: 'E6' });
    h(tAt(TR_KEYS, 17.7), '3rd touch', 'tick');
    h(WT(28), 'CONFIRMED', 'impact');
    h(WT(31), 'bad line', 'blip', { pitch: 'A4' });
    h(WT(32), 'X', 'thud');
    h(WT(36), 'touches', 'pop', { pitch: 'E5' });
    h(WT(37), 'more strength', 'bell', { pitch: 'A5' });
    h(T_BREAK_CLOSE, 'break close', 'impact');
    h(WT(46), 'trend weak', 'thud');
    h(CUT.s6, 'back to hook', 'whoosh', { len: 0.35 });
    h(WT(52), 'answer 2', 'bell', { pitch: 'E6' });
    h(WT(57), 'no candle cut', 'pop', { pitch: 'C5' });
    h(CUT.s7, 'end card', 'whoosh', { len: 0.35 });
    h(WT(62), 'comment', 'boing');
    h(WT(64), 'save', 'pop', { pitch: 'E5' });
    h(WT(68), 'follow', 'bell', { pitch: 'A5' });
  },
  draw(ctx, u, t) {
    scene(ctx, t);
    chrome(ctx, t);
    const lp = prog(t, DUR - 0.45, DUR);
    if (lp > 0) withAlpha(ctx, E.inOutSine(lp), () => { sceneHook(ctx, 0, false); centerText(ctx, '@thepremium_chaser', 300, font(34, 500, UI), C.muted); });
  },
});
