// ------------------------------------------------------------------ Part 9: trendline break != trend change
const T = {
  q: WT(3), mind: WT(5),
  sO: WT(8) - 0.2, rev: WT(13), side: WT(14), fake: WT(17),
  sS: WT(18) - 0.2, brk: WT(26), lh: WT(30), ll: WT(34),
  sN: WT(35) - 0.2,
  sA: WT(41) - 0.2, yes: WT(42), no: WT(45), sure: WT(49),
  end: WT(51) - 0.2,
};
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function dash(ctx, x0, x1, y, col, w = 4) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]); }
function hookChart(ctx, t, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, HK, vis, { lo: LO, hi: HI, win: 17, lead: 1 });
  sline(ctx, r.px, r.py, HL, 0.5, 16.5, E.inOutCubic(prog(t, 0.3, 1.2)), C.acc, 6);
  return r;
}
function sceneHook(ctx, t) {
  const { px, py } = hookChart(ctx, t, 17 * E.outCubic(prog(t, 0, 1.3)));
  ringAt(ctx, px(15), py(104.0), t, WT(1) + 0.1, C.red);
  stack(ctx, t, T.q - 1.0, 'Trendline break ആയി', 'Trend മാറിയോ?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
}
const OUT = [
  ['Reversal', C.red, [104, 104.8, 105.4, 104.6, 103.6, 103.9, 102.8, 101.9, 101.2]],
  ['Sideways', C.acc, [104, 104.8, 105.4, 104.6, 103.8, 104.7, 103.9, 104.6, 104.0]],
  ['Fakeout', C.green, [104, 104.8, 105.4, 104.6, 103.8, 104.9, 105.8, 106.5, 107.2]],
];
function sceneOut(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  stack(ctx, t, T.sO + 0.1, 'Break-ന് ശേഷം', '3 വഴികൾ', C.acc);
  OUT.forEach(([lab, col, cl], j) => {
    const t0 = [T.rev, T.side, T.fake][j], k = clamp(SPR(t, t0 - 0.35, SPRING.snappy)); if (k <= 0) return;
    const x0 = 40 + j * 340, w = 320;
    withAlpha(ctx, k, () => {
      rrect(ctx, x0, 660 + (1 - k) * 50, w, 560, 22); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      const d = series(cl, 103.4, {}, 110 + j);
      const lo = 100.5, hi = 108, y0 = 720 + (1 - k) * 50, h = 380;
      const { px } = miniCandles(ctx, d, x0 + 16, y0, w - 32, h, lo, hi, 4 + 5 * E.outCubic(prog(t, t0 - 0.2, t0 + 0.7)));
      const py = (q) => y0 + h - (q - lo) / (hi - lo) * h;
      ctx.strokeStyle = withA(C.fg, 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px(0) - 10, py(102.6)); ctx.lineTo(px(8.5), py(102.6 + 8.5 * 0.45)); ctx.stroke();
      text(ctx, lab, x0 + w / 2, 1170 + (1 - k) * 50, font(46, 900, DISPLAY), col, 'center');
    });
  });
}
function sceneSeq(ctx, t, dim = 0) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = t < T.brk - 0.3 ? 13 * E.outCubic(prog(t, T.sS - 0.2, T.sS + 0.8)) : t < T.lh - 0.3 ? 13 + 1 * E.outCubic(prog(t, T.brk - 0.3, T.brk + 0.3))
    : t < T.ll - 0.4 ? 14 + 3 * E.inOutSine(prog(t, T.lh - 0.3, T.lh + 0.3)) : 17 + 3 * E.inOutSine(prog(t, T.ll - 0.4, T.ll + 0.4));
  const { px, py } = chart(ctx, SEQ, vis, { lo: LO, hi: HI, win: 20, lead: 1 });
  sline(ctx, px, py, SL, 0, 15, 1, C.acc, 6);
  const a = dim ? 0.35 : 1;
  withAlpha(ctx, a, () => {
    const kb = clamp(SPR(t, T.brk, SPRING.bouncy)), kh = clamp(SPR(t, T.lh, SPRING.bouncy)), kl = clamp(SPR(t, T.ll, SPRING.bouncy));
    if (kh > 0) { dash(ctx, px(11), px(19.5), py(106.8), withA(C.muted, 0.8), 3); }
    if (kl > 0) { dash(ctx, px(8), px(19.5), py(103.2), withA(C.muted, 0.8), 3); }
    chipL(ctx, '1', px(13), py(103.0), C.red, kb, 42); pillAt(ctx, 'BREAK', px(13) - 50, py(102.0), C.red, kb, 34, C.fg, 'right');
    chipL(ctx, '2', px(16), py(106.4), C.red, kh, 42); pillAt(ctx, 'LOWER HIGH', px(16), py(107.3), C.red, kh, 34, C.fg, 'center');
    chipL(ctx, '3', px(19), py(101.6), C.red, kl, 42); pillAt(ctx, 'LOWER LOW', px(19) - 50, py(100.8), C.red, kl, 34, C.fg, 'right');
  });
}
function sceneSeqHead(ctx, t) {
  sceneSeq(ctx, t);
  stack(ctx, t, T.sS + 0.1, 'Trend മാറി എന്ന് പറയാൻ', 'ഈ ക്രമം', C.acc);
}
function sceneNot(ctx, t) {
  sceneSeq(ctx, t, 1);
  stack(ctx, t, T.sN + 0.1, 'Line break മാത്രം കൊണ്ട്', 'Trend മാറില്ല', C.red);
}
function sceneAns(ctx, t) {
  const { px, py } = hookChart(ctx, 9, 17);
  stack(ctx, t, T.sA + 0.1, 'ഇവിടെ?', '');
  const ky = clamp(SPR(t, T.yes, SPRING.bouncy)), kn = clamp(SPR(t, T.no, SPRING.bouncy));
  badge(ctx, px(15), py(107.0), 40, ky, C.green, (c) => checkMark(c, 0, 0, 34, clamp(prog(t, T.yes + 0.1, T.yes + 0.4)), C.bg));
  pillAt(ctx, 'Break ഉണ്ട്', px(15) - 55, py(107.0), C.green, ky, 34, C.bg, 'right');
  if (kn > 0) { dash(ctx, px(11), W, py(103.2), C.muted, 4); text(ctx, 'last swing low', px(11), py(103.2) + 40, font(30, 800, UI), C.muted, 'left'); }
  badge(ctx, px(16) - 20, py(101.9), 40, kn, C.red, (c) => crossMark(c, 0, 0, 28, clamp(prog(t, T.no + 0.1, T.no + 0.4)), C.bg));
  pillAt(ctx, 'Lower low ഇല്ല', px(16) - 75, py(101.9), C.red, kn, 34, C.fg, 'right');
  pillAt(ctx, 'ഇതുവരെ ഉറപ്പില്ല', W / 2, 1335, C.acc, clamp(SPR(t, T.sure, SPRING.bouncy)), 50, C.bg, 'center');
}
// teaser: confluence spot
function teaser(ctx, x0, y0, w, h, t) {
  const py = (q) => y0 + h - (q - 99) / 7 * h;
  const d = series([104.8, 103.6, 102.4, 101.6, 102.6, 103.5, 102.7, 101.9, 101.3, 102.4, 103.4], 105.4, { 3: { l: 101.0 }, 8: { l: 101.05 } }, 121);
  const { px } = miniCandles(ctx, d, x0, y0, w, h, 99, 106, 11);
  ctx.fillStyle = withA(C.acc, 0.2); ctx.fillRect(x0, py(101.4), w, py(100.9) - py(101.4));
  ctx.strokeStyle = C.acc; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px(0), py(99.2)); ctx.lineTo(px(10.5), py(99.2 + 10.5 * 0.2)); ctx.stroke();
  const k = E.outCubic(prog(t, WT(60), WT(60) + 0.5));
  if (k > 0) { ctx.strokeStyle = C.fg; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px(8), py(101.1), 18 + 26 * k, 0, M.TAU); ctx.stroke(); }
}
const END = { part: 9, cut: T.end, tQ: WT(51), tC: WT(57), tTeaser: WT(59), tStamp: WT(62), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Trend മാറിയെന്ന് ഉറപ്പിക്കാൻ', 'നിങ്ങൾ എന്ത് കാത്തിരിക്കും?'], teaserTitle: 'ഏറ്റവും ശക്തമായ zone…', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.sO, sceneOut], [T.sS, sceneSeqHead], [T.sN, sceneNot], [T.sA, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(WT(1) + 0.1, 'break', 'impact');
  h(T.q, 'question', 'tick');
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sO, 'outcomes', 'whoosh', { len: 0.4 });
  h(T.rev - 0.35, 'rev', 'pop', { pitch: 'C5' });
  h(T.side - 0.35, 'side', 'pop', { pitch: 'E5' });
  h(T.fake - 0.35, 'fake', 'pop', { pitch: 'G5' });
  h(T.sS, 'sequence', 'whoosh', { len: 0.4 });
  h(T.brk, '1 break', 'thud');
  h(T.lh, '2 LH', 'thud');
  h(T.ll, '3 LL', 'impact');
  h(T.sN, 'not', 'whoosh', { len: 0.4 });
  h(T.sA, 'answer', 'riser');
  h(T.yes, 'break yes', 'bell', { pitch: 'E6' });
  h(T.no, 'no LL', 'thud');
  h(T.sure, 'not sure', 'pop', { pitch: 'A5' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(57), 'comment', 'boing');
  h(WT(59), 'teaser', 'riser');
  h(WT(62), 'PART 10', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
