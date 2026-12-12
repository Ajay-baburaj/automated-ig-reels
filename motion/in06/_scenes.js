// ------------------------------------------------------------------ Indicators Masterclass Part 6: RSI, a speed meter
const T = {
  sell: WT(4), mind: WT(6),
  s2: WT(9) - 0.2, line: WT(10), z: WT(12), h: WT(14), speed: WT(18),
  s3: WT(21) - 0.2, up: WT(23), dn: WT(27),
  s4: WT(29) - 0.2, b70: WT(29), b30: WT(30), zone: WT(31), sig: WT(35),
  s5: WT(37) - 0.2, stay: WT(42), climb: WT(46),
  s6: WT(48) - 0.2, ans: WT(53), more: WT(56),
  end: WT(58) - 0.2,
};
function lohi(a, b) { const s = PRICE.slice(a, b); return [Math.min(...s.map((c) => c[2])) - 0.6, Math.max(...s.map((c) => c[1])) + 0.6]; }
function both(ctx, vis, o = {}) {
  fill(ctx, C.bg); drawGrid(ctx);
  const [lo, hi] = o.lohi || lohi(Math.max(0, Math.ceil(vis) - WIN), Math.min(N, Math.ceil(vis)));
  const r = withCH(PY0, PY1, () => chart(ctx, PRICE, vis, { lo, hi, win: WIN, lead: 1 }));
  r.py = (p) => PY1 - (p - lo) / (hi - lo) * (PY1 - PY0);
  // RSI panel
  rrect(ctx, 40, RY0 - 14, W - 80, RY1 - RY0 + 28, 18); ctx.fillStyle = withA(C.card, 0.9); ctx.fill();
  const ry = (v) => RY1 - v / 100 * (RY1 - RY0);
  const line = (v, col, a, dash) => withAlpha(ctx, a, () => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(50, ry(v)); ctx.lineTo(W - 50, ry(v)); ctx.stroke(); ctx.setLineDash([]); });
  if (o.shade70) { ctx.fillStyle = withA(C.red, 0.16 * o.shade70); ctx.fillRect(50, ry(100), W - 100, ry(70) - ry(100)); }
  line(70, C.red, o.a70 ?? 0.6, [10, 8]); line(30, C.green, o.a30 ?? 0.6, [10, 8]); line(50, C.fg, o.a50 ?? 0.35, [4, 8]);
  const to = (o.rsiTo ?? (Math.min(vis, N) - 1));
  pline(ctx, r.px, ry, RS, to, PURPLE, 6, 1, Math.max(14, Math.ceil(vis) - WIN - 1));
  text(ctx, 'RSI 14', 60, RY0 + 26, font(28, 800, UI), PURPLE, 'left');
  return { ...r, ry };
}
// ---------------------------------------------------------------- hook: RSI 75. Sell?
function sceneHook(ctx, t) {
  const r = both(ctx, KF + 1);
  dot(ctx, r.px(KF), r.ry(RS[KF]), 12, C.acc);
  pillAt(ctx, `RSI ${Math.round(RS[KF])}`, r.px(KF) - 24, r.ry(RS[KF]) - 50, C.acc, 1, 34, C.bg, 'right');
  pillAt(ctx, 'SELL?', W / 2, 1310, C.red, pop(t, T.sell), 46, C.fg, 'center');
  stack(ctx, t, -1, `RSI ${Math.round(RS[KF])} ആയി.`, 'Sell ചെയ്യണോ?');
}
// ---------------------------------------------------------------- what RSI measures
function sceneDef(ctx, t) {
  const p = E.inOutCubic(prog(t, T.line - 0.2, T.line + 1.0));
  const r = both(ctx, KF + 1, { rsiTo: 14 + (KF - 14) * p, a70: 0, a30: 0 });
  const kz = pop(t, T.z), kh = pop(t, T.h);
  pillAt(ctx, '0', W - 60, r.ry(0) - 6, C.card, kz, 28, C.fg, 'right');
  pillAt(ctx, '100', W - 60, r.ry(100) + 6, C.card, kh, 28, C.fg, 'right');
  pillAt(ctx, 'Speed meter', 70, 690, C.card, pop(t, T.speed), 34, PURPLE, 'left');
  stack(ctx, t, T.s2 + 0.1, 'RSI = momentum', '0 മുതൽ 100 വരെ', PURPLE);
}
// ---------------------------------------------------------------- 50: momentum up or down
function sceneFifty(ctx, t) {
  const r = both(ctx, KF + 1, { a50: 1, a70: 0.25, a30: 0.25 });
  const ku = E.outCubic(prog(t, T.up - 0.3, T.up + 0.3)), kd = E.outCubic(prog(t, T.dn - 0.3, T.dn + 0.3));
  ctx.fillStyle = withA(C.green, 0.12 * ku); ctx.fillRect(50, r.ry(100), W - 100, r.ry(50) - r.ry(100));
  ctx.fillStyle = withA(C.red, 0.12 * kd); ctx.fillRect(50, r.ry(50), W - 100, r.ry(0) - r.ry(50));
  pillAt(ctx, '50+ : momentum UP', 70, 690, C.green, pop(t, T.up), 32, C.bg, 'left');
  pillAt(ctx, '50- : momentum DOWN', 70, 760, C.red, pop(t, T.dn), 32, C.fg, 'left');
  stack(ctx, t, T.s3 + 0.1, 'RSI 50', 'മുകളിലോ താഴെയോ?');
}
// ---------------------------------------------------------------- 70 / 30 are zones, not signals
function sceneZones(ctx, t) {
  const r = both(ctx, KF + 1, { a70: 0.3 + 0.7 * pop(t, T.b70), a30: 0.3 + 0.7 * pop(t, T.b30) });
  pillAt(ctx, '70', 60, r.ry(70) - 2, C.red, pop(t, T.b70), 28, C.fg, 'left');
  pillAt(ctx, '30', 60, r.ry(30) - 2, C.green, pop(t, T.b30), 28, C.bg, 'left');
  okPill(ctx, 'ZONE', W / 2 - 200, 1310, pop(t, T.zone), C.card);
  okPill(ctx, 'SIGNAL', W / 2 + 200, 1310, pop(t, T.sig), C.card, false);
  stack(ctx, t, T.s4 + 0.1, '70 / 30 = zones', 'Buy / sell signal അല്ല', C.red);
}
// ---------------------------------------------------------------- in a strong trend RSI can stay above 70
function sceneStay(ctx, t) {
  const vis = KF + 1 + (N - KF - 1) * E.inOutSine(prog(t, T.s5 + 0.2, T.climb + 0.3));
  const r = both(ctx, vis, { a70: 1, shade70: E.outCubic(prog(t, T.stay - 0.3, T.stay + 0.3)) });
  pillAt(ctx, 'RSI 70-ന് മുകളിൽ, ഒരുപാട് നേരം', W / 2, r.ry(85), C.red, pop(t, T.stay), 30, C.fg, 'center');
  pillAt(ctx, 'Price പിന്നെയും കയറി', 70, 690, C.green, pop(t, T.climb), 34, C.bg, 'left');
  stack(ctx, t, T.s5 + 0.1, 'ശക്തമായ uptrend-ൽ', 'RSI 70+ നിൽക്കാം', C.green);
}
// ---------------------------------------------------------------- answer: don't sell on RSI alone
function sceneAns(ctx, t) {
  const r = both(ctx, N, { a70: 1 });
  dot(ctx, r.px(KF), r.ry(RS[KF]), 12, C.acc);
  const kh = pop(t, T.more);
  if (kh > 0) { dot(ctx, r.px(KF), r.py(PRICE[KF][3]), 11, C.acc); dot(ctx, r.px(N - 1), r.py(PRICE[N - 1][3]), 11 * kh, C.green); ringAt(ctx, r.px(N - 1), r.py(PRICE[N - 1][3]), t, T.more, C.green); }
  pillAt(ctx, `ഇവിടെ RSI ${Math.round(RS[KF])}`, r.px(KF) + 24, r.py(PRICE[KF][3]) + 60, C.acc, pop(t, T.s6 + 0.3), 30, C.bg, 'left');
  okPill(ctx, 'RSI മാത്രം നോക്കി sell', W / 2, 1310, pop(t, T.ans), C.card, false);
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'RSI മാത്രം പോരാ', C.green);
}
// teaser: price higher high, RSI lower high
function teaser(ctx, x0, y0, w, h, t) {
  const p = E.inOutCubic(prog(t, WT(64), WT(64) + 1));
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w * p, h); ctx.clip();
  const L = (pts, col, yy, hh) => { ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); pts.forEach(([u, v]) => ctx.lineTo(x0 + u * w, yy + hh * (1 - v))); ctx.stroke(); };
  L([[0, 0.1], [0.3, 0.8], [0.45, 0.5], [0.8, 0.9], [1, 0.6]], C.fg, y0, h * 0.5);
  L([[0, 0.3], [0.3, 0.9], [0.45, 0.4], [0.8, 0.65], [1, 0.3]], PURPLE, y0 + h * 0.55, h * 0.45);
  ctx.restore();
}
const END = { series: 'INDICATORS MASTERCLASS', part: 6, cut: T.end, tQ: WT(58), tC: WT(62), tTeaser: WT(64), tStamp: WT(65), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ RSI എങ്ങനെ', 'ഉപയോഗിക്കുന്നു?'], teaserTitle: 'Price higher high, RSI lower high?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneDef], [T.s3, sceneFifty], [T.s4, sceneZones], [T.s5, sceneStay], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.sell, 'sell?', 'pop', { pitch: 'E5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'def', 'whoosh', { len: 0.4 });
  h(T.line, 'rsi line', 'riser');
  h(T.z, '0', 'tick'); h(T.h, '100', 'tick');
  h(T.s3, 'fifty', 'whoosh', { len: 0.4 });
  h(T.up, 'up', 'pop', { pitch: 'G5' }); h(T.dn, 'down', 'pop', { pitch: 'C5' });
  h(T.s4, 'zones', 'whoosh', { len: 0.4 });
  h(T.zone, 'zone ok', 'bell', { pitch: 'E6' }); h(T.sig, 'signal no', 'thud');
  h(T.s5, 'stay', 'whoosh', { len: 0.4 });
  h(T.stay, 'above 70', 'riser'); h(T.climb, 'climb', 'pop', { pitch: 'G5' });
  h(T.s6, 'answer', 'riser');
  h(T.ans, 'answer', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(62), 'comment', 'boing');
  h(WT(64), 'teaser', 'riser');
  h(WT(65), 'PART 7', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
