// ------------------------------------------------------------------ Levels + Indicators Part 1: breakout + volume + RSI
const T = {
  q: WT(5), mind: WT(6),
  s2: WT(9) - 0.2, close: WT(13), wick: WT(16),
  s3: WT(19) - 0.2, vol: WT(20), avg: WT(22),
  s4: WT(24) - 0.2, r50: WT(26), div: WT(28),
  s5: WT(30) - 0.2, rt: WT(31), old: WT(34), sup: WT(36),
  s6: WT(38) - 0.2, no: WT(39), hold: WT(41), entry: WT(45),
  end: WT(46) - 0.2,
};
function main(ctx, vis, sup = false) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  const zc = sup ? C.green : C.red;
  band(ctx, r.py, Z.top, Z.bot, zc, 1);
  pillAt(ctx, sup ? 'New support' : 'Resistance zone', 70, r.py(Z.top) - 40, zc, 1, 30, sup ? C.bg : C.fg, 'left');
  return r;
}
// ---------------------------------------------------------------- hook: breakout above resistance, buy now?
function sceneHook(ctx, t) {
  const r = main(ctx, BO + 1);
  chipL(ctx, '?', r.px(BO), r.py(PRICE[BO][1]) - 80, C.acc, pop(t, T.q), 44);
  stack(ctx, t, -1, 'Resistance breakout.', 'ഇപ്പോൾ buy ചെയ്യണോ?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
// ---------------------------------------------------------------- 1: a close above the zone, not just a wick
function sceneClose(ctx, t) {
  const r = main(ctx, BO + 1);
  ringAt(ctx, r.px(BO), r.py(PRICE[BO][3]), t, T.close, C.green);
  okPill(ctx, 'Close > zone', W / 2 - 220, 1300, pop(t, T.close), C.green);
  okPill(ctx, 'Wick മാത്രം', W / 2 + 230, 1300, pop(t, T.wick), C.card, false);
  stack(ctx, t, T.s2 + 0.1, 'ആദ്യം:', 'Zone-ന് മുകളിൽ close');
}
// ---------------------------------------------------------------- 2: volume above average
function sceneVol(ctx, t) {
  const r = twoPanel(ctx, PRICE, BO + 1, LO, HI, WIN, { kind: 'vol', vals: VOL, avg: AVG, hl: (i) => (i === BO && t > T.vol - 0.1 ? C.acc : null) });
  band(ctx, r.py, Z.top, Z.bot, C.red, 0.7);
  ringAt(ctx, r.px(BO), r.vy(VOL[BO]), t, T.vol, C.acc);
  okPill(ctx, 'Volume > average', W / 2, 1300, pop(t, T.avg), C.green);
  stack(ctx, t, T.s3 + 0.1, 'രണ്ട്:', 'Volume average-ന് മുകളിൽ');
}
// ---------------------------------------------------------------- 3: RSI above 50, no divergence
function sceneRsi(ctx, t) {
  const r = twoPanel(ctx, PRICE, BO + 1, LO, HI, WIN, { kind: 'rsi', vals: RS });
  band(ctx, r.py, Z.top, Z.bot, C.red, 0.7);
  ringAt(ctx, r.px(BO), r.ry(RS[BO]), t, T.r50, C.green);
  okPill(ctx, 'RSI > 50', W / 2 - 250, 1300, pop(t, T.r50), C.green);
  okPill(ctx, 'No divergence', W / 2 + 170, 1300, pop(t, T.div), C.green);
  stack(ctx, t, T.s4 + 0.1, 'മൂന്ന്:', 'RSI 50-ന് മുകളിൽ');
}
// ---------------------------------------------------------------- 4: wait for the retest; old resistance, new support
function sceneRetest(ctx, t) {
  const vis = BO + 1 + (RT - BO) * E.inOutSine(prog(t, T.s5 + 0.2, T.rt + 0.9));
  const r = main(ctx, vis, t > T.sup);
  if (vis > RT + 0.6) ringAt(ctx, r.px(RT), r.py(PRICE[RT][2]), t, T.sup, C.green);
  pillAt(ctx, 'Retest', r.px(RT), r.py(PRICE[RT][2]) + 70, C.acc, pop(t, T.rt + 0.9), 30, C.bg, 'center');
  pillAt(ctx, 'Old resistance = new support?', W / 2, 1300, C.card, pop(t, T.old), 34, C.fg, 'center');
  stack(ctx, t, T.s5 + 0.1, 'നാല്:', 'Retest-ന് കാത്തിരിക്കൂ');
}
// ---------------------------------------------------------------- answer: not immediately; entry after the retest held
function sceneAns(ctx, t) {
  const vis = RT + 1 + (N - RT - 1) * E.inOutSine(prog(t, T.hold, T.entry + 0.8));
  const r = main(ctx, vis, true);
  okPill(ctx, 'ഉടനെ', W / 2 - 250, 1300, pop(t, T.no), C.card, false);
  okPill(ctx, 'Retest hold', W / 2 + 160, 1300, pop(t, T.hold), C.green);
  const k = pop(t, T.entry);
  if (k > 0) { dot(ctx, r.px(RT + 1), r.py(PRICE[RT + 1][3]), 11 * k, C.acc); pillAt(ctx, 'ENTRY', r.px(RT + 1), r.py(PRICE[RT + 1][1]) - 60, C.acc, k, 32, C.bg, 'center'); }
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'ഉടനെ അല്ല', C.green);
}
// teaser: an uptrend pulling back to its 20 EMA
const TZ = gen(36, (i) => 100 + 0.18 * i + 1.2 * Math.sin(i * 0.4), 13);
function teaser(ctx, x0, y0, w, h, t) {
  const m = miniCandles(ctx, TZ, x0, y0, w, h, 98.4, 108);
  pline(ctx, m.px, m.py, ema(TZ, 20), 35 * E.inOutCubic(prog(t, WT(53), WT(53) + 1)), C.acc, 5, 1, 14);
}
const END = { series: 'LEVELS + INDICATORS', part: 1, cut: T.end, tQ: WT(46), tC: WT(51), tTeaser: WT(53), tStamp: WT(54), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Breakout-ൽ നിങ്ങൾ ആദ്യം', 'എന്ത് നോക്കും?'], teaserTitle: 'Pullback + 20 EMA setup', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneClose], [T.s3, sceneVol], [T.s4, sceneRsi], [T.s5, sceneRetest], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.q, '?', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'close', 'whoosh', { len: 0.4 }); h(T.close, 'close ok', 'bell', { pitch: 'E6' }); h(T.wick, 'wick no', 'thud');
  h(T.s3, 'vol', 'whoosh', { len: 0.4 }); h(T.vol, 'spike', 'impact'); h(T.avg, 'vol ok', 'bell', { pitch: 'G6' });
  h(T.s4, 'rsi', 'whoosh', { len: 0.4 }); h(T.r50, 'rsi ok', 'pop', { pitch: 'C5' }); h(T.div, 'no div', 'pop', { pitch: 'E5' });
  h(T.s5, 'retest', 'whoosh', { len: 0.4 }); h(T.rt + 0.9, 'retest', 'tick'); h(T.sup, 'support', 'bell', { pitch: 'E6' });
  h(T.s6, 'answer', 'riser'); h(T.no, 'not now', 'thud'); h(T.hold, 'hold', 'pop', { pitch: 'G5' }); h(T.entry, 'ENTRY', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(51), 'comment', 'boing'); h(WT(53), 'teaser', 'riser'); h(WT(54), 'PART 2', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
