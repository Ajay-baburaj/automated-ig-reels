// ------------------------------------------------------------------ Part 2: strong vs weak
const T = {
  zone: WT(3), q: WT(7), one: WT(12), two: WT(13), mind: WT(14),
  s1: WT(17) - 0.25, react: WT(22), drop: WT(27),
  s2: WT(30) - 0.2, spaced: WT(32), time: WT(33),
  s3: WT(39) - 0.2, tf: WT(41), rnd: WT(46),
  s4: WT(48) - 0.25, small: WT(51), weak: WT(59),
  s5: WT(60) - 0.15, ans1: WT(62), ans2: WT(63), tired: WT(64),
  end: WT(67) - 0.2,
};
function cam(t) {
  const s = pw(t, [[0, 1], [T.s1 - 0.3, 1], [T.s1 + 0.5, 1.12], [T.s4 - 0.4, 1.12], [T.s4 + 0.4, 1.12], [T.s5 - 0.2, 1.12], [T.s5 + 0.6, 1]]);
  const fy = pw(t, [[0, 950], [T.s1 - 0.3, 950], [T.s1 + 0.5, 760], [T.s4 - 0.4, 760], [T.s4 + 0.4, 1120], [T.s5 - 0.2, 1120], [T.s5 + 0.6, 950]]);
  return { s, fy };
}
function win(t, a, b, f = 0.18) { return clamp(prog(t, a, a + f)) * (1 - clamp(prog(t, b - f, b))); }
function outlinedArrow(ctx, x, y1, y2, col, p) { arrowV(ctx, x, y1, y2, C.bg, p, 17); arrowV(ctx, x, y1, y2, col, p, 10); }

