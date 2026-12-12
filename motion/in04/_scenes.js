// ------------------------------------------------------------------ Indicators Masterclass Part 4: EMA as moving support / resistance
const T = {
  q: WT(4), mind: WT(6),
  s2: WT(9) - 0.2, line: WT(13), rings: WT(15),
  s3: WT(17) - 0.2, sup: WT(21), res: WT(24),
  s4: WT(27) - 0.2, zone: WT(33), dip: WT(37),
  s5: WT(41) - 0.2, close: WT(44), warn: WT(47),
  s6: WT(50) - 0.2, ans: WT(54),
  end: WT(56) - 0.2,
};
const E20 = ema(PRICE, 20), EDN = ema(DNT, 20), EBR = ema(BRK, 20);
function range(d, a, b, e) { const s = d.slice(a, b); return [Math.min(...s.map((c) => c[2]), ...e.slice(a, b)) - 0.8, Math.max(...s.map((c) => c[1]), ...e.slice(a, b)) + 0.8]; }
const [LO, HI] = range(PRICE, 17, 60, E20);
function main(ctx, vis, aE = 1, aZ = 0) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  zoneAlong(ctx, r.px, r.py, E20, 14, Math.min(vis, 60) - 1, 0.7, C.acc, aZ);
  pline(ctx, r.px, r.py, E20, Math.min(vis, 60) - 1, C.acc, 7, aE, 14);
  return r;
}
const TOUCH = [];
for (let i = 20; i < KF - 2; i++) if (PRICE[i][2] - E20[i] < 0.4 && PRICE[i][2] <= Math.min(...PRICE.slice(i - 2, i + 3).map((c) => c[2]))) TOUCH.push(i);
// ---------------------------------------------------------------- hook: the pullback, where will it stop?
function sceneHook(ctx, t) {
  const r = main(ctx, KF, 0);
  chipL(ctx, '?', r.px(KF - 1), r.py(PRICE[KF - 1][2]) + 80, C.acc, pop(t, T.q), 46);
  stack(ctx, t, -1, 'Pullback', 'എവിടെ നിൽക്കും?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 40, C.fg, 'center');
}
// ---------------------------------------------------------------- earlier pullbacks paused at the 20 EMA
function sceneTouch(ctx, t) {
  const r = main(ctx, KF, 1);
  pillAt(ctx, '20 EMA', 70, 690, C.card, 1, 32, C.acc, 'left');
  TOUCH.forEach((i, j) => {
    const t0 = T.rings + j * 0.35, k = pop(t, t0);
    ringAt(ctx, r.px(i), r.py(PRICE[i][2]), t, t0, C.green);
    if (k > 0) dot(ctx, r.px(i), r.py(PRICE[i][2]) + 4, 10 * k, C.green);
  });
  stack(ctx, t, T.s2 + 0.1, 'Pullbacks പലപ്പോഴും', '20 EMA-യുടെ അടുത്ത്');
}
// ---------------------------------------------------------------- support in an uptrend, resistance in a downtrend
function miniPanel(ctx, t, d, e, y0, t0, col, name, highs) {
  const k = clamp(SPR(t, t0, SPRING.snappy)); if (k <= 0) return;
  const sl = d.slice(18), es = e.slice(18), lo = Math.min(...sl.map((c) => c[2]), ...es) - 0.5, hi = Math.max(...sl.map((c) => c[1]), ...es) + 0.5;
  withAlpha(ctx, k, () => {
    rrect(ctx, 60, y0, W - 120, 290, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
    const m = miniCandles(ctx, sl, 80, y0 + 70, W - 160, 200, lo, hi, sl.length * E.inOutSine(prog(t, t0, t0 + 0.9)));
    pline(ctx, m.px, m.py, es, (sl.length - 1) * E.inOutSine(prog(t, t0, t0 + 0.9)), C.acc, 5);
    sl.forEach((c, i) => {
      if (i < 2 || i > sl.length - 3) return;
      const v = highs ? c[1] : c[2], win = sl.slice(i - 2, i + 3).map((q) => (highs ? q[1] : q[2]));
      if (Math.abs(v - es[i]) < 0.5 && v === (highs ? Math.max(...win) : Math.min(...win))) dot(ctx, m.px(i), m.py(v), 9 * pop(t, t0 + 0.9 + i * 0.01), col);
    });
    text(ctx, name, 100, y0 + 52, font(40, 900, DISPLAY), col, 'left');
  });
}
function sceneSR(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  miniPanel(ctx, t, PRICE, E20, 650, T.s3 + 0.3, C.green, 'Uptrend: moving SUPPORT', false);
  miniPanel(ctx, t, DNT, EDN, 965, T.res - 0.4, C.red, 'Downtrend: moving RESISTANCE', true);
  stack(ctx, t, T.s3 + 0.1, 'EMA =', 'moving support / resistance');
}
// ---------------------------------------------------------------- a zone, not a line
function sceneZone(ctx, t) {
  const kz = E.outCubic(prog(t, T.zone - 0.3, T.zone + 0.4));
  const r = main(ctx, KF, 1, kz);
  pillAt(ctx, 'ZONE', 70, 690, C.acc, pop(t, T.zone), 34, C.bg, 'left');
  const i = TOUCH[TOUCH.length - 1] ?? 40;
  ringAt(ctx, r.px(i), r.py(PRICE[i][2]), t, T.dip, C.acc);
  pillAt(ctx, 'കുറച്ച് താഴെ പോയി, തിരിച്ചു വന്നു', W / 2, 1310, C.card, pop(t, T.dip + 0.2), 34, C.fg, 'center');
  stack(ctx, t, T.s4 + 0.1, 'Line അല്ല,', 'ഒരു zone ആണ്');
}
// ---------------------------------------------------------------- closes below the EMA: careful
const [BLO, BHI] = range(BRK, 24, 60, EBR);
function sceneBreak(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = 46 + 14 * E.inOutSine(prog(t, T.s5 + 0.2, T.close + 0.4));
  const r = chart(ctx, BRK, vis, { lo: BLO, hi: BHI, win: WIN, lead: 1 });
  pline(ctx, r.px, r.py, EBR, vis - 1, C.acc, 7, 1, 14);
  let j = 0;
  for (let i = 44; i < Math.min(vis, 60); i++) if (BRK[i][3] < EBR[i]) { dot(ctx, r.px(i), r.py(BRK[i][3]), 9 * pop(t, T.close + j * 0.08), C.red); j++; }
  pillAt(ctx, 'Close < EMA', W - 70, 690, C.red, pop(t, T.close), 34, C.fg, 'right');
  bigPill(ctx, 'ശ്രദ്ധിക്കൂ', W / 2, 1290, pop(t, T.warn), C.red, C.fg, 54, -0.03);
  stack(ctx, t, T.s5 + 0.1, 'Closes EMA-ക്ക് താഴെ?', 'Support പൊട്ടാം', C.red);
}
// ---------------------------------------------------------------- answer: the 20 EMA zone held
function sceneAns(ctx, t) {
  const vis = KF + (60 - KF) * E.inOutSine(prog(t, T.s6 + 0.2, T.ans + 0.3));
  const r = main(ctx, vis, 1, 1);
  let lo = KF; for (let i = KF; i < Math.min(vis, 60); i++) if (PRICE[i][2] < PRICE[lo][2]) lo = i;
  if (vis > lo + 1) ringAt(ctx, r.px(lo), r.py(PRICE[lo][2]), t, T.ans, C.green);
  okPill(ctx, 'BOUNCE at 20 EMA zone', W / 2, 1300, pop(t, T.ans), C.green);
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', '20 EMA zone-ൽ', C.green);
}
// teaser: an intraday chart with a VWAP line
const TZ = gen(36, (i) => 100 + 1.6 * Math.sin(i * 0.25) - 0.04 * i, 13);
function teaser(ctx, x0, y0, w, h, t) {
  const m = miniCandles(ctx, TZ, x0, y0, w, h, 97, 103.2), vw = vwap(TZ, TZ.map((_, i) => 1 + (i % 5 === 0 ? 2 : 0)));
  pline(ctx, m.px, m.py, vw, 35 * E.inOutCubic(prog(t, WT(63), WT(63) + 1)), PURPLE, 5);
}
const END = { series: 'INDICATORS MASTERCLASS', part: 4, cut: T.end, tQ: WT(56), tC: WT(61), tTeaser: WT(63), tStamp: WT(64), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ pullback-ൽ എവിടെ', 'നോക്കും, എന്തുകൊണ്ട്?'], teaserTitle: 'VWAP: buyers or sellers?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneTouch], [T.s3, sceneSR], [T.s4, sceneZone], [T.s5, sceneBreak], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.q, '?', 'pop', { pitch: 'E5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'touch', 'whoosh', { len: 0.4 });
  TOUCH.forEach((_, j) => h(T.rings + j * 0.35, 'touch ' + j, 'pop', { pitch: ['C5', 'E5', 'G5', 'C6'][j % 4] }));
  h(T.s3, 'sr', 'whoosh', { len: 0.4 });
  h(T.res, 'resistance', 'pop', { pitch: 'C5' });
  h(T.s4, 'zone', 'whoosh', { len: 0.4 });
  h(T.zone, 'ZONE', 'tick');
  h(T.dip, 'dip', 'pop', { pitch: 'G5' });
  h(T.s5, 'break', 'whoosh', { len: 0.4 });
  h(T.close, 'close below', 'thud');
  h(T.warn, 'careful', 'impact');
  h(T.s6, 'answer', 'riser');
  h(T.ans, 'BOUNCE', 'bell', { pitch: 'E6' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(61), 'comment', 'boing');
  h(WT(63), 'teaser', 'riser');
  h(WT(64), 'PART 5', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
