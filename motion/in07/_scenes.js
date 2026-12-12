// ------------------------------------------------------------------ Indicators Masterclass Part 7: RSI divergence
const T = {
  rsi: WT(5), q: WT(8), mind: WT(9),
  s2: WT(12) - 0.2, hh: WT(13), lh: WT(17), bear: WT(20),
  s3: WT(22) - 0.2, mom: WT(23), bull: WT(26),
  s4: WT(30) - 0.2, warn: WT(33), cont: WT(38),
  s5: WT(42) - 0.2, swing: WT(47), close: WT(50), brk: WT(51),
  s6: WT(53) - 0.2, ans: WT(54), conf: WT(58),
  end: WT(61) - 0.2,
};
function both(ctx, data, rs, vis, lo, hi) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = withCH(PY0, PY1, () => chart(ctx, data, vis, { lo, hi, win: WIN, lead: 1 }));
  r.py = (p) => PY1 - (p - lo) / (hi - lo) * (PY1 - PY0);
  rrect(ctx, 40, RY0 - 14, W - 80, RY1 - RY0 + 28, 18); ctx.fillStyle = withA(C.card, 0.9); ctx.fill();
  const ry = (v) => RY1 - (v - 10) / 90 * (RY1 - RY0);
  withAlpha(ctx, 0.5, () => { ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(50, ry(70)); ctx.lineTo(W - 50, ry(70)); ctx.stroke(); ctx.setLineDash([]); });
  pline(ctx, r.px, ry, rs, Math.min(vis, data.length) - 1, PURPLE, 6, 1, 14);
  text(ctx, 'RSI 14', 60, RY0 + 26, font(28, 800, UI), PURPLE, 'left');
  return { ...r, ry };
}
function seg(ctx, pts, col, p, w = 6) {
  if (p <= 0) return; const n = pts.length - 1, e = p * n;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let k = 1; k <= n; k++) { if (k <= e) ctx.lineTo(...pts[k]); else { const f = e - (k - 1); if (f > 0) ctx.lineTo(lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f)); break; } }
  ctx.stroke(); ctx.restore();
  pts.forEach(([x, y], k) => { if (k <= e + 0.01) dot(ctx, x, y, 9, col); });
}
const LO = 98.6, HI = 111.6;
function divLines(ctx, r, n, p) {
  const hs = HS.slice(0, n);
  seg(ctx, hs.map((i) => [r.px(i), r.py(PRICE[i][1]) - 14]), C.green, p);
  seg(ctx, hs.map((i) => [r.px(i), r.ry(RS[i]) - 10]), C.red, p);
}
// ---------------------------------------------------------------- hook: price made a new high, but look at RSI
function sceneHook(ctx, t) {
  const r = both(ctx, PRICE, RS, HS[1] + 1, LO, HI);
  divLines(ctx, r, 2, E.inOutCubic(prog(t, T.rsi - 0.2, T.rsi + 0.6)));
  chipL(ctx, '?', W - 110, r.ry(RS[HS[1]]) - 70, C.acc, pop(t, T.q), 44);
  stack(ctx, t, -1, 'Price പുതിയ high.', 'RSI-ൽ എന്ത് വ്യത്യാസം?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
// ---------------------------------------------------------------- higher high vs lower high = bearish divergence
function sceneDef(ctx, t) {
  const r = both(ctx, PRICE, RS, HS[1] + 1, LO, HI);
  divLines(ctx, r, 2, 1);
  pillAt(ctx, 'HIGHER HIGH', r.px(HS[1]) - 30, r.py(PRICE[HS[1]][1]) - 60, C.green, pop(t, T.hh), 30, C.bg, 'right');
  pillAt(ctx, 'LOWER HIGH', r.px(HS[1]) - 30, r.ry(RS[HS[1]]) - 50, C.red, pop(t, T.lh), 30, C.fg, 'right');
  bigPill(ctx, 'BEARISH DIVERGENCE', W / 2, 1300, pop(t, T.bear), C.red, C.fg, 44, -0.02);
  stack(ctx, t, T.s2 + 0.1, 'Price higher high,', 'RSI lower high', C.red);
}
// ---------------------------------------------------------------- the mirror: bullish divergence
function sceneBull(ctx, t) {
  const r = both(ctx, MIR, RSM, HS[1] + 1, 220 - HI, 220 - LO);
  const p = E.inOutCubic(prog(t, T.bull - 0.3, T.bull + 0.5)), hs = HS.slice(0, 2);
  seg(ctx, hs.map((i) => [r.px(i), r.py(MIR[i][2]) + 14]), C.red, p);
  seg(ctx, hs.map((i) => [r.px(i), r.ry(RSM[i]) + 10]), C.green, p);
  pillAt(ctx, 'Price LOWER LOW, RSI HIGHER LOW', W / 2, 1300, C.green, pop(t, T.bull + 0.3), 32, C.bg, 'center');
  swap(ctx, t, T.s3 + 0.1, ['Momentum', 'കുറയുന്നു എന്ന സൂചന'], T.bull, ['Downtrend-ൽ തിരിച്ചും:', 'Bullish divergence', C.green]);
}
// ---------------------------------------------------------------- only a warning: it can keep going
function sceneWarn(ctx, t) {
  const vis = HS[1] + 1 + (HS[2] + 2 - HS[1] - 1) * E.inOutSine(prog(t, T.s4 + 0.3, T.cont - 0.2));
  const r = both(ctx, PRICE, RS, vis, LO, HI);
  divLines(ctx, r, vis > HS[2] + 0.5 ? 3 : 2, 1);
  pillAt(ctx, 'WARNING മാത്രം', 70, 690, C.acc, pop(t, T.warn), 34, C.bg, 'left');
  pillAt(ctx, 'Divergence തുടർന്നു', W / 2, 1300, C.card, pop(t, T.cont), 36, C.acc, 'center');
  stack(ctx, t, T.s4 + 0.1, 'Warning ആണ്,', 'reversal call അല്ല');
}
// ---------------------------------------------------------------- price confirms: close below the last swing low
function sceneBreak(ctx, t) {
  const vis = HS[2] + 2 + (BRK + 3 - HS[2] - 2) * E.inOutSine(prog(t, T.swing, T.close + 0.2));
  const r = both(ctx, PRICE, RS, vis, LO, HI);
  divLines(ctx, r, 3, 1);
  const ks = E.outCubic(prog(t, T.swing - 0.3, T.swing + 0.4));
  if (ks > 0) { hline(ctx, r.py(PRICE[SL][2]), C.fg, 4, 1, ks, [14, 10]); pillAt(ctx, 'Last swing low', 70, r.py(PRICE[SL][2]) + 40, C.fg, pop(t, T.swing), 30, C.bg, 'left'); }
  if (vis > BRK + 0.6) ringAt(ctx, r.px(BRK), r.py(PRICE[BRK][3]), t, T.close, C.red);
  bigPill(ctx, 'STRUCTURE BREAK', W / 2, 1300, pop(t, T.brk), C.red, C.fg, 46, -0.02);
  stack(ctx, t, T.s5 + 0.1, 'Price തന്നെ', 'confirm ചെയ്യണം', C.red);
}
// ---------------------------------------------------------------- answer
function sceneAns(ctx, t) {
  const r = both(ctx, PRICE, RS, N, LO, HI);
  divLines(ctx, r, 3, 1);
  hline(ctx, r.py(PRICE[SL][2]), C.fg, 4, 0.7, 1, [14, 10]);
  okPill(ctx, 'Divergence + structure break', W / 2, 1300, pop(t, T.conf), C.card);
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Bearish divergence', C.red);
}
// teaser: supertrend flipping colours
function teaser(ctx, x0, y0, w, h, t) {
  const d = gen(40, (i) => 100 + 2.4 * Math.sin(i * 0.4), 17), st = supertrend(d, 10, 2), m = miniCandles(ctx, d, x0, y0, w, h, 95.5, 104.5);
  const p = 39 * E.inOutCubic(prog(t, WT(68), WT(68) + 1));
  for (let i = 1; i <= p; i++) if (st.dir[i] === st.dir[i - 1]) { ctx.strokeStyle = st.dir[i] ? C.green : C.red; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(m.px(i - 1), m.py(st.val[i - 1])); ctx.lineTo(m.px(i), m.py(st.val[i])); ctx.stroke(); }
}
const END = { series: 'INDICATORS MASTERCLASS', part: 7, cut: T.end, tQ: WT(61), tC: WT(66), tTeaser: WT(68), tStamp: WT(69), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Divergence കണ്ടാൽ നിങ്ങൾ', 'എന്ത് കാത്തിരിക്കും?'], teaserTitle: 'Supertrend green: trade എടുക്കണോ?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneDef], [T.s3, sceneBull], [T.s4, sceneWarn], [T.s5, sceneBreak], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.rsi, 'lines', 'riser'); h(T.q, '?', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'def', 'whoosh', { len: 0.4 });
  h(T.hh, 'higher high', 'pop', { pitch: 'G5' }); h(T.lh, 'lower high', 'pop', { pitch: 'C5' }); h(T.bear, 'BEARISH', 'impact');
  h(T.s3, 'bull', 'whoosh', { len: 0.4 }); h(T.bull, 'bullish', 'bell', { pitch: 'E6' });
  h(T.s4, 'warn', 'whoosh', { len: 0.4 }); h(T.warn, 'warning', 'thud'); h(T.cont, 'continues', 'pop', { pitch: 'E5' });
  h(T.s5, 'break', 'whoosh', { len: 0.4 }); h(T.swing, 'swing low', 'tick'); h(T.brk, 'BREAK', 'impact');
  h(T.s6, 'answer', 'riser'); h(T.ans, 'answer', 'bell', { pitch: 'E6' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(66), 'comment', 'boing'); h(WT(68), 'teaser', 'riser'); h(WT(69), 'PART 8', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
