// ------------------------------------------------------------------ Part 11: final exam (no answers here; they come in Part 12)
const T = {
  bo: WT(6), br: WT(7), fk: WT(9),
  s1: WT(10) - 0.2, w1: WT(16), c1: WT(17),
  s2: WT(20) - 0.2, c2: WT(26), v2: WT(28),
  s3: WT(30) - 0.2, w3: WT(35), c3: WT(37),
  end: WT(40) - 0.2,
};
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function choices(ctx, t, t0s) {
  [['BOUNCE', C.green], ['BREAK', C.acc], ['FAKEOUT', C.red]].forEach(([s, col], j) =>
    pillAt(ctx, s + '?', W / 2 + (j - 1) * 320, 1320, col, clamp(SPR(t, t0s[j], SPRING.bouncy)), 42, j === 1 ? C.bg : (j === 0 ? C.bg : C.fg), 'center'));
}
function sceneHook(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  miniCards(ctx, t, [-1, -1, -1], (c, q, j, x0, y0, w) => chipL(c, '?', x0 + w - 44, y0 + 46, C.acc, clamp(SPR(t, 0.3 + j * 0.15, SPRING.bouncy)), 40));
  choices(ctx, t, [T.bo, T.br, T.fk]);
  stack(ctx, t, -1, 'Final exam!', 'Bounce, break, അതോ fakeout?');
}
function qHead(ctx, t, ts, n) { stack(ctx, t, ts + 0.1, `Chart ${n}`, 'Bounce? Break? Fakeout?'); }
function scene1(ctx, t) {
  const { px, py } = quizChart(ctx, QZ[0], 13 + E.outCubic(prog(t, T.s1, T.s1 + 0.8)));
  ringAt(ctx, px(13), py(99.9), t, T.w1, C.acc);
  pillAt(ctx, 'നീണ്ട wick', px(13) - 50, py(99.6), C.acc, clamp(SPR(t, T.w1, SPRING.bouncy)), 36, C.bg, 'right');
  pillAt(ctx, 'Close zone-ന് മുകളിൽ', px(13) - 50, py(101.9), C.green, clamp(SPR(t, T.c1, SPRING.bouncy)), 36, C.bg, 'right');
  qHead(ctx, t, T.s1, 1);
}
function scene2(ctx, t) {
  const { px, py } = quizChart(ctx, QZ[1], 13 + E.outCubic(prog(t, T.s2, T.s2 + 0.8)));
  ringAt(ctx, px(13), py(104.3), t, T.c2, C.acc);
  pillAt(ctx, 'വലിയ close', px(13) - 50, py(105.3), C.acc, clamp(SPR(t, T.c2, SPRING.bouncy)), 36, C.bg, 'right');
  pillAt(ctx, 'Volume കൂടുതൽ', px(13) - 50, 1160, C.acc, clamp(SPR(t, T.v2, SPRING.bouncy)), 36, C.bg, 'right');
  qHead(ctx, t, T.s2, 2);
}
function scene3(ctx, t) {
  const { px, py } = quizChart(ctx, QZ[2], 13 + E.outCubic(prog(t, T.s3, T.s3 + 0.8)));
  ringAt(ctx, px(13), py(103.2), t, T.w3, C.red);
  pillAt(ctx, 'Wick line-ന് താഴെ', px(13) - 50, py(102.6), C.red, clamp(SPR(t, T.w3, SPRING.bouncy)), 36, C.fg, 'right');
  pillAt(ctx, 'Close line-ന് മുകളിൽ', px(13) - 50, py(106.0), C.green, clamp(SPR(t, T.c3, SPRING.bouncy)), 36, C.bg, 'right');
  qHead(ctx, t, T.s3, 3);
}
function teaser(ctx, x0, y0, w, h, t) {
  const pw3 = (w - 40) / 3;
  QZ.forEach((q, j) => {
    const x = x0 + j * (pw3 + 20);
    miniCandles(ctx, q.d.slice(0, 14), x, y0 + 20, pw3, h - 40, q.lo, q.hi, 14);
    const k = clamp(SPR(t, WT(48) + 0.3 + j * 0.15, SPRING.bouncy));
    if (k > 0) chipL(ctx, '?', x + pw3 / 2, y0 + 30, C.acc, k, 40);
  });
}
const END = { part: 11, cut: T.end, tQ: WT(40), tC: WT(46), tTeaser: WT(48), tStamp: WT(49) + 0.3, tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['ഓരോ chart-ലും നിങ്ങൾ', 'എന്ത് ചെയ്യും, എന്തുകൊണ്ട്?'], teaserTitle: 'ഉത്തരങ്ങൾ + cheat sheet', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s1, scene1], [T.s2, scene2], [T.s3, scene3], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.bo, 'bounce', 'pop', { pitch: 'C5' });
  h(T.br, 'break', 'pop', { pitch: 'E5' });
  h(T.fk, 'fakeout', 'pop', { pitch: 'G5' });
  h(T.s1, 'chart 1', 'whoosh', { len: 0.4 });
  h(T.w1, 'wick', 'tick');
  h(T.c1, 'close', 'blip', { pitch: 'C6' });
  h(T.s2, 'chart 2', 'whoosh', { len: 0.4 });
  h(T.c2, 'big close', 'thud');
  h(T.v2, 'volume', 'blip', { pitch: 'C6' });
  h(T.s3, 'chart 3', 'whoosh', { len: 0.4 });
  h(T.w3, 'wick', 'tick');
  h(T.c3, 'close', 'blip', { pitch: 'C6' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(46), 'comment', 'boing');
  h(WT(48), 'teaser', 'riser');
  h(WT(49) + 0.3, 'PART 12', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
