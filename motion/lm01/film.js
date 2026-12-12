// Levels Masterclass Part 1: a level is a zone, not a line (Malayalam) for @thepremium_chaser. Pure function of time: window.seek(t) paints frame t.
// Timed in SECONDS against the aligned Malayalam VO (words.json, VO starts at 0.3 s); HITS converted to beats.
// Charts are illustrative (hand-built series), never real prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, text, fill, rrect, mix, shake, bump } = M;

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22',
};
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.666707, OFF = 0.00032, DUR = 43.8;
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
// A floor where bodies stop near 100.0-100.4 but wicks reach anywhere from 98.9 to 99.7: one line can't hold it.
const PRICE = series(
  [107.0, 106.0, 105.1, 103.9, 102.8, 101.6, 100.3, 101.6, 102.9, 103.6, 102.7, 101.8, 101.0, 100.1, 101.4, 102.8, 103.9,
    103.0, 101.9, 100.9, 100.2, 101.5, 102.9, 104.2, 105.4, 106.5],
  107.6, { 6: { l: 99.3 }, 7: { l: 100.05 }, 12: { l: 100.4 }, 13: { l: 99.7 }, 14: { l: 99.95 }, 19: { l: 100.3 }, 20: { l: 98.9 }, 21: { l: 100.0 } }, 31);
const TOUCH = [6, 13, 20];
// Part 2 teaser: a sharp, well-spaced top zone vs a tired bottom zone tested again and again
const MINI = series(
  [104, 106, 108.2, 109.5, 107.0, 104.5, 102.5, 101.0, 100.4, 101.8, 100.6, 101.2, 100.5, 101.4, 100.7, 102.8, 105.2, 107.6, 109.4, 106.6,
    104.0, 102.0, 100.6, 101.3, 100.4, 99.8],
  102.5, { 3: { h: 110.2 }, 18: { h: 110.1 } }, 8);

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

