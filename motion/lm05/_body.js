// ------------------------------------------------------------------ Part 5: breakout -> retest -> entry
const T = {
  q: WT(0), wait: WT(4), mind: WT(6),
  sR: WT(9) - 0.2, back: WT(14), retest: WT(17),
  sF: WT(18) - 0.2, sup: WT(21),
  sP: WT(24) - 0.2, bounce: WT(26), entry: WT(30), sl: WT(32), tg: WT(35),
  sC: WT(38) - 0.2, none: WT(41),
  end: WT(45) - 0.2,
};
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function sceneMain(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = t < T.back - 0.3 ? 14 * E.outCubic(prog(t, 0, 1.3))
    : t < T.bounce - 0.1 ? 14 + 3 * E.inOutSine(prog(t, T.back - 0.3, T.retest + 0.2)) : 17 + E.outCubic(prog(t, T.bounce - 0.1, T.bounce + 0.5));
  const { px, py, step } = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  const flip = clamp(prog(t, T.sup, T.sup + 0.4));
  const zc = mix(C.red, C.green, flip);
  band(ctx, py, ZR.top, ZR.bot, t < T.sF ? C.acc : zc, 1);
  const fade = t > T.sC ? 1 - 0.65 * clamp(prog(t, T.sC, T.sC + 0.4)) : 1;
  // hook labels
  const hk = 1 - clamp(prog(t, T.sR - 0.2, T.sR));
  withAlpha(ctx, hk, () => {
    ringAt(ctx, px(12), py(102.9), t, T.q + 0.1, C.acc);
    pillAt(ctx, 'CHASE?', px(13), py(104.6), C.red, clamp(SPR(t, T.q + 0.3, SPRING.bouncy)), 40, C.fg, 'center');
    pillAt(ctx, 'WAIT?', px(17.5), py(99.4), C.fg, clamp(SPR(t, T.wait, SPRING.bouncy)), 40, C.bg, 'center');
    stack(ctx, t, T.q - 0.2, 'Breakout candle-ൽ കയറണോ?', 'അതോ കാത്തിരിക്കണോ?');
    pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
  });
  // retest
  withAlpha(ctx, clamp(prog(t, T.sR, T.sR + 0.2)) * (1 - clamp(prog(t, T.sF - 0.2, T.sF))), () => stack(ctx, t, T.sR + 0.1, 'Breakout-ന് ശേഷം', 'RETEST', C.acc));
  withAlpha(ctx, fade, () => {
    const rk = clamp(SPR(t, T.retest, SPRING.bouncy));
    if (rk > 0 && t < T.sP + 0.3) withAlpha(ctx, 1 - clamp(prog(t, T.sP, T.sP + 0.3)), () => { ringAt(ctx, px(16), py(101.25), t, T.retest, C.acc); pillAt(ctx, 'RETEST', px(16), py(99.6), C.acc, rk, 40, C.bg, 'center'); });
  });
  // flip
  withAlpha(ctx, clamp(prog(t, T.sF, T.sF + 0.2)) * (1 - clamp(prog(t, T.sP - 0.2, T.sP))), () => stack(ctx, t, T.sF + 0.1, 'പഴയ resistance', 'ഇപ്പോൾ support', C.green));
  if (t > T.sF) {
    const s1 = flip < 0.5 ? 1 - flip * 2 : (flip - 0.5) * 2;
    const lab = flip < 0.5 ? 'RESISTANCE' : 'SUPPORT', col = flip < 0.5 ? C.red : C.green;
    ctx.save(); ctx.translate(170, py(ZR.top) - 40); ctx.scale(1, Math.max(0.02, s1 * clamp(SPR(t, T.sF + 0.1, SPRING.bouncy))));
    pillAt(ctx, lab, 0, 0, col, 1, 36, flip < 0.5 ? C.fg : C.bg, 'center'); ctx.restore();
  }
  // plan
  if (t > T.sP - 0.1) withAlpha(ctx, fade, () => {
    ringAt(ctx, px(17), py(100.95), t, T.bounce + 0.3, C.green);
    const x0 = px(17) + step * 0.6, x1 = W - 20;
    const lk = (t0) => E.inOutCubic(prog(t, t0, t0 + 0.5));
    const eY = py(102.5), sY = py(100.1), gY = py(105.8);
    const ke = lk(T.entry), ks = lk(T.sl), kg = lk(T.tg);
    if (ks > 0) { ctx.fillStyle = withA(C.red, 0.18 * ks); ctx.fillRect(x0, eY, (x1 - x0) * ks, sY - eY); }
    if (kg > 0) { ctx.fillStyle = withA(C.green, 0.18 * kg); ctx.fillRect(x0, gY, (x1 - x0) * kg, eY - gY); }
    hline2(ctx, x0, x1, eY, C.acc, ke); hline2(ctx, x0, x1, sY, C.red, ks); hline2(ctx, x0, x1, gY, C.green, kg);
    pillAt(ctx, 'ENTRY ZONE', x1 - 10, eY, C.acc, clamp(SPR(t, T.entry + 0.2, SPRING.bouncy)), 34, C.bg, 'right');
    pillAt(ctx, 'STOP-LOSS', x1 - 10, sY + 34, C.red, clamp(SPR(t, T.sl + 0.2, SPRING.bouncy)), 34, C.fg, 'right');
    pillAt(ctx, 'TARGET', x1 - 10, gY, C.green, clamp(SPR(t, T.tg + 0.2, SPRING.bouncy)), 34, C.bg, 'right');
    withAlpha(ctx, clamp(prog(t, T.tg, T.tg + 0.4)), () => { band(ctx, py, TG.top, TG.bot, C.green, 0.5, 0); text(ctx, 'അടുത്ത level', 70, py(TG.top) - 14, font(34, 800, UI), C.green, 'left'); });
  });
  withAlpha(ctx, clamp(prog(t, T.sP, T.sP + 0.2)) * (1 - clamp(prog(t, T.sC - 0.2, T.sC))), () => stack(ctx, t, T.sP + 0.1, 'Retest-ൽ bounce കണ്ടാൽ', 'Entry · SL · Target', C.acc));
  // caveat
  if (t > T.sC - 0.1) {
    stack(ctx, t, T.sC + 0.05, 'ഇത് ഉദാഹരണം മാത്രം', 'എല്ലാം retest ചെയ്യില്ല', C.red);
    const p = E.inOutCubic(prog(t, T.none - 0.2, T.none + 0.6));
    if (p > 0) {
      const xa = px(13), ya = py(103.8), xb = lerp(xa, px(19.5), p), yb = lerp(ya, py(107), p);
      ctx.strokeStyle = C.fg; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.stroke(); ctx.setLineDash([]);
      pillAt(ctx, 'Retest ഇല്ലാതെ പോകാം', W / 2, 1335, C.card, clamp(SPR(t, T.none + 0.3, SPRING.bouncy)), 40, C.fg, 'center');
    }
  }
}
function hline2(ctx, x0, x1, y, col, k) { if (k <= 0) return; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash([14, 8]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, k), y); ctx.stroke(); ctx.setLineDash([]); }
// teaser: retest fails, price closes back under the zone
const TZ = series([99.6, 100.3, 101.0, 100.1, 102.8, 103.3, 102.4, 101.6, 100.2, 99.3], 99.0, { 2: { h: 101.4 }, 4: { o: 100.6 } }, 3);
function teaser(ctx, x0, y0, w, h, t) {
  const vis = 7 + 3 * E.outCubic(prog(t, WT(53) - 0.2, WT(53) + 0.7));
  const py = (q) => y0 + h - (q - 98.5) / 5.5 * h;
  ctx.fillStyle = withA(C.green, 0.2); ctx.fillRect(x0, py(ZR.top), w, py(ZR.bot) - py(ZR.top));
  const { px } = miniCandles(ctx, TZ, x0, y0, w, h, 98.5, 104, vis);
  pillAt(ctx, 'SL എവിടെ?', px(6), py(99.3), C.red, clamp(SPR(t, WT(54), SPRING.bouncy)), 32, C.fg, 'center');
}
const END = { part: 5, cut: T.end, tQ: WT(45), tC: WT(50), tTeaser: WT(52), tStamp: WT(55), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ chase ചെയ്യുമോ,', 'കാത്തിരിക്കുമോ? എന്തുകൊണ്ട്?'], teaserTitle: 'Retest fail ആയാലോ?', teaser };
function scene(ctx, t) { whipTo(ctx, t, T.end, (c) => sceneMain(c, t), (c) => endCard(c, t, END)); }
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.q + 0.1, 'breakout', 'impact');
  h(T.q + 0.3, 'chase?', 'pop', { pitch: 'E5' });
  h(T.wait, 'wait?', 'pop', { pitch: 'A4' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sR, 'retest head', 'whoosh', { len: 0.4 });
  h(T.back, 'pullback', 'swell');
  h(T.retest, 'retest', 'bell', { pitch: 'C6' });
  h(T.sF, 'flip head', 'whoosh', { len: 0.4 });
  h(T.sup, 'flip', 'click');
  h(T.sP, 'plan head', 'whoosh', { len: 0.4 });
  h(T.bounce, 'bounce', 'thud');
  h(T.entry, 'entry', 'pop', { pitch: 'E5' });
  h(T.sl, 'sl', 'pop', { pitch: 'C5' });
  h(T.tg, 'target', 'pop', { pitch: 'G5' });
  h(T.sC, 'caveat', 'impact');
  h(T.none, 'no retest', 'swell');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(50), 'comment', 'boing');
  h(WT(52), 'teaser', 'riser');
  h(WT(53), 'fail', 'thud');
  h(WT(55), 'PART 6', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
