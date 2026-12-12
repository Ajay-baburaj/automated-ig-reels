// ------------------------------------------------------------------ data (illustrative): the three Final exam charts, frozen at candle 13, plus what happened next
// Q1 bounce: long lower wick into support, close above the zone
const Q1 = series([104.5, 103.9, 104.2, 103.2, 102.6, 101.8, 102.3, 101.5, 100.9, 101.6, 102.1, 101.4, 100.8, 101.0, 101.9, 102.8, 103.4], 104.8,
  { 8: { l: 100.3 }, 13: { o: 100.75, h: 101.1, l: 99.9 } }, 151);
// Q2 break: big candle closes above resistance on high volume
const Q2 = series([100.6, 101.4, 102.2, 102.9, 102.1, 101.6, 102.4, 103.1, 102.3, 101.8, 102.6, 103.2, 102.5, 104.3, 104.9, 104.4, 105.3], 100.2,
  { 3: { h: 103.4 }, 7: { h: 103.45 }, 11: { h: 103.4 }, 13: { o: 102.5, h: 104.5, l: 102.4 }, 15: { l: 103.7 } }, 152);
const VOL2 = [3, 4, 3, 5, 3, 2, 4, 5, 3, 2, 4, 5, 3, 11, 7, 4, 6];
// Q3 fakeout: wick dips under the trendline, close back above
const Q3 = series([100.2, 101.0, 100.5, 101.6, 102.3, 101.6, 102.7, 103.3, 102.6, 103.6, 104.4, 103.8, 104.9, 104.6, 105.3, 106.0, 106.6], 99.8,
  { 2: { l: 100.3 }, 5: { l: 101.3 }, 8: { l: 102.3 }, 11: { l: 103.3 }, 13: { o: 104.8, h: 105.0, l: 103.2 } }, 153);
const TL3 = { i0: 0, p0: 99.6, k: 0.33 };
const QZ = [
  { d: Q1, lo: 98.6, hi: 105.4, zone: [100.6, 100.0], zc: C.green, zl: 'SUPPORT', ans: 'BOUNCE', ac: C.green },
  { d: Q2, lo: 97.6, hi: 106.4, zone: [103.5, 103.0], zc: C.red, zl: 'RESISTANCE', ans: 'BREAK', ac: C.acc, vol: VOL2 },
  { d: Q3, lo: 99.0, hi: 107.6, tl: TL3, ans: 'FAKEOUT', ac: C.red },
];
const PRICE = Q1;
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
// full-size quiz chart
function quizChart(ctx, q, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, q.d, vis, { lo: q.lo, hi: q.hi, win: 18, lead: 1 });
  if (q.zone) { band(ctx, r.py, q.zone[0], q.zone[1], q.zc, 1); text(ctx, q.zl, 70, r.py(q.zone[0]) - 14, font(30, 800, UI), q.zc, 'left'); }
  if (q.tl) sline(ctx, r.px, r.py, q.tl, 0, 17.5, 1, C.acc, 6);
  if (q.vol) q.vol.forEach((v, i) => { if (i >= Math.ceil(vis)) return; const g = clamp(vis - i), h = v * 9 * g;
    ctx.fillStyle = withA(i === 13 ? C.acc : C.muted, i === 13 ? 0.95 : 0.45); ctx.fillRect(r.px(i) - r.step * 0.3, 1255 - h, r.step * 0.6, h); });
  return r;
}
// three mini cards side by side (hook of Parts 11 and 12)
function miniCards(ctx, t, t0s, extra) {
  QZ.forEach((q, j) => {
    const k = clamp(SPR(t, t0s[j], SPRING.snappy)); if (k <= 0) return;
    const x0 = 40 + j * 340, w = 320, y0 = 680 + (1 - k) * 50;
    withAlpha(ctx, k, () => {
      rrect(ctx, x0, y0, w, 500, 22); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.stroke();
      const { px, py } = miniCandles(ctx, q.d.slice(0, 14), x0 + 14, y0 + 90, w - 28, 380, q.lo, q.hi, 14);
      if (q.zone) { ctx.fillStyle = withA(q.zc, 0.22); ctx.fillRect(x0 + 6, py(q.zone[0]), w - 12, py(q.zone[1]) - py(q.zone[0])); }
      if (q.tl) { ctx.strokeStyle = C.acc; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px(0), py(q.tl.p0)); ctx.lineTo(px(13.5), py(q.tl.p0 + 13.5 * q.tl.k)); ctx.stroke(); }
      chipL(ctx, String(j + 1), x0 + 44, y0 + 46, C.fg, 1, 40);
      if (extra) extra(ctx, q, j, x0, y0, w);
    });
  });
}
