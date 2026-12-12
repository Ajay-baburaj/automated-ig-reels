// ------------------------------------------------------------------ Part 6: stop-loss at levels
const T = {
  q: WT(3), A: WT(4), B: WT(5), mind: WT(6),
  sA: WT(9) - 0.2, wick: WT(15), hit: WT(18),
  sB: WT(20) - 0.2, buf: WT(24), ans: WT(26),
  sQ: WT(28) - 0.2, risk: WT(30), dist: WT(32), div: WT(35),
  sG: WT(36) - 0.2, gap: WT(37), open: WT(41),
  sS: WT(43) - 0.2, pct: WT(47),
  end: WT(51) - 0.2,
};
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function dl(ctx, y, col, w = 5, a = 1) { withAlpha(ctx, a, () => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.setLineDash([]); }); }
// the stop-loss chart, shared by hook / A / B
function sceneSL(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = t < T.wick - 0.3 ? 8 * E.outCubic(prog(t, 0, 1.2)) : t < T.ans - 0.2 ? 8 + E.outCubic(prog(t, T.wick - 0.3, T.hit)) : 9 + 4 * E.outCubic(prog(t, T.ans - 0.2, T.ans + 0.8));
  const { px, py } = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  band(ctx, py, ZR.top, ZR.bot, C.green, 0.8, 0);
  text(ctx, 'SUPPORT ZONE', 70, py(ZR.top) - 14, font(30, 800, UI), C.green, 'left');
  const aOn = t >= T.A - 0.2, bOn = t >= T.B - 0.2;
  const aHit = t >= T.hit, inA = t >= T.sA && t < T.sB, inB = t >= T.sB;
  if (aOn) dl(ctx, py(SLA), aHit ? C.red : C.fg, inA ? 6 : 4, inB ? 0.35 : 1);
  if (bOn) dl(ctx, py(SLB), inB ? C.green : C.fg, inB ? 6 : 4, inA ? 0.35 : 1);
  const xr = W - 90;
  chipL(ctx, 'A', xr, py(SLA), aHit ? C.red : C.acc, SPR(t, T.A, SPRING.bouncy), 46);
  chipL(ctx, 'B', xr, py(SLB), inB && t > T.ans ? C.green : C.acc, SPR(t, T.B, SPRING.bouncy), 46);
  // hook copy
  withAlpha(ctx, 1 - clamp(prog(t, T.sA - 0.2, T.sA)), () => {
    stack(ctx, t, T.q - 0.4, 'Retest fail ആയാൽ', 'Stop-loss എവിടെ?');
    pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1335, C.card, clamp(SPR(t, T.mind, SPRING.bouncy)), 40, C.fg, 'center');
    pillAt(ctx, 'ENTRY', 70, py(103.4), C.acc, clamp(SPR(t, 0.8, SPRING.bouncy)) * (t < T.sA ? 1 : 0), 32, C.bg, 'left');
  });
  // A
  withAlpha(ctx, clamp(prog(t, T.sA, T.sA + 0.2)) * (1 - clamp(prog(t, T.sB - 0.2, T.sB))), () => {
    stack(ctx, t, T.sA + 0.1, 'A: level line-ൽ തന്നെ', 'ചെറിയ wick മതി', C.red);
    ringAt(ctx, px(8), py(100.45), t, T.wick + 0.3, C.red);
    const k = clamp(SPR(t, T.hit, SPRING.bouncy));
    if (k > 0) { ctx.save(); ctx.translate(W / 2, 1290); ctx.rotate(-0.06); ctx.scale(k, k); rrect(ctx, -180, -50, 360, 100, 16); ctx.fillStyle = C.red; ctx.fill();
      text(ctx, 'SL HIT', 0, 22, font(64, 900, DISPLAY), C.fg, 'center'); ctx.restore(); }
  });
  // B
  withAlpha(ctx, clamp(prog(t, T.sB, T.sB + 0.2)), () => {
    stack(ctx, t, T.sB + 0.1, 'B: zone-ന് താഴെ', '+ ഒരു buffer', C.green);
    const k = E.outCubic(prog(t, T.buf, T.buf + 0.5));
    if (k > 0) { const x = W - 230, y1 = py(ZR.bot), y2 = py(SLB);
      ctx.strokeStyle = C.fg; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, lerp(y1, y2, k)); ctx.stroke();
      [y1, lerp(y1, y2, k)].forEach((y) => { ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x + 16, y); ctx.stroke(); });
      withAlpha(ctx, k, () => text(ctx, 'buffer', x - 30, (y1 + y2) / 2 + 12, font(36, 800, UI), C.fg, 'right')); }
    badge(ctx, W - 90, py(SLB), 48, clamp(SPR(t, T.ans, SPRING.bouncy)), C.green, (c) => checkMark(c, 0, 0, 36, clamp(prog(t, T.ans + 0.1, T.ans + 0.4)), C.bg));
    pillAt(ctx, 'ഉത്തരം: B', W / 2, 1335, C.green, clamp(SPR(t, T.ans, SPRING.bouncy)), 50, C.bg, 'center');
  });
}
function sceneQty(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  stack(ctx, t, T.sQ + 0.1, 'Quantity എത്ര?', '');
  const k1 = clamp(SPR(t, T.risk, SPRING.bouncy)), k2 = clamp(SPR(t, T.dist, SPRING.bouncy));
  withAlpha(ctx, k1, () => { centerText(ctx, 'നഷ്ടപ്പെടുത്താവുന്ന ₹', 720 + (1 - k1) * 30, font(60, 900, DISPLAY), C.acc); });
  withAlpha(ctx, k2, () => {
    ctx.strokeStyle = C.fg; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(220, 770); ctx.lineTo(W - 220, 770); ctx.stroke();
    centerText(ctx, 'SL ദൂരം (₹)', 850 + (1 - k2) * 30, font(60, 900, DISPLAY), C.red);
  });
  const k3 = clamp(SPR(t, T.div, SPRING.snappy));
  if (k3 > 0) withAlpha(ctx, k3, () => {
    rrect(ctx, 90, 980 + (1 - k3) * 40, W - 180, 260, 28); ctx.fillStyle = C.card; ctx.fill();
    text(ctx, 'ഉദാഹരണം', 130, 1035 + (1 - k3) * 40, font(34, 800, UI), C.muted, 'left');
    centerText(ctx, '₹1,000 ÷ ₹5 = 200 shares', 1140 + (1 - k3) * 40, font(64, 900, DISPLAY), C.fg);
    centerText(ctx, '(SL hit ആയാൽ നഷ്ടം ഏകദേശം ₹1,000)', 1205 + (1 - k3) * 40, font(34, 700, UI), C.muted);
  });
}
function sceneGap(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = 5 * E.outCubic(prog(t, T.sG - 0.2, T.sG + 0.4)) + E.outCubic(prog(t, T.gap, T.gap + 0.5));
  const { px, py } = chart(ctx, GAP, vis, { lo: 97.6, hi: 104.6, win: 8, lead: 1 });
  dl(ctx, py(SLB), C.red, 5);
  pillAt(ctx, 'STOP-LOSS', W - 60, py(SLB) - 40, C.red, 1, 32, C.fg, 'right');
  stack(ctx, t, T.sG + 0.1, 'പക്ഷേ ശ്രദ്ധിക്കുക', 'GAP', C.red);
  const k = E.outCubic(prog(t, T.open, T.open + 0.4));
  if (k > 0) withAlpha(ctx, k, () => {
    const x = px(5) + 70, y1 = py(SLB), y2 = py(99.1);
    ctx.fillStyle = withA(C.red, 0.25); ctx.fillRect(px(4.5), y1, W - px(4.5), y2 - y1);
    pillAt(ctx, 'Open SL-നും താഴെ', W / 2, 1335, C.red, 1, 44, C.fg, 'center');
  });
}
function sceneStat(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  stack(ctx, t, T.sS + 0.1, 'SEBI പ്രകാരം', 'F&O traders', C.fg);
  const n = Math.round(91 * E.outCubic(prog(t, T.pct - 0.6, T.pct + 0.4)));
  const k = clamp(SPR(t, T.sS + 0.4, SPRING.bouncy));
  withAlpha(ctx, k, () => {
    centerText(ctx, `${n}%`, 960, font(260, 900, DISPLAY), C.red);
    centerText(ctx, 'പേർക്കും നഷ്ടം', 1090, font(64, 900, DISPLAY), C.fg);
    centerText(ctx, 'SEBI study, FY2024-25 (individual F&O traders)', 1170, font(30, 700, UI), C.muted);
  });
}
// teaser: price spikes through the obvious stop and comes back
const TZ = series([102.0, 101.4, 101.8, 101.2, 101.6, 101.1, 101.7, 102.6, 103.2], 102.4, { 1: { l: 100.9 }, 3: { l: 100.95 }, 5: { l: 99.7 }, 6: { o: 101.0 } }, 7);
function teaser(ctx, x0, y0, w, h, t) {
  const vis = 5 + 4 * E.outCubic(prog(t, WT(59) - 0.2, WT(63) + 0.3));
  const py = (q) => y0 + h - (q - 99.2) / 4.6 * h;
  ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(x0, py(100.4)); ctx.lineTo(x0 + w, py(100.4)); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, 'SL', x0 + 10, py(100.4) - 10, font(28, 800, UI), C.red, 'left');
  const { px } = miniCandles(ctx, TZ, x0, y0, w, h, 99.2, 103.8, vis);
  pillAt(ctx, 'WHY?', px(5) + 140, py(100.0), C.acc, clamp(SPR(t, WT(64), SPRING.bouncy)), 32, C.bg, 'center');
}
const END = { part: 6, cut: T.end, tQ: WT(51), tC: WT(56), tTeaser: WT(58), tStamp: WT(65), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ SL എവിടെ വെക്കും,', 'എന്തുകൊണ്ട്?'], teaserTitle: 'SL തൊട്ട് തിരിച്ചു പോയി…', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneSL], [T.sQ, sceneQty], [T.sG, sceneGap], [T.sS, sceneStat], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.q, 'question', 'tick');
  h(T.A, 'A', 'pop', { pitch: 'C5' });
  h(T.B, 'B', 'pop', { pitch: 'E5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.sA, 'A head', 'whoosh', { len: 0.4 });
  h(T.wick, 'dip', 'swell');
  h(T.hit, 'SL hit', 'impact');
  h(T.sB, 'B head', 'whoosh', { len: 0.4 });
  h(T.buf, 'buffer', 'tick');
  h(T.ans, 'answer B', 'bell', { pitch: 'E6' });
  h(T.sQ, 'qty', 'whoosh', { len: 0.4 });
  h(T.risk, 'risk', 'pop', { pitch: 'E5' });
  h(T.dist, 'dist', 'pop', { pitch: 'C5' });
  h(T.div, 'example', 'bell', { pitch: 'A5' });
  h(T.sG, 'gap head', 'whoosh', { len: 0.4 });
  h(T.gap, 'gap', 'impact');
  h(T.sS, 'stat', 'whoosh', { len: 0.4 });
  h(T.pct, '91', 'thud');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(56), 'comment', 'boing');
  h(WT(58), 'teaser', 'riser');
  h(WT(64), 'why', 'pop', { pitch: 'A5' });
  h(WT(65), 'PART 7', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
