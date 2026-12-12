// ------------------------------------------------------------------ Indicators Masterclass Part 8: Supertrend
const T = {
  g: WT(1), tr: WT(3), mind: WT(5),
  s2: WT(8) - 0.2, atr: WT(9), below: WT(20), above: WT(22),
  s3: WT(23) - 0.2, work: WT(27), trail: WT(31),
  s4: WT(34) - 0.2, f: [WT(37), WT(38), WT(39), WT(40)], loss: WT(45),
  s5: WT(46) - 0.2, check: WT(49), guar: WT(55),
  s6: WT(57) - 0.2, side: WT(60), red: WT(63),
  end: WT(66) - 0.2,
};
function lohi(d, a, b, st) { const s = d.slice(a, b); return [Math.min(...s.map((c) => c[2]), ...st.val.slice(a, b)) - 0.6, Math.max(...s.map((c) => c[1]), ...st.val.slice(a, b)) + 0.6]; }
function stChart(ctx, d, st, vis, win = WIN) {
  fill(ctx, C.bg); drawGrid(ctx);
  const a = Math.max(12, Math.ceil(vis) - win), b = Math.min(d.length, Math.ceil(vis));
  const [lo, hi] = lohi(d, a, b, st);
  const r = chart(ctx, d, vis, { lo, hi, win, lead: 1 });
  for (let i = Math.max(a, 1); i < Math.min(vis, d.length); i++) {
    if (st.dir[i] !== st.dir[i - 1]) continue;
    ctx.strokeStyle = st.dir[i] ? C.green : C.red; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(r.px(i - 1), r.py(st.val[i - 1])); ctx.lineTo(r.px(i), r.py(st.val[i])); ctx.stroke();
  }
  return r;
}
// ---------------------------------------------------------------- hook: Supertrend turned green. Trade?
function sceneHook(ctx, t) {
  const r = stChart(ctx, RNG, SR, FG + 1);
  ringAt(ctx, r.px(FG), r.py(SR.val[FG]), t, T.g, C.green);
  pillAt(ctx, 'GREEN', r.px(FG) - 20, r.py(SR.val[FG]) + 60, C.green, pop(t, T.g), 34, C.bg, 'right');
  pillAt(ctx, 'TRADE?', W / 2, 1310, C.card, pop(t, T.tr), 46, C.acc, 'center');
  stack(ctx, t, -1, 'Supertrend green ആയി.', 'Trade എടുക്കണോ?');
}
// ---------------------------------------------------------------- an ATR-based line
function sceneDef(ctx, t) {
  const r = stChart(ctx, TRD, STT, 70);
  const i = 62, ka = E.outCubic(prog(t, T.atr - 0.2, T.atr + 0.5));
  if (ka > 0) {
    const mid = (TRD[i][1] + TRD[i][2]) / 2;
    arrowV(ctx, r.px(i) + 34, r.py(mid), r.py(STT.val[i]), C.acc, ka, 7);
    pillAt(ctx, '3 x ATR', r.px(i) + 10, (r.py(mid) + r.py(STT.val[i])) / 2, C.acc, pop(t, T.atr + 0.2), 32, C.bg, 'right');
  }
  pillAt(ctx, 'Price-ന് താഴെ = GREEN', 70, 690, C.green, pop(t, T.below), 32, C.bg, 'left');
  pillAt(ctx, 'മുകളിൽ = RED', 70, 760, C.red, pop(t, T.above), 32, C.fg, 'left');
  stack(ctx, t, T.s2 + 0.1, 'Supertrend =', 'ATR വെച്ചുള്ള line', C.green);
}
// ---------------------------------------------------------------- works in a clean trend: a trailing stop
function sceneTrend(ctx, t) {
  const vis = 40 + 30 * E.inOutSine(prog(t, T.s3 + 0.2, T.trail));
  const r = stChart(ctx, TRD, STT, vis);
  const e = Math.min(Math.floor(vis) - 1, 69);
  ringAt(ctx, r.px(e), r.py(STT.val[e]), t, T.trail, C.green);
  pillAt(ctx, 'Trailing stop', r.px(e) - 20, r.py(STT.val[e]) + 64, C.green, pop(t, T.trail), 34, C.bg, 'right');
  stack(ctx, t, T.s3 + 0.1, 'Clean trend-ൽ', 'നന്നായി work ചെയ്യും', C.green);
}
// ---------------------------------------------------------------- sideways: flip after flip
function sceneSide(ctx, t) {
  const r = stChart(ctx, RNG, SR, 100, 50);
  FLIPS.filter((i) => i >= 50).slice(0, 4).forEach((i, j) => {
    const k = pop(t, T.f[j]); if (k <= 0) return;
    const col = SR.dir[i] ? C.green : C.red;
    ringAt(ctx, r.px(i), r.py(SR.val[i]), t, T.f[j], col);
    pillAt(ctx, SR.dir[i] ? 'GREEN' : 'RED', r.px(i), Math.min(1215, r.py(SR.val[i]) + (SR.dir[i] ? 55 : -60)), col, k, 28, SR.dir[i] ? C.bg : C.fg, 'center');
  });
  bigPill(ctx, 'ഓരോ flip = ചെറിയ loss', W / 2, 1295, pop(t, T.loss), C.red, C.fg, 44, -0.02);
  stack(ctx, t, T.s4 + 0.1, 'Sideways market-ൽ', 'green, red, green, red', C.red);
}
// ---------------------------------------------------------------- check the trend first; no guarantee
function sceneCheck(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  [[T.check, 'Trend ഉണ്ടോ?', 'ആദ്യം ഇത് നോക്കൂ', true, 720], [T.guar, 'Guarantee', 'Supertrend-ന് ഇല്ല', false, 980]].forEach(([t0, a, b, good, y0]) => {
    const k = clamp(SPR(t, t0 - 0.5, SPRING.snappy)); if (k <= 0) return;
    const y = y0 + (1 - k) * 40, col = good ? C.green : C.red;
    withAlpha(ctx, k, () => {
      rrect(ctx, 80, y, W - 160, 200, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = pop(t, t0) > 0.5 ? col : C.dim; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, a, 140, y + 88, font(56, 900, DISPLAY), C.fg, 'left');
      text(ctx, b, 140, y + 146, font(36, 700, UI), C.muted, 'left');
    });
    badge(ctx, W - 180, y + 100, 52, pop(t, t0), col, (c) => (good ? checkMark(c, 0, 0, 50, 1, C.bg) : crossMark(c, 0, 0, 42, 1, C.fg)));
  });
  stack(ctx, t, T.s5 + 0.1, 'ആദ്യം market', 'trend-ൽ ആണോ?');
}
// ---------------------------------------------------------------- answer: it was sideways, green turned red fast
function sceneAns(ctx, t) {
  const vis = FG + 1 + (FR + 2 - FG - 1) * E.inOutSine(prog(t, T.s6 + 0.3, T.red - 0.1));
  const r = stChart(ctx, RNG, SR, vis);
  dot(ctx, r.px(FG), r.py(SR.val[FG]), 11, C.green);
  if (vis > FR + 0.5) { ringAt(ctx, r.px(FR), r.py(SR.val[FR]), t, T.red, C.red); pillAt(ctx, 'പെട്ടെന്ന് RED', r.px(FR) - 20, r.py(SR.val[FR]) - 60, C.red, pop(t, T.red), 32, C.fg, 'right'); }
  okPill(ctx, 'SIDEWAYS ആയിരുന്നു', W / 2, 1310, pop(t, T.side), C.card);
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Market sideways', C.red);
}
// teaser: candle ranges (ATR)
function teaser(ctx, x0, y0, w, h, t) {
  const d = gen(24, (i) => 100 + 0.15 * i + 0.8 * Math.sin(i * 0.9), 19), m = miniCandles(ctx, d, x0, y0, w, h, 97.5, 105);
  const p = E.inOutCubic(prog(t, WT(74), WT(74) + 1));
  d.forEach((c, i) => { if (i / 24 > p) return; ctx.strokeStyle = withA(C.acc, 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m.px(i) + 12, m.py(c[1])); ctx.lineTo(m.px(i) + 12, m.py(c[2])); ctx.stroke(); });
}
const END = { series: 'INDICATORS MASTERCLASS', part: 8, cut: T.end, tQ: WT(66), tC: WT(72), tTeaser: WT(74), tStamp: WT(75), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Supertrend-ന്റെ ഏത് setting', 'നിങ്ങൾ ഉപയോഗിക്കുന്നു?'], teaserTitle: 'ATR: SL buffer എത്ര?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneDef], [T.s3, sceneTrend], [T.s4, sceneSide], [T.s5, sceneCheck], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.g, 'green', 'bell', { pitch: 'E6' }); h(T.tr, 'trade?', 'pop', { pitch: 'G5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'def', 'whoosh', { len: 0.4 }); h(T.atr, 'atr', 'riser'); h(T.below, 'below', 'pop', { pitch: 'G5' }); h(T.above, 'above', 'pop', { pitch: 'C5' });
  h(T.s3, 'trend', 'whoosh', { len: 0.4 }); h(T.trail, 'trailing', 'pop', { pitch: 'E5' });
  h(T.s4, 'side', 'whoosh', { len: 0.4 }); T.f.forEach((x, j) => h(x, 'flip ' + j, 'pop', { pitch: j % 2 ? 'C5' : 'G5' })); h(T.loss, 'loss', 'impact');
  h(T.s5, 'check', 'whoosh', { len: 0.4 }); h(T.check, 'check', 'bell', { pitch: 'E6' }); h(T.guar, 'no guarantee', 'thud');
  h(T.s6, 'answer', 'riser'); h(T.side, 'sideways', 'tick'); h(T.red, 'red', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(72), 'comment', 'boing'); h(WT(74), 'teaser', 'riser'); h(WT(75), 'PART 9', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