// ------------------------------------------------------------------ S1 hook + S5 reveal, S2-S4 zoomed lesson (one chart)
const ZONE = { top: 100.4, bot: 98.9, line: 99.3, bodyBot: 100.0, wideTop: 103.4, wideBot: 97.4 };
const KEYS = [[0, 13], [2.0, 26]];
const LO = 96.5, HI = 108.5, WIN = 26;
const CUT = { s2: WT(11) - 0.15, s5: WT(53) - 0.2, s6: WT(66) - 0.2 };
// camera: log-space push onto the floor for the lesson, back out for the reveal
function cam(t) {
  if (t < CUT.s2 - 0.1 || t > CUT.s5 + 0.2) return { z: 1, p: 0 };
  const pin = E.inOutCubic(prog(t, CUT.s2 - 0.1, CUT.s2 + 0.9));
  const pout = E.inOutCubic(prog(t, CUT.s5 - 0.9, CUT.s5 + 0.2));
  const p = pin * (1 - pout);
  return { z: Math.exp(lerp(0, Math.log(1.5), p)), p };
}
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
function hline(ctx, y, color, width, a = 1, p = 1) {
  withAlpha(ctx, a, () => {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W * clamp(p), y); ctx.stroke();
  });
}
function chipL(ctx, s, x, y, col, k, size = 46) {         // round letter chip
  badge(ctx, x, y, size * 0.85, clamp(k), col, (c) => text(c, s, 0, size * 0.36, font(size, 900, DISPLAY), C.bg, 'center'));
}
function scenePrice(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const { z, p } = cam(t);
  const vis = pw(t, KEYS);
  // chart space -> screen (the zoom pins the floor at y 1150)
  const step = (CH.x1 - CH.x0) / WIN;
  const px0 = (i) => CH.x0 + (i + 0.5) * step;
  const py0 = (q) => CH.y1 - (q - LO) / (HI - LO) * (CH.y1 - CH.y0);
  const fy = py0(99.7);
  const sx = (x) => lerp(x, W / 2 + (x - 560) * z, p > 0 ? 1 : 0);
  const sy = (y) => (p > 0 ? lerp(y, 1150 + (y - fy) * z, clamp(p * 4)) : y);
  ctx.save();
  if (p > 0) {
    const ty = lerp(fy, 1150, clamp(p * 4));
    ctx.translate(W / 2, ty); ctx.scale(z, z); ctx.translate(-560, -fy);
  }
  const { px, py } = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  const reveal = t >= CUT.s5;
  const hook = t < CUT.s2;
  const win = reveal ? E.inOutCubic(prog(t, WT(55) - 0.05, WT(55) + 0.4)) : 0;
  const fadeA = reveal ? E.outCubic(prog(t, WT(56), WT(56) + 0.5)) : 0;
  const fadeC = reveal ? E.outCubic(prog(t, WT(63), WT(63) + 0.5)) : 0;
  if (hook || reveal) {
    // C: far too wide
    const kc = hook ? E.outCubic(prog(t, WT(7) - 0.1, WT(7) + 0.3)) : 1;
    band(ctx, py, ZONE.wideTop, ZONE.wideBot, C.muted, kc * (1 - 0.7 * fadeC), 1, [8, 10]);
    // B: the zone
    const kb = hook ? E.outCubic(prog(t, WT(5) - 0.1, WT(5) + 0.3)) : 1;
    band(ctx, py, ZONE.top, ZONE.bot, mix(C.acc, C.green, win), kb, 1, win > 0.5 ? [] : [16, 10]);
    // A: a thin line
    const ka = hook ? E.inOutCubic(prog(t, WT(4) - 0.1, WT(4) + 0.35)) : 1;
    hline(ctx, py(ZONE.line), C.fg, 4, 1 - 0.75 * fadeA, ka);
  } else {
    // lesson: the thin line, then it grows into the zone
    const grow = E.inOutCubic(prog(t, WT(32) - 0.15, WT(32) + 0.5));
    const lineIn = E.inOutCubic(prog(t, WT(14) - 0.1, WT(14) + 0.45));
    // wick vs body toggle (S4): bottom edge slides between the wick-low and the lowest body
    const tog = clamp(E.inOutCubic(prog(t, WT(43) - 0.1, WT(43) + 0.3)) - E.inOutCubic(prog(t, WT(48), WT(48) + 0.4)));
    const bot = lerp(ZONE.line, lerp(ZONE.bot, ZONE.bodyBot, tog), grow), top = lerp(ZONE.line, ZONE.top, grow);
    if (grow > 0) band(ctx, py, top, bot, C.acc, grow, 1, []);
    hline(ctx, py(ZONE.line), C.fg, 4, 1 - grow, lineIn);
    // the misses: above (i13) and below (i20), and the one exact hit (i6)
    const above = E.outCubic(prog(t, WT(24) - 0.1, WT(24) + 0.3)) * (1 - grow);
    const below = E.outCubic(prog(t, WT(28) - 0.3, WT(28) + 0.1)) * (1 - grow);
    withAlpha(ctx, above, () => bracket(ctx, px(13) + 26, py(PRICE[13][2]), py(ZONE.line), C.acc));
    withAlpha(ctx, below, () => bracket(ctx, px(20) + 26, py(ZONE.line), py(PRICE[20][2]), C.red));
    // edges named
    const kb = SPR(t, WT(35) - 0.1, SPRING.snappy), kw = SPR(t, WT(38) - 0.1, SPRING.snappy);
    if (grow > 0.9) {
      TOUCH.forEach((i, j) => {
        withAlpha(ctx, clamp(kb), () => dot(ctx, px(i), py(Math.min(PRICE[i][0], PRICE[i][3])), 9, C.fg));
        withAlpha(ctx, clamp(kw), () => dot(ctx, px(i), py(PRICE[i][2]), 9, C.red));
      });
    }
    TOUCH.forEach((i, j) => ringAt(ctx, px(i), py(99.6), t, WT(40) - 0.2 + j * 0.15, C.green));
  }
  ctx.restore();
  return { px, py, sx: (x) => (p > 0 ? W / 2 + (x - 560) * z : x), syF: (y) => (p > 0 ? lerp(fy, 1150, clamp(p * 4)) + (y - fy) * z : y), win, fadeA, fadeC, reveal, hook };
}
function bracket(ctx, x, y1, y2, col) {
  ctx.strokeStyle = col; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x + 14, y1); ctx.lineTo(x + 14, y2); ctx.lineTo(x, y2); ctx.stroke();
}
function sceneMain(ctx, t) {
  const S = scenePrice(ctx, t);
  const { py } = S;
  const Y = (q) => S.syF(py(q));
  // labels (screen space, so they stay crisp and readable when zoomed)
  if (S.hook || S.reveal) {
    const k = (i) => (S.hook ? SPR(t, WT(i) - 0.05, SPRING.bouncy) : 1);
    chipL(ctx, 'A', W - 330, Y(ZONE.line), C.fg, k(4) * (1 - 0.6 * S.fadeA));
    chipL(ctx, 'B', W - 210, Y((ZONE.top + ZONE.bot) / 2) - 70, mix(C.acc, C.green, S.win), k(5));
    chipL(ctx, 'C', W - 90, Y(ZONE.wideTop) - 6, C.muted, k(7) * (1 - 0.6 * S.fadeC));
    if (S.reveal) {
      crossMark(ctx, W - 330, Y(ZONE.line), 66, E.outCubic(prog(t, WT(56), WT(56) + 0.35)), C.red);
      crossMark(ctx, W - 90, Y(ZONE.wideTop) - 6, 66, E.outCubic(prog(t, WT(63), WT(63) + 0.35)), C.red);
      const bk = SPR(t, WT(55), SPRING.bouncy);
      badge(ctx, W - 210 + 62, Y((ZONE.top + ZONE.bot) / 2) - 120, 32, clamp(bk), C.fg, () => {});
      if (bk > 0) checkMark(ctx, W - 148, Y((ZONE.top + ZONE.bot) / 2) - 120, 38, E.outCubic(prog(t, WT(55) + 0.1, WT(55) + 0.4)), C.green);
      // notes
      const n1 = SPR(t, WT(57) - 0.1), n2 = SPR(t, WT(61) - 0.1), n3 = SPR(t, WT(64) - 0.1);
      const which = t < WT(60) - 0.1 ? 0 : t < WT(63) - 0.1 ? 1 : 2;
      const notes = [['A = ഒരു line മാത്രം', C.fg, C.bg, n1], ['B = ശരിയായ zone', C.green, C.bg, n2], ['C = വളരെ വലുത്', C.muted, C.bg, n3]];
      const [ns, nc, nt, nk] = notes[which];
      pillAt(ctx, ns, W / 2, 1320, nc, clamp(nk), 48, nt, 'center');
    }
  } else {
    // lesson labels
    const above = SPR(t, WT(24) - 0.1, SPRING.bouncy), below = SPR(t, WT(28) - 0.3, SPRING.bouncy);
    const grow = prog(t, WT(32) - 0.15, WT(32) + 0.2);
    if (grow < 1) {
      const X = (i) => S.sx(S.px(i));
      const ring2 = (x, y, col, k) => withAlpha(ctx, clamp(k) * (1 - grow), () => {
        ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 52 * clamp(k), 0, M.TAU); ctx.stroke(); });
      ring2(X(13), Y(99.5), C.acc, above);
      ring2(X(20), Y(99.1), C.red, below);
      pillAt(ctx, 'line-ന് മുകളിൽ', X(13), Y(99.5) + 110, C.acc, clamp(above) * (1 - grow), 42, C.bg, 'center');
      pillAt(ctx, 'wick താഴെ', Math.min(X(20), W - 170), Y(99.1) + 110, C.red, clamp(below) * (1 - grow), 42, C.fg, 'center');
    }
    const kb = SPR(t, WT(35) - 0.1, SPRING.snappy), kw = SPR(t, WT(38) - 0.1, SPRING.snappy);
    const toggling = t > WT(41) - 0.3;
    if (!toggling) {
      pillAt(ctx, 'BODIES', W - 60, Y(ZONE.top) - 44, C.fg, clamp(kb), 36, C.bg, 'right');
      pillAt(ctx, 'WICKS', W - 60, Y(ZONE.bot) + 44, C.red, clamp(kw), 36, C.fg, 'right');
    } else {
      toggle(ctx, t);
    }
  }
  // headlines
  if (S.hook) {
    const q = SPR(t, 0.05, SPRING.snappy);
    withAlpha(ctx, clamp(q), () => centerText(ctx, 'Support എവിടെ?', 470 + (1 - q) * 40, font(84, 900, DISPLAY), C.fg));
    const m = SPR(t, WT(8) - 0.1, SPRING.snappy);
    withAlpha(ctx, clamp(m), () => centerText(ctx, 'A, B or C?  മനസ്സിൽ ഉത്തരം വെക്കൂ', 560 + (1 - m) * 20, font(40, 700, UI), C.acc));
  } else if (S.reveal) {
    const q = SPR(t, WT(53) - 0.1, SPRING.snappy);
    withAlpha(ctx, clamp(q), () => centerText(ctx, 'ഉത്തരം?', 470 + (1 - q) * 40, font(84, 900, DISPLAY), C.fg));
    withAlpha(ctx, S.win, () => centerText(ctx, 'B: ഒരു zone', 570, font(66, 900, DISPLAY), C.green));
  } else if (t < WT(29) - 0.15) {
    const k = SPR(t, WT(16) - 0.1, SPRING.bouncy);
    withAlpha(ctx, clamp(k), () => {
      centerText(ctx, 'Price കൃത്യം line-ൽ', 455 + (1 - k) * 40, font(60, 900, DISPLAY), C.fg);
      centerText(ctx, 'നിൽക്കില്ല', 545 + (1 - k) * 40, font(74, 900, DISPLAY), C.red);
    });
  } else if (t < WT(41) - 0.3) {
    headline(ctx, t, WT(30) - 0.1, 'LEVEL = ZONE', C.acc, 'bodies മുതൽ wicks വരെ');
  } else {
    const k = SPR(t, WT(49) - 0.1, SPRING.bouncy);
    withAlpha(ctx, clamp(k), () => {
      centerText(ctx, 'എപ്പോഴും', 455 + (1 - k) * 40, font(60, 900, DISPLAY), C.fg);
      centerText(ctx, 'ഒരേ രീതി', 545 + (1 - k) * 40, font(80, 900, DISPLAY), C.green);
    });
    if (k > 0) checkMark(ctx, W / 2 + textW(ctx, 'ഒരേ രീതി', font(80, 900, DISPLAY)) / 2 + 50, 520, 60, E.outCubic(prog(t, WT(50), WT(50) + 0.4)), C.green);
  }
}
function toggle(ctx, t) {          // WICK | BODY switch under the zone
  const k = SPR(t, WT(41) - 0.25, SPRING.bouncy);
  if (k <= 0) return;
  const tog = clamp(E.inOutCubic(prog(t, WT(43) - 0.1, WT(43) + 0.3)) - E.inOutCubic(prog(t, WT(48), WT(48) + 0.4)));
  const w = 420, h = 84, x = W / 2, y = 1330;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.stroke();
  const kx = lerp(-w / 4, w / 4, tog);
  rrect(ctx, kx - w / 4 + 6, -h / 2 + 6, w / 2 - 12, h - 12, (h - 12) / 2); ctx.fillStyle = C.acc; ctx.fill();
  text(ctx, 'WICK', -w / 4, 13, font(36, 900, DISPLAY), tog < 0.5 ? C.bg : C.muted, 'center');
  text(ctx, 'BODY', w / 4, 13, font(36, 900, DISPLAY), tog >= 0.5 ? C.bg : C.muted, 'center');
  ctx.restore();
}

