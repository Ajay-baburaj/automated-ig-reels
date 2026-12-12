// ------------------------------------------------------------------ Indicators Masterclass Part 1: an indicator is not magic
const T = {
  c1: WT(1), c2: WT(2), c3: WT(3), c4: WT(4), mind: WT(5),
  s2: WT(8) - 0.2, dots: WT(12), line: WT(16),
  s3: WT(18) - 0.2, lagDraw: WT(19), lag: WT(22),
  s4: WT(25) - 0.2, k1: WT(28), k1a: WT(30), k1b: WT(31), k2: WT(32), k2a: WT(34),
  s5: WT(35) - 0.2, buy: WT(40), sell: WT(43), conf: WT(44),
  s6: WT(46) - 0.2, price: WT(47), one: WT(50),
  end: WT(54) - 0.2,
};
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
// a value series as a line in chart space, drawn on up to index `to` (fractional)
function pline(ctx, px, py, vals, to, col, w = 6, a = 1, dash = null) {
  if (to <= 0 || a <= 0) return;
  withAlpha(ctx, a, () => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(px(0), py(vals[0]));
    const n = Math.min(vals.length - 1, Math.floor(to));
    for (let i = 1; i <= n; i++) ctx.lineTo(px(i), py(vals[i]));
    const f = to - n; if (f > 0 && n + 1 < vals.length) ctx.lineTo(lerp(px(n), px(n + 1), f), py(lerp(vals[n], vals[n + 1], f)));
    ctx.stroke(); ctx.restore();
  });
}
function stLine(ctx, px, py, to, a) {
  if (a <= 0) return;
  withAlpha(ctx, a, () => {
    for (let i = 1; i <= Math.min(ST.val.length - 1, to); i++) {
      if (ST.dir[i] !== ST.dir[i - 1]) continue;
      ctx.strokeStyle = ST.dir[i] ? C.green : C.red; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px(i - 1), py(ST.val[i - 1])); ctx.lineTo(px(i), py(ST.val[i])); ctx.stroke();
    }
  });
}
// the main chart with up to four overlays (each with its own opacity)
const N = PRICE.length;
function busy(ctx, aE1, aE2, aBB, aST, vis = N) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  const n = Math.min(vis, N) - 1;
  pline(ctx, r.px, r.py, BB[0], n, PURPLE, 4, aBB, [10, 8]); pline(ctx, r.px, r.py, BB[1], n, PURPLE, 4, aBB, [10, 8]);
  stLine(ctx, r.px, r.py, n, aST);
  pline(ctx, r.px, r.py, E21, n, BLUE, 6, aE2);
  pline(ctx, r.px, r.py, E9, n, C.acc, 6, aE1);
  return r;
}
const draw = (t, t0, d = 0.45) => E.outCubic(prog(t, t0 - 0.1, t0 - 0.1 + d));
const pop = (t, t0) => clamp(SPR(t, t0, SPRING.bouncy));
// ---------------------------------------------------------------- hook: how many indicators does this chart need?
function sceneHook(ctx, t) {
  busy(ctx, draw(t, T.c1), draw(t, T.c2), draw(t, T.c3), draw(t, T.c4));
  [['EMA 5', C.acc, T.c1], ['EMA 12', BLUE, T.c2], ['Bands', PURPLE, T.c3], ['Supertrend', C.green, T.c4]].forEach(([s, col, t0], j) =>
    pillAt(ctx, s, 80 + (j % 2) * 300, 690 + Math.floor(j / 2) * 72, C.card, pop(t, t0), 32, col, 'left'));
  stack(ctx, t, -1, 'ഈ chart-ൽ എത്ര', 'indicators വേണം?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 40, C.fg, 'center');
}
// ---------------------------------------------------------------- not magic: maths on past closes
function sceneMaths(ctx, t) {
  const r = busy(ctx, 0, 0, 0, 0);
  const pd = prog(t, T.dots - 0.1, T.line - 0.2);
  for (let i = 0; i < N; i++) {
    const k = clamp((pd * N - i) * 1.5); if (k <= 0) continue;
    dot(ctx, r.px(i), r.py(PRICE[i][3]), 9 * k, C.fg);
  }
  pline(ctx, r.px, r.py, E21, (N - 1) * E.inOutCubic(prog(t, T.line - 0.2, T.line + 0.9)), C.acc, 8);
  pillAt(ctx, 'Closes-ന്റെ average = ഒരു line', W / 2, 1310, C.acc, pop(t, T.line + 0.4), 38, C.bg, 'center');
  swap(ctx, t, T.s2 + 0.1, ['Indicator', 'magic അല്ല'], T.dots, ['പഴയ price-ന്റെ', 'കണക്ക് മാത്രം']);
}
// ---------------------------------------------------------------- lag: the EMA turns after price
function sceneLag(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const n = LAGD.length;
  const vis = 9 + (n - 9) * E.inOutSine(prog(t, T.s3 + 0.2, T.lag - 0.5));
  const r = chart(ctx, LAGD, vis, { lo: LLO, hi: LHI, win: LWIN, lead: 1 });
  pline(ctx, r.px, r.py, LE, Math.min(vis, n) - 1, C.acc, 8);
  const xa = r.px(LTOP), xb = r.px(LETOP), y = r.py(LAGD[LTOP][1]) - 60;
  const kp = pop(t, T.lagDraw);
  if (kp > 0) { dot(ctx, xa, r.py(LAGD[LTOP][1]) - 14, 12 * kp, C.fg); pillAt(ctx, 'Price top', xa - 40, r.py(LAGD[LTOP][1]) + 10, C.fg, kp, 32, C.bg, 'right'); }
  if (vis > LETOP + 0.6) {
    const ke = pop(t, T.lag - 0.4);
    dot(ctx, xb, r.py(LE[LETOP]), 12 * ke, C.acc);
    pillAt(ctx, 'EMA top', xb + 20, r.py(LE[LETOP]) - 70, C.acc, ke, 32, C.bg, 'left');
  }
  const kl = pop(t, T.lag);
  if (kl > 0) {
    withAlpha(ctx, kl, () => arrowH(ctx, xa, xb, y, C.red, 6));
    bigPill(ctx, 'LAG', (xa + xb) / 2, r.py(101.6), kl, C.red, C.fg, 60, -0.05);
  }
  stack(ctx, t, T.s3 + 0.1, 'Indicator എപ്പോഴും', 'price-ന് പിന്നിൽ', C.red);
}
// ---------------------------------------------------------------- two families: trend vs momentum
function miniTrend(ctx, x, y, w, h, p) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w * p, h); ctx.clip();
  ctx.strokeStyle = C.fg; ctx.lineWidth = 4; ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const u = i / 40; ctx.lineTo(x + u * w, y + h * (0.85 - 0.7 * u) + Math.sin(u * 19) * 14); } ctx.stroke();
  ctx.strokeStyle = C.acc; ctx.lineWidth = 6; ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const u = i / 40; ctx.lineTo(x + u * w, y + h * (0.92 - 0.7 * u)); } ctx.stroke(); ctx.restore();
}
function miniOsc(ctx, x, y, w, h, p) {
  ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
  [0.2, 0.8].forEach((v) => { ctx.beginPath(); ctx.moveTo(x, y + h * v); ctx.lineTo(x + w, y + h * v); ctx.stroke(); }); ctx.setLineDash([]);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w * p, h); ctx.clip();
  ctx.strokeStyle = PURPLE; ctx.lineWidth = 6; ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const u = i / 60; ctx.lineTo(x + u * w, y + h * (0.5 - 0.38 * Math.sin(u * 11) * (0.6 + 0.4 * Math.sin(u * 3)))); } ctx.stroke(); ctx.restore();
}
function sceneTypes(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  [[T.s4 + 0.55, 'TREND', 'ദിശ കാണിക്കും', C.acc, [['EMA', T.k1a], ['Supertrend', T.k1b]], miniTrend, 690],
    [T.s4 + 0.85, 'MOMENTUM', 'വേഗത കാണിക്കും', PURPLE, [['RSI', T.k2a]], miniOsc, 990]].forEach(([t0, a, b, col, chips, mini, y0]) => {
    const k = clamp(SPR(t, t0 - 0.3, SPRING.snappy)); if (k <= 0) return;
    const y = y0 + (1 - k) * 50;
    withAlpha(ctx, k, () => {
      rrect(ctx, 70, y, W - 140, 260, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, a, 120, y + 78, font(58, 900, DISPLAY), col, 'left');
      text(ctx, b, 120, y + 132, font(36, 700, UI), C.muted, 'left');
      mini(ctx, 620, y + 40, 330, 180, E.inOutCubic(prog(t, t0, t0 + 1.0)));
    });
    let x = 120;
    chips.forEach(([s, tc]) => { pillAt(ctx, s, x, y + 200, col, pop(t, tc), 36, C.bg, 'left'); x += textW(ctx, s, font(36, 800, DISPLAY)) + 70; });
  });
  stack(ctx, t, T.s4 + 0.1, 'Indicators:', 'രണ്ട് തരം');
}
// ---------------------------------------------------------------- too many: one says buy, one says sell
function sceneMess(ctx, t) {
  ctx.save(); shake(ctx, B(t), B(T.conf), 14);
  const r = busy(ctx, 1, 1, 1, 1);
  ctx.restore();
  const kb = pop(t, T.buy), ks = pop(t, T.sell);
  pillAt(ctx, 'BUY', r.px(21) , r.py(PRICE[21][2]) + 80, C.green, kb, 40, C.bg, 'center');
  pillAt(ctx, 'SELL', r.px(24), r.py(PRICE[24][1]) - 80, C.red, ks, 40, C.fg, 'center');
  bigPill(ctx, 'CONFUSION', W / 2, 1290, pop(t, T.conf), C.red, C.fg, 62, -0.04);
  stack(ctx, t, T.s5 + 0.1, 'ഒരുപാട് indicators', 'ഒരുമിച്ച്?', C.red);
}
// ---------------------------------------------------------------- answer: price first, then one or two
function sceneAns(ctx, t) {
  const f = 1 - E.inOutCubic(prog(t, T.s6 + 0.1, T.price + 0.3));
  const r = busy(ctx, 1, f, f, f);
  ringAt(ctx, r.px(N - 1), r.py(PRICE[N - 1][3]), t, T.price, C.green);
  const k1 = pop(t, T.price), k2 = pop(t, T.one);
  pillAt(ctx, 'PRICE', W / 2 - 150, 1300, C.fg, k1, 44, C.bg, 'center');
  withAlpha(ctx, k2, () => text(ctx, '+', W / 2 - 25, 1316, font(60, 900, DISPLAY), C.fg, 'center'));
  pillAt(ctx, '1-2 indicators', W / 2 + 175, 1300, C.acc, k2, 44, C.bg, 'center');
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Price ആദ്യം', C.green);
}
// teaser: an uptrend with one EMA under it
function teaser(ctx, x0, y0, w, h, t) {
  const d = PRICE.slice(4, 24), lo = 101, hi = 109.5;
  miniCandles(ctx, d, x0, y0, w, h, lo, hi);
  const e = E21.slice(4, 24), p = E.inOutCubic(prog(t, WT(62), WT(62) + 1));
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w * p, h); ctx.clip();
  ctx.strokeStyle = C.acc; ctx.lineWidth = 6; ctx.beginPath();
  e.forEach((v, i) => ctx.lineTo(x0 + (i + 0.5) * w / e.length, y0 + h - (v - lo) / (hi - lo) * h)); ctx.stroke(); ctx.restore();
}
const END = { series: 'INDICATORS MASTERCLASS', part: 1, cut: T.end, tQ: WT(54), tC: WT(60), tTeaser: WT(62), tStamp: WT(63), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങളുടെ chart-ൽ ഏതൊക്കെ', 'indicators ഉണ്ട്, എന്തിന്?'], teaserTitle: 'EMA: trend ഒരു line-ൽ', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneMaths], [T.s3, sceneLag], [T.s4, sceneTypes], [T.s5, sceneMess], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.c1, 'ema5', 'pop', { pitch: 'C5' });
  h(T.c2, 'ema12', 'pop', { pitch: 'D5' });
  h(T.c3, 'bands', 'pop', { pitch: 'E5' });
  h(T.c4, 'supertrend', 'pop', { pitch: 'G5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'maths', 'whoosh', { len: 0.4 });
  h(T.dots, 'dots', 'tick');
  h(T.line, 'line', 'riser');
  h(T.s3, 'lag', 'whoosh', { len: 0.4 });
  h(T.lagDraw, 'price top', 'pop', { pitch: 'E5' });
  h(T.lag, 'LAG', 'thud');
  h(T.s4, 'types', 'whoosh', { len: 0.4 });
  h(T.k1, 'trend', 'pop', { pitch: 'C5' });
  h(T.k2, 'momentum', 'pop', { pitch: 'G5' });
  h(T.s5, 'mess', 'whoosh', { len: 0.4 });
  h(T.buy, 'buy', 'pop', { pitch: 'E5' });
  h(T.sell, 'sell', 'pop', { pitch: 'C5' });
  h(T.conf, 'confusion', 'impact');
  h(T.s6, 'answer', 'riser');
  h(T.price, 'price', 'bell', { pitch: 'E6' });
  h(T.one, 'one or two', 'pop', { pitch: 'G5' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(60), 'comment', 'boing');
  h(WT(62), 'teaser', 'riser');
  h(WT(63), 'PART 2', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
