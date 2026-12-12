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
// ------------------------------------------------------------------ Indicators Masterclass Part 10: where to start + cheat sheet
const T = { mind: WT(5), s2: WT(8) - 0.2, ema: WT(10), vwap: WT(11), rsi: WT(12), st: WT(14), atr: WT(15),
  s3: WT(16) - 0.2, save: WT(21), rules: [WT(24), WT(26), WT(29), WT(32), WT(36), WT(38), WT(43), WT(46), WT(49), WT(51)], end: WT(53) - 0.2 };
const ALL = [['EMA', C.acc], ['VWAP', PURPLE], ['RSI', PURPLE], ['MACD', BLUE], ['Supertrend', C.green], ['ATR', C.acc], ['Bollinger', BLUE], ['Stochastic', BLUE], ['Ichimoku', C.red]];
function sceneHook(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  ALL.forEach(([s, col], j) => {
    const x = 200 + (j % 3) * 340 + 30 * Math.sin(j * 2.1 + t * 1.2), y = 720 + Math.floor(j / 3) * 190 + 20 * Math.cos(j * 1.3 + t * 1.5);
    pillAt(ctx, s, x, y, C.card, clamp(SPR(t, 0.05 + j * 0.12, SPRING.bouncy)), 42, col, 'center');
  });
  stack(ctx, t, -1, 'ആദ്യം പഠിക്കേണ്ട', 'indicators ഏതൊക്കെ?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
const TIERS = [['1. START', C.green, [['EMA', T.ema], ['VWAP', T.vwap], ['RSI', T.rsi]], 680],
  ['2. NEXT', C.acc, [['Supertrend', T.st], ['ATR', T.atr]], 900],
  ['3. LATER', C.muted, [['MACD', T.atr + 0.4], ['Bollinger', T.atr + 0.5], ['Stochastic', T.atr + 0.6], ['Ichimoku', T.atr + 0.7]], 1100]];
function sceneTiers(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  TIERS.forEach(([name, col, items, y], j) => {
    const k = clamp(SPR(t, T.s2 + 0.2 + j * 0.15, SPRING.snappy)); if (k <= 0) return;
    withAlpha(ctx, k, () => { rrect(ctx, 60, y, W - 120, 170, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, name, 100, y + 56, font(40, 900, DISPLAY), col, 'left'); });
    let x = 100; const sz = items.length > 3 ? 30 : 40;
    items.forEach(([s, t0]) => { pillAt(ctx, s, x, y + 118, col, pop(t, t0), sz, col === C.muted ? C.bg : C.bg, 'left'); x += textW(ctx, s, font(sz, 800, DISPLAY)) + sz * 0.9 + 22; });
  });
  stack(ctx, t, T.s2 + 0.1, 'Beginners-ന്', 'ഈ ക്രമത്തിൽ', C.green);
}
const RULES = ['Price ആദ്യം, indicator lag ചെയ്യും', 'EMA = trend-ന്റെ ദിശ', 'Crossover = filter, entry അല്ല', 'EMA = moving zone, line അല്ല', 'VWAP = intraday മാത്രം',
  'RSI 70 / 30 = zone, signal അല്ല', 'Divergence = warning മാത്രം', 'Supertrend sideways-ൽ fail', 'SL buffer = ATR നോക്കി', 'ഒന്നോ രണ്ടോ indicators മതി'];
function sceneSheet(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const k = clamp(SPR(t, T.s3 + 0.2, SPRING.snappy));
  withAlpha(ctx, k, () => {
    rrect(ctx, 50, 630, W - 100, 640, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.acc; ctx.lineWidth = 4; ctx.stroke();
    text(ctx, 'INDICATORS CHEAT SHEET', 90, 690, font(36, 900, DISPLAY), C.acc, 'left');
  });
  RULES.forEach((s, j) => {
    const kr = clamp(SPR(t, T.rules[j] - 0.1, SPRING.snappy)); if (kr <= 0) return;
    const y = 750 + j * 52;
    withAlpha(ctx, kr, () => { chipL(ctx, String(j + 1), 110, y - 11, C.acc, 1, 32); text(ctx, s, 150, y, font(33, 700, UI), C.fg, 'left'); });
  });
  const sv = pop(t, T.save);
  if (sv > 0) { ctx.save(); ctx.translate(W - 170, 660); ctx.rotate(0.1); ctx.scale(sv, sv); rrect(ctx, -100, -38, 200, 76, 16); ctx.fillStyle = C.acc; ctx.fill();
    bookmark(ctx, -55, 0, 34, C.bg); text(ctx, 'SAVE', 25, 15, font(40, 900, DISPLAY), C.bg, 'center'); ctx.restore(); }
  stack(ctx, t, T.s3 + 0.1, 'Cheat sheet', 'Save ചെയ്ത് വെക്കൂ');
}
function teaser(ctx, x0, y0, w, h, t) {
  const d = gen(30, (i) => 100 + 0.25 * i + 1.3 * Math.sin(i * 0.55), 21), m = miniCandles(ctx, d, x0, y0, w, h, 98, 109);
  ctx.fillStyle = withA(C.green, 0.25); ctx.fillRect(x0, m.py(101.6), w, m.py(100.8) - m.py(101.6));
  pline(ctx, m.px, m.py, ema(d, 8), 29 * E.inOutCubic(prog(t, WT(60), WT(60) + 1)), C.acc, 5);
}
const END = { series: 'INDICATORS MASTERCLASS', part: 10, stamp: 'NEXT SERIES', cut: T.end, tQ: WT(53), tC: WT(58), tTeaser: WT(60), tStamp: WT(62), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['ഏറ്റവും ഉപകാരപ്പെട്ട part', 'ഏതായിരുന്നു, എന്തുകൊണ്ട്?'], teaserTitle: 'Levels + Indicators setups', teaser };
function scene(ctx, t) { chain(ctx, t, [[0, sceneHook], [T.s2, sceneTiers], [T.s3, sceneSheet], [T.end, (c, tt) => endCard(c, tt, END)]]); }
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  for (let j = 0; j < 9; j++) h(0.05 + j * 0.12, 'chip ' + j, 'tick');
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'tiers', 'whoosh', { len: 0.4 });
  [T.ema, T.vwap, T.rsi].forEach((x, j) => h(x, 'start ' + j, 'pop', { pitch: ['C5', 'E5', 'G5'][j] }));
  h(T.st, 'next 1', 'pop', { pitch: 'C5' }); h(T.atr, 'next 2', 'pop', { pitch: 'E5' });
  h(T.s3, 'sheet', 'whoosh', { len: 0.4 }); h(T.save, 'SAVE', 'impact');
  T.rules.forEach((x, j) => h(x, 'rule ' + j, 'tick'));
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(58), 'comment', 'boing'); h(WT(60), 'teaser', 'riser'); h(WT(62), 'NEXT', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
