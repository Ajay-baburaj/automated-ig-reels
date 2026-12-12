// ------------------------------------------------------------------ Indicators Masterclass Part 9: volume + ATR for the SL buffer
const T = {
  sl: WT(3), q: WT(7), mind: WT(8),
  s2: WT(11) - 0.2, spike: WT(13), sup: WT(15), proof: WT(20),
  s3: WT(22) - 0.2, bars: WT(27), val: WT(34),
  s4: WT(36) - 0.2, near: WT(38), hit: WT(44),
  s5: WT(46) - 0.2, buf: WT(50), more: WT(54),
  s6: WT(57) - 0.2, r1: WT(58), r2: WT(61), r3: WT(64),
  end: WT(68) - 0.2,
};
function base(ctx, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  band(ctx, r.py, Z.top, Z.bot, C.green, 1);
  pillAt(ctx, 'Support zone', 70, r.py(Z.top) - 40, C.green, 1, 30, C.bg, 'left');
  return r;
}
function slLine(ctx, r, y, col, label, k, right = true) {
  if (k <= 0) return; hline(ctx, r.py(y), col, 5, 1, k, [18, 12]);
  pillAt(ctx, label, right ? W - 70 : 70, r.py(y) + 40, col, k, 30, col === C.green ? C.bg : C.fg, right ? 'right' : 'left');
}
// ---------------------------------------------------------------- hook: SL under the zone, but how much buffer?
function sceneHook(ctx, t) {
  const r = base(ctx, WK);
  slLine(ctx, r, SLT, C.red, 'SL', pop(t, T.sl));
  const kq = pop(t, T.q);
  if (kq > 0) { arrowV(ctx, W - 300, r.py(Z.bot), r.py(SLT) + 2, C.acc, kq, 5); chipL(ctx, '?', W - 240, (r.py(Z.bot) + r.py(SLT)) / 2, C.acc, kq, 36); }
  stack(ctx, t, -1, 'SL zone-ന് താഴെ.', 'പക്ഷേ എത്ര buffer?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
// ---------------------------------------------------------------- volume: support, not proof
function sceneVol(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const lo = 98.6, hi = 104.8, y0 = 640, y1 = 1070;
  const r = withCH(y0, y1, () => chart(ctx, BO, 30, { lo, hi, win: 30, lead: 1 }));
  const py = (p) => y1 - (p - lo) / (hi - lo) * (y1 - y0);
  hline(ctx, py(100.8), C.red, 4, 0.8, 1, [14, 10]);
  BV.forEach((v, i) => { const h = 130 * v / 3.2; ctx.fillStyle = i === 24 && t > T.spike - 0.1 ? C.acc : withA(C.muted, 0.5); ctx.fillRect(r.px(i) - r.step * 0.3, 1250 - h, r.step * 0.6, h); });
  ringAt(ctx, r.px(24), 1250 - 130, t, T.spike, C.acc);
  okPill(ctx, 'Volume support', W / 2 - 190, 1310, pop(t, T.sup), C.card);
  okPill(ctx, 'Proof', W / 2 + 230, 1310, pop(t, T.proof), C.card, false);
  stack(ctx, t, T.s2 + 0.1, 'ആദ്യം volume', 'നല്ലത്, പക്ഷേ proof അല്ല');
}
// ---------------------------------------------------------------- ATR: how far a candle normally moves
function sceneAtr(ctx, t) {
  const r = base(ctx, WK);
  const kb = prog(t, T.bars - 0.3, T.val - 0.3);
  for (let j = 0; j < 14; j++) {
    const i = WK - 14 + j; if (j / 14 > kb) break;
    ctx.strokeStyle = C.acc; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(r.px(i) + r.step * 0.45, r.py(PRICE[i][1])); ctx.lineTo(r.px(i) + r.step * 0.45, r.py(PRICE[i][2])); ctx.stroke();
  }
  pillAt(ctx, `ATR 14 = ${A.toFixed(1)}`, W / 2, 1310, C.acc, pop(t, T.val), 40, C.bg, 'center');
  stack(ctx, t, T.s3 + 0.1, 'ATR =', 'Average True Range');
}
// ---------------------------------------------------------------- SL hugging the zone gets hit by noise
function sceneHit(ctx, t) {
  const vis = WK + 4 * E.inOutSine(prog(t, T.near, T.hit + 0.6));
  const r = base(ctx, vis);
  slLine(ctx, r, SLT, C.red, 'SL zone-ന് തൊട്ട് താഴെ', 1, false);
  if (vis > WK + 0.7) { ringAt(ctx, r.px(WK), r.py(PRICE[WK][2]), t, T.hit - 0.15, C.red); }
  bigPill(ctx, 'SL HIT', W - 230, r.py(SLT) + 130, pop(t, T.hit), C.red, C.fg, 50, -0.04);
  pillAt(ctx, 'വെറും noise', W / 2, 1310, C.card, pop(t, T.hit + 0.5), 38, C.fg, 'center');
  stack(ctx, t, T.s4 + 0.1, 'SL വളരെ അടുത്ത്?', 'Noise തന്നെ hit ചെയ്യും', C.red);
}
// ---------------------------------------------------------------- an example: one ATR below the zone
function sceneBuf(ctx, t) {
  const r = base(ctx, 46);
  const kb = E.outCubic(prog(t, T.buf - 0.3, T.buf + 0.4));
  if (kb > 0) {
    slLine(ctx, r, SLA, C.green, 'SL = zone - 1 ATR', kb);
    arrowV(ctx, r.px(WK) + 70, r.py(Z.bot), r.py(SLA), C.acc, kb, 5);
    pillAt(ctx, '1 ATR', r.px(WK) + 95, (r.py(Z.bot) + r.py(SLA)) / 2, C.acc, kb, 28, C.bg, 'left');
  }
  dot(ctx, r.px(WK), r.py(PRICE[WK][2]), 10, C.acc);
  pillAt(ctx, 'ഉദാഹരണം മാത്രം', W / 2, 1310, C.card, pop(t, T.buf + 0.3), 34, C.muted, 'center');
  swap(ctx, t, T.s5 + 0.1, ['ഉദാഹരണം:', 'zone-ന് താഴെ 1 ATR', C.green], T.more, ['ATR കൂടുമ്പോൾ', 'buffer-ഉം കൂടും', C.green]);
}
// ---------------------------------------------------------------- answer
function sceneAns(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  [[T.r1, 'Fixed number', false], [T.r2, 'ATR നോക്കി buffer', true], [T.r3, 'Position size കുറയ്ക്കൂ', true]].forEach(([t0, s, good], j) => {
    const k = clamp(SPR(t, t0 - 0.3, SPRING.snappy)); if (k <= 0) return;
    const y = 700 + j * 190 + (1 - k) * 30, col = good ? C.green : C.red;
    withAlpha(ctx, k, () => { rrect(ctx, 80, y, W - 160, 150, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, s, 140, y + 92, font(50, 900, DISPLAY), C.fg, 'left'); });
    badge(ctx, W - 170, y + 75, 46, pop(t, t0), col, (c) => (good ? checkMark(c, 0, 0, 44, 1, C.bg) : crossMark(c, 0, 0, 36, 1, C.fg)));
  });
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'ATR നോക്കി buffer', C.green);
}
// teaser: cheat sheet card
function teaser(ctx, x0, y0, w, h, t) {
  const p = prog(t, WT(75), WT(75) + 1);
  for (let j = 0; j < 6; j++) { if (j / 6 > p) break; const y = y0 + 20 + j * 42; dot(ctx, x0 + 20, y, 8, C.acc); ctx.fillStyle = withA(C.fg, 0.35); ctx.fillRect(x0 + 40, y - 8, w * (0.5 + 0.35 * M.hash01(j, 4)), 16); }
}
const END = { series: 'INDICATORS MASTERCLASS', part: 9, cut: T.end, tQ: WT(68), tC: WT(73), tTeaser: WT(75), tStamp: WT(76), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ SL buffer എങ്ങനെ', 'തീരുമാനിക്കുന്നു?'], teaserTitle: 'Indicators cheat sheet', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneVol], [T.s3, sceneAtr], [T.s4, sceneHit], [T.s5, sceneBuf], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.sl, 'sl', 'pop', { pitch: 'C5' }); h(T.q, '?', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'vol', 'whoosh', { len: 0.4 }); h(T.spike, 'spike', 'impact'); h(T.sup, 'support', 'bell', { pitch: 'E6' }); h(T.proof, 'not proof', 'thud');
  h(T.s3, 'atr', 'whoosh', { len: 0.4 }); h(T.bars, 'bars', 'tick'); h(T.val, 'value', 'pop', { pitch: 'G5' });
  h(T.s4, 'hit', 'whoosh', { len: 0.4 }); h(T.hit, 'SL HIT', 'impact');
  h(T.s5, 'buffer', 'whoosh', { len: 0.4 }); h(T.buf, 'atr buffer', 'riser');
  h(T.s6, 'answer', 'riser'); h(T.r1, 'r1', 'thud'); h(T.r2, 'r2', 'bell', { pitch: 'E6' }); h(T.r3, 'r3', 'bell', { pitch: 'G6' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(73), 'comment', 'boing'); h(WT(75), 'teaser', 'riser'); h(WT(76), 'PART 10', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
