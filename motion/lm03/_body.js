// ------------------------------------------------------------------ Part 3: breakout vs fakeout
const T = {
  brk: WT(4), real: WT(6), fake: WT(9), mind: WT(11),
  sF: WT(14) - 0.3, wick: WT(14), cand: WT(19), inside: WT(22), back: WT(26),
  sR: WT(30) - 0.2, body: WT(32), out: WT(34), next: WT(37), dir: WT(39),
  sW: WT(42) - 0.2, close: WT(45),
  sA: WT(47) - 0.2, two: WT(49), low: WT(51), sofar: WT(54),
  end: WT(57) - 0.2,
};
function win(t, a, b, f = 0.18) { return clamp(prog(t, a, a + f)) * (1 - clamp(prog(t, b - f, b))); }
function chain(ctx, t, segs) {     // whip between consecutive scenes
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function numChip(ctx, n, x, y, col, k) { chipL(ctx, String(n), x, y, col, k, 40); }

// ---- hook: Part 2's chart breaks
function sceneHook(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = t < T.brk - 0.1 ? lerp(0, 34, E.outCubic(prog(t, 0, 1.4))) : 34 + 2 * E.outCubic(prog(t, T.brk - 0.1, T.brk + 0.6));
  const { px, py } = chart(ctx, PRICE, vis, { lo: 96, hi: 112, win: 36, lead: 1 });
  band(ctx, py, Z2.top, Z2.bot, C.acc, E.outCubic(prog(t, 0.6, 1.2)));
  recall(ctx, t, 'Part 2: തളർന്ന zone');
  stack(ctx, t, T.real - 0.3, 'Real breakout', 'അതോ fakeout?');
  pillAt(ctx, 'REAL?', px(23), py(97.0), C.green, clamp(SPR(t, T.real, SPRING.bouncy)), 40, C.bg, 'center');
  pillAt(ctx, 'FAKE?', px(23) + 210, py(97.0), C.red, clamp(SPR(t, T.fake, SPRING.bouncy)), 40, C.fg, 'center');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
}
// ---- close-up lesson chart (fake or real)
const LO = 96.5, HI = 106.5;
function closeUp(ctx, t, data, vis, col, lo = LO, hi = HI) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, data, vis, { lo, hi, win: 14, lead: 1 });
  band(ctx, r.py, Z2.top, Z2.bot, col, 1);
  return r;
}
function sceneFake(ctx, t) {
  const vis = t < T.wick - 0.05 ? 9 * E.outCubic(prog(t, T.sF - 0.2, T.sF + 0.5))
    : t < T.back - 0.3 ? 9 + E.outCubic(prog(t, T.wick - 0.05, T.inside + 0.3)) : 10 + 4 * E.outCubic(prog(t, T.back - 0.3, T.back + 0.7));
  const { px, py } = closeUp(ctx, t, FAKE, vis, C.acc);
  stack(ctx, t, T.sF + 0.1, 'Fakeout എങ്ങനെ?', 'FAKEOUT', C.red);
  const x = px(9);
  ringAt(ctx, x, py(98.3), t, T.wick + 0.3, C.red);
  numChip(ctx, 1, x + 62, py(98.3), C.red, SPR(t, T.wick + 0.2, SPRING.bouncy));
  numChip(ctx, 2, x - 62, py(100.7), C.acc, SPR(t, T.inside, SPRING.bouncy));
  legend(ctx, 0, 1, 'Wick level-ന് പുറത്ത്', C.red, SPR(t, T.wick + 0.3, SPRING.bouncy));
  legend(ctx, 1, 2, 'Close zone-ന് ഉള്ളിൽ', C.acc, SPR(t, T.inside + 0.1, SPRING.bouncy));
  const ap = E.outCubic(prog(t, T.back, T.back + 0.6));
  if (ap > 0) { outlinedUp(ctx, px(11.5), py(101.6), py(105.4), ap); numChip(ctx, 3, px(11.5) - 70, py(104.4), C.green, SPR(t, T.back + 0.2, SPRING.bouncy));
    legend(ctx, 2, 3, 'Price വേഗം തിരിച്ച്', C.green, SPR(t, T.back + 0.3, SPRING.bouncy)); }
}
function legend(ctx, row, n, str, col, k, y0 = 1150) {
  k = clamp(k); if (k <= 0) return;
  const y = y0 + row * 72;
  withAlpha(ctx, k, () => { chipL(ctx, String(n), 110 - (1 - k) * 40, y, col, 1, 40); text(ctx, str, 160 - (1 - k) * 40, y + 15, font(44, 800, UI), C.fg, 'left'); });
}
function outlinedUp(ctx, x, y1, y2, p) { arrowV(ctx, x, y1, y2, C.bg, p, 17); arrowV(ctx, x, y1, y2, C.fg, p, 10); }
function sceneReal(ctx, t) {
  const vis = t < T.body - 0.05 ? 9 : t < T.next - 0.1 ? 9 + E.outCubic(prog(t, T.body - 0.05, T.out + 0.3)) : 10 + 3 * E.outCubic(prog(t, T.next - 0.1, T.dir + 0.5));
  const { px, py } = closeUp(ctx, t, REAL, vis, C.acc, 95, 105);
  stack(ctx, t, T.sR + 0.1, 'ഇനി യഥാർത്ഥം', 'REAL BREAKOUT', C.green);
  const x = px(9), k = clamp(SPR(t, T.out, SPRING.bouncy));
  if (k > 0) { ctx.strokeStyle = C.fg; ctx.lineWidth = 4; ctx.strokeRect(x - 34, py(100.5) - 4, 68, py(99.0) - py(100.5) + 8); }
  numChip(ctx, 1, x - 66, py(99.6), C.green, SPR(t, T.out, SPRING.bouncy));
  legend(ctx, 0, 1, 'Body zone-ന് പുറത്ത് close', C.green, SPR(t, T.out + 0.1, SPRING.bouncy), 1225);
  legend(ctx, 1, 2, 'അടുത്ത candle-ഉം താഴേക്ക്', C.green, SPR(t, T.dir, SPRING.bouncy), 1225);
  const ap = E.outCubic(prog(t, T.dir, T.dir + 0.6));
  if (ap > 0) { arrowV(ctx, px(12.2), py(99.2), py(96.4), C.bg, ap, 17); arrowV(ctx, px(12.2), py(99.2), py(96.4), C.fg, ap, 10); }
  numChip(ctx, 2, px(10) + 80, py(98.0) - 60, C.green, SPR(t, T.next, SPRING.bouncy));
}
// ---- the rule: wait for the close
function sceneWait(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const py = (p) => CH.y1 - (p - LO) / (HI - LO) * (CH.y1 - CH.y0);
  band(ctx, py, Z2.top, Z2.bot, C.acc, 1);
  stack(ctx, t, T.sW + 0.1, 'നിയമം', 'Candle close വരെ കാത്തിരിക്കൂ', C.acc, 60, 60);
  const done = t >= T.close;
  const c = done ? lerp(99.6, 99.1, E.outCubic(prog(t, T.close, T.close + 0.4))) : 100.6 + 1.2 * Math.sin((t - T.sW) * 6.5);
  const o = 101.9, lowS = Math.min(98.6, c - 0.3), hiS = 102.4, x = W / 2 - 110, col = c >= o ? C.green : C.red;
  ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, py(hiS)); ctx.lineTo(x, py(lowS)); ctx.stroke();
  ctx.fillStyle = col; ctx.fillRect(x - 80, py(o), 160, py(c) - py(o));
  // timer ring
  const cx = W / 2 + 230, cy = py(103.2), p = clamp(prog(t, T.sW + 0.2, T.close));
  ctx.lineWidth = 14; ctx.strokeStyle = C.dim; ctx.beginPath(); ctx.arc(cx, cy, 80, 0, M.TAU); ctx.stroke();
  ctx.strokeStyle = done ? C.green : C.acc; ctx.beginPath(); ctx.arc(cx, cy, 80, -Math.PI / 2, -Math.PI / 2 + M.TAU * p); ctx.stroke();
  if (done) checkMark(ctx, cx, cy, 70, clamp(prog(t, T.close, T.close + 0.3)), C.green);
  else text(ctx, String(Math.max(1, Math.ceil((1 - p) * 3))), cx, cy + 26, font(72, 900, DISPLAY), C.fg, 'center');
  pillAt(ctx, 'CLOSE', cx, cy + 130, C.green, clamp(SPR(t, T.close, SPRING.bouncy)), 40, C.bg, 'center');
}
// ---- answer: back to Part 2's break, zoomed in
function sceneAns(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const e = E.inOutCubic(prog(t, T.sA, T.sA + 0.9)), z = 1.8 ** e;
  const FX = CH.x0 + 33 * (CH.x1 - CH.x0) / 36, FY = CH.y1 - (100.2 - 96) / 16 * (CH.y1 - CH.y0), TX = lerp(FX, W * 0.55, e), TY = lerp(FY, 960, e);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 600, W, 720); ctx.clip(); ctx.translate(TX, TY); ctx.scale(z, z); ctx.translate(-FX, -FY);
  const { px, py } = chart(ctx, PRICE, 36, { lo: 96, hi: 112, win: 36, lead: 1 });
  band(ctx, py, Z2.top, Z2.bot, C.acc, 1);
  ctx.restore();
  const X = (x) => TX + (x - FX) * z, Y = (y) => TY + (y - FY) * z;
  stack(ctx, t, T.sA + 0.1, 'അപ്പോൾ ഉത്തരം?', '');
  [34, 35].forEach((i, j) => {
    const k = clamp(SPR(t, T.two + j * 0.35, SPRING.bouncy)); if (k <= 0) return;
    const [o, , , c] = PRICE[i];
    withAlpha(ctx, k, () => { ctx.strokeStyle = C.fg; ctx.lineWidth = 5; ctx.strokeRect(X(px(i)) - 30, Y(py(o)) - 6, 60, Y(py(c)) - Y(py(o)) + 12); });
  });
  pillAt(ctx, 'രണ്ട് bodies-ഉം zone-ന് താഴെ', W / 2, 550, C.card, clamp(SPR(t, T.low, SPRING.bouncy)), 40, C.fg, 'center');
  pillAt(ctx, 'ഇതുവരെ: REAL BREAKOUT', W / 2, 1335, C.green, clamp(SPR(t, T.sofar, SPRING.bouncy)), 48, C.bg, 'center');
}
// ---- end card: volume teaser
const VOLS = [3, 4, 3, 5, 4, 3, 4, 3, 4, 5, 4, 12, 9, 7];
const TZ = series([101, 101.6, 101.1, 101.8, 101.3, 101.9, 101.4, 102.0, 101.6, 102.1, 101.7, 104.0, 105.0, 105.6], 100.8, {}, 9);
function teaser(ctx, x0, y0, w, h, t) {
  const hc = h * 0.66, vk = E.outCubic(prog(t, WT(68) - 0.3, WT(68) + 0.6));
  const py = (q) => y0 + hc - (q - 100) / 6.5 * hc;
  ctx.fillStyle = withA(C.acc, 0.2); ctx.fillRect(x0, py(102.3), w, py(101.9) - py(102.3));
  const { px } = miniCandles(ctx, TZ, x0, y0, w, hc, 100, 106.5);
  const step = w / TZ.length;
  VOLS.forEach((v, i) => {
    const hh = v / 12 * (h - hc - 10) * (i === 11 || i === 12 ? vk : Math.min(1, vk * 3));
    ctx.fillStyle = i === 11 ? C.acc : withA(C.muted, 0.6); ctx.fillRect(px(i) - step * 0.3, y0 + h - hh, step * 0.6, hh);
  });
  pillAt(ctx, 'VOLUME?', px(6), y0 + hc + 25, C.acc, clamp(SPR(t, WT(68), SPRING.bouncy)), 32, C.bg, 'center');
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
const END = { part: 3, cut: T.end, tQ: WT(57), tC: WT(62), tTeaser: WT(64), tStamp: WT(69), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Breakout-ൽ നിങ്ങൾ എപ്പോൾ', 'വിശ്വസിക്കും, എന്തുകൊണ്ട്?'], teaserTitle: 'ഒരു clue കൂടി ഉണ്ട്…', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.sF, sceneFake], [T.sR, sceneReal], [T.sW, sceneWait], [T.sA, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}

runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.brk, 'break', 'impact');
  h(T.real, 'real?', 'pop', { pitch: 'E5' });
  h(T.fake, 'fake?', 'pop', { pitch: 'A4' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sF, 'to fake', 'whoosh', { len: 0.4 });
  h(T.wick + 0.2, 'wick', 'thud');
  h(T.inside, 'inside', 'pop', { pitch: 'C5' });
  h(T.back, 'snap back', 'swell');
  h(T.sR, 'to real', 'whoosh', { len: 0.4 });
  h(T.out, 'body out', 'thud');
  h(T.next, 'next', 'tick');
  h(T.dir, 'continue', 'blip', { pitch: 'G4' });
  h(T.sW, 'rule', 'whoosh', { len: 0.4 });
  h(T.close, 'close', 'bell', { pitch: 'E6' });
  h(T.sA, 'answer', 'riser');
  h(T.two, 'body 1', 'tick'); h(T.two + 0.35, 'body 2', 'tick');
  h(T.sofar, 'real', 'bell', { pitch: 'A5' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(62), 'comment', 'boing');
  h(WT(64), 'teaser', 'riser');
  h(WT(68), 'volume', 'impact');
  h(WT(69), 'PART 4', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
