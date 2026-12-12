// ------------------------------------------------------------------ Part 8: trendline pro rules + channels
const T = {
  q: WT(1), valid: WT(2), forced: WT(5), mind: WT(7),
  s1: WT(10) - 0.2, p1: WT(10), p2: WT(11), third: WT(15), conf: WT(18),
  s2: WT(20) - 0.2, wick: WT(21), ok: WT(24), body: WT(28),
  s3: WT(30) - 0.2,
  s4: WT(35) - 0.2, par: WT(37), chan: WT(42),
  s5: WT(44) - 0.2, ans: WT(46), cut: WT(48),
  end: WT(50) - 0.2,
};
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
const LL = { i0: 2, p0: 100, k: 0.3 }, UL = { i0: 2, p0: 103, k: 0.3 }, FL = { i0: 2, p0: 100, k: 0.38 };
function hdr(ctx, t, a, b, l1, l2, col) { withAlpha(ctx, clamp(prog(t, a, a + 0.2)) * (1 - clamp(prog(t, b - 0.2, b))), () => stack(ctx, t, a + 0.1, l1, l2, col)); }
function sceneMain(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const { px, py } = chart(ctx, PRICE, 20 * E.outCubic(prog(t, 0, 1.2)), { lo: LO, hi: HI, win: WIN, lead: 1 });
  // forced line: hook + answer
  const fA = (1 - clamp(prog(t, T.s1 - 0.3, T.s1))) + clamp(prog(t, T.s5, T.s5 + 0.3));
  if (fA > 0) withAlpha(ctx, clamp(fA), () => sline(ctx, px, py, FL, 0, 19.5, E.inOutCubic(prog(t, 0.6, 1.6)), t > T.s5 ? C.red : C.acc, 7));
  // valid lower line
  const vA = clamp(prog(t, T.s1, T.s1 + 0.2)) * (1 - 0.7 * clamp(prog(t, T.s5, T.s5 + 0.3)));
  if (vA > 0) withAlpha(ctx, vA, () => {
    [[2, T.p1], [8, T.p2]].forEach(([i, t0]) => dot(ctx, px(i), py(Lv(i)), 13 * E.outBack(prog(t, t0, t0 + 0.3)), C.acc));
    const reach = t < T.third - 0.3 ? lerp(2, 8, E.inOutCubic(prog(t, T.p1 + 0.2, T.p2 + 0.3))) : lerp(8, 19.5, E.inOutCubic(prog(t, T.third - 0.3, T.third + 0.4)));
    sline(ctx, px, py, LL, 0.5, reach, 1, C.acc, 7);
    ringAt(ctx, px(14), py(Lv(14)), t, T.third + 0.2, C.green);
    if (t > T.third + 0.2) dot(ctx, px(14), py(Lv(14)), 13, C.green);
  });
  // channel
  const cA = clamp(prog(t, T.s4, T.s4 + 0.2)) * (1 - 0.7 * clamp(prog(t, T.s5, T.s5 + 0.3)));
  if (cA > 0) withAlpha(ctx, cA, () => {
    const p = E.inOutCubic(prog(t, T.par - 0.2, T.par + 0.7));
    ctx.fillStyle = withA(C.acc, 0.08 * p); ctx.beginPath(); ctx.moveTo(px(0.5), py(Lv(0.5))); ctx.lineTo(px(19.5), py(Lv(19.5))); ctx.lineTo(px(19.5), py(Uv(19.5))); ctx.lineTo(px(0.5), py(Uv(0.5))); ctx.closePath(); ctx.fill();
    sline(ctx, px, py, UL, 0.5, 19.5, p, C.acc, 7, [18, 10]);
    TOUCH_U.forEach((i, j) => ringAt(ctx, px(i), py(Uv(i)), t, T.par + 0.4 + j * 0.25, C.acc));
    pillAt(ctx, 'CHANNEL', W / 2, 1335, C.acc, clamp(SPR(t, T.chan, SPRING.bouncy)) * (t < T.s5 ? 1 : 0), 50, C.bg, 'center');
  });
  // hook
  withAlpha(ctx, 1 - clamp(prog(t, T.s1 - 0.2, T.s1)), () => {
    stack(ctx, t, T.q - 0.2, 'ഈ trendline', 'Valid അതോ forced?');
    pillAt(ctx, 'VALID?', px(15), py(102.0), C.green, clamp(SPR(t, T.valid, SPRING.bouncy)), 40, C.bg, 'center');
    pillAt(ctx, 'FORCED?', px(15), py(102.0) + 75, C.red, clamp(SPR(t, T.forced, SPRING.bouncy)), 40, C.fg, 'center');
    pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
  });
  hdr(ctx, t, T.s1, T.s2, 'Rule 1: 2 points വരയ്ക്കും', '3rd touch confirm', C.acc);
  if (t > T.s1 && t < T.s2) pillAt(ctx, '3rd touch = confirm', W / 2, 1335, C.green, clamp(SPR(t, T.conf, SPRING.bouncy)) * (1 - clamp(prog(t, T.s2 - 0.2, T.s2))), 44, C.bg, 'center');
  // rule 2
  hdr(ctx, t, T.s2, T.s3, 'Rule 2: wick കടന്നാൽ OK', 'Bodies മുറിക്കരുത്', C.acc);
  if (t > T.s2 && t < T.s3) withAlpha(ctx, 1 - clamp(prog(t, T.s3 - 0.2, T.s3)), () => {
    ringAt(ctx, px(7), py(101.3), t, T.wick + 0.2, C.green);
    badge(ctx, px(7) - 70, py(100.9), 34, clamp(SPR(t, T.ok, SPRING.bouncy)), C.green, (c) => checkMark(c, 0, 0, 30, clamp(prog(t, T.ok + 0.1, T.ok + 0.4)), C.bg));
    const k = E.inOutCubic(prog(t, T.body - 0.6, T.body));
    if (k > 0) { sline(ctx, px, py, FL, 0.5, 19.5, k, withA(C.red, 0.8), 5, [10, 10]);
      badge(ctx, px(13) + 80, py(Fv(13)) + 10, 34, clamp(SPR(t, T.body, SPRING.bouncy)), C.red, (c) => crossMark(c, 0, 0, 26, clamp(prog(t, T.body + 0.1, T.body + 0.4)), C.bg)); }
  });
  // rule 3: no redrawing to fit
  hdr(ctx, t, T.s3, T.s4, 'Rule 3', 'Fit ആക്കാൻ redraw വേണ്ട', C.red);
  if (t > T.s3 && t < T.s4) withAlpha(ctx, 1 - clamp(prog(t, T.s4 - 0.2, T.s4)), () => {
    for (let g = 0; g < 4; g++) {
      const k = clamp(prog(t, T.s3 + 0.3 + g * 0.45, T.s3 + 0.6 + g * 0.45)); if (k <= 0) continue;
      const L = { i0: 2, p0: 100 + [0.6, -0.4, 0.9, 0.2][g], k: [0.45, 0.22, 0.36, 0.5][g] };
      withAlpha(ctx, g === 3 || t < T.s3 + 0.75 + g * 0.45 ? 0.9 : 0.25, () => sline(ctx, px, py, L, 0.5, 19.5, k, C.red, 4, [8, 8]));
    }
    pillAt(ctx, 'വീണ്ടും വീണ്ടും വരച്ചാൽ = forced', W / 2, 1335, C.red, clamp(SPR(t, WT(32), SPRING.bouncy)), 38, C.fg, 'center');
  });
  hdr(ctx, t, T.s4, T.s5, 'Parallel line ചേർത്താൽ', 'CHANNEL', C.acc);
  // answer
  if (t > T.s5 - 0.1) {
    stack(ctx, t, T.s5 + 0.05, 'ആദ്യത്തെ line?', 'FORCED', C.red);
    [8, 13].forEach((i, j) => ringAt(ctx, px(i), py(Fv(i)), t, T.cut + j * 0.25, C.red));
    pillAt(ctx, 'Line bodies മുറിക്കുന്നു', W / 2, 1335, C.red, clamp(SPR(t, T.cut, SPRING.bouncy)), 44, C.fg, 'center');
  }
}
// teaser: the trendline breaks
const TZ = series([100.3, 101.0, 100.7, 101.6, 102.3, 101.9, 102.7, 103.3, 102.9, 102.0, 101.2, 100.8], 99.9, { 2: { l: 100.25 }, 5: { l: 100.95 } }, 91);
function teaser(ctx, x0, y0, w, h, t) {
  const py = (q) => y0 + h - (q - 99.6) / 4.2 * h;
  const vis = 8 + 4 * E.outCubic(prog(t, WT(59) - 0.2, WT(60) + 0.5));
  const { px } = miniCandles(ctx, TZ, x0, y0, w, h, 99.6, 103.8, vis);
  ctx.strokeStyle = C.acc; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px(0), py(99.95)); ctx.lineTo(px(11.5), py(99.95 + 11.5 * 0.35)); ctx.stroke();
  pillAt(ctx, 'TREND മാറിയോ?', px(4), py(100.1) - 4, C.red, clamp(SPR(t, WT(61), SPRING.bouncy)), 30, C.fg, 'center');
}
const END = { part: 8, cut: T.end, tQ: WT(50), tC: WT(56), tTeaser: WT(58), tStamp: WT(63), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['ഈ channel-ൽ അടുത്ത touch എവിടെ?', 'എന്തുകൊണ്ട്?'], teaserTitle: 'Trendline break ആയി…', teaser };
function scene(ctx, t) { whipTo(ctx, t, T.end, (c) => sceneMain(c, t), (c) => endCard(c, t, END)); }
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(0.6, 'line draw', 'swell');
  h(T.valid, 'valid?', 'pop', { pitch: 'E5' });
  h(T.forced, 'forced?', 'pop', { pitch: 'A4' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s1, 'rule 1', 'whoosh', { len: 0.4 });
  h(T.p1, 'p1', 'tick'); h(T.p2, 'p2', 'tick');
  h(T.third + 0.2, '3rd', 'bell', { pitch: 'E6' });
  h(T.s2, 'rule 2', 'whoosh', { len: 0.4 });
  h(T.ok, 'wick ok', 'pop', { pitch: 'G5' });
  h(T.body, 'body cut', 'thud');
  h(T.s3, 'rule 3', 'whoosh', { len: 0.4 });
  [0, 1, 2, 3].forEach((g) => h(T.s3 + 0.3 + g * 0.45, 'redraw ' + g, 'click'));
  h(T.s4, 'channel head', 'whoosh', { len: 0.4 });
  h(T.par, 'parallel', 'swell');
  h(T.chan, 'CHANNEL', 'bell', { pitch: 'A5' });
  h(T.s5, 'answer', 'riser');
  h(T.ans, 'FORCED', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(56), 'comment', 'boing');
  h(WT(58), 'teaser', 'riser');
  h(WT(60), 'break', 'thud');
  h(WT(63), 'PART 9', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
