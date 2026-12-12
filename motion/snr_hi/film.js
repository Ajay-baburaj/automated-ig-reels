// Support & Resistance (Malayalam) for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the forced-aligned Malayalam VO (words.json, VO starts at 0.3 s);
// HITS are converted to beats for sfx.mjs. docs/shotlist.md is the approved plan.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666699, OFF = 0.00056;
const B = (t) => (t - OFF) / PERIOD;            // seconds -> beats (for HITS)
const SPR = (t, t0, cfg = SPRING.snappy) => springU(B(t), B(t0), cfg);

const WORDS = await fetch('words_ml.json').then((r) => r.json());   // Malayalam anchors: the cut's original timing
const SUBS = await fetch('words.json').then((r) => r.json());        // Hindi words: subtitles, in real time
const DUR = 45.6;
// Time warp: each Malayalam keyword is pinned to its Hindi counterpart (indices into the two word lists),
// so every animation built on the Malayalam timing lands on the same spoken word in Hindi.
const PAIRS = [[0, 0]];
[[3, 4], [6, 7], [8, 9], [10, 12], [16, 21], [21, 27], [23, 29], [25, 33], [35, 46], [37, 48], [38, 51], [42, 56], [47, 62],
  [50, 66], [52, 69], [53, 70], [57, 75], [63, 80], [65, 84], [67, 86], [69, 88], [71, 90], [73, 92], [78, 99]]
  .forEach(([m, h]) => PAIRS.push([WORDS[m].t0, SUBS[h].t0]));
PAIRS.push([43.5, DUR]);
const interp = (x, a, b) => {
  for (let k = 1; k < PAIRS.length; k++) if (x <= PAIRS[k][b] || k === PAIRS.length - 1)
    return PAIRS[k - 1][a] + (PAIRS[k][a] - PAIRS[k - 1][a]) * (x - PAIRS[k - 1][b]) / (PAIRS[k][b] - PAIRS[k - 1][b]);
};
const warp = (tHi) => interp(tHi, 0, 1);   // Hindi time -> Malayalam film time
const toHi = (tMl) => interp(tMl, 1, 0);   // Malayalam film time -> Hindi time
const WT = (i) => WORDS[i].t0;                   // when word i starts
const HITS = [];

