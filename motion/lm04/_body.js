// ------------------------------------------------------------------ Part 4: volume
const T = {
  q: WT(2), A: WT(6), B: WT(8), mind: WT(9),
  sV: WT(12) - 0.25, bars: WT(21),
  sS: WT(23) - 0.25, spike: WT(26), many: WT(28),
  sL: WT(33) - 0.25, warn: WT(35),
  sC: WT(36) - 0.2, ev: WT(40), proof: WT(38),
  sI: WT(42) - 0.2, stock: WT(47),
  sA: WT(50) - 0.2, ansA: WT(51), ansB: WT(52),
  end: WT(55) - 0.2,
};
function win(t, a, b, f = 0.18) { return clamp(prog(t, a, a + f)) * (1 - clamp(prog(t, b - f, b))); }
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
const PY0 = 690, PH = 400, VY1 = 1270, VH = 150, LO = 97, HI = 105;
// one split panel: candles + resistance zone + volume bars
function panel(ctx, t, x0, w, data, vols, lab, o) {
  const py = (q) => PY0 + PH - (q - LO) / (HI - LO) * PH;
  withAlpha(ctx, o.a ?? 1, () => {
    rrect(ctx, x0, PY0 - 70, w, VY1 - PY0 + 90, 24); ctx.fillStyle = C.card; ctx.fill();
    ctx.fillStyle = withA(C.acc, 0.2); ctx.fillRect(x0, py(ZR.top), w, py(ZR.bot) - py(ZR.top));
    ctx.strokeStyle = C.acc; ctx.lineWidth = 3; ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.moveTo(x0, py(ZR.top)); ctx.lineTo(x0 + w, py(ZR.top)); ctx.stroke(); ctx.setLineDash([]);
    const { px } = miniCandles(ctx, data, x0 + 10, PY0, w - 20, PH, LO, HI, o.vis);
    const step = (w - 20) / data.length;
    vols.forEach((v, i) => {
      const k = E.outCubic(clamp((o.volK ?? 0) * 1.6 - i * 0.05)); if (k <= 0) return;
      const hh = v / 13 * VH * k, hot = o.hot && i === 10;
      ctx.fillStyle = hot ? o.hot : (data[i][3] >= data[i][0] ? withA(C.green, 0.55) : withA(C.red, 0.55));
      ctx.fillRect(px(i) - step * 0.32, VY1 - hh, step * 0.64, hh);
    });
    if (o.volK > 0) withAlpha(ctx, clamp(o.volK * 2), () => text(ctx, 'VOLUME', x0 + 20, VY1 - VH - 6, font(26, 800, UI), C.muted, 'left'));
    chipL(ctx, lab, x0 + w / 2, PY0 - 70, C.acc, o.lk ?? 0, 44);
    o.px = px; o.py = py; o.step = step;
  });
  return o;
}
const AX = 40, BX = 560, PW = 480;
function both(ctx, t, oa, ob) { panel(ctx, t, AX, PW, PA, VA, 'A', oa); panel(ctx, t, BX, PW, PB, VB, 'B', ob); }
const volK = (t) => E.outCubic(prog(t, T.bars - 0.3, T.bars + 0.9));

