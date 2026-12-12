// ------------------------------------------------------------------ Levels + Indicators Part 2: pullback to support + 20 EMA
const T = {
  q: WT(5), mind: WT(6),
  s2: WT(9) - 0.2, ema: WT(13), up: WT(16),
  s3: WT(17) - 0.2, zone: WT(20), emaz: WT(23), good: WT(26),
  s4: WT(27) - 0.2, wait: WT(29), close: WT(31),
  s5: WT(34) - 0.2, sl: WT(36), atr: WT(39),
  s6: WT(42) - 0.2, no: WT(43), yes: WT(45), entry: WT(49),
  end: WT(50) - 0.2,
};
function main(ctx, vis, eTo = 1, aZ = 0) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  if (aZ > 0) { band(ctx, r.py, Z.top, Z.bot, C.green, aZ); withAlpha(ctx, aZ, () => pillAt(ctx, 'Support zone', 70, r.py(Z.bot) + 44, C.green, 1, 30, C.bg, 'left')); }
  pline(ctx, r.px, r.py, E20, 14 + (Math.min(vis, N) - 1 - 14) * eTo, C.acc, 7, eTo > 0 ? 1 : 0, 14);
  return r;
}
// ---------------------------------------------------------------- hook: a pullback in an uptrend, buy here?
function sceneHook(ctx, t) {
  const r = main(ctx, PB + 1, 0);
  chipL(ctx, '?', r.px(PB), r.py(PRICE[PB][2]) + 80, C.acc, pop(t, T.q), 44);
  stack(ctx, t, -1, 'Uptrend-ൽ pullback.', 'ഇവിടെ buy ചെയ്യാമോ?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
// ---------------------------------------------------------------- 1: is the trend up?
function sceneTrend(ctx, t) {
  main(ctx, PB + 1, E.inOutCubic(prog(t, T.ema - 0.3, T.ema + 1.0)));
  pillAt(ctx, '20 EMA', 70, 690, C.card, pop(t, T.ema), 32, C.acc, 'left');
  okPill(ctx, 'Price > 20 EMA', W / 2, 1300, pop(t, T.up), C.green);
  stack(ctx, t, T.s2 + 0.1, 'ആദ്യം:', 'Trend up ആണോ?');
}
// ---------------------------------------------------------------- 2: pullback into a support zone, the EMA there too
function sceneZone(ctx, t) {
  const r = main(ctx, PB + 1, 1, E.outCubic(prog(t, T.zone - 0.3, T.zone + 0.4)));
  ringAt(ctx, r.px(PB), r.py(E20[PB]), t, T.emaz, C.acc);
  pillAt(ctx, '20 EMA', 70, 690, C.card, 1, 32, C.acc, 'left');
  okPill(ctx, 'Zone + EMA ഒരുമിച്ച്', W / 2, 1300, pop(t, T.good), C.green);
  stack(ctx, t, T.s3 + 0.1, 'രണ്ട്:', 'Support zone + 20 EMA');
}
// ---------------------------------------------------------------- 3: wait for a bullish candle close
function sceneTrig(ctx, t) {
  const vis = PB + 1 + E.inOutSine(prog(t, T.wait, T.close + 0.1));
  const r = main(ctx, vis, 1, 1);
  if (vis > PB + 1.6) ringAt(ctx, r.px(PB + 1), r.py(PRICE[PB + 1][3]), t, T.close, C.green);
  okPill(ctx, 'Bullish close', W / 2, 1300, pop(t, T.close), C.green);
  stack(ctx, t, T.s4 + 0.1, 'മൂന്ന്:', 'Bullish close-ന് കാത്തിരിക്കൂ');
}
// ---------------------------------------------------------------- stop loss: below the zone plus an ATR buffer
function sceneSL(ctx, t) {
  const r = main(ctx, PB + 2, 1, 1);
  const k = E.outCubic(prog(t, T.sl - 0.3, T.sl + 0.4));
  slLine(ctx, r, SLV, C.red, 'SL', k);
  const ka = E.outCubic(prog(t, T.atr - 0.3, T.atr + 0.4));
  if (ka > 0) { arrowV(ctx, W - 300, r.py(Z.bot), r.py(SLV), C.acc, ka, 5); pillAt(ctx, '1 ATR', W - 270, (r.py(Z.bot) + r.py(SLV)) / 2, C.acc, ka, 28, C.bg, 'left'); }
  stack(ctx, t, T.s5 + 0.1, 'Stop loss:', 'Zone-ന് താഴെ + ATR buffer', C.red);
}
// ---------------------------------------------------------------- answer: not yet; entry after the bullish close
function sceneAns(ctx, t) {
  const vis = PB + 2 + (N - PB - 2) * E.inOutSine(prog(t, T.yes, T.entry + 0.8));
  const r = main(ctx, vis, 1, 1);
  hline(ctx, r.py(SLV), C.red, 4, 0.6, 1, [18, 12]);
  okPill(ctx, 'Pullback-ൽ ഉടനെ', W / 2 - 230, 1300, pop(t, T.no), C.card, false);
  okPill(ctx, 'Bullish close', W / 2 + 230, 1300, pop(t, T.yes), C.green);
  const k = pop(t, T.entry);
  if (k > 0) { dot(ctx, r.px(PB + 1), r.py(PRICE[PB + 1][3]), 11 * k, C.acc); pillAt(ctx, 'ENTRY', r.px(PB + 1), r.py(PRICE[PB + 1][1]) - 60, C.acc, k, 32, C.bg, 'center'); }
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'ഇപ്പോൾ അല്ല', C.green);
}
// teaser: an intraday chart with a VWAP line
const TZ = gen(36, (i) => 100 + 1.6 * Math.sin(i * 0.25) - 0.04 * i, 13);
function teaser(ctx, x0, y0, w, h, t) {
  const m = miniCandles(ctx, TZ, x0, y0, w, h, 97, 103.2), vw = vwap(TZ, TZ.map((_, i) => 1 + (i % 5 === 0 ? 2 : 0)));
  pline(ctx, m.px, m.py, vw, 35 * E.inOutCubic(prog(t, WT(57), WT(57) + 1)), PURPLE, 5);
}
const END = { series: 'LEVELS + INDICATORS', part: 2, cut: T.end, tQ: WT(50), tC: WT(55), tTeaser: WT(57), tStamp: WT(58), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Pullback-ൽ നിങ്ങൾ', 'എന്ത് trigger നോക്കും?'], teaserTitle: 'VWAP + level: intraday', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneTrend], [T.s3, sceneZone], [T.s4, sceneTrig], [T.s5, sceneSL], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.q, '?', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'trend', 'whoosh', { len: 0.4 }); h(T.ema, 'ema', 'riser'); h(T.up, 'up ok', 'bell', { pitch: 'E6' });
  h(T.s3, 'zone', 'whoosh', { len: 0.4 }); h(T.zone, 'zone', 'tick'); h(T.emaz, 'ema in zone', 'pop', { pitch: 'G5' }); h(T.good, 'confluence', 'bell', { pitch: 'G6' });
  h(T.s4, 'trigger', 'whoosh', { len: 0.4 }); h(T.close, 'bullish close', 'impact');
  h(T.s5, 'sl', 'whoosh', { len: 0.4 }); h(T.sl, 'sl', 'thud'); h(T.atr, 'atr', 'pop', { pitch: 'C5' });
  h(T.s6, 'answer', 'riser'); h(T.no, 'not now', 'thud'); h(T.yes, 'close', 'pop', { pitch: 'G5' }); h(T.entry, 'ENTRY', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(55), 'comment', 'boing'); h(WT(57), 'teaser', 'riser'); h(WT(58), 'PART 3', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