// ------------------------------------------------------------------ S6 end card + Part 2 teaser
function miniChart(ctx, x0, y0, w, h, a) {
  const lo = 95, hi = 113, n = MINI.length, step = w / n;
  const py = (q) => y0 + h - (q - lo) / (hi - lo) * h;
  withAlpha(ctx, a, () => {
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    [[108.6, 110.2, C.green, 'STRONG?'], [99.2, 100.6, C.red, 'WEAK?']].forEach(([b, tp, col, s]) => {
      ctx.fillStyle = col; ctx.globalAlpha *= 0.22; ctx.fillRect(x0, py(tp), w, py(b) - py(tp)); ctx.globalAlpha /= 0.22;
      text(ctx, s, x0 + w - 16, py(tp) - 12, font(34, 900, DISPLAY), col, 'right');
    });
    MINI.forEach(([o, hh, l, c], i) => {
      const x = x0 + (i + 0.5) * step, col = c >= o ? C.green : C.red;
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, py(hh)); ctx.lineTo(x, py(l)); ctx.stroke();
      ctx.fillStyle = col; ctx.fillRect(x - step * 0.3, py(Math.max(o, c)), step * 0.6, Math.max(3, py(Math.min(o, c)) - py(Math.max(o, c))));
    });
    ctx.restore();
  });
}
function sceneEnd(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const bk = SPR(t, CUT.s6 + 0.05, SPRING.snappy);
  pillAt(ctx, 'LEVELS MASTERCLASS · PART 1', W / 2, 420, C.card, clamp(bk), 32, C.acc, 'center');
  const q = SPR(t, WT(66) - 0.1, SPRING.bouncy);
  withAlpha(ctx, clamp(q), () => {
    centerText(ctx, 'നിങ്ങൾ level', 520 + (1 - q) * 40, font(62, 900, DISPLAY), C.fg);
    centerText(ctx, 'എങ്ങനെ വരയ്ക്കുന്നു?', 605 + (1 - q) * 40, font(66, 900, DISPLAY), C.acc);
  });
  const c = SPR(t, WT(70) - 0.1, SPRING.bouncy);
  if (c > 0) {
    const f = font(48, 800, UI), s = 'Comment-ൽ പറയൂ', w = textW(ctx, s, f) + 140;
    ctx.save(); ctx.translate(W / 2, 715); ctx.scale(c, c);
    rrect(ctx, -w / 2, -46, w, 92, 46); ctx.fillStyle = C.acc; ctx.fill();
    bubble(ctx, -w / 2 + 64, -2, 56, C.bg);
    text(ctx, s, -w / 2 + 116, 17, f, C.bg, 'left');
    ctx.restore();
  }
  // Part 2 teaser card
  const tk = SPR(t, WT(72) - 0.1, SPRING.snappy);
  if (tk > 0) {
    const cw = 900, ch = 380, cx = W / 2, cy = 1010 + (1 - tk) * 60;
    withAlpha(ctx, clamp(tk), () => {
      rrect(ctx, cx - cw / 2, cy - ch / 2, cw, ch, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.stroke();
      miniChart(ctx, cx - cw / 2 + 24, cy - ch / 2 + 70, cw - 48, ch - 90, 1);
      text(ctx, 'എല്ലാ zone-ഉം ഒരുപോലെ ശക്തമല്ല', cx - cw / 2 + 30, cy - ch / 2 + 52, font(36, 800, UI), C.fg, 'left');
    });
    const pk = SPR(t, WT(77) - 0.1, SPRING.bouncy);
    if (pk > 0) {
      ctx.save(); ctx.translate(cx + cw / 2 - 70, cy - ch / 2 - 6); ctx.rotate(0.08); ctx.scale(pk, pk);
      rrect(ctx, -110, -40, 220, 80, 16); ctx.fillStyle = C.acc; ctx.fill();
      text(ctx, 'PART 2', 0, 15, font(42, 900, DISPLAY), C.bg, 'center');
      ctx.restore();
    }
  }
  const sv = SPR(t, WT(79) - 0.1, SPRING.bouncy);
  if (sv > 0) {
    ctx.save(); ctx.translate(W / 2 - 200, 1290); ctx.scale(sv, sv);
    bookmark(ctx, -110, -20, 56, C.acc);
    text(ctx, 'Save', 10, 6, font(66, 900, DISPLAY), C.fg, 'center');
    ctx.restore();
  }
  const fk = SPR(t, WT(81) - 0.1, SPRING.bouncy);
  withAlpha(ctx, clamp(fk), () => text(ctx, 'Follow', W / 2 + 170, 1296 + (1 - fk) * 20, font(66, 900, DISPLAY), C.acc, 'center'));
}

// ------------------------------------------------------------------ timeline
function scene(ctx, t) {
  if (t < CUT.s6 - 0.17) return sceneMain(ctx, t);
  if (t < CUT.s6 + 0.17) {
    const p = E.inOutCubic(prog(t, CUT.s6 - 0.17, CUT.s6 + 0.17));
    ctx.save(); ctx.translate(-p * W, 0); sceneMain(ctx, t); ctx.restore();
    ctx.save(); ctx.translate((1 - p) * W, 0); sceneEnd(ctx, t); ctx.restore();
    return;
  }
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
    h(WT(4), 'A', 'pop', { pitch: 'C5' });
    h(WT(5), 'B', 'pop', { pitch: 'E5' });
    h(WT(7), 'C', 'pop', { pitch: 'G5' });
    h(WT(8), 'think', 'blip', { pitch: 'C6' });
    h(CUT.s2, 'push in', 'whoosh', { len: 0.6 });
    h(WT(14), 'line', 'tick');
    h(WT(16), 'price wont sit', 'thud');
    h(WT(24), 'above', 'blip', { pitch: 'E5' });
    h(WT(28) - 0.2, 'below', 'blip', { pitch: 'A4' });
    h(WT(32) - 0.1, 'zone grows', 'swell');
    h(WT(35), 'bodies', 'tick');
    h(WT(38), 'wicks', 'tick');
    h(WT(40), 'all inside', 'bell', { pitch: 'E6' });
    h(WT(43), 'toggle body', 'click');
    h(WT(48), 'toggle back', 'click');
    h(WT(50), 'same method', 'pop', { pitch: 'E5' });
    h(CUT.s5 - 0.4, 'pull out', 'whoosh', { len: 0.5 });
    h(WT(55), 'answer B', 'bell', { pitch: 'E6' });
    h(WT(56), 'A out', 'thud');
    h(WT(63), 'C out', 'thud');
    h(CUT.s6, 'end card', 'whoosh', { len: 0.35 });
    h(WT(70), 'comment', 'boing');
    h(WT(72), 'part 2 teaser', 'riser');
    h(WT(77), 'PART 2', 'impact');
    h(WT(79), 'save', 'pop', { pitch: 'E5' });
    h(WT(81), 'follow', 'bell', { pitch: 'A5' });
  },
  draw(ctx, u, t) {
    scene(ctx, t);
    chrome(ctx, t);
    const lp = prog(t, DUR - 0.45, DUR);
    if (lp > 0) withAlpha(ctx, E.inOutSine(lp), () => { sceneMain(ctx, 0); chrome(ctx, 0); });
  },
});
