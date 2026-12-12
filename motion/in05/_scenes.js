// ------------------------------------------------------------------ Indicators Masterclass Part 5: VWAP
const T = {
  b: WT(5), s: WT(7), mind: WT(9),
  s2: WT(12) - 0.2, line: WT(14), sw2: WT(18), heavy: WT(22),
  s3: WT(26) - 0.2, reset: WT(30), only: WT(32),
  s4: WT(34) - 0.2, above: WT(36), below: WT(41),
  s5: WT(44) - 0.2, idx: WT(46), fut: WT(50),
  s6: WT(53) - 0.2, ans: WT(54), rej: WT(58),
  end: WT(61) - 0.2,
};
const PY0 = 640, PY1 = 1070, VY0 = 1110, VY1 = 1250;
function volBars(ctx, r, data, vol, vis, k = 1, hi = null) {
  const vm = Math.max(...vol);
  for (let i = 0; i < Math.min(vis, data.length); i++) {
    const x = r.px(i); if (x < -r.step || x > W + r.step) continue;
    const h = (VY1 - VY0) * vol[i] / vm * k * E.outCubic(clamp(vis - i)), up = data[i][3] >= data[i][0];
    ctx.fillStyle = hi && hi(i) ? C.acc : withA(up ? C.green : C.red, 0.55);
    ctx.fillRect(x - r.step * 0.3, VY1 - h, r.step * 0.6, h);
  }
}
function day(ctx, vis, aV = 1, aVol = 1, hi = null) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = withCH(PY0, PY1, () => chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: N, lead: 1 }));
  r.py = (p) => PY1 - (p - LO) / (HI - LO) * (PY1 - PY0);
  if (aVol > 0) withAlpha(ctx, aVol, () => volBars(ctx, r, PRICE, VOL, vis, 1, hi));
  pline(ctx, r.px, r.py, VW, aV >= 1 ? Math.min(vis, N) - 1 : (Math.min(vis, N) - 1) * aV, PURPLE, 7, aV > 0 ? 1 : 0);
  return r;
}
// ---------------------------------------------------------------- hook: who is in control right now?
function sceneHook(ctx, t) {
  const r = day(ctx, RJ + 1);
  pillAt(ctx, 'VWAP', 70, 690, C.card, 1, 32, PURPLE, 'left');
  pillAt(ctx, 'BUYERS?', W / 2 - 170, 1310, C.green, pop(t, T.b), 42, C.bg, 'center');
  pillAt(ctx, 'SELLERS?', W / 2 + 170, 1310, C.red, pop(t, T.s), 42, C.fg, 'center');
  stack(ctx, t, -1, 'Intraday-ൽ control', 'ആരുടെ കൈയിൽ?');
}
// ---------------------------------------------------------------- what VWAP is
function sceneDef(ctx, t) {
  const p = E.inOutCubic(prog(t, T.line - 0.2, T.line + 1.2));
  const hiV = (i) => t > T.heavy - 0.1 && VOL[i] > 1.9;
  const r = day(ctx, N, p, 1, hiV);
  pillAt(ctx, 'Volume കൂടിയ candles = കൂടുതൽ weight', W / 2, 1310, C.acc, pop(t, T.heavy), 32, C.bg, 'center');
  swap(ctx, t, T.s2 + 0.1, ['VWAP =', 'Volume Weighted Average Price', PURPLE], T.sw2, ['ഇന്നത്തെ', 'average price', PURPLE]);
}
// ---------------------------------------------------------------- resets every morning
function sceneReset(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = 40 + 40 * E.inOutSine(prog(t, T.s3 + 0.2, T.reset + 0.2));
  const lo = 97.6, hi = 104;
  const r = withCH(PY0, 1250, () => chart(ctx, D2, vis, { lo, hi, win: 80, lead: 1 }));
  const py = (p) => 1250 - (p - lo) / (hi - lo) * (1250 - PY0);
  pline(ctx, r.px, py, VWD, Math.min(vis, 40) - 1, PURPLE, 6);
  if (vis > 40.5) { pline(ctx, r.px, py, VWD, vis - 1, PURPLE, 6, 1, 40); }
  const kd = E.outCubic(prog(t, T.reset - 0.3, T.reset + 0.2));
  if (kd > 0) { const x = (r.px(39) + r.px(40)) / 2; withAlpha(ctx, kd, () => { ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(x, PY0 - 20); ctx.lineTo(x, 1260); ctx.stroke(); ctx.setLineDash([]); }); }
  pillAt(ctx, 'Day 1', 70, 690, C.card, 1, 30, C.muted, 'left');
  pillAt(ctx, 'Day 2: RESET', (r.px(39) + r.px(40)) / 2 + 20, 690, PURPLE, pop(t, T.reset), 30, C.fg, 'left');
  pillAt(ctx, 'Intraday മാത്രം', W / 2, 1310, C.card, pop(t, T.only), 38, C.fg, 'center');
  stack(ctx, t, T.s3 + 0.1, 'എല്ലാ ദിവസവും', 'രാവിലെ reset', PURPLE);
}
// ---------------------------------------------------------------- above = buyers ahead, below = sellers ahead
function sceneSides(ctx, t) {
  const r = day(ctx, N, 1, 0.35);
  const ka = E.outCubic(prog(t, T.above - 0.3, T.above + 0.3)), kb = E.outCubic(prog(t, T.below - 0.3, T.below + 0.3));
  const shade = (k, col, up) => {
    if (k <= 0) return;
    ctx.save(); ctx.beginPath();
    for (let i = 0; i < N; i++) ctx.lineTo(r.px(i), r.py(VW[i]));
    ctx.lineTo(r.px(N - 1), up ? PY0 - 20 : PY1 + 10); ctx.lineTo(r.px(0), up ? PY0 - 20 : PY1 + 10); ctx.closePath();
    ctx.fillStyle = withA(col, 0.14 * k); ctx.fill(); ctx.restore();
  };
  shade(ka, C.green, true); shade(kb, C.red, false);
  pillAt(ctx, 'മുകളിൽ: buyers-ന് മുൻതൂക്കം', 70, 690, C.green, pop(t, T.above), 32, C.bg, 'left');
  pillAt(ctx, 'താഴെ: sellers-ന് മുൻതൂക്കം', 70, 1310, C.red, pop(t, T.below), 32, C.fg, 'left');
  stack(ctx, t, T.s4 + 0.1, 'Price vs VWAP', 'ഇതുവരെ ആര് മുന്നിൽ?', PURPLE);
}
// ---------------------------------------------------------------- an index has no volume of its own
function sceneIndex(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  [[T.idx, 'Index', 'സ്വന്തമായി volume ഇല്ല', false, 720], [T.fut, 'Futures VWAP', 'Traders നോക്കുന്നത്', true, 980]].forEach(([t0, a, b, good, y0]) => {
    const k = clamp(SPR(t, t0 - 0.5, SPRING.snappy)); if (k <= 0) return;
    const y = y0 + (1 - k) * 40, col = good ? C.green : C.red;
    withAlpha(ctx, k, () => {
      rrect(ctx, 80, y, W - 160, 200, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = pop(t, t0) > 0.5 ? col : C.dim; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, a, 140, y + 88, font(56, 900, DISPLAY), C.fg, 'left');
      text(ctx, b, 140, y + 146, font(36, 700, UI), C.muted, 'left');
    });
    badge(ctx, W - 180, y + 100, 52, pop(t, t0), col, (c) => (good ? checkMark(c, 0, 0, 50, 1, C.bg) : crossMark(c, 0, 0, 42, 1, C.fg)));
  });
  stack(ctx, t, T.s5 + 0.1, 'Index-ൽ VWAP?', 'Futures നോക്കൂ', PURPLE);
}
// ---------------------------------------------------------------- answer: sellers, rejected at VWAP
function sceneAns(ctx, t) {
  const vis = RJ + 1 + (N - RJ - 1) * E.inOutSine(prog(t, T.s6 + 0.3, T.rej + 0.4));
  const r = day(ctx, vis);
  pillAt(ctx, 'VWAP', 70, 690, C.card, 1, 32, PURPLE, 'left');
  ringAt(ctx, r.px(RJ), r.py(PRICE[RJ][1]), t, T.rej, C.red);
  pillAt(ctx, 'REJECT', r.px(RJ), r.py(PRICE[RJ][1]) - 70, C.red, pop(t, T.rej), 32, C.fg, 'center');
  okPill(ctx, 'SELLERS', W / 2, 1310, pop(t, T.ans), C.red);
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Sellers', C.red);
}
// teaser: an RSI meter
function teaser(ctx, x0, y0, w, h, t) {
  const p = E.inOutCubic(prog(t, WT(68), WT(68) + 1));
  ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
  [0.3, 0.7].forEach((v) => { ctx.beginPath(); ctx.moveTo(x0, y0 + h * v); ctx.lineTo(x0 + w, y0 + h * v); ctx.stroke(); }); ctx.setLineDash([]);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w * p, h); ctx.clip(); ctx.strokeStyle = PURPLE; ctx.lineWidth = 6; ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const u = i / 60; ctx.lineTo(x0 + u * w, y0 + h * (0.6 - 0.45 * u - 0.1 * Math.sin(u * 14))); } ctx.stroke(); ctx.restore();
  withAlpha(ctx, p, () => text(ctx, '75?', x0 + w - 10, y0 + 30, font(40, 900, DISPLAY), C.acc, 'right'));
}
const END = { series: 'INDICATORS MASTERCLASS', part: 5, cut: T.end, tQ: WT(61), tC: WT(66), tTeaser: WT(68), tStamp: WT(69), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ intraday-ൽ VWAP', 'ഉപയോഗിക്കാറുണ്ടോ, എങ്ങനെ?'], teaserTitle: 'RSI 75: sell ചെയ്യണോ?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneDef], [T.s3, sceneReset], [T.s4, sceneSides], [T.s5, sceneIndex], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.b, 'buyers?', 'pop', { pitch: 'C5' });
  h(T.s, 'sellers?', 'pop', { pitch: 'E5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'def', 'whoosh', { len: 0.4 });
  h(T.line, 'line', 'riser');
  h(T.heavy, 'heavy', 'tick');
  h(T.s3, 'reset', 'whoosh', { len: 0.4 });
  h(T.reset, 'RESET', 'thud');
  h(T.s4, 'sides', 'whoosh', { len: 0.4 });
  h(T.above, 'above', 'pop', { pitch: 'G5' });
  h(T.below, 'below', 'pop', { pitch: 'C5' });
  h(T.s5, 'index', 'whoosh', { len: 0.4 });
  h(T.idx, 'no volume', 'thud');
  h(T.fut, 'futures', 'bell', { pitch: 'E6' });
  h(T.s6, 'answer', 'riser');
  h(T.ans, 'SELLERS', 'impact');
  h(T.rej, 'reject', 'pop', { pitch: 'C5' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(66), 'comment', 'boing');
  h(WT(68), 'teaser', 'riser');
  h(WT(69), 'PART 6', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
