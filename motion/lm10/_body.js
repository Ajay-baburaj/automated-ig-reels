// ------------------------------------------------------------------ Part 10: confluence
const T = {
  a: WT(6), b: WT(7), c: WT(9), mind: WT(10),
  sV: WT(13) - 0.2, conf: WT(19),
  sL: WT(20) - 0.2, z: WT(21), tl: WT(24), rn: WT(26),
  sW: WT(28) - 0.2, r1: WT(29), r2: WT(30), r3: WT(31), sure: WT(35),
  sK: WT(39) - 0.2, wait: WT(41), wrong: WT(42), exit: WT(44),
  sA: WT(47) - 0.2, ans: WT(48), all: WT(49),
  end: WT(52) - 0.2,
};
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
function rnLine(ctx, py, a) {
  withAlpha(ctx, a, () => { ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(0, py(100)); ctx.lineTo(W, py(100)); ctx.stroke(); ctx.setLineDash([]); });
}
// the full chart with every tool drawn (opacities per tool)
function full(ctx, data, vis, aZ = 1, aT = 1, aR = 1, aA = 1) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, data, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  if (aA > 0) band(ctx, r.py, ZA.top, ZA.bot, C.muted, aA);
  if (aZ > 0) band(ctx, r.py, Z.top, Z.bot, C.green, aZ);
  if (aR > 0) rnLine(ctx, r.py, aR);
  if (aT > 0) sline(ctx, r.px, r.py, TL, 0, 19.5, aT, C.acc, 6);
  return r;
}
function letters(ctx, t, px, py, kA, kB, kC, dimAB = 1) {
  withAlpha(ctx, dimAB, () => { chipL(ctx, 'A', px(SPOT.A[0]), py(SPOT.A[1]) - 70, C.fg, kA, 50); chipL(ctx, 'B', px(SPOT.B[0]), py(SPOT.B[1]) + 75, C.fg, kB, 50); });
  chipL(ctx, 'C', px(SPOT.C[0]), py(SPOT.C[1]) + 80, dimAB < 1 ? C.green : C.fg, kC, 50);
}
// ---------------------------------------------------------------- hook: which zone is strongest?
function sceneHook(ctx, t) {
  const { px, py } = full(ctx, PRICE, 17);
  letters(ctx, t, px, py, clamp(SPR(t, T.a - 0.05, SPRING.bouncy)), clamp(SPR(t, T.b - 0.05, SPRING.bouncy)), clamp(SPR(t, T.c - 0.05, SPRING.bouncy)));
  stack(ctx, t, -1, 'ഏറ്റവും strong zone ഏത്?', 'A, B അതോ C?');
  recall(ctx, t, 'Part 9: trendline break');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
}
// ---------------------------------------------------------------- what confluence is
function sceneVenn(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const cx = W / 2, cy = 930, R = 190;
  [[-120, -80, C.green, 'Zone', -1], [120, -80, C.acc, 'Trendline', 1], [0, 120, C.fg, '₹100', 0]].forEach(([dx, dy, col, lab, side], j) => {
    const k = clamp(SPR(t, T.sV + 0.25 + j * 0.35, SPRING.snappy)); if (k <= 0) return;
    const x = cx + dx * k, y = cy + dy * k;
    ctx.beginPath(); ctx.arc(x, y, R * k, 0, M.TAU); ctx.fillStyle = withA(col, 0.16); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke();
    const lx = x + side * 120, ly = dy < 0 ? y - 110 : y + 140;
    withAlpha(ctx, k, () => text(ctx, lab, lx, ly, font(46, 900, DISPLAY), col, 'center'));
  });
  bigPill(ctx, 'CONFLUENCE', cx, cy - 10, clamp(SPR(t, T.conf, SPRING.bouncy)), C.acc, C.bg, 48, -0.04);
  stack(ctx, t, T.sV + 0.1, 'ഒരേ സ്ഥലത്ത്', 'പല കാരണങ്ങൾ');
}
// ---------------------------------------------------------------- the checklist, drawn tool by tool
function sceneList(ctx, t) {
  const pz = E.outCubic(prog(t, T.z - 0.3, T.z + 0.2)), pt = E.inOutCubic(prog(t, T.tl - 0.4, T.tl + 0.5)), pr = E.outCubic(prog(t, T.rn - 0.3, T.rn + 0.2));
  const { px, py } = full(ctx, PRICE, 17, pz, pt, pr, 0);
  chipL(ctx, '1', 110, py(Z.top) - 50, C.green, clamp(SPR(t, T.z, SPRING.bouncy)), 40);
  pillAt(ctx, 'Horizontal zone', 160, py(Z.top) - 50, C.green, clamp(SPR(t, T.z + 0.1, SPRING.bouncy)), 34, C.bg, 'left');
  chipL(ctx, '2', px(3), py(TL.p0 + 3 * TL.k) + 60, C.acc, clamp(SPR(t, T.tl, SPRING.bouncy)), 40);
  pillAt(ctx, 'Trendline', px(3) + 50, py(TL.p0 + 3 * TL.k) + 60, C.acc, clamp(SPR(t, T.tl + 0.1, SPRING.bouncy)), 34, C.bg, 'left');
  chipL(ctx, '3', px(9.6), py(100) + 50, C.fg, clamp(SPR(t, T.rn, SPRING.bouncy)), 40);
  pillAt(ctx, '₹100', px(9.6) + 50, py(100) + 50, C.fg, clamp(SPR(t, T.rn + 0.1, SPRING.bouncy)), 34, C.bg, 'left');
  ringAt(ctx, px(SPOT.C[0]), py(SPOT.C[1]), t, T.rn + 0.4, C.acc);
  stack(ctx, t, T.sL + 0.1, 'Confluence', 'checklist');
}
// ---------------------------------------------------------------- each tool must measure something different; it's a hint, not proof
const TOOLS = [['Horizontal zone', 'പഴയ reaction', C.green], ['Trendline', 'Trend-ന്റെ ദിശ', C.acc], ['₹100', 'എല്ലാവരും കാണുന്ന number', C.fg]];
function sceneWarn(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  TOOLS.forEach(([a, b, col], r) => {
    const k = clamp(SPR(t, [T.r1, T.r2, T.r3][r] - 0.4, SPRING.snappy)); if (k <= 0) return;
    const y = 690 + r * 175 + (1 - k) * 40;
    withAlpha(ctx, k, () => {
      rrect(ctx, 80, y, W - 160, 145, 24); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      chipL(ctx, String(r + 1), 160, y + 72, col, 1, 40);
      text(ctx, a, 230, y + 62, font(44, 900, DISPLAY), col, 'left');
      text(ctx, b, 230, y + 112, font(36, 700, UI), C.fg, 'left');
    });
  });
  bigPill(ctx, 'ഉറപ്പല്ല · സൂചന മാത്രം', W / 2, 1290, clamp(SPR(t, T.sure, SPRING.bouncy)), C.red, C.fg, 52, -0.03);
  stack(ctx, t, T.sW + 0.1, 'ഓരോ tool-ഉം', 'വേറെ കാര്യം നോക്കണം');
}
// ---------------------------------------------------------------- wait for the close; know your exit
function sceneClose(ctx, t) {
  const vis = 17 + E.inOutSine(prog(t, T.sK + 0.2, T.wait + 0.1)) + E.outCubic(prog(t, T.wait + 0.4, T.wait + 0.9));
  const { px, py } = full(ctx, PRICE, vis, 1, 1, 0.6, 0);
  const ck = clamp(SPR(t, T.wait, SPRING.bouncy));
  pillAt(ctx, 'Close zone-ന് മുകളിൽ', px(17) + 30, py(98.2), C.green, ck, 36, C.bg, 'right');
  const ek = E.outCubic(prog(t, T.exit - 0.3, T.exit + 0.3));
  if (ek > 0) { hline(ctx, py(EXIT), C.red, 6, 1, ek, [22, 14]); pillAt(ctx, 'തെറ്റിയാൽ EXIT', 70, py(EXIT) + 46, C.red, clamp(SPR(t, T.exit, SPRING.bouncy)), 36, C.fg, 'left'); }
  pillAt(ctx, 'ഉദാഹരണം മാത്രം', W / 2, 1335, C.card, clamp(SPR(t, T.exit + 0.3, SPRING.bouncy)), 34, C.muted, 'center');
  swap(ctx, t, T.sK + 0.1, ['Candle close', 'കാത്തിരിക്കൂ'], T.wrong, ['തെറ്റിയാൽ', 'എവിടെ exit?', C.red]);
}
// ---------------------------------------------------------------- answer: C
function sceneAns(ctx, t) {
  const d = clamp(1 - 0.7 * prog(t, T.ans - 0.2, T.ans + 0.2));
  const { px, py } = full(ctx, PRICE, 17, 1, 1, 1, d);
  letters(ctx, t, px, py, 1, 1, 1, d);
  ringAt(ctx, px(SPOT.C[0]), py(SPOT.C[1]), t, T.ans, C.green);
  [['ZONE', C.green], ['TRENDLINE', C.acc], ['₹100', C.fg]].forEach(([s, col], j) => {
    const k = clamp(SPR(t, T.all + j * 0.18, SPRING.bouncy)), x = W / 2 + (j - 1) * 320, y = 1320;
    pillAt(ctx, s, x + 22, y, col, k, 40, C.bg, 'center');
    badge(ctx, x + 22 - textW(ctx, s, font(40, 800, UI)) / 2 - 52, y - 2, 28, k, C.green, (c) => checkMark(c, 0, 0, 26, 1, C.bg));
  });
  stack(ctx, t, T.sA + 0.1, 'ഉത്തരം: C', 'മൂന്നും ഒരേ സ്ഥലത്ത്', C.green);
}
// teaser: final exam, three frozen charts with a question mark
function teaser(ctx, x0, y0, w, h, t) {
  const pw3 = (w - 40) / 3;
  [[[101, 100.4, 99.8, 99.4, 99.9], 7], [[99.5, 100.1, 100.6, 100.9, 101.3], 8], [[100.8, 100.2, 99.9, 99.3, 98.9], 9]].forEach(([cl, seed], j) => {
    const x = x0 + j * (pw3 + 20);
    miniCandles(ctx, series(cl, 101.2, {}, 140 + seed), x, y0, pw3, h - 40, 98, 102.5, 5);
    ctx.fillStyle = withA(C.acc, 0.25); ctx.fillRect(x, y0 + (h - 40) * 0.55, pw3, 26);
    const k = clamp(SPR(t, WT(60) + j * 0.15, SPRING.bouncy));
    if (k > 0) chipL(ctx, '?', x + pw3 / 2, y0 + 40, C.acc, k, 40);
  });
}
const END = { part: 10, cut: T.end, tQ: WT(52), tC: WT(57), tTeaser: WT(59), tStamp: WT(61), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ confluence-ന്', 'എന്ത് നോക്കും, എന്തുകൊണ്ട്?'], teaserTitle: 'Final exam: bounce, break, fakeout?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.sV, sceneVenn], [T.sL, sceneList], [T.sW, sceneWarn], [T.sK, sceneClose], [T.sA, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.a, 'A', 'pop', { pitch: 'C5' });
  h(T.b, 'B', 'pop', { pitch: 'E5' });
  h(T.c, 'C', 'pop', { pitch: 'G5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sV, 'venn', 'whoosh', { len: 0.4 });
  for (let j = 0; j < 3; j++) h(T.sV + 0.25 + j * 0.35, 'circle ' + j, 'tick');
  h(T.conf, 'CONFLUENCE', 'impact');
  h(T.sL, 'list', 'whoosh', { len: 0.4 });
  h(T.z, '1 zone', 'pop', { pitch: 'C5' });
  h(T.tl, '2 trendline', 'pop', { pitch: 'E5' });
  h(T.rn, '3 round', 'pop', { pitch: 'G5' });
  h(T.sW, 'warn', 'whoosh', { len: 0.4 });
  h(T.sure, 'not proof', 'thud');
  h(T.sK, 'close', 'whoosh', { len: 0.4 });
  h(T.wait, 'close above', 'bell', { pitch: 'E6' });
  h(T.exit, 'exit', 'thud');
  h(T.sA, 'answer', 'riser');
  h(T.ans, 'C', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(57), 'comment', 'boing');
  h(WT(59), 'teaser', 'riser');
  h(WT(61), 'PART 11', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