function sceneHook(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const vis = 14 * E.outCubic(prog(t, 0.1, 1.6));
  const lk = clamp(SPR(t, T.A, SPRING.bouncy)), lkb = clamp(SPR(t, T.B, SPRING.bouncy));
  panel(ctx, t, AX, PW, PA, VA, 'A', { vis, lk });
  panel(ctx, t, BX, PW, PB, VB, 'B', { vis, lk: lkb });
  stack(ctx, t, T.q - 0.2, 'ഏത് breakout-ന് ആണ്', 'volume support?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1345, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
}
function sceneVol(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  both(ctx, t, { vis: 14, lk: 1, volK: volK(t) }, { vis: 14, lk: 1, volK: volK(t) });
  stack(ctx, t, T.sV + 0.1, 'VOLUME =', 'എത്ര shares trade ആയി');
  // bracket pointing at the bars
  const k = E.outCubic(prog(t, T.bars, T.bars + 0.5));
  if (k > 0) withAlpha(ctx, k, () => { ctx.strokeStyle = C.acc; ctx.lineWidth = 5; rrect(ctx, 30, VY1 - VH - 40, W - 60, VH + 55, 18); ctx.stroke(); });
}
function sceneSpike(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const hot = mix(withA(C.green, 0.55), C.acc, clamp(prog(t, T.spike, T.spike + 0.3)));
  const oa = panel(ctx, t, AX, PW, PA, VA, 'A', { vis: 14, lk: 1, volK: 1, hot: t > T.spike ? C.acc : null });
  panel(ctx, t, BX, PW, PB, VB, 'B', { vis: 14, lk: 1, volK: 1, a: 0.3 });
  stack(ctx, t, T.sS + 0.1, 'Breakout candle-ൽ', 'Volume spike', C.acc);
  const x = oa.px(10), y = VY1 - 13 / 13 * VH;
  ringAt(ctx, x, y, t, T.spike + 0.1, C.acc);
  if (t > T.spike) { const p = E.outCubic(prog(t, T.spike, T.spike + 0.5)); arrowV(ctx, x + 60, VY1 - 20, y - 10, C.bg, p, 15); arrowV(ctx, x + 60, VY1 - 20, y - 10, C.acc, p, 9); }
  pillAt(ctx, 'ഒരുപാട് പേർ ഈ നീക്കത്തിൽ', W / 2, 1345, C.acc, clamp(SPR(t, T.many, SPRING.bouncy)), 40, C.bg, 'center');
}
function sceneLow(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  panel(ctx, t, AX, PW, PA, VA, 'A', { vis: 14, lk: 1, volK: 1, a: 0.3 });
  const ob = panel(ctx, t, BX, PW, PB, VB, 'B', { vis: 14, lk: 1, volK: 1, hot: C.red });
  const x = ob.px(10), y = VY1 - 4.4 / 13 * VH;
  ringAt(ctx, x, y, t, T.sL + 0.3, C.red);
  withAlpha(ctx, clamp(prog(t, T.sL, T.sL + 0.3)), () => { ctx.strokeStyle = C.red; ctx.lineWidth = 4; rrect(ctx, x - 26, y - 14, 52, VY1 - y + 20, 8); ctx.stroke(); });
  stack(ctx, t, T.sL + 0.1, 'Breakout, പക്ഷേ', 'Volume കുറവ്', C.red);
  if (t > T.warn - 0.1) warnBand(ctx, t, T.warn, 'ശ്രദ്ധിക്കുക!', 1355);
}
function sceneCaveat(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  both(ctx, t, { vis: 14, lk: 1, volK: 1, a: 0.25 }, { vis: 14, lk: 1, volK: 1, a: 0.25 });
  stack(ctx, t, T.sC + 0.1, 'പക്ഷേ ഓർക്കുക', 'Volume ഒരു support മാത്രം', C.acc);
  const rows = [[T.proof, 'ഉറപ്പായ തെളിവ്', false], [T.ev, 'Supporting evidence', true]];
  rows.forEach(([t0, s, ok], j) => {
    const k = clamp(SPR(t, t0, SPRING.bouncy)); if (k <= 0) return;
    const y = 820 + j * 200;
    withAlpha(ctx, k, () => {
      rrect(ctx, 120, y - 75, W - 240, 150, 30); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = ok ? C.green : C.red; ctx.lineWidth = 5; ctx.stroke();
      badge(ctx, 215, y, 50, 1, ok ? C.green : C.red, (c) => ok ? checkMark(c, 0, 0, 44, clamp(prog(t, t0 + 0.1, t0 + 0.4)), C.bg) : crossMark(c, 0, 0, 36, clamp(prog(t, t0 + 0.1, t0 + 0.4)), C.bg));
      text(ctx, s, 300, y + 18, font(54, 900, DISPLAY), ok ? C.fg : C.muted, 'left');
      if (!ok) { ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(295, y + 2); ctx.lineTo(300 + textW(ctx, s, font(54, 900, DISPLAY)) * clamp(prog(t, t0 + 0.3, t0 + 0.7)), y + 2); ctx.stroke(); }
    });
  });
}
function sceneIndex(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  stack(ctx, t, T.sI + 0.1, 'Index-ന് സ്വന്തം', 'volume ഇല്ല', C.acc);
  const card = (x0, title, bars, k) => {
    if (k <= 0) return;
    withAlpha(ctx, clamp(k), () => {
      const y0 = 680 + (1 - k) * 60;
      rrect(ctx, x0, y0, PW, 560, 24); ctx.fillStyle = C.card; ctx.fill();
      text(ctx, title, x0 + PW / 2, y0 + 70, font(48, 900, DISPLAY), C.fg, 'center');
      const d = bars ? PA : PB;
      miniCandles(ctx, d, x0 + 20, y0 + 110, PW - 40, 260, LO, HI, 14);
      if (bars) VA.forEach((v, i) => { const hh = v / 13 * 120 * E.outCubic(prog(t, T.stock, T.stock + 0.6)); ctx.fillStyle = withA(C.muted, 0.7); ctx.fillRect(x0 + 20 + (i + 0.2) * (PW - 40) / 14, y0 + 530 - hh, (PW - 40) / 14 * 0.6, hh); });
      else text(ctx, 'volume: —', x0 + PW / 2, y0 + 490, font(40, 800, UI), C.muted, 'center');
    });
  };
  card(AX, 'INDEX', false, SPR(t, T.sI + 0.3, SPRING.snappy));
  card(BX, 'STOCK', true, SPR(t, T.stock - 0.1, SPRING.snappy));
  withAlpha(ctx, clamp(prog(t, T.stock + 0.4, T.stock + 0.8)), () => centerText(ctx, '(Index traders futures volume നോക്കാറുണ്ട്)', 1300, font(34, 700, UI), C.muted));
}
function sceneAns(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const oa = panel(ctx, t, AX, PW, PA, VA, 'A', { vis: 14, lk: 1, volK: 1, hot: t > T.ansA ? C.acc : null });
  const ob = panel(ctx, t, BX, PW, PB, VB, 'B', { vis: 14, lk: 1, volK: 1, hot: t > T.ansB ? C.red : null, a: t > T.ansB ? 0.75 : 1 });
  stack(ctx, t, T.sA + 0.1, 'അപ്പോൾ ഉത്തരം?', '');
  badge(ctx, AX + PW - 50, PY0 - 20, 46, clamp(SPR(t, T.ansA, SPRING.bouncy)), C.green, (c) => checkMark(c, 0, 0, 40, clamp(prog(t, T.ansA + 0.1, T.ansA + 0.4)), C.bg));
  badge(ctx, BX + PW - 50, PY0 - 20, 46, clamp(SPR(t, T.ansB, SPRING.bouncy)), C.red, (c) => crossMark(c, 0, 0, 34, clamp(prog(t, T.ansB + 0.1, T.ansB + 0.4)), C.bg));
  pillAt(ctx, 'A: volume support', AX + PW / 2, 1345, C.green, clamp(SPR(t, T.ansA + 0.1, SPRING.bouncy)), 36, C.bg, 'center');
  pillAt(ctx, 'B: volume കുറവ്', BX + PW / 2, 1345, C.red, clamp(SPR(t, T.ansB + 0.1, SPRING.bouncy)), 36, C.fg, 'center');
}
// end card teaser: breakout, then price comes back to the level
const TZ = series([99.2, 99.9, 100.5, 99.8, 100.3, 99.6, 100.2, 102.4, 103.3, 103.0, 102.2, 101.6, 101.5], 98.6, { 2: { h: 101.2 }, 4: { h: 101.2 }, 11: { l: 101.1 }, 12: { l: 101.2 } }, 5);
function teaser(ctx, x0, y0, w, h, t) {
  const vis = 8 + 5 * E.outCubic(prog(t, WT(63) - 0.3, WT(63) + 0.9));
  const py = (q) => y0 + h - (q - 98) / 6.5 * h;
  ctx.fillStyle = withA(C.acc, 0.2); ctx.fillRect(x0, py(ZR.top), w, py(ZR.bot) - py(ZR.top));
  const { px } = miniCandles(ctx, TZ, x0, y0, w, h, 98, 104.5, vis);
  pillAt(ctx, 'ENTRY?', px(12) - 40, py(99.4), C.acc, clamp(SPR(t, WT(64), SPRING.bouncy)), 34, C.bg, 'center');
}
const END = { part: 4, cut: T.end, tQ: WT(55), tC: WT(60), tTeaser: WT(62), tStamp: WT(65), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Volume കൂടാതെ നിങ്ങൾ', 'എന്ത് നോക്കും?'], teaserTitle: 'ഇനി entry എവിടെ?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.sV, sceneVol], [T.sS, sceneSpike], [T.sL, sceneLow], [T.sC, sceneCaveat], [T.sI, sceneIndex], [T.sA, sceneAns],
    [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(1.0, 'breakouts', 'swell');
  h(T.q, 'question', 'tick');
  h(T.A, 'A', 'pop', { pitch: 'C5' });
  h(T.B, 'B', 'pop', { pitch: 'E5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sV, 'volume', 'whoosh', { len: 0.4 });
  h(T.bars, 'bars grow', 'riser');
  h(T.sS, 'spike scene', 'whoosh', { len: 0.4 });
  h(T.spike, 'spike', 'impact');
  h(T.many, 'many', 'pop', { pitch: 'G5' });
  h(T.sL, 'low scene', 'whoosh', { len: 0.4 });
  h(T.warn, 'warning', 'thud');
  h(T.sC, 'caveat', 'whoosh', { len: 0.4 });
  h(T.proof, 'proof x', 'thud');
  h(T.ev, 'evidence', 'bell', { pitch: 'E6' });
  h(T.sI, 'index', 'whoosh', { len: 0.4 });
  h(T.stock, 'stock', 'pop', { pitch: 'E5' });
  h(T.sA, 'answer', 'riser');
  h(T.ansA, 'A right', 'bell', { pitch: 'E6' });
  h(T.ansB, 'B low', 'thud');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(60), 'comment', 'boing');
  h(WT(62), 'teaser', 'riser');
  h(WT(64), 'entry?', 'pop', { pitch: 'A5' });
  h(WT(65), 'PART 5', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