function sceneMain(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = lerp(0, 34, E.outCubic(prog(t, 0, 2.2)));
  const { s, fy } = cam(t);
  // zone colours: neutral -> focus -> verdict
  const f1 = t < T.s4 ? 1 : t < T.s5 ? 0.35 : 1, f2 = t < T.s1 ? 1 : t < T.s4 ? 0.35 : 1;
  const z1c = t >= T.ans1 ? mix(C.acc, C.green, clamp(prog(t, T.ans1, T.ans1 + 0.3))) : C.acc;
  const z2c = t >= T.ans2 ? mix(C.acc, C.red, clamp(prog(t, T.ans2, T.ans2 + 0.3))) : C.acc;
  const zk = E.outCubic(prog(t, T.zone - 0.2, T.zone + 0.4));
  ctx.save(); ctx.translate(W / 2, fy); ctx.scale(s, s); ctx.translate(-W / 2, -fy);
  const { px, py } = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  const pulse = t > T.weak && t < T.ans2 ? 0.25 * Math.sin((t - T.weak) * 9) : 0;
  band(ctx, py, Z1.top, Z1.bot, z1c, zk * f1);
  band(ctx, py, Z2.top, Z2.bot, z2c, zk * (f2 + pulse), 1, t > T.weak ? [6, 14] : [16, 10]);
  // sign 1: sharp reaction arrows after each top touch
  const a1 = win(t, T.s1, T.s2 + 0.6);
  if (a1 > 0) withAlpha(ctx, a1, () => [4, 15, 30].forEach((i, j) => {
    const p = E.outCubic(prog(t, T.react + j * 0.45, T.react + j * 0.45 + 0.5));
    outlinedArrow(ctx, px(i + 2.6), py(109.6), py(103.6), C.fg, p);
  }));
  // sign 2: well-spaced touches
  const a2 = win(t, T.s2, T.s3 + 0.2);
  if (a2 > 0) withAlpha(ctx, a2, () => {
    [4, 15, 30].forEach((i, j) => { ringAt(ctx, px(i), py(PRICE[i][1]), t, T.spaced + j * 0.25, C.acc); dot(ctx, px(i), py(PRICE[i][1]), 10 * E.outBack(prog(t, T.spaced + j * 0.25, T.spaced + j * 0.25 + 0.3)), C.acc); });
    [[4, 15], [15, 30]].forEach(([a, b], j) => {
      const k = E.outCubic(prog(t, T.time + j * 0.3, T.time + j * 0.3 + 0.4));
      if (k <= 0) return;
      const y = py(111.4), m = (px(a) + px(b)) / 2, hw = (px(b) - px(a)) / 2 * k;
      arrowH(ctx, m - hw, m + hw, y, C.fg, 5);
      withAlpha(ctx, k, () => text(ctx, 'ഇടവേള', m, y - 22, font(34, 800, UI), C.fg, 'center'));
    });
  });
  // sign 3: higher timeframe + round number
  const a3 = win(t, T.s3, T.s4);
  if (a3 > 0) withAlpha(ctx, a3, () => {
    hline(ctx, py(110), C.fg, 4, 0.9, E.inOutCubic(prog(t, T.rnd - 0.2, T.rnd + 0.5)), [4, 10]);
  });
  // warning: quick, shallow retests on zone 2
  const a4 = win(t, T.s4, T.s5 + 0.3);
  if (a4 > 0) withAlpha(ctx, a4, () => {
    [19, 21, 23, 25].forEach((i, j) => {
      const t0 = T.small + j * 0.55;
      ringAt(ctx, px(i), py(PRICE[i][2]), t, t0, C.red);
      dot(ctx, px(i), py(PRICE[i][2]), 9 * E.outBack(prog(t, t0, t0 + 0.3)), C.red);
    });
    const n = [0, 1, 2, 3].filter((j) => t >= T.small + j * 0.55).length;
    if (n > 0) pillAt(ctx, `Test × ${n}`, (px(19) + px(25)) / 2, py(98.6), C.red, clamp(SPR(t, T.small, SPRING.bouncy)) * (1 + 0.12 * Math.max(0, 1 - (t - T.small - (n - 1) * 0.55) / 0.2)), 40, C.fg, 'center');
    const k = E.outCubic(prog(t, WT(52), WT(52) + 0.5));
    if (k > 0) { const m = (px(19) + px(25)) / 2, hw = (px(25) - px(19)) / 2 * k; arrowH(ctx, m - hw - 10, m + hw + 10, py(97.3), C.fg, 5); }
  });
  ctx.restore();

  // ---- overlay copy (camera-free)
  recall(ctx, t, 'Part 1: level = zone');
  // hook
  const zl = clamp(SPR(t, T.one, SPRING.bouncy)) * (1 - prog(t, T.s1 - 0.2, T.s1)), zr = clamp(SPR(t, T.two, SPRING.bouncy)) * (1 - prog(t, T.s1 - 0.2, T.s1));
  const c = cam(t), Y = (p) => c.fy + ((CH.y1 - (p - LO) / (HI - LO) * (CH.y1 - CH.y0)) - c.fy) * c.s;
  chipL(ctx, '1', W - 78, Y(110.1), C.acc, zl, 52);
  chipL(ctx, '2', W - 78, Y(100.35), C.acc, zr, 52);
  withAlpha(ctx, 1 - prog(t, T.s1 - 0.2, T.s1), () => stack(ctx, t, T.q, 'ഏത് zone ആണ്', 'കൂടുതൽ strong?'));
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)) * (1 - prog(t, T.s1 - 0.2, T.s1)), 40, C.fg, 'center');
  // sign headers
  withAlpha(ctx, win(t, T.s1, T.s2), () => stack(ctx, t, T.s1 + 0.05, 'STRONG · അടയാളം 1', 'ശക്തമായ reaction', C.green));
  withAlpha(ctx, win(t, T.s2, T.s3), () => stack(ctx, t, T.s2 + 0.05, 'STRONG · അടയാളം 2', 'അകലത്തിലുള്ള touches', C.green));
  withAlpha(ctx, win(t, T.s3, T.s4), () => stack(ctx, t, T.s3 + 0.05, 'STRONG · അടയാളം 3', 'വലിയ timeframe', C.green));
  const b3 = win(t, T.s3, T.s4);
  if (b3 > 0) withAlpha(ctx, b3, () => {
    pillAt(ctx, 'Daily chart-ലും കാണാം', W / 2, 1335, C.card, clamp(SPR(t, T.tf, SPRING.bouncy)), 40, C.fg, 'center');
    pillAt(ctx, '₹110 · round number', 70, Y(112.1), C.fg, clamp(SPR(t, T.rnd, SPRING.bouncy)), 40, C.bg, 'left');
  });
  // warning
  if (t > T.s4 - 0.1 && t < T.s5) withAlpha(ctx, 1 - prog(t, T.s5 - 0.2, T.s5), () => warnBand(ctx, t, T.s4 + 0.1, 'ശ്രദ്ധിക്കുക!'));
  withAlpha(ctx, win(t, T.s4, T.s5), () => {
    centerText(ctx, 'ചെറിയ bounces · വീണ്ടും വീണ്ടും', 580, font(46, 800, UI), C.fg);
    pillAt(ctx, 'Level ദുർബലം', W / 2, 1335, C.red, clamp(SPR(t, T.weak, SPRING.bouncy)), 46, C.fg, 'center');
  });
  // reveal
  if (t > T.s5 - 0.1) {
    stack(ctx, t, T.s5, 'അപ്പോൾ ഉത്തരം?', '', C.acc);
    badge(ctx, W - 78, Y(110.1), 52, clamp(SPR(t, T.ans1, SPRING.bouncy)), C.green, (cx) => checkMark(cx, 0, 0, 46, clamp(prog(t, T.ans1 + 0.1, T.ans1 + 0.4)), C.bg));
    pillAt(ctx, 'STRONG', 70, Y(112.1), C.green, clamp(SPR(t, T.ans1 + 0.1, SPRING.bouncy)), 46, C.bg, 'left');
    badge(ctx, W - 78, Y(100.35), 52, clamp(SPR(t, T.ans2, SPRING.bouncy)), C.red, (cx) => crossMark(cx, 0, 0, 40, clamp(prog(t, T.ans2 + 0.1, T.ans2 + 0.4)), C.bg));
    pillAt(ctx, 'തളർന്ന zone', 70, Y(98.6), C.red, clamp(SPR(t, T.tired, SPRING.bouncy)), 46, C.fg, 'left');
  }
}

