// ------------------------------------------------------------------ shared helpers (indicators series)
const BLUE = '#64B5F6', PURPLE = '#BA68C8';
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function swap(ctx, t, ta, A, tb, B) {
  withAlpha(ctx, 1 - prog(t, tb - 0.3, tb - 0.05), () => stack(ctx, t, ta, A[0], A[1], A[2] || C.acc));
  if (t >= tb - 0.05) stack(ctx, t, tb, B[0], B[1], B[2] || C.acc);
}
function bigPill(ctx, s, x, y, k, col, txt, size = 56, rot = 0) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const f = font(size, 900, DISPLAY), w = textW(ctx, s, f) + 80;
  rrect(ctx, -w / 2, -size * 0.8, w, size * 1.6, 22); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, s, 0, size * 0.36, f, txt, 'center'); ctx.restore();
}
function pline(ctx, px, py, vals, to, col, w = 6, a = 1, from = 0) {
  if (to <= from || a <= 0) return;
  withAlpha(ctx, a, () => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(px(from), py(vals[from]));
    const n = Math.min(vals.length - 1, Math.floor(to));
    for (let i = from + 1; i <= n; i++) ctx.lineTo(px(i), py(vals[i]));
    const f = to - n; if (f > 0 && n + 1 < vals.length) ctx.lineTo(lerp(px(n), px(n + 1), f), py(lerp(vals[n], vals[n + 1], f)));
    ctx.stroke(); ctx.restore();
  });
}
const pop = (t, t0) => clamp(SPR(t, t0, SPRING.bouncy));
function okPill(ctx, s, x, y, k, col, good = true) {   // pill with a check / cross badge on its left
  pillAt(ctx, s, x + 24, y, col, k, 40, good ? C.bg : C.fg, 'center');
  badge(ctx, x + 24 - textW(ctx, s, font(40, 800, DISPLAY)) / 2 - 54, y - 2, 28, k, good ? C.green : C.red,
    (c) => (good ? checkMark(c, 0, 0, 26, 1, C.bg) : crossMark(c, 0, 0, 22, 1, C.fg)));
}
// ------------------------------------------------------------------ Indicators Masterclass Part 3: the 20/50 EMA crossover
const T = {
  l20: WT(1), l50: WT(3), x: WT(5), buy: WT(8),
  s2: WT(15) - 0.2, cup: WT(20), sw2: WT(24),
  s3: WT(28) - 0.2, late: WT(30), move: WT(32),
  s4: WT(38) - 0.2, fk: WT(40), fake: WT(45),
  s5: WT(47) - 0.2, entry: WT(49), filt: WT(54),
  s6: WT(56) - 0.2, side: WT(58), xdn: WT(60), ans: WT(61),
  end: WT(63) - 0.2,
};
function range(ctx, vis, a = 1) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: RLO, hi: RHI, win: RWIN, lead: 1 });
  pline(ctx, r.px, r.py, S50, vis - 1, BLUE, 7, a, 30); pline(ctx, r.px, r.py, F20, vis - 1, C.acc, 7, a, 30);
  return r;
}
function vchart(ctx, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, VD, vis, { lo: VLO, hi: VHI, win: VWIN, lead: 1 });
  pline(ctx, r.px, r.py, VS, vis - 1, BLUE, 7, 1, 40); pline(ctx, r.px, r.py, VF, vis - 1, C.acc, 7, 1, 40);
  return r;
}
function legend(ctx, t, t1, t2, a = 'Fast · 20 EMA', b = 'Slow · 50 EMA') {
  pillAt(ctx, a, 70, 690, C.card, t1 < 0 ? 1 : pop(t, t1), 32, C.acc, 'left');
  pillAt(ctx, b, 70 + textW(ctx, a, font(32, 800, DISPLAY)) + 60, 690, C.card, t2 < 0 ? 1 : pop(t, t2), 32, BLUE, 'left');
}
// ---------------------------------------------------------------- hook: the 20 crossed above the 50. Buy?
function sceneHook(ctx, t) {
  const r = range(ctx, XUP + 1);
  legend(ctx, t, T.l20, T.l50, '20 EMA', '50 EMA');
  ringAt(ctx, r.px(XUP), r.py(F20[XUP]), t, T.x, C.green);
  pillAt(ctx, 'CROSS UP', r.px(XUP) - 20, r.py(F20[XUP]) + 80, C.green, pop(t, T.x), 34, C.bg, 'right');
  pillAt(ctx, 'BUY?', W / 2, 1300, C.green, pop(t, T.buy), 46, C.bg, 'center');
  stack(ctx, t, -1, 'ഇവിടെ buy ചെയ്താൽ', 'എന്ത് സംഭവിക്കും?');
}
// ---------------------------------------------------------------- what a crossover means
function sceneDef(ctx, t) {
  const vis = 76 + 34 * E.inOutSine(prog(t, T.s2 + 0.2, T.cup - 0.1));
  const r = vchart(ctx, vis);
  legend(ctx, t, -1, -1);
  if (vis > VX + 0.5) {
    ringAt(ctx, r.px(VX), r.py(VF[VX]), t, T.cup, C.green);
    pillAt(ctx, 'Uptrend സൂചന', r.px(VX) + 30, r.py(VF[VX]) + 70, C.green, pop(t, T.cup), 34, C.bg, 'left');
  }
  swap(ctx, t, T.s2 + 0.1, ['Fast EMA മുകളിലേക്ക്', 'cross = uptrend സൂചന', C.green], T.sw2, ['താഴേക്ക് cross', '= downtrend സൂചന', C.red]);
}
// ---------------------------------------------------------------- it comes late
function sceneLate(ctx, t) {
  const r = vchart(ctx, VD.length);
  legend(ctx, t, -1, -1);
  const xl = r.px(VLOW), xc = r.px(VX), yl = r.py(VD[VLOW][2]), yc = r.py(VD[VX][3]);
  const km = E.outCubic(prog(t, T.move - 0.3, T.move + 0.5));
  if (km > 0) {
    ctx.fillStyle = withA(C.red, 0.13 * km); ctx.fillRect(xl, 730, xc - xl, CH.y1 - 700);
    withAlpha(ctx, km, () => { hline(ctx, yl, C.fg, 3, 1, 1, [8, 8]); });
    arrowV(ctx, xc + 40, yl, yc, C.red, km, 8);
    pillAt(ctx, 'ഈ move കഴിഞ്ഞു', xc + 70, (yl + yc) / 2, C.red, pop(t, T.move + 0.3), 32, C.fg, 'left');
  }
  dot(ctx, xl, yl + 16, 11, C.fg);
  pillAt(ctx, 'Low', xl, yl + 60, C.fg, pop(t, T.s3 + 0.4), 30, C.bg, 'center');
  ringAt(ctx, xc, r.py(VF[VX]), t, T.late - 0.2, C.acc);
  dot(ctx, xc, r.py(VF[VX]), 11 * pop(t, T.late - 0.2), C.acc);
  bigPill(ctx, 'LATE', r.px(VLOW - 1), r.py(VHI - 6.5), pop(t, T.late), C.red, C.fg, 60, -0.05);
  stack(ctx, t, T.s3 + 0.1, 'Crossover', 'late ആണ്', C.red);
}
// ---------------------------------------------------------------- sideways: cross after cross
function sceneSide(ctx, t) {
  const r = range(ctx, 95);
  legend(ctx, t, -1, -1, '20 EMA', '50 EMA');
  XR.filter(([, i]) => i < 95 && i > 95 - RWIN).forEach(([d, i], j) => {
    const k = pop(t, T.fk + j * 0.35); if (k <= 0) return;
    const x = r.px(i), y = r.py(F20[i]);
    ringAt(ctx, x, y, t, T.fk + j * 0.35, C.red);
    pillAt(ctx, 'fake', x, y + (d > 0 ? 80 : -80), C.red, k, 30, C.fg, 'center');
  });
  bigPill(ctx, 'FAKE SIGNALS', W / 2, 1290, pop(t, T.fake), C.red, C.fg, 56, -0.03);
  stack(ctx, t, T.s4 + 0.1, 'Sideways market-ൽ', 'cross വീണ്ടും വീണ്ടും', C.red);
}
// ---------------------------------------------------------------- a filter, not an entry
function sceneFilter(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  [[T.entry, 'ENTRY signal', 'ഇവിടെ കയറാനുള്ള signal', false, 720], [T.filt, 'Trend FILTER', 'ഏത് ദിശയിൽ നോക്കണം', true, 980]].forEach(([t0, a, b, good, y0]) => {
    const k = clamp(SPR(t, t0 - 0.5, SPRING.snappy)); if (k <= 0) return;
    const y = y0 + (1 - k) * 40, col = good ? C.green : C.red;
    withAlpha(ctx, k, () => {
      rrect(ctx, 80, y, W - 160, 200, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = pop(t, t0) > 0.5 ? col : C.dim; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, a, 140, y + 88, font(56, 900, DISPLAY), C.fg, 'left');
      text(ctx, b, 140, y + 146, font(36, 700, UI), C.muted, 'left');
    });
    badge(ctx, W - 180, y + 100, 52, pop(t, t0), col, (c) => (good ? checkMark(c, 0, 0, 50, 1, C.bg) : crossMark(c, 0, 0, 42, 1, C.fg)));
    if (!good) { const ks = E.outCubic(prog(t, t0, t0 + 0.35)); if (ks > 0) { ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(130, y + 70); ctx.lineTo(130 + (textW(ctx, a, font(56, 900, DISPLAY)) + 20) * ks, y + 70); ctx.stroke(); } }
  });
  stack(ctx, t, T.s5 + 0.1, 'Crossover =', 'filter മാത്രം');
}
// ---------------------------------------------------------------- answer: sideways, the cross failed
function sceneAns(ctx, t) {
  const vis = XUP + 1 + (XDN + 4 - XUP - 1) * E.inOutSine(prog(t, T.s6 + 0.3, T.xdn - 0.1));
  const r = range(ctx, vis);
  legend(ctx, t, -1, -1, '20 EMA', '50 EMA');
  const kx = pop(t, T.s6 + 0.2);
  if (kx > 0) { dot(ctx, r.px(XUP), r.py(F20[XUP]), 11 * kx, C.green); pillAt(ctx, 'CROSS UP', r.px(XUP) - 20, r.py(F20[XUP]) + 80, C.green, kx, 30, C.bg, 'right'); }
  if (vis > XDN + 0.5) {
    ringAt(ctx, r.px(XDN), r.py(F20[XDN]), t, T.xdn, C.red);
    pillAt(ctx, 'CROSS DOWN', r.px(XDN) - 20, r.py(F20[XDN]) - 80, C.red, pop(t, T.xdn), 30, C.fg, 'right');
  }
  pillAt(ctx, 'Flat EMAs = SIDEWAYS', W / 2 - 170, 1295, C.card, pop(t, T.side), 32, C.fg, 'center');
  bigPill(ctx, 'FAKE', W / 2 + 200, 1290, pop(t, T.ans), C.red, C.fg, 60, -0.04);
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം: sideways', 'Cross fake ആയി', C.red);
}
// teaser: an uptrend whose pullbacks pause at the EMA
const TZ = gen(46, (i) => 100 + 0.22 * i + 1.1 * Math.sin(i * 0.6), 12);
function teaser(ctx, x0, y0, w, h, t) {
  const sl = TZ.slice(16), e = ema(TZ, 10).slice(16), m = miniCandles(ctx, sl, x0, y0, w, h, 101.5, 111.5);
  pline(ctx, m.px, m.py, e, (sl.length - 1) * E.inOutCubic(prog(t, WT(71), WT(71) + 1)), C.acc, 5);
}
const END = { series: 'INDICATORS MASTERCLASS', part: 3, cut: T.end, tQ: WT(63), tC: WT(69), tTeaser: WT(71), tStamp: WT(72), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ crossover-ൽ trade', 'എടുത്തിട്ടുണ്ടോ? എന്ത് സംഭവിച്ചു?'], teaserTitle: 'EMA = moving support?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneDef], [T.s3, sceneLate], [T.s4, sceneSide], [T.s5, sceneFilter], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.l20, '20', 'pop', { pitch: 'C5' });
  h(T.l50, '50', 'pop', { pitch: 'E5' });
  h(T.x, 'cross', 'bell', { pitch: 'E6' });
  h(T.buy, 'buy?', 'pop', { pitch: 'G5' });
  h(WT(12), 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'def', 'whoosh', { len: 0.4 });
  h(T.cup, 'uptrend hint', 'pop', { pitch: 'G5' });
  h(T.s3, 'late', 'whoosh', { len: 0.4 });
  h(T.late, 'LATE', 'thud');
  h(T.move, 'move', 'riser');
  h(T.s4, 'side', 'whoosh', { len: 0.4 });
  for (let j = 0; j < 4; j++) h(T.fk + j * 0.35, 'fake ' + j, 'tick');
  h(T.fake, 'FAKE SIGNALS', 'impact');
  h(T.s5, 'filter', 'whoosh', { len: 0.4 });
  h(T.entry, 'entry no', 'thud');
  h(T.filt, 'filter yes', 'bell', { pitch: 'E6' });
  h(T.s6, 'answer', 'riser');
  h(T.xdn, 'cross down', 'pop', { pitch: 'C5' });
  h(T.ans, 'FAKE', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(69), 'comment', 'boing');
  h(WT(71), 'teaser', 'riser');
  h(WT(72), 'PART 4', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
