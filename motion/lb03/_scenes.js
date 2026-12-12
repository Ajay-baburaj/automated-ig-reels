// ------------------------------------------------------------------ Levels + Indicators Part 3: VWAP + level, intraday
const T = {
  q: WT(8), mind: WT(9),
  s2: WT(12) - 0.2, zone: WT(14), rec: WT(18),
  s3: WT(21) - 0.2, pb: WT(23), hold: WT(25),
  s4: WT(27) - 0.2, trig: WT(28), stop: WT(29),
  s5: WT(33) - 0.2, close: WT(37), exit: WT(39), fail: WT(41),
  s6: WT(43) - 0.2, first: WT(44), pbh: WT(47),
  end: WT(50) - 0.2,
};
function day(ctx, data, vw, vis, aZ = 1) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, data, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  if (aZ > 0) { band(ctx, r.py, Z.top, Z.bot, C.green, aZ); withAlpha(ctx, aZ, () => pillAt(ctx, 'Support zone', W - 70, r.py(Z.bot) + 44, C.green, 1, 30, C.bg, 'right')); }
  pline(ctx, r.px, r.py, vw, Math.min(vis, data.length) - 1, PURPLE, 7);
  pillAt(ctx, 'VWAP', 70, 690, C.card, 1, 32, PURPLE, 'left');
  pillAt(ctx, 'Intraday', W - 70, 690, C.card, 1, 28, C.muted, 'right');
  return r;
}
// ---------------------------------------------------------------- hook: morning fall, now back above VWAP. Long?
function sceneHook(ctx, t) {
  const r = day(ctx, PRICE, VW, CR + 1, 0);
  chipL(ctx, '?', r.px(CR), r.py(PRICE[CR][1]) - 80, C.acc, pop(t, T.q), 44);
  stack(ctx, t, -1, 'Price VWAP-ന് മുകളിൽ.', 'Long എടുക്കണോ?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
// ---------------------------------------------------------------- the setup: VWAP reclaimed near a support zone
function sceneSetup(ctx, t) {
  const r = day(ctx, PRICE, VW, CR + 1, E.outCubic(prog(t, T.zone - 0.3, T.zone + 0.4)));
  ringAt(ctx, r.px(CR), r.py(PRICE[CR][3]), t, T.rec, PURPLE);
  pillAt(ctx, 'VWAP reclaim', W / 2, 1300, PURPLE, pop(t, T.rec), 36, C.fg, 'center');
  stack(ctx, t, T.s2 + 0.1, 'Setup:', 'Zone-ൽ നിന്ന് VWAP reclaim');
}
// ---------------------------------------------------------------- then the first pullback must hold VWAP
function scenePB(ctx, t) {
  const vis = CR + 1 + (PB - CR) * E.inOutSine(prog(t, T.s3 + 0.2, T.pb + 0.6));
  const r = day(ctx, PRICE, VW, vis);
  if (vis > PB + 0.6) ringAt(ctx, r.px(PB), r.py(PRICE[PB][2]), t, T.hold, C.green);
  okPill(ctx, 'VWAP hold', W / 2, 1300, pop(t, T.hold), C.green);
  stack(ctx, t, T.s3 + 0.1, 'പിന്നെ:', 'ആദ്യ pullback VWAP-ൽ hold');
}
// ---------------------------------------------------------------- that is the trigger; stop below VWAP and the zone
function sceneTrig(ctx, t) {
  const r = day(ctx, PRICE, VW, PB + 1);
  bigPill(ctx, 'TRIGGER', r.px(PB), r.py(PRICE[PB][1]) - 80, pop(t, T.trig), C.acc, C.bg, 40, -0.03);
  slLine(ctx, r, Z.bot - 0.15, C.red, 'Stop', E.outCubic(prog(t, T.stop - 0.2, T.stop + 0.5)), false);
  stack(ctx, t, T.s4 + 0.1, 'അതാണ് trigger.', 'Stop: VWAP, zone-ന് താഴെ');
}
// ---------------------------------------------------------------- the failure: close back below VWAP = exit
function sceneFail(ctx, t) {
  const vis = PB + 1 + (FX + 1 - PB) * E.inOutSine(prog(t, T.s5 + 0.3, T.close + 0.2));
  const r = day(ctx, FD, FVW, vis);
  if (vis > FX + 0.6) ringAt(ctx, r.px(FX), r.py(FD[FX][3]), t, T.close, C.red);
  bigPill(ctx, 'EXIT', W - 220, 770, pop(t, T.exit), C.red, C.fg, 54, -0.05);
  pillAt(ctx, 'Setup fail', W / 2, 1300, C.card, pop(t, T.fail), 36, C.red, 'center');
  stack(ctx, t, T.s5 + 0.1, 'VWAP-ന് താഴെ close?', 'Exit', C.red);
}
// ---------------------------------------------------------------- answer: not the first cross; after the pullback held
function sceneAns(ctx, t) {
  const vis = PB + 1 + (N - PB - 1) * E.inOutSine(prog(t, T.first, T.pbh + 0.8));
  const r = day(ctx, PRICE, VW, vis);
  okPill(ctx, 'ആദ്യ cross', W / 2 - 230, 1300, pop(t, T.first), C.card, false);
  okPill(ctx, 'Pullback hold', W / 2 + 200, 1300, pop(t, T.pbh), C.green);
  const k = pop(t, T.pbh);
  if (k > 0) { dot(ctx, r.px(PB), r.py(PRICE[PB][3]), 11 * k, C.acc); pillAt(ctx, 'ENTRY', r.px(PB), r.py(PRICE[PB][1]) - 60, C.acc, k, 32, C.bg, 'center'); }
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Pullback hold-ന് ശേഷം', C.green);
}
// teaser: a breakout that falls back
const TZ = gen(30, (i) => (i < 24 ? 100 + 0.8 * Math.sin(i * 0.7) + 0.05 * i : 102.2 - 0.6 * (i - 24)), 15);
function teaser(ctx, x0, y0, w, h, t) {
  const m = miniCandles(ctx, TZ, x0, y0, w, h, 97.5, 103.5, 30 * E.inOutCubic(prog(t, WT(58), WT(58) + 1)));
  hline(ctx, m.py(101.3), C.red, 3, 0.8, 1, [10, 8]);
}
const END = { series: 'LEVELS + INDICATORS', part: 3, cut: T.end, tQ: WT(50), tC: WT(56), tTeaser: WT(58), tStamp: WT(59), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['VWAP-ന്റെ കൂടെ നിങ്ങൾ', 'എന്ത് നോക്കും?'], teaserTitle: 'Fakeout filter', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneSetup], [T.s3, scenePB], [T.s4, sceneTrig], [T.s5, sceneFail], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.q, '?', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'setup', 'whoosh', { len: 0.4 }); h(T.zone, 'zone', 'tick'); h(T.rec, 'reclaim', 'bell', { pitch: 'E6' });
  h(T.s3, 'pullback', 'whoosh', { len: 0.4 }); h(T.hold, 'hold', 'bell', { pitch: 'G6' });
  h(T.s4, 'trigger', 'whoosh', { len: 0.4 }); h(T.trig, 'TRIGGER', 'impact'); h(T.stop, 'stop', 'thud');
  h(T.s5, 'fail', 'whoosh', { len: 0.4 }); h(T.close, 'close below', 'thud'); h(T.exit, 'EXIT', 'impact');
  h(T.s6, 'answer', 'riser'); h(T.first, 'not first', 'thud'); h(T.pbh, 'ENTRY', 'bell', { pitch: 'E6' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(56), 'comment', 'boing'); h(WT(58), 'teaser', 'riser'); h(WT(59), 'PART 4', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
