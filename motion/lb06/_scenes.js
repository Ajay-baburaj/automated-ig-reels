// ------------------------------------------------------------------ Levels + Indicators Part 6: the full trade plan + quiz
const T = {
  s2: WT(10) - 0.2,
  s3: WT(33) - 0.2, miss: WT(34), nt: WT(36),
  s4: WT(38) - 0.2, quiz: WT(41), ans: WT(45), sl: WT(46),
  end: WT(49) - 0.2,
};
const ITEMS = [['Trend', WT(11)], ['Level', WT(13)], ['Trigger candle', WT(15)], ['Confirmation: volume, RSI', WT(18)], ['Stop loss', WT(22)], ['Target: അടുത്ത level', WT(25)], ['Risk: എത്ര നഷ്ടം?', WT(29)]];
function list(ctx, t, missK = 0) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  ITEMS.forEach(([s, t0], j) => {
    const y = 648 + j * 87, on = t >= t0 - 0.1, bad = j === 4 && missK > 0, col = bad ? C.red : on ? C.green : C.dim;
    rrect(ctx, 70, y, W - 140, 76, 18); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = on ? 4 : 2; ctx.stroke();
    text(ctx, String(j + 1), 120, y + 52, font(40, 900, DISPLAY), on ? C.acc : C.muted, 'center');
    if (on) { const k = clamp(SPR(t, t0 - 0.1, SPRING.snappy)); withAlpha(ctx, k, () => text(ctx, s, 170 + (1 - k) * 30, y + 52, font(38, 800, DISPLAY), C.fg, 'left')); }
    else { ctx.fillStyle = withA(C.fg, 0.12); ctx.fillRect(170, y + 30, 300, 16); }
    if (bad) badge(ctx, W - 120, y + 38, 26, missK, C.red, (c) => crossMark(c, 0, 0, 20, 1, C.fg));
    else badge(ctx, W - 120, y + 38, 26, on ? pop(t, t0 + 0.1) : 0, C.green, (c) => checkMark(c, 0, 0, 24, 1, C.bg));
  });
}
// ---------------------------------------------------------------- hook + the 7 questions, filled in as they are spoken
function sceneList(ctx, t) {
  list(ctx, t);
  heads(ctx, t, [[-1, 'Trade-ന് മുമ്പ്', '7 ചോദ്യങ്ങൾ'], [WT(5), 'എത്ര എണ്ണം നിങ്ങൾ', 'check ചെയ്യാറുണ്ട്?'], [T.s2, 'Trade plan:', '7 steps']]);
}
// ---------------------------------------------------------------- one missing = no trade
function sceneMiss(ctx, t) {
  list(ctx, 99, pop(t, T.miss));
  bigPill(ctx, 'NO TRADE', W / 2, 1310, pop(t, T.nt), C.red, C.fg, 44, -0.02);
  stack(ctx, t, T.s3 + 0.1, 'ഒന്ന് miss ആയാൽ', 'Trade ഇല്ല', C.red);
}
// ---------------------------------------------------------------- quiz: which step is missing here?
function sceneQuiz(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, Q, 30, { lo: QLO, hi: QHI, win: 30, lead: 1 });
  const ke = pop(t, T.s4 + 0.3);
  if (ke > 0) { dot(ctx, r.px(QE), r.py(Q[QE][3]), 11 * ke, C.acc); pillAt(ctx, 'ENTRY', r.px(QE), r.py(Q[QE][1]) - 60, C.acc, ke, 30, C.bg, 'center'); }
  slLine(ctx, r, QT, C.green, 'Target', E.outCubic(prog(t, T.s4 + 0.4, T.s4 + 1.0)));
  chipL(ctx, '?', W - 200, r.py(Q[QE][3]) + 160, C.acc, pop(t, T.quiz) * (1 - prog(t, T.sl - 0.2, T.sl)), 46);
  const ks = E.outCubic(prog(t, T.sl - 0.2, T.sl + 0.4));
  slLine(ctx, r, Q[QE][3] - 1.6, C.red, 'SL ???', ks);
  bigPill(ctx, 'NO STOP LOSS', W / 2, 1300, pop(t, T.ans), C.red, C.fg, 42, -0.02);
  swap(ctx, t, T.s4 + 0.1, ['Quiz:', 'ഏത് step miss ആയി?'], T.ans, ['ഉത്തരം:', 'Stop loss ഇല്ല', C.red]);
}
function teaser(ctx, x0, y0, w, h, t) { lineTeaser(ctx, x0, y0, w, h, t, WT(58), 7); }
const END = { series: 'LEVELS + INDICATORS', part: 6, stamp: 'SAVE IT', cut: T.end, tQ: WT(49), tC: WT(56), tTeaser: WT(58), tStamp: WT(59), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['ഏത് setup നിങ്ങൾ', 'try ചെയ്യും?'], teaserTitle: 'Trade plan checklist', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneList], [T.s3, sceneMiss], [T.s4, sceneQuiz], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(WT(5), 'how many', 'blip', { pitch: 'C6' });
  ITEMS.forEach(([_, t0], j) => h(t0, 'item ' + (j + 1), 'pop', { pitch: ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5'][j] }));
  h(T.s3, 'miss', 'whoosh', { len: 0.4 }); h(T.miss, 'cross', 'thud'); h(T.nt, 'NO TRADE', 'impact');
  h(T.s4, 'quiz', 'whoosh', { len: 0.4 }); h(T.quiz, '?', 'pop', { pitch: 'E5' }); h(T.ans, 'answer', 'impact'); h(T.sl, 'sl', 'thud');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(56), 'comment', 'boing'); h(WT(58), 'teaser', 'riser'); h(WT(59), 'SAVE', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