// ------------------------------------------------------------------ helpers
function pw(t, keys) {                            // piecewise-linear keys [[t, v], ...]
  if (t <= keys[0][0]) return keys[0][1];
  for (let k = 1; k < keys.length; k++) {
    const [t1, v1] = keys[k], [t0, v0] = keys[k - 1];
    if (t <= t1) return lerp(v0, v1, (t - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
}
function tAt(keys, v) {                           // inverse of pw for increasing keys
  for (let k = 1; k < keys.length; k++) {
    const [t1, v1] = keys[k], [t0, v0] = keys[k - 1];
    if (v <= v1 && v1 > v0) return t0 + (t1 - t0) * clamp((v - v0) / (v1 - v0));
  }
  return keys[keys.length - 1][0];
}
// candles from closes; opts[i] = {h, l, o} overrides; wick from a seeded hash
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
function centerText(ctx, str, y, f, color, track = 0) { text(ctx, str, W / 2, y, f, color, 'center', track); }
function textW(ctx, str, f) { ctx.font = f; return ctx.measureText(str).width; }

// ------------------------------------------------------------------ data (illustrative)
const HOOK_L = 100;
const HOOK = series(
  [92, 93.4, 94.1, 95.8, 96.9, 98.2, 99.1, 97.6, 96.4, 95.6, 97.0, 98.6, 99.3, 101.9, 103.1, 104.6, 105.9, 104.8, 103.2, 101.9, 100.9,
    101.7, 103.0, 104.4, 105.2, 106.8, 108.1],
  91.2, { 6: { h: 100.12 }, 12: { h: 100.08 }, 13: { o: 99.3, l: 99.0 }, 20: { l: 100.55 }, 21: { o: 100.9, l: 100.06 } }, 5);
const HOOK_FREEZE = 21;                             // candles 0..20 visible at the freeze

const SUP_L = 100;
const SUP = series(
  [111, 110.2, 108.6, 107.1, 105.3, 103.4, 101.2, 102.8, 104.1, 103.0, 101.6, 100.9, 102.2, 103.9, 105.0, 103.6, 102.1, 100.8, 102.6, 104.4, 106.0, 107.2],
  111.6, { 6: { l: 100.04 }, 11: { l: 100.0 }, 17: { l: 99.98 } }, 9);
const SUP_TOUCH = [6, 11, 17];

const RES_L = 110;
const RES = series(
  [100, 101.6, 103.4, 105.3, 107.2, 109.0, 107.5, 106.1, 107.4, 108.9, 109.2, 107.9, 106.3, 105.8, 107.3, 108.8, 109.3, 108.1, 106.9,
    108.2, 109.3, 113.6, 114.6, 115.8, 114.2, 112.6, 111.2, 112.9, 114.9, 116.6],
  99.2, { 5: { h: 110.0 }, 10: { h: 110.04 }, 16: { h: 109.97 }, 21: { o: 109.3, l: 109.0 }, 26: { l: 110.08 } }, 13);
const RES_TOUCH = [5, 10, 16];
const RES_BREAK = 21, RES_RETEST = 26;

// ------------------------------------------------------------------ chart
const CH = { x0: 60, x1: W - 60, y0: 560, y1: 1250 };
function drawGrid(ctx, a = 1) {
  withAlpha(ctx, a, () => {
    ctx.strokeStyle = C.grid; ctx.lineWidth = 2;
    for (let i = 0; i <= 6; i++) { const y = CH.y0 - 40 + i * (CH.y1 - CH.y0 + 80) / 6; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  });
}
// vis = how many candles are on (fractional = the newest is still growing); win = candles across
function chart(ctx, data, vis, { lo, hi, win = 24, lead = 0.86 }) {
  const step = (CH.x1 - CH.x0) / win;
  const off = Math.max(0, vis - win * lead);
  const py = (p) => CH.y1 - (p - lo) / (hi - lo) * (CH.y1 - CH.y0);
  const px = (i) => CH.x0 + (i - off + 0.5) * step;
  const n = Math.min(data.length, Math.ceil(vis));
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
  return { px, py, step };
}
function level(ctx, y, color, a = 1, dash = true, width = 5) {
  withAlpha(ctx, a, () => {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.setLineDash(dash ? [26, 16] : []); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.setLineDash([]);
  });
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
// pill label sitting on a level line; slides in from the left
function pill(ctx, str, x, y, color, t, t0, size = 46, txt = C.bg) {
  const k = SPR(t, t0, SPRING.snappy);
  if (k <= 0) return;
  const f = font(size, 800, DISPLAY);
  const w = textW(ctx, str, f) + size * 0.9, h = size * 1.45;
  const xx = lerp(-w - 20, x, clamp(k)) ;
  rrect(ctx, xx, y - h / 2, w, h, h / 2); ctx.fillStyle = color; ctx.fill();
  text(ctx, str, xx + size * 0.45, y + size * 0.36, f, txt);
}

// ------------------------------------------------------------------ chrome: handle + karaoke subtitles
let CHUNKS = [];
function buildChunks(ctx) {
  // clause first (split after , . ?), then even chunks of <= 4 words that fit the width
  const f = font(60, 700, UI), maxW = W - 150;
  let clause = [];
  const emit = () => {
    if (!clause.length) return;
    let n = Math.ceil(clause.length / 4);
    const fits = (k) => { const sz = Math.ceil(clause.length / k); for (let j = 0; j < clause.length; j += sz)
      if (textW(ctx, clause.slice(j, j + sz).map((q) => SUBS[q].show).join(' '), f) > maxW) return false; return true; };
    while (!fits(n)) n++;
    const sz = Math.ceil(clause.length / n);
    for (let j = 0; j < clause.length; j += sz) CHUNKS.push(clause.slice(j, j + sz));
    clause = [];
  };
  SUBS.forEach((w, i) => { clause.push(i); if (/[.?,।]$/.test(w.show)) emit(); });
  emit();
}
function subtitles(ctx, t) {
  const idx = CHUNKS.findIndex((ch, k) => t >= SUBS[ch[0]].t0 - 0.08 && (k + 1 >= CHUNKS.length || t < SUBS[CHUNKS[k + 1][0]].t0 - 0.08));
  if (idx < 0) return;
  const ch = CHUNKS[idx];
  const endT = SUBS[ch[ch.length - 1]].t1 + 0.6;
  const fadeOut = clamp((endT + 0.3 - t) / 0.3);
  const f = font(60, 700, UI), fb = font(60, 800, UI);
  const words = ch.map((k) => SUBS[k]);
  const gap = 18;
  const widths = words.map((w) => textW(ctx, w.show, fb));
  const total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  let x = (W - total) / 2;
  const y = 1420;
  const enter = E.outCubic(prog(t, SUBS[ch[0]].t0 - 0.08, SUBS[ch[0]].t0 + 0.12));
  withAlpha(ctx, fadeOut, () => {
    words.forEach((w, j) => {
      const said = t >= w.t0;
      const now = t >= w.t0 && t < w.t1 + 0.05;
      const col = w.latin ? (said ? C.acc : mix(C.acc, C.bg, 0.55)) : (said ? C.fg : C.dim);
      const pop = now ? 1 + 0.06 * bump(t, w.t0 + 0.08, 0.16) : 1;
      ctx.save();
      ctx.translate(x + widths[j] / 2, y + (1 - enter) * 30);
      ctx.scale(pop, pop);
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
const HOOK_KEYS = [[0, 9], [3.1, HOOK_FREEZE], [34.3, HOOK_FREEZE], [34.95, 22.0], [36.6, HOOK.length]];
function button(ctx, str, cx, cy, color, t, t0, state) {
  // state: 0 normal, >0 = winner glow (0..1), <0 = loser fade (-1..0)
  const k = SPR(t, t0, SPRING.bouncy);
  if (k <= 0) return;
  const f = font(64, 800, DISPLAY);
  const w = textW(ctx, str, f) + 80, h = 118;
  const lose = state < 0 ? -state : 0, win = state > 0 ? state : 0;
  ctx.save();
  ctx.translate(cx, cy - (1 - k) * 120); ctx.scale(k * (1 + 0.08 * win), k * (1 + 0.08 * win));
  ctx.globalAlpha *= 1 - 0.75 * lose;
  rrect(ctx, -w / 2, -h / 2, w, h, 26);
  ctx.fillStyle = win > 0 ? color : C.card; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.stroke();
  text(ctx, str, 0, 23, f, win > 0 ? C.bg : color, 'center');
  ctx.restore();
}
function checkMark(ctx, cx, cy, s, p, color) {
  if (p <= 0) return;
  const pts = [[-0.5, 0], [-0.15, 0.35], [0.55, -0.4]];
  ctx.strokeStyle = color; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(cx + pts[0][0] * s, cy + pts[0][1] * s);
  const L1 = Math.hypot(0.35, 0.35), L2 = Math.hypot(0.7, 0.75), tot = L1 + L2, d = p * tot;
  if (d <= L1) { const q = d / L1; ctx.lineTo(cx + lerp(-0.5, -0.15, q) * s, cy + lerp(0, 0.35, q) * s); }
  else { ctx.lineTo(cx + pts[1][0] * s, cy + pts[1][1] * s); const q = (d - L1) / L2; ctx.lineTo(cx + lerp(-0.15, 0.55, q) * s, cy + lerp(0.35, -0.4, q) * s); }
  ctx.stroke(); ctx.lineCap = 'butt';
}
function sceneHook(ctx, t, reveal) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = pw(t, HOOK_KEYS);
  const lo = 90.5, hi = 110;
  const { px, py } = chart(ctx, HOOK, vis, { lo, hi, win: 28, lead: 0.9 });
  const yL = py(HOOK_L);
  // the level: red resistance until the answer turns it green (support)
  const turn = reveal ? E.inOutCubic(prog(t, WT(68), WT(68) + 0.5)) : 0;
  level(ctx, yL, mix(C.red, C.green, turn), 1);
  ringAt(ctx, px(6), py(HOOK[6][1]), t, tAt(HOOK_KEYS, 6.7), C.red);
  ringAt(ctx, px(12), py(HOOK[12][1]), t, tAt(HOOK_KEYS, 12.7), C.red);
  // question pulse at the freeze point
  if (!reveal || t < 34.3) {
    const qa = E.outBack(prog(t, 3.15, 3.5));
    const pulse = 1 + 0.08 * Math.sin((t - 3.2) * 6);
    withAlpha(ctx, qa, () => {
      const x = px(HOOK_FREEZE) + 70, y = yL - 4;
      ctx.save(); ctx.translate(x, y); ctx.scale(qa * pulse, qa * pulse);
      ctx.beginPath(); ctx.arc(0, 0, 46, 0, M.TAU); ctx.fillStyle = C.acc; ctx.fill();
      text(ctx, '?', 0, 24, font(68, 800, DISPLAY), C.bg, 'center');
      ctx.restore();
    });
  }
  if (reveal) {
    ringAt(ctx, px(21), py(HOOK[21][2]), t, tAt(HOOK_KEYS, 21.6), C.green);
    pill(ctx, 'पुराना resistance = अब support', 40, yL + 70, C.green, t, WT(68), 40);
  }
  // the two answers
  const win = reveal ? E.outCubic(prog(t, WT(67), WT(67) + 0.35)) : 0;
  button(ctx, 'BOUNCE?', W * 0.3, 430, C.green, t, reveal ? 0 : WT(3) - 0.05, win);
  button(ctx, 'BREAK?', W * 0.72, 430, C.red, t, reveal ? 0 : WT(6) - 0.05, -win);
  if (reveal) {
    const bk = SPR(t, WT(67) + 0.05, SPRING.bouncy);
    if (bk > 0) {
      const bx = W * 0.3 + 200, by = 368;
      ctx.save(); ctx.translate(bx, by); ctx.scale(bk, bk);
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, M.TAU); ctx.fillStyle = C.fg; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = C.bg; ctx.stroke();
      ctx.restore();
      checkMark(ctx, bx + 2, by, 46, E.outCubic(prog(t, WT(67) + 0.15, WT(67) + 0.45)), C.green);
    }
  }
  // "answer at the end"
  if (!reveal) {
    const k = SPR(t, WT(8) - 0.05, SPRING.snappy);
    withAlpha(ctx, clamp(k), () => {
      const f = font(50, 800, UI), s = 'जवाब end में', w = textW(ctx, s, f) + 64;
      rrect(ctx, (W - w) / 2, 1205 - (1 - k) * 30, w, 80, 40); ctx.fillStyle = C.card; ctx.fill();
      ctx.strokeStyle = C.acc; ctx.lineWidth = 3; ctx.stroke();
      centerText(ctx, s, 1262 - (1 - k) * 30, f, C.acc);
    });
  } else {
    const k = SPR(t, WT(65) - 0.05);
    withAlpha(ctx, clamp(k) * (1 - win), () => centerText(ctx, 'जवाब?', 580, font(60, 800, DISPLAY), C.acc));
  }
}

// ------------------------------------------------------------------ S2 support
const SUP_KEYS = [[5.5, 3], [10.2, SUP.length]];
function sceneSupport(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = pw(t, SUP_KEYS);
  const { px, py } = chart(ctx, SUP, vis, { lo: 97.5, hi: 112.5, win: 24, lead: 0.92 });
  const y = py(SUP_L);
  level(ctx, y, C.green, E.outCubic(prog(t, 5.7, 6.2)));
  SUP_TOUCH.forEach((i) => ringAt(ctx, px(i), py(SUP[i][2]), t, tAt(SUP_KEYS, i + 0.7), C.green));
  pill(ctx, 'SUPPORT', 40, y + 62, C.green, t, WT(21) - 0.05);
  // buyers chips rise from the floor
  if (t >= WT(23) - 0.1) {
    SUP_TOUCH.forEach((i, j) => {
      const k = SPR(t, WT(23) - 0.05 + j * 0.12, SPRING.bouncy);
      const x = px(i), yy = y + 200 - 60 * k;
      withAlpha(ctx, clamp(k), () => {
        const f = font(38, 800, DISPLAY), w = textW(ctx, 'BUYERS', f) + 36;
        rrect(ctx, x - w / 2, yy - 30, w, 60, 16); ctx.fillStyle = C.card; ctx.fill();
        ctx.strokeStyle = C.green; ctx.lineWidth = 3; ctx.stroke();
        text(ctx, 'BUYERS', x, yy + 13, f, C.green, 'center');
      });
    });
  }
  headline(ctx, t, WT(21) - 0.05, 'SUPPORT', C.green, 'जहाँ buyers इंतज़ार करते हैं', '01');
}
function headline(ctx, t, t0, big, color, sub, num) {
  const k = SPR(t, t0, SPRING.bouncy);
  const f = font(120, 900, DISPLAY);
  if (k > 0) {
    const L = layout(ctx, big, f, -2);
    const x0 = (W - L.width) / 2;
    L.glyphs.forEach((g, j) => {
      const kk = SPR(t, t0 + j * 0.025, SPRING.bouncy);
      if (kk <= 0) return;
      M.glyph(ctx, g.ch, x0 + g.cx, 470 + (1 - kk) * 80, f, color, 1, kk);
    });
    withAlpha(ctx, E.outCubic(prog(t, t0 + 0.2, t0 + 0.5)), () => centerText(ctx, sub, 535, font(40, 600, UI), C.muted));
  }
  // number chip before the headline lands
  withAlpha(ctx, 1 - clamp(k), () => {
    centerText(ctx, num, 470, font(110, 900, DISPLAY), C.dim);
  });
}

// ------------------------------------------------------------------ S3 resistance + S4 role reversal (one chart)
const RES_KEYS = [[13.55, 3], [18.0, 19], [WT(39), 19], [WT(42) - 0.45, 21], [WT(42) + 0.05, 22], [25.3, 26], [26.0, 27], [26.5, 30]];
function sceneResistance(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = pw(t, RES_KEYS);
  ctx.save();
  shake(ctx, B(t), B(WT(42)), 14, 7, 0.18);
  const { px, py } = chart(ctx, RES, vis, { lo: 97.5, hi: 118, win: 26, lead: 0.86 });
  const y = py(RES_L);
  const turn = E.inOutCubic(prog(t, WT(47) - 0.1, WT(47) + 0.45));
  level(ctx, y, mix(C.red, C.green, turn), E.outCubic(prog(t, 13.7, 14.2)), true, 5 + 2 * bump(t, WT(47) + 0.2, 0.4));
  RES_TOUCH.forEach((i) => ringAt(ctx, px(i), py(RES[i][1]), t, tAt(RES_KEYS, i + 0.7), C.red));
  // break burst
  ringAt(ctx, px(RES_BREAK), y, t, WT(42), C.acc);
  ringAt(ctx, px(RES_RETEST), py(RES[RES_RETEST][2]), t, tAt(RES_KEYS, RES_RETEST + 0.7), C.green);
  // label: RESISTANCE, morphing into SUPPORT on the word
  const lblY = y - 62;
  if (turn < 1) withAlpha(ctx, 1 - turn, () => pill(ctx, 'RESISTANCE', 40, lblY - 20 * turn, C.red, t, WT(35) - 0.05));
  if (turn > 0) withAlpha(ctx, turn, () => pill(ctx, 'SUPPORT', 40, lblY + 20 * (1 - turn), C.green, t, WT(47) - 0.1));
  // sellers chips drop from the ceiling (only in S3)
  if (t >= WT(37) - 0.1 && t < WT(39)) {
    RES_TOUCH.forEach((i, j) => {
      const k = SPR(t, WT(37) - 0.05 + j * 0.12, SPRING.bouncy);
      const out = E.inCubic(prog(t, WT(39) - 0.35, WT(39)));
      const x = px(i), yy = y - 200 + 60 * k;
      withAlpha(ctx, clamp(k) * (1 - out), () => {
        const f = font(38, 800, DISPLAY), w = textW(ctx, 'SELLERS', f) + 36;
        rrect(ctx, x - w / 2, yy - 30, w, 60, 16); ctx.fillStyle = C.card; ctx.fill();
        ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.stroke();
        text(ctx, 'SELLERS', x, yy + 13, f, C.red, 'center');
      });
    });
  }
  ctx.restore();
  if (t < WT(39) - 0.15) headline(ctx, t, WT(35) - 0.05, 'RESISTANCE', C.red, 'जहाँ sellers बैठे हैं', '02');
  else {
    // S4 kicker: the most important part
    const k = SPR(t, WT(39) - 0.05, SPRING.bouncy);
    const f = font(76, 900, DISPLAY);
    ctx.save(); ctx.translate(W / 2, 450); ctx.rotate(-0.03); ctx.scale(lerp(1.6, 1, clamp(k)), lerp(1.6, 1, clamp(k)));
    withAlpha(ctx, clamp(k * 2), () => {
      const s = 'सबसे ज़रूरी बात', w = textW(ctx, s, f) + 70;
      rrect(ctx, -w / 2, -70, w, 120, 18); ctx.fillStyle = C.acc; ctx.fill();
      text(ctx, s, 0, 18, f, C.bg, 'center');
    });
    ctx.restore();
    withAlpha(ctx, E.outCubic(prog(t, WT(44), WT(44) + 0.4)), () =>
      centerText(ctx, 'Break हुआ resistance = नया support', 560, font(40, 600, UI), C.muted));
  }
}

// ------------------------------------------------------------------ S5 the wick trap (one big candle)
function neq(ctx, cx, cy, s, color) {           // drawn "≠" (the faces have no such glyph)
  ctx.strokeStyle = color; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.45, cy - s * 0.18); ctx.lineTo(cx + s * 0.45, cy - s * 0.18);
  ctx.moveTo(cx - s * 0.45, cy + s * 0.18); ctx.lineTo(cx + s * 0.45, cy + s * 0.18);
  ctx.moveTo(cx + s * 0.2, cy - s * 0.5); ctx.lineTo(cx - s * 0.2, cy + s * 0.5);
  ctx.stroke(); ctx.lineCap = 'butt';
}
function sceneTrap(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  // camera: a slow log-space push toward the live candle
  const z = Math.exp(lerp(Math.log(0.92), Math.log(1.12), E.inOutCubic(prog(t, CUT.s5, 31.5))));
  const cx = W / 2 + 90, y0 = 640, y1 = 1260;
  const lo = 103, hi = 111.5, py = (p) => y1 - (p - lo) / (hi - lo) * (y1 - y0);
  const L = 108;
  ctx.save();
  ctx.translate(cx, py(L)); ctx.scale(z, z); ctx.translate(-cx, -py(L));
  const ctxC = [[104.0, 105.2, 103.5, 104.9], [104.9, 106.6, 104.5, 106.3], [106.3, 107.8, 105.9, 107.4]];
  ctxC.forEach(([o, h, l, c], i) => {
    const x = cx - 480 + i * 140;
    withAlpha(ctx, 0.6, () => {
      ctx.strokeStyle = C.green; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, py(h)); ctx.lineTo(x, py(l)); ctx.stroke();
      ctx.fillStyle = C.green; ctx.fillRect(x - 40, py(c), 80, py(o) - py(c));
    });
  });
  level(ctx, py(L), C.red, 1, true, 6);
  // live candle: rallies above the line, looks like a breakout ... then closes back below
  const o = 107.4;
  const up = E.outCubic(prog(t, 26.9, 28.2));
  const back = E.inOutCubic(prog(t, WT(55) - 0.1, WT(55) + 0.6));
  const high = lerp(o, 110.8, up);
  const close = lerp(lerp(o, 109.7, up), 106.3, back);
  const col = close >= o ? C.green : C.red;
  const bw = 170;
  ctx.strokeStyle = col; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(cx, py(high)); ctx.lineTo(cx, py(Math.min(o, close) - 0.35 * up)); ctx.stroke();
  ctx.fillStyle = col;
  ctx.fillRect(cx - bw / 2, py(Math.max(o, close)), bw, Math.max(6, py(Math.min(o, close)) - py(Math.max(o, close))));
  ringAt(ctx, cx, py(close), t, WT(55) + 0.45, C.red);
  ctx.restore();
  pill(ctx, 'RESISTANCE', 40, py(L) + 62, C.red, t, 26.5, 40);
  // close countdown ring (left, above the line)
  const r0 = WT(52) - 0.1, r1 = WT(55) + 0.2;
  if (t > r0 - 0.3 && t < r1 + 0.6) {
    const p = prog(t, r0, r1), a = prog(t, r0 - 0.3, r0) * (1 - prog(t, r1 + 0.2, r1 + 0.6));
    withAlpha(ctx, a, () => {
      const rx = 230, ry = 730;
      ctx.lineWidth = 14; ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.arc(rx, ry, 78, 0, M.TAU); ctx.stroke();
      ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.arc(rx, ry, 78, -Math.PI / 2, -Math.PI / 2 + M.TAU * (1 - p)); ctx.stroke();
      text(ctx, 'CLOSE', rx, ry + 14, font(38, 800, DISPLAY), C.acc, 'center');
    });
  }
  // wick label (right of the candle)
  const wk = SPR(t, WT(57) - 0.05, SPRING.snappy);
  withAlpha(ctx, clamp(wk), () => {
    const yy = py(110.1) , x0 = cx + 22, x1 = cx + 22 + 110 * clamp(wk);
    ctx.strokeStyle = C.acc; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke();
    text(ctx, 'WICK', x1 + 14, yy + 17, font(52, 900, DISPLAY), C.acc, 'left');
  });
  // TRAP stamp
  const tk = SPR(t, WT(63) - 0.05, SPRING.bouncy);
  if (tk > 0) {
    ctx.save(); ctx.translate(W / 2 - 150, 1110); ctx.rotate(-0.12); const s2 = lerp(2.2, 1, clamp(tk)); ctx.scale(s2, s2);
    withAlpha(ctx, clamp(tk * 1.5), () => {
      const f = font(120, 900, DISPLAY), w = textW(ctx, 'TRAP', f) + 60;
      ctx.fillStyle = C.bg; rrect(ctx, -w / 2, -100, w, 138, 16); ctx.fill();
      ctx.lineWidth = 10; ctx.strokeStyle = C.red; ctx.stroke();
      text(ctx, 'TRAP', 0, 12, f, C.red, 'center');
    });
    ctx.restore();
  }
  // "WICK ≠ BREAK" rule
  const nk = SPR(t, WT(63) + 0.35, SPRING.snappy);
  withAlpha(ctx, clamp(nk), () => {
    const f = font(54, 900, DISPLAY), y = 1325 + (1 - nk) * 30;
    text(ctx, 'WICK', W / 2 - 60, y, f, C.acc, 'right');
    neq(ctx, W / 2, y - 19, 56, C.fg);
    text(ctx, 'BREAK', W / 2 + 60, y, f, C.red, 'left');
  });
  // warning band + rule
  const wb = SPR(t, WT(51) - 0.1, SPRING.snappy);
  withAlpha(ctx, clamp(wb), () => {
    const f = font(64, 900, DISPLAY), s = 'ध्यान दो!';
    const w = textW(ctx, s, f) + 80;
    rrect(ctx, (W - w) / 2, 380 - (1 - wb) * 40, w, 110, 20); ctx.fillStyle = C.red; ctx.fill();
    centerText(ctx, s, 455 - (1 - wb) * 40, f, C.fg);
  });
  withAlpha(ctx, E.outCubic(prog(t, WT(52), WT(52) + 0.4)), () =>
    centerText(ctx, 'Candle close ही confirmation है', 570, font(44, 700, UI), C.acc));
}

// ------------------------------------------------------------------ S7 end card
function bookmark(ctx, cx, cy, s, color) {
  ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy - s * 0.7); ctx.lineTo(cx + s * 0.5, cy - s * 0.7); ctx.lineTo(cx + s * 0.5, cy + s * 0.7);
  ctx.lineTo(cx, cy + s * 0.35); ctx.lineTo(cx - s * 0.5, cy + s * 0.7); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function sceneEnd(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.6);
  // the four ideas as a recap strip
  const items = [['SUPPORT', C.green], ['RESISTANCE', C.red], ['ROLE SWAP', C.acc], ['WICK TRAP', C.red]];
  items.forEach(([s, col], i) => {
    const k = SPR(t, 38.6 + i * 0.09, SPRING.snappy);
    withAlpha(ctx, clamp(k), () => {
      const f = font(50, 800, DISPLAY), w = textW(ctx, s, f) + 64, x = W / 2, y = 650 + i * 112 + (1 - k) * 40;
      rrect(ctx, x - w / 2, y - 45, w, 90, 45); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, s, x, y + 17, f, col, 'center');
    });
  });
  const sv = SPR(t, WT(73) - 0.05, SPRING.bouncy);
  if (sv > 0) {
    ctx.save(); ctx.translate(W / 2, 470); ctx.scale(sv, sv);
    const sf = font(84, 900, DISPLAY), sw = textW(ctx, 'Save करो', sf);
    bookmark(ctx, -sw / 2 - 10, -22, 64, C.acc);
    text(ctx, 'Save करो', 40, 10, sf, C.fg, 'center');
    ctx.restore();
  }
  const fk = SPR(t, WT(75) - 0.05, SPRING.snappy);
  withAlpha(ctx, clamp(fk), () => {
    centerText(ctx, 'रोज़ एक lesson', 1160 + (1 - fk) * 30, font(54, 700, UI), C.fg);
    centerText(ctx, 'Follow @thepremium_chaser', 1250 + (1 - fk) * 30, font(62, 900, DISPLAY), C.acc);
  });
}

// ------------------------------------------------------------------ timeline
const CUT = { s2: 5.48, s3: 13.62, s5: 26.45, s6: 33.5, s7: 38.55 };
function whip(ctx, t, tc, drawA, drawB, dur = 0.34) {
  const p = E.inOutCubic(prog(t, tc - dur / 2, tc + dur / 2));
  ctx.save(); ctx.translate(0, -p * H); drawA(ctx); ctx.restore();
  ctx.save(); ctx.translate(0, (1 - p) * H); drawB(ctx); ctx.restore();
}
function scene(ctx, t) {
  if (t < CUT.s2) return sceneHook(ctx, t, false);
  if (t < CUT.s3 - 0.17) return sceneSupport(ctx, t);
  if (t < CUT.s3 + 0.17) return whip(ctx, t, CUT.s3, (c) => sceneSupport(c, t), (c) => sceneResistance(c, t));
  if (t < CUT.s5) return sceneResistance(ctx, t);
  if (t < CUT.s6) return sceneTrap(ctx, t);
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
    const h = (t, label, sfx, opts) => HITS.push([B(toHi(t)), label, sfx, opts]);
    h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
    h(WT(3), 'BOUNCE button', 'pop', { pitch: 'E5' });
    h(WT(6), 'BREAK button', 'pop', { pitch: 'A4' });
    h(3.2, 'question', 'blip', { pitch: 'C6' });
    h(WT(8), 'answer at the end', 'tick');
    h(CUT.s2, 'cut to support', 'click');
    SUP_TOUCH.forEach((i) => h(tAt(SUP_KEYS, i + 0.7), 'support touch', 'tick'));
    h(WT(21), 'SUPPORT', 'bell', { pitch: 'E6' });
    h(WT(23), 'buyers', 'pop', { pitch: 'C5' });
    h(CUT.s3, 'whip to resistance', 'whoosh', { len: 0.35 });
    RES_TOUCH.forEach((i) => h(tAt(RES_KEYS, i + 0.7), 'resistance touch', 'tick'));
    h(WT(35), 'RESISTANCE', 'bell', { pitch: 'A5' });
    h(WT(37), 'sellers', 'pop', { pitch: 'G4' });
    h(WT(39), 'most important', 'thud');
    h(WT(42), 'BREAK', 'impact');
    h(WT(47), 'role swap', 'whoosh', { len: 0.45 });
    h(tAt(RES_KEYS, RES_RETEST + 0.7), 'retest', 'tick');
    h(CUT.s5, 'cut to trap', 'click');
    h(WT(51), 'warning', 'thud');
    h(WT(55), 'close back below', 'tick');
    h(WT(57), 'wick', 'blip', { pitch: 'A5' });
    h(WT(63), 'TRAP', 'thud');
    h(CUT.s6, 'back to the hook', 'whoosh', { len: 0.35 });
    h(WT(67), 'BOUNCE answer', 'bell', { pitch: 'E6' });
    h(CUT.s7, 'end card', 'whoosh', { len: 0.35 });
    h(WT(73), 'save', 'pop', { pitch: 'E5' });
    h(WT(78), 'follow', 'bell', { pitch: 'A5' });
  },
  draw(ctx, u, t) {
    if (!WORDS.length) { fill(ctx, C.bg); return; }
    scene(ctx, warp(t));
    chrome(ctx, t);
    // loop: the last 0.45 s eases into frame 0 of the hook
    const lp = prog(t, DUR - 0.45, DUR);
    if (lp > 0) withAlpha(ctx, E.inOutSine(lp), () => { sceneHook(ctx, 0, false); centerText(ctx, '@thepremium_chaser', 300, font(34, 500, UI), C.muted); });
  },
});
