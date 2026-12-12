// ------------------------------------------------------------------ Part 12: answers + cheat sheet
const T = {
  a1: WT(6) - 0.2, ans1: WT(8), w1: WT(10), up1: WT(13),
  a2: WT(15) - 0.2, ans2: WT(17), c2: WT(18), v2: WT(21),
  a3: WT(24) - 0.2, ans3: WT(26), w3: WT(27), c3: WT(31), maybe: WT(35),
  sC: WT(38) - 0.2, save: WT(43), q: WT(46), cm: WT(52),
};
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function swap(ctx, t, ta, A, tb, B) {
  withAlpha(ctx, 1 - prog(t, tb - 0.3, tb - 0.05), () => stack(ctx, t, ta, A[0], A[1], A[2] || C.acc));
  if (t >= tb - 0.05) stack(ctx, t, tb, B[0], B[1], B[2] || C.acc);
}
function stamp(ctx, s, x, y, k, col, txt, size = 70, rot = -0.06) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const f = font(size, 900, DISPLAY), w = textW(ctx, s, f) + 70;
  rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 18); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, s, 0, size * 0.36, f, txt, 'center'); ctx.restore();
}
function sceneHook(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  miniCards(ctx, t, [-1, -1, -1], (c, q, j, x0, y0, w) => chipL(c, '?', x0 + w - 44, y0 + 46, C.acc, 1, 40));
  stack(ctx, t, -1, 'Final exam', 'ഉത്തരങ്ങൾ');
  pillAt(ctx, 'നിങ്ങളുടെ ഉത്തരം ശരിയായോ?', W / 2, 1295, C.card, clamp(SPR(t, WT(3), SPRING.bouncy)), 40, C.fg, 'center');
}
function answer(ctx, t, ts, n, q, tAns, txt) {
  stack(ctx, t, ts + 0.1, `Chart ${n}`, '');
  stamp(ctx, q.ans, W / 2, 560, clamp(SPR(t, tAns - 0.05, SPRING.bouncy)), q.ac, txt, 64);
}
function scene1(ctx, t) {
  const { px, py } = quizChart(ctx, QZ[0], 14 + 3 * E.inOutSine(prog(t, T.up1 - 0.8, T.up1 + 0.4)));
  ringAt(ctx, px(13), py(99.9), t, T.w1, C.acc);
  pillAt(ctx, 'Wick zone-ൽ നിന്ന് തിരിച്ചു', px(13) - 50, py(99.5), C.acc, clamp(SPR(t, T.w1, SPRING.bouncy)), 34, C.bg, 'right');
  answer(ctx, t, T.a1, 1, QZ[0], T.ans1, C.bg);
}
function scene2(ctx, t) {
  const { px, py } = quizChart(ctx, QZ[1], 14 + 3 * E.inOutSine(prog(t, T.v2, T.v2 + 1.2)));
  pillAt(ctx, 'Close level-ന് മുകളിൽ', px(13) - 50, py(105.4), C.acc, clamp(SPR(t, T.c2, SPRING.bouncy)), 34, C.bg, 'right');
  pillAt(ctx, 'Volume support', px(13) - 50, 1160, C.acc, clamp(SPR(t, T.v2, SPRING.bouncy)), 34, C.bg, 'right');
  answer(ctx, t, T.a2, 2, QZ[1], T.ans2, C.bg);
}
function scene3(ctx, t) {
  const { px, py } = quizChart(ctx, QZ[2], 14 + 3 * E.inOutSine(prog(t, T.c3 - 0.4, T.c3 + 0.8)));
  ringAt(ctx, px(13), py(103.2), t, T.w3, C.red);
  pillAt(ctx, 'Wick താഴെ', px(13) - 50, py(102.6), C.red, clamp(SPR(t, T.w3, SPRING.bouncy)), 34, C.fg, 'right');
  pillAt(ctx, 'Close തിരിച്ച് മുകളിൽ', px(13) - 50, py(106.3), C.green, clamp(SPR(t, T.c3, SPRING.bouncy)), 34, C.bg, 'right');
  pillAt(ctx, 'സാധ്യത മാത്രം, ഉറപ്പല്ല', W / 2, 1295, C.card, clamp(SPR(t, T.maybe, SPRING.bouncy)), 42, C.acc, 'center');
  answer(ctx, t, T.a3, 3, QZ[2], T.ans3, C.fg);
}
const RULES = [
  'Level ഒരു zone ആണ്, line അല്ല',
  'Strong level: touches + ശക്തമായ reaction',
  'Fakeout: wick പുറത്ത്, close ഉള്ളിൽ',
  'Volume = support, proof അല്ല',
  'Breakout candle-ൽ ഓടരുത്, retest കാക്കൂ',
  'SL zone-ന് പുറത്ത് + buffer',
  'Obvious സ്ഥലത്ത് SL വേണ്ട',
  'Trendline: 3rd touch confirm',
  'Line break മാത്രം trend change അല്ല',
  'Confluence = സൂചന, ഉറപ്പല്ല',
];
function sceneCheat(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.4);
  const ck = clamp(SPR(t, T.sC + 0.05, SPRING.snappy));
  withAlpha(ctx, ck, () => {
    const y0 = 640 + (1 - ck) * 50;
    rrect(ctx, 50, y0, W - 100, 625, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.acc; ctx.lineWidth = 4; ctx.stroke();
    RULES.forEach((s, r) => {
      const k = clamp(SPR(t, T.sC + 0.2 + r * 0.12, SPRING.snappy)); if (k <= 0) return;
      const y = y0 + 50 + r * 58;
      withAlpha(ctx, k, () => {
        chipL(ctx, String(r + 1), 108, y, r < 9 ? C.acc : C.green, 1, 30);
        text(ctx, s, 150, y + 12, font(36, 800, UI), C.fg, 'left');
      });
    });
  });
  const sk = clamp(SPR(t, T.save, SPRING.bouncy));
  if (sk > 0) { ctx.save(); ctx.translate(W - 170, 640); ctx.rotate(0.06); ctx.scale(sk, sk);
    rrect(ctx, -120, -42, 240, 84, 18); ctx.fillStyle = C.acc; ctx.fill(); bookmark(ctx, -70, -6, 40, C.bg);
    text(ctx, 'SAVE', 25, 16, font(44, 900, DISPLAY), C.bg, 'center'); ctx.restore(); }
  const c = SPR(t, T.cm - 0.1, SPRING.bouncy);
  if (c > 0) {
    const f = font(44, 800, UI), s = 'Comment-ൽ പറയൂ', w = textW(ctx, s, f) + 140;
    ctx.save(); ctx.translate(W / 2, 1318); ctx.scale(c, c);
    rrect(ctx, -w / 2, -42, w, 84, 42); ctx.fillStyle = C.acc; ctx.fill();
    bubble(ctx, -w / 2 + 64, -2, 52, C.bg); text(ctx, s, -w / 2 + 116, 16, f, C.bg, 'left'); ctx.restore();
  }
  swap(ctx, t, T.sC + 0.1, ['Levels Masterclass', 'Cheat sheet'], T.q, ['ഏത് ചോദ്യമാണ് tricky', 'ആയി തോന്നിയത്, എന്തുകൊണ്ട്?']);
}
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.a1, scene1], [T.a2, scene2], [T.a3, scene3], [T.sC, sceneCheat]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(WT(3), 'right?', 'blip', { pitch: 'C6' });
  h(T.a1, 'chart 1', 'whoosh', { len: 0.4 });
  h(T.ans1, 'BOUNCE', 'impact');
  h(T.w1, 'wick', 'tick');
  h(T.a2, 'chart 2', 'whoosh', { len: 0.4 });
  h(T.ans2, 'BREAK', 'impact');
  h(T.v2, 'volume', 'pop', { pitch: 'E5' });
  h(T.a3, 'chart 3', 'whoosh', { len: 0.4 });
  h(T.ans3, 'FAKEOUT', 'impact');
  h(T.c3, 'close back', 'pop', { pitch: 'G5' });
  h(T.maybe, 'maybe', 'blip', { pitch: 'A5' });
  h(T.sC, 'cheat sheet', 'riser');
  for (let r = 0; r < 10; r += 3) h(T.sC + 0.2 + r * 0.12, 'row ' + r, 'tick');
  h(T.save, 'save', 'bell', { pitch: 'E6' });
  h(T.q, 'question', 'whoosh', { len: 0.3 });
  h(T.cm, 'comment', 'boing');
});