function teaser(ctx, x0, y0, w, h, t) {
  const vis = 33 + 3 * E.outCubic(prog(t, WT(77) - 0.2, WT(77) + 0.7));
  const lo = 96, hi = 112, py = (q) => y0 + h - (q - lo) / (hi - lo) * h;
  ctx.fillStyle = withA(C.red, 0.22); ctx.fillRect(x0, py(Z2.top), w, py(Z2.bot) - py(Z2.top));
  const { px } = miniCandles(ctx, PRICE, x0, y0, w, h, lo, hi, vis);
  pillAt(ctx, 'REAL?', px(21), py(97.4), C.green, clamp(SPR(t, WT(79), SPRING.bouncy)), 34, C.bg, 'center');
  pillAt(ctx, 'FAKE?', px(28.5), py(97.4), C.red, clamp(SPR(t, WT(81), SPRING.bouncy)), 34, C.fg, 'center');
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
const END = { part: 2, cut: T.end, tQ: WT(67), tC: WT(73), tTeaser: WT(75), tStamp: WT(83), tSave: DUR - 2.4, tFollow: DUR - 2.0,
  q: ['Strong level കണ്ടെത്താൻ', 'നിങ്ങൾ എന്ത് നോക്കും?'], teaserTitle: 'ഈ zone break ആയി…', teaser };
function scene(ctx, t) { whipTo(ctx, t, T.end, (c) => sceneMain(c, t), (c) => endCard(c, t, END)); }

runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.zone, 'zones', 'swell');
  h(T.q, 'question', 'tick');
  h(T.one, '1', 'pop', { pitch: 'C5' });
  h(T.two, '2', 'pop', { pitch: 'E5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s1, 'sign 1', 'whoosh', { len: 0.5 });
  [0, 1, 2].forEach((j) => h(T.react + j * 0.45, 'drop ' + j, 'thud'));
  h(T.s2, 'sign 2', 'whoosh', { len: 0.4 });
  [0, 1, 2].forEach((j) => h(T.spaced + j * 0.25, 'touch ' + j, 'tick'));
  h(T.time, 'spans', 'swell');
  h(T.s3, 'sign 3', 'whoosh', { len: 0.4 });
  h(T.tf, 'daily', 'pop', { pitch: 'E5' });
  h(T.rnd, 'round', 'pop', { pitch: 'G5' });
  h(T.s4 + 0.1, 'warning', 'impact');
  [0, 1, 2, 3].forEach((j) => h(T.small + j * 0.55, 'retest ' + j, 'blip', { pitch: ['C5', 'D5', 'E5', 'F5'][j] }));
  h(T.weak, 'weak', 'thud');
  h(T.s5, 'answer?', 'riser');
  h(T.ans1, 'zone 1 strong', 'bell', { pitch: 'E6' });
  h(T.ans2, 'zone 2 out', 'thud');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(73), 'comment', 'boing');
  h(WT(75), 'teaser', 'riser');
  h(WT(77), 'break', 'impact');
  h(WT(79), 'real', 'pop', { pitch: 'E5' });
  h(WT(81), 'fake', 'pop', { pitch: 'A4' });
  h(WT(83), 'PART 3', 'bell', { pitch: 'A5' });
  h(DUR - 2.4, 'save', 'pop', { pitch: 'E5' });
});
