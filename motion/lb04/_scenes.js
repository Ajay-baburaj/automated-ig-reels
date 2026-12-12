// ------------------------------------------------------------------ Levels + Indicators Part 4: fakeout filter
const T = {
  real: WT(2), fake: WT(4), mind: WT(6),
  s2: WT(9) - 0.2, lv: WT(12), two: WT(15),
  s3: WT(18) - 0.2, low: WT(21), less: WT(22),
  s4: WT(23) - 0.2, hh: WT(25), lh: WT(29), bear: WT(31),
  s5: WT(33) - 0.2, sus: WT(35), cq: WT(36),
  s6: WT(42) - 0.2, fk: WT(43), fall: WT(47), filt: WT(50),
  end: WT(55) - 0.2,
};
function main(ctx, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  band(ctx, r.py, Z.top, Z.bot, C.red, 1);
  pillAt(ctx, 'Resistance zone', 70, r.py(Z.top) - 40, C.red, 1, 30, C.fg, 'left');
  return r;
}
// ---------------------------------------------------------------- hook: real or fake?
function sceneHook(ctx, t) {
  const r = main(ctx, BO + 1);
  ringAt(ctx, r.px(BO), r.py(PRICE[BO][3]), t, 0.3, C.acc);
  pillAt(ctx, 'REAL?', W / 2 - 160, 1300, C.green, pop(t, T.real), 44, C.bg, 'center');
  pillAt(ctx, 'FAKE?', W / 2 + 160, 1300, C.red, pop(t, T.fake), 44, C.fg, 'center');
  swap(ctx, t, -1, ['ഈ breakout', 'Real ആണോ, fake ആണോ?'], T.mind, ['മനസ്സിൽ', 'ഉത്തരം വെക്കൂ']);
}
// ---------------------------------------------------------------- recall the Levels series; two warning signs today
function sceneRecall(ctx, t) {
  main(ctx, BO + 1);
  pillAt(ctx, 'Levels Masterclass: fakeout', W / 2, 1300, C.card, pop(t, T.lv), 34, C.muted, 'center');
  bigPill(ctx, '2 WARNING SIGNS', W / 2 + 160, 1130, pop(t, T.two), C.red, C.fg, 50, -0.03);
  stack(ctx, t, T.s2 + 0.1, 'Fakeout', 'എങ്ങനെ നേരത്തെ സംശയിക്കാം?');
}
// ---------------------------------------------------------------- 1: low volume on the breakout candle
function sceneVol(ctx, t) {
  const r = twoPanel(ctx, PRICE, BO + 1, LO, HI, WIN, { kind: 'vol', vals: VOL, avg: AVG, hl: (i) => (i === BO && t > T.low - 0.1 ? C.red : null) });
  band(ctx, r.py, Z.top, Z.bot, C.red, 0.7);
  ringAt(ctx, r.px(BO), r.vy(VOL[BO]), t, T.low, C.red);
  okPill(ctx, 'Volume കുറവ്', W / 2, 1300, pop(t, T.less), C.red, false);
  stack(ctx, t, T.s3 + 0.1, 'ഒന്ന്:', 'Breakout-ൽ volume കുറവ്', C.red);
}
// ---------------------------------------------------------------- 2: higher high on price, lower high on RSI
function sceneDiv(ctx, t) {
  const r = twoPanel(ctx, PRICE, BO + 1, LO, HI, WIN, { kind: 'rsi', vals: RS });
  band(ctx, r.py, Z.top, Z.bot, C.red, 0.7);
  seg(ctx, [[r.px(H1), r.py(PRICE[H1][1]) - 14], [r.px(BO), r.py(PRICE[BO][1]) - 14]], C.green, E.inOutCubic(prog(t, T.hh - 0.3, T.hh + 0.5)));
  seg(ctx, [[r.px(H1), r.ry(RS[H1]) - 10], [r.px(BO), r.ry(RS[BO]) - 10]], C.red, E.inOutCubic(prog(t, T.lh - 0.3, T.lh + 0.5)));
  pillAt(ctx, 'HIGHER HIGH', r.px(BO) - 30, r.py(PRICE[BO][1]) - 60, C.green, pop(t, T.hh + 0.3), 28, C.bg, 'right');
  pillAt(ctx, 'LOWER HIGH', r.px(BO) - 30, r.ry(RS[BO]) - 50, C.red, pop(t, T.lh + 0.3), 28, C.fg, 'right');
  bigPill(ctx, 'BEARISH DIVERGENCE', W / 2, 1300, pop(t, T.bear), C.red, C.fg, 40, -0.02);
  stack(ctx, t, T.s4 + 0.1, 'രണ്ട്:', 'Price HH, RSI LH', C.red);
}
// ---------------------------------------------------------------- both together: suspicious; does the close hold above?
function sceneSus(ctx, t) {
  const r = main(ctx, BO + 1);
  okPill(ctx, 'Low volume', W / 2 - 240, 1300, pop(t, T.sus - 0.3), C.red, false);
  okPill(ctx, 'Divergence', W / 2 + 200, 1300, pop(t, T.sus - 0.1), C.red, false);
  bigPill(ctx, 'SUSPICIOUS', W / 2 + 190, 1130, pop(t, T.sus), C.acc, C.bg, 50, -0.04);
  ringAt(ctx, r.px(BO), r.py(PRICE[BO][3]), t, T.cq + 0.5, C.acc);
  swap(ctx, t, T.s5 + 0.1, ['രണ്ടും കണ്ടാൽ', 'Suspicious', C.red], T.cq, ['Close zone-ന് മുകളിൽ', 'നിൽക്കുമോ?']);
}
// ---------------------------------------------------------------- answer: fake, it fell back into the zone
function sceneAns(ctx, t) {
  const vis = BO + 1 + (N - BO - 1) * E.inOutSine(prog(t, T.s6 + 0.3, T.fall + 0.6));
  const r = main(ctx, vis);
  if (vis > FB + 0.6) ringAt(ctx, r.px(FB), r.py(PRICE[FB][3]), t, T.fall, C.red);
  bigPill(ctx, 'FAKE', W - 240, 1150, pop(t, T.fk), C.red, C.fg, 64, -0.06);
  pillAt(ctx, 'Guarantee അല്ല, filter മാത്രം', W / 2, 1300, C.card, pop(t, T.filt), 36, C.acc, 'center');
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Fake', C.red);
}
// teaser: three signals, one disagreeing
function teaser(ctx, x0, y0, w, h, t) {
  [['Level', C.green], ['EMA', C.green], ['RSI', C.red]].forEach(([s, col], j) => {
    const k = pop(t, WT(60) + j * 0.2), cx = x0 + w * (j + 0.5) / 3, cy = y0 + h * 0.42;
    badge(ctx, cx, cy, 34, k, col, () => {}); withAlpha(ctx, clamp(k), () => text(ctx, s, cx, cy + 80, font(30, 800, UI), C.fg, 'center'));
  });
}
const END = { series: 'LEVELS + INDICATORS', part: 4, cut: T.end, tQ: WT(55), tC: WT(58), tTeaser: WT(60), tStamp: WT(61), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Fakeout-ൽ നിങ്ങൾ', 'കുടുങ്ങിയിട്ടുണ്ടോ?'], teaserTitle: 'Indicators disagree?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneRecall], [T.s3, sceneVol], [T.s4, sceneDiv], [T.s5, sceneSus], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.real, 'real', 'pop', { pitch: 'C5' }); h(T.fake, 'fake', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'recall', 'whoosh', { len: 0.4 }); h(T.lv, 'levels', 'tick'); h(T.two, '2 signs', 'impact');
  h(T.s3, 'vol', 'whoosh', { len: 0.4 }); h(T.low, 'low vol', 'thud');
  h(T.s4, 'div', 'whoosh', { len: 0.4 }); h(T.hh, 'hh', 'pop', { pitch: 'G5' }); h(T.lh, 'lh', 'pop', { pitch: 'C5' }); h(T.bear, 'BEARISH', 'impact');
  h(T.s5, 'sus', 'whoosh', { len: 0.4 }); h(T.sus, 'SUSPICIOUS', 'thud'); h(T.cq + 0.5, 'close?', 'tick');
  h(T.s6, 'answer', 'riser'); h(T.fk, 'FAKE', 'impact'); h(T.fall, 'fall', 'thud'); h(T.filt, 'filter', 'pop', { pitch: 'E5' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(58), 'comment', 'boing'); h(WT(60), 'teaser', 'riser'); h(WT(61), 'PART 5', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
