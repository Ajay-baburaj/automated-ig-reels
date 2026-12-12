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
// ------------------------------------------------------------------ Indicators Masterclass Part 2: EMA, the trend in one line
const T = {
  up: WT(3), dn: WT(5), sw: WT(7),
  s2: WT(12) - 0.2, line: WT(14), sw2: WT(17), wt: WT(20),
  s3: WT(24) - 0.2, st1: WT(29), p2: WT(30) - 0.1, st2: WT(34), p3: WT(35) - 0.1, cr3: WT(41), st3: WT(43), no3: WT(47),
  s4: WT(48) - 0.2, ans: WT(49), above: WT(52),
  end: WT(54) - 0.2,
};
function main(ctx, aE, eTo = N - 1) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, N, { lo: LO, hi: HI, win: WIN, lead: 1 });
  pline(ctx, r.px, r.py, E20, eTo, C.acc, 8, aE, 14);
  return r;
}
// ---------------------------------------------------------------- hook: up, down or sideways?
function sceneHook(ctx, t) {
  main(ctx, 0);
  [['UP?', C.green, C.bg, T.up], ['DOWN?', C.red, C.fg, T.dn], ['SIDEWAYS?', C.card, C.fg, T.sw]].forEach(([s, col, tx, t0], j) =>
    pillAt(ctx, s, W / 2 + (j - 1) * 310, 1300, col, pop(t, t0), 42, tx, 'center'));
  stack(ctx, t, -1, 'ഈ chart-ൽ trend', 'Up, down, sideways?');
}
// ---------------------------------------------------------------- what the EMA is
function sceneEma(ctx, t) {
  const r = main(ctx, 1, 14 + (N - 1 - 14) * E.inOutCubic(prog(t, T.line - 0.2, T.line + 1.2)));
  pillAt(ctx, '20 EMA', r.px(N - 1) + 20, r.py(E20[N - 1]) + 60, C.acc, pop(t, T.line + 1.1), 34, C.bg, 'right');
  const kw = E.outCubic(prog(t, T.wt - 0.2, T.wt + 0.6));
  if (kw > 0) {
    const k = 2 / 21, n = 12, base = 1340;
    for (let j = 0; j < n; j++) {
      const i = N - n + j, wgt = k * (1 - k) ** (N - 1 - i), hgt = 70 * wgt / k * kw;
      ctx.fillStyle = withA(C.acc, 0.35 + 0.65 * j / n); ctx.fillRect(r.px(i) - r.step * 0.3, base - hgt, r.step * 0.6, hgt);
    }
    withAlpha(ctx, kw, () => text(ctx, 'Weight', r.px(N - n) - 30, base - 8, font(34, 800, UI), C.acc, 'right'));
  }
  swap(ctx, t, T.s2 + 0.1, ['EMA =', 'Exponential Moving Average'], T.sw2, ['പുതിയ candles-ന്', 'കൂടുതൽ weight']);
}
// ---------------------------------------------------------------- three states in three panels
const PANELS = [[UPD, 'Price > rising EMA', 'UPTREND', C.green, C.bg, T.s3 + 0.3, T.st1],
  [DND, 'Price < falling EMA', 'DOWNTREND', C.red, C.fg, T.p2, T.st2],
  [SWD, 'Flat EMA, price crossing', 'SIDEWAYS', C.muted, C.bg, T.p3, T.st3]];
