// ------------------------------------------------------------------ Part 7: stop hunt / liquidity sweep
const T = {
  q: WT(0), hunt: WT(3), mind: WT(7),
  sC: WT(10) - 0.2, stops: WT(15), round: WT(20),
  sT: WT(22) - 0.2, trig: WT(28), spike: WT(31),
  sO: WT(33) - 0.2, rev: WT(35), cont: WT(37), both: WT(41),
  sL: WT(43) - 0.2, same: WT(46), no: WT(49),
  sA: WT(50) - 0.2, wick: WT(51), close: WT(54), sweep: WT(58),
  end: WT(60) - 0.2,
};
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function slTag(ctx, x, y, k, col = C.red) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  rrect(ctx, -32, -21, 64, 42, 10); ctx.fillStyle = col; ctx.fill();
  text(ctx, 'SL', 0, 11, font(30, 900, DISPLAY), C.fg, 'center'); ctx.restore();
}
// shared chart: data, how many candles, how far candle 13's live price has fallen
function base(ctx, t, data, vis, dim13 = 1) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, data.slice(0, 13), Math.min(vis, 13), { lo: LO, hi: HI, win: WIN, lead: 1 });
  if (vis > 13) withAlpha(ctx, dim13, () => chart(ctx, data.slice(0, Math.ceil(vis)).map((c, i) => i < 13 ? [c[3], c[3], c[3], c[3]] : c), vis, { lo: LO, hi: HI, win: WIN, lead: 1, alpha: 1 }));
  band(ctx, r.py, ZR.top, ZR.bot, C.green, 1);
  text(ctx, 'SUPPORT', 70, r.py(ZR.top) - 14, font(30, 800, UI), C.green, 'left');
  return r;
}
function sceneHook(ctx, t) {
  base(ctx, t, PRE, 13.0 + E.outCubic(prog(t, 0.9, 1.9)) * 1.0 + 13 * 0 + Math.min(0, 0) - (t < 0.9 ? 13 - 13 * E.outCubic(prog(t, 0, 0.9)) : 0));
  stack(ctx, t, T.q, 'Support break ആയോ?', 'അതോ stop hunt?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
}
function sceneCluster(ctx, t) {
  const { px, py } = base(ctx, t, PRE, 13);
  stack(ctx, t, T.sC + 0.1, 'എല്ലാവരും കാണുന്ന level', 'താഴെ stops കൂട്ടമായി', C.red);
  STOPS.forEach(([i, p], k) => slTag(ctx, px(i), py(p), clamp(SPR(t, T.stops + k * 0.12, SPRING.bouncy))));
  const rk = E.inOutCubic(prog(t, T.round - 0.2, T.round + 0.5));
  if (rk > 0) { ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(0, py(100)); ctx.lineTo(W * rk, py(100)); ctx.stroke(); ctx.setLineDash([]);
    pillAt(ctx, '₹100 round number', 70, py(99.1), C.fg, clamp(SPR(t, T.round, SPRING.bouncy)), 34, C.bg, 'left'); }
  withAlpha(ctx, clamp(prog(t, T.stops + 1, T.stops + 1.5)), () => centerText(ctx, 'Research: Osler, Federal Reserve Bank of New York', 1335, font(30, 700, UI), C.muted));
}
function sceneTrigger(ctx, t) {
  const p = E.inOutSine(prog(t, T.trig - 0.6, T.spike + 0.2));
  const live = lerp(100.9, 99.25, p);
  const data = PRICE.map((c, i) => i === 13 ? [101.0, 101.1, Math.min(100.9, live), live] : c);
  const { px, py } = base(ctx, t, data, 14);
  stack(ctx, t, T.sT + 0.1, 'Price എത്തുമ്പോൾ', 'Orders trigger ആകും', C.acc);
  STOPS.forEach(([i, q], k) => {
    const hit = live <= q; const th = T.trig - 0.6 + (T.spike + 0.8 - T.trig) * clamp((100.9 - q) / 1.65);
    if (!hit) slTag(ctx, px(i), py(q), 1);
    else { ringAt(ctx, px(i), py(q), t, th, C.red); }
  });
  const sk = clamp(SPR(t, T.spike, SPRING.bouncy));
  if (sk > 0) { arrowV(ctx, px(13) + 70, py(100.6), py(99.3), C.bg, sk, 15); arrowV(ctx, px(13) + 70, py(100.6), py(99.3), C.red, sk, 9);
    pillAt(ctx, 'SPIKE', px(13) + 110, py(99.2), C.red, sk, 40, C.fg, 'left'); }
}
// two possible endings, side by side
const REV = series([101.0, 100.6, 99.5, 100.8, 101.9, 102.8], 101.4, { 2: { l: 98.9 } }, 61);
const CON = series([101.0, 100.6, 99.5, 98.6, 97.9, 97.2], 101.4, { 2: { l: 98.9 } }, 61);
function sceneOutcomes(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  stack(ctx, t, T.sO + 0.1, 'Spike-ന് ശേഷം', 'രണ്ട് വഴി', C.acc);
  [[60, REV, T.rev, 'തിരിച്ചു വരാം', C.green], [560, CON, T.cont, 'അതേ ദിശയിൽ തുടരാം', C.red]].forEach(([x0, d, t0, lab, col]) => {
    const k = clamp(SPR(t, t0 - 0.3, SPRING.snappy)); if (k <= 0) return;
    withAlpha(ctx, k, () => {
      rrect(ctx, x0, 660, 460, 560, 24); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      const py = (q) => 700 + 380 - (q - 96.8) / 6.6 * 380;
      ctx.fillStyle = withA(C.green, 0.2); ctx.fillRect(x0, py(100.6), 460, py(100.05) - py(100.6));
      miniCandles(ctx, d, x0 + 30, 700, 400, 380, 96.8, 103.4, 2 + 4 * E.outCubic(prog(t, t0, t0 + 0.9)));
      text(ctx, lab, x0 + 230, 1170, font(lab.length > 14 ? 34 : 44, 900, DISPLAY), col, 'center');
    });
  });
  pillAt(ctx, 'രണ്ടും നടക്കും', W / 2, 1335, C.acc, clamp(SPR(t, T.both, SPRING.bouncy)), 48, C.bg, 'center');
}
function sceneLesson(ctx, t) {
  const { px, py } = base(ctx, t, PRE, 13);
  stack(ctx, t, T.sL + 0.1, 'അതുകൊണ്ട്', 'Obvious സ്ഥലത്ത് SL വേണ്ട', C.acc);
  STOPS.forEach(([i, p]) => slTag(ctx, px(i), py(p), 1, withA(C.red, 0.6)));
  const k = E.outCubic(prog(t, T.no, T.no + 0.4));
  if (k > 0) { const y = py(99.85); ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(px(7.8), y); ctx.lineTo(lerp(px(7.8), px(16), k), y); ctx.stroke();
    pillAt(ctx, 'എല്ലാവരുടെയും SL ഇവിടെ', W / 2, 1335, C.red, clamp(SPR(t, T.same, SPRING.bouncy)), 40, C.fg, 'center'); }
  else pillAt(ctx, 'എല്ലാവരുടെയും SL ഇവിടെ', W / 2, 1335, C.red, clamp(SPR(t, T.same, SPRING.bouncy)), 40, C.fg, 'center');
}
function sceneAns(ctx, t) {
  const pc = E.outCubic(prog(t, T.close - 0.3, T.close + 0.5));
  const data = PRICE.map((c, i) => i === 13 ? [101.0, 101.1, 99.15, lerp(99.35, c[3], pc)] : c);
  const vis = 14 + 2 * E.outCubic(prog(t, T.sweep - 0.2, T.sweep + 0.8));
  const { px, py } = base(ctx, t, data, vis);
  stack(ctx, t, T.sA + 0.1, 'ഇവിടെ എന്ത് സംഭവിച്ചു?', '');
  ringAt(ctx, px(13), py(99.15), t, T.wick + 0.2, C.red);
  pillAt(ctx, 'Wick താഴെ', px(13) - 50, py(99.15), C.red, clamp(SPR(t, T.wick + 0.2, SPRING.bouncy)), 34, C.fg, 'right');
  pillAt(ctx, 'Close zone-ന് ഉള്ളിൽ', px(13) - 50, py(99.15) + 66, C.green, clamp(SPR(t, T.close + 0.2, SPRING.bouncy)), 34, C.bg, 'right');
  const k = clamp(SPR(t, T.sweep, SPRING.bouncy));
  if (k > 0) { ctx.save(); ctx.translate(W / 2, 1320); ctx.rotate(-0.05); ctx.scale(k, k); rrect(ctx, -200, -55, 400, 110, 18); ctx.fillStyle = C.acc; ctx.fill();
    text(ctx, 'SWEEP', 0, 25, font(72, 900, DISPLAY), C.bg, 'center'); ctx.restore(); }
}
// teaser: trendline rules
const TZ = series([100.2, 101.0, 100.4, 101.6, 102.4, 101.5, 102.6, 103.4, 102.6, 103.8, 104.5], 99.8, { 2: { l: 100.0 }, 5: { l: 101.0 }, 8: { l: 102.0 } }, 71);
function teaser(ctx, x0, y0, w, h, t) {
  const py = (q) => y0 + h - (q - 99.4) / 5.6 * h;
  const { px } = miniCandles(ctx, TZ, x0, y0, w, h, 99.4, 105, 11);
  const p = E.inOutCubic(prog(t, WT(69) - 0.1, WT(70) + 0.4));
  if (p > 0) { ctx.strokeStyle = C.acc; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px(0), py(99.6)); ctx.lineTo(lerp(px(0), px(10.5), p), lerp(py(99.6), py(99.6 + 10.5 * 0.33), p)); ctx.stroke(); }
  pillAt(ctx, 'VALID?', px(7), py(100.2), C.acc, clamp(SPR(t, WT(71), SPRING.bouncy)), 32, C.bg, 'center');
}
const END = { part: 7, cut: T.end, tQ: WT(60), tC: WT(67), tTeaser: WT(69), tStamp: WT(72), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങളുടെ SL ഇങ്ങനെ hit ആയിട്ടുണ്ടോ?', 'എന്ത് സംഭവിച്ചു?'], teaserTitle: 'Trendline pro rules…', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.sC, sceneCluster], [T.sT, sceneTrigger], [T.sO, sceneOutcomes], [T.sL, sceneLesson], [T.sA, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(1.4, 'drop', 'thud');
  h(T.hunt, 'hunt?', 'blip', { pitch: 'A4' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sC, 'cluster', 'whoosh', { len: 0.4 });
  for (let k = 0; k < 16; k += 3) h(T.stops + k * 0.12, 'sl ' + k, 'tick');
  h(T.round, 'round', 'pop', { pitch: 'E5' });
  h(T.sT, 'trigger head', 'whoosh', { len: 0.4 });
  h(T.trig, 'trigger', 'swell');
  h(T.spike, 'spike', 'impact');
  h(T.sO, 'outcomes', 'whoosh', { len: 0.4 });
  h(T.rev, 'rev', 'pop', { pitch: 'G5' });
  h(T.cont, 'cont', 'pop', { pitch: 'C5' });
  h(T.both, 'both', 'bell', { pitch: 'E6' });
  h(T.sL, 'lesson', 'whoosh', { len: 0.4 });
  h(T.no, 'cross', 'thud');
  h(T.sA, 'answer', 'riser');
  h(T.close, 'close inside', 'pop', { pitch: 'E5' });
  h(T.sweep, 'SWEEP', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(67), 'comment', 'boing');
  h(WT(69), 'teaser', 'riser');
  h(WT(72), 'PART 8', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