function sceneStates(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  PANELS.forEach(([d, rule, name, col, tx, t0, tS], j) => {
    const k = clamp(SPR(t, t0, SPRING.snappy)); if (k <= 0) return;
    const y0 = 640 + j * 210 + (1 - k) * 40, x0 = 60, w = W - 120, h = 190;
    const sl = d.slice(20), e = ema(d, 20).slice(20);
    const lo = Math.min(...sl.map((c) => c[2]), ...e) - 0.4, hi = Math.max(...sl.map((c) => c[1]), ...e) + 0.4;
    withAlpha(ctx, k, () => {
      rrect(ctx, x0, y0, w, h, 24); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = tS <= t ? col : C.dim; ctx.lineWidth = 4; ctx.stroke();
      const vis = sl.length * E.inOutSine(prog(t, t0, t0 + 0.9));
      const m = miniCandles(ctx, sl, x0 + 20, y0 + 20, 560, h - 40, lo, hi, vis);
      pline(ctx, m.px, m.py, e, vis - 1, C.acc, 5);
      if (j === 2) e.forEach((v, i) => {
        if (i && (sl[i][3] - v) * (sl[i - 1][3] - e[i - 1]) < 0) { const kc = pop(t, T.cr3 + i * 0.012); if (kc > 0) dot(ctx, m.px(i), m.py(v), 9 * kc, C.fg); }
      });
      text(ctx, rule, x0 + w - 190, y0 + 50, font(28, 700, UI), C.muted, 'center');
    });
    pillAt(ctx, name, x0 + w - 190, y0 + 102, col, pop(t, tS), 36, tx, 'center');
    if (j === 2) pillAt(ctx, 'Signals വിശ്വസിക്കരുത്', x0 + w - 190, y0 + 155, C.red, pop(t, T.no3), 26, C.fg, 'center');
  });
  stack(ctx, t, T.s3 + 0.1, 'EMA നോക്കി', 'trend വായിക്കാം');
}
// ---------------------------------------------------------------- answer: uptrend
function sceneAns(ctx, t) {
  const r = main(ctx, 1);
  ringAt(ctx, r.px(N - 1), r.py(PRICE[N - 1][3]), t, T.ans, C.green);
  pillAt(ctx, 'Price > rising 20 EMA', 70, 690, C.card, pop(t, T.above), 36, C.acc, 'left');
  okPill(ctx, 'UPTREND', W / 2, 1300, pop(t, T.ans), C.green);
  stack(ctx, t, T.s4 + 0.1, 'ഉത്തരം:', 'Uptrend', C.green);
}
// teaser: two EMAs crossing on a turn
const TZ = gen(40, (i) => 100 - 0.25 * i + 0.012 * i * i + 0.6 * Math.sin(i * 1.1), 9);
function teaser(ctx, x0, y0, w, h, t) {
  const lo = 95.5, hi = 103.5, m = miniCandles(ctx, TZ, x0, y0, w, h, lo, hi);
  const p = 39 * E.inOutCubic(prog(t, WT(61), WT(61) + 1));
  pline(ctx, m.px, m.py, ema(TZ, 5), p, C.acc, 5); pline(ctx, m.px, m.py, ema(TZ, 14), p, BLUE, 5);
}
const END = { series: 'INDICATORS MASTERCLASS', part: 2, cut: T.end, tQ: WT(54), tC: WT(59), tTeaser: WT(61), tStamp: WT(63), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ ഏത് EMA', 'ഉപയോഗിക്കുന്നു, എന്തുകൊണ്ട്?'], teaserTitle: '20 EMA + 50 EMA = crossover', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneEma], [T.s3, sceneStates], [T.s4, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.up, 'up', 'pop', { pitch: 'C5' });
  h(T.dn, 'down', 'pop', { pitch: 'E5' });
  h(T.sw, 'sideways', 'pop', { pitch: 'G5' });
  h(WT(9), 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'ema', 'whoosh', { len: 0.4 });
  h(T.line, 'line', 'riser');
  h(T.wt, 'weights', 'tick');
  h(T.s3, 'states', 'whoosh', { len: 0.4 });
  h(T.st1, 'UPTREND', 'pop', { pitch: 'C5' });
  h(T.st2, 'DOWNTREND', 'pop', { pitch: 'E5' });
  h(T.cr3, 'crossings', 'tick');
  h(T.st3, 'SIDEWAYS', 'pop', { pitch: 'G5' });
  h(T.no3, 'do not trust', 'thud');
  h(T.s4, 'answer', 'riser');
  h(T.ans, 'UPTREND', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(59), 'comment', 'boing');
  h(WT(61), 'teaser', 'riser');
  h(WT(63), 'PART 3', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
