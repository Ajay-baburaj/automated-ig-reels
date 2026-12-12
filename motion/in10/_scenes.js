// ------------------------------------------------------------------ Indicators Masterclass Part 10: where to start + cheat sheet
const T = { mind: WT(5), s2: WT(8) - 0.2, ema: WT(10), vwap: WT(11), rsi: WT(12), st: WT(14), atr: WT(15),
  s3: WT(16) - 0.2, save: WT(21), rules: [WT(24), WT(26), WT(29), WT(32), WT(36), WT(38), WT(43), WT(46), WT(49), WT(51)], end: WT(53) - 0.2 };
const ALL = [['EMA', C.acc], ['VWAP', PURPLE], ['RSI', PURPLE], ['MACD', BLUE], ['Supertrend', C.green], ['ATR', C.acc], ['Bollinger', BLUE], ['Stochastic', BLUE], ['Ichimoku', C.red]];
function sceneHook(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  ALL.forEach(([s, col], j) => {
    const x = 200 + (j % 3) * 340 + 30 * Math.sin(j * 2.1 + t * 1.2), y = 720 + Math.floor(j / 3) * 190 + 20 * Math.cos(j * 1.3 + t * 1.5);
    pillAt(ctx, s, x, y, C.card, clamp(SPR(t, 0.05 + j * 0.12, SPRING.bouncy)), 42, col, 'center');
  });
  stack(ctx, t, -1, 'ആദ്യം പഠിക്കേണ്ട', 'indicators ഏതൊക്കെ?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
const TIERS = [['1. START', C.green, [['EMA', T.ema], ['VWAP', T.vwap], ['RSI', T.rsi]], 680],
  ['2. NEXT', C.acc, [['Supertrend', T.st], ['ATR', T.atr]], 900],
  ['3. LATER', C.muted, [['MACD', T.atr + 0.4], ['Bollinger', T.atr + 0.5], ['Stochastic', T.atr + 0.6], ['Ichimoku', T.atr + 0.7]], 1100]];
function sceneTiers(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  TIERS.forEach(([name, col, items, y], j) => {
    const k = clamp(SPR(t, T.s2 + 0.2 + j * 0.15, SPRING.snappy)); if (k <= 0) return;
    withAlpha(ctx, k, () => { rrect(ctx, 60, y, W - 120, 170, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, name, 100, y + 56, font(40, 900, DISPLAY), col, 'left'); });
    let x = 100; const sz = items.length > 3 ? 30 : 40;
    items.forEach(([s, t0]) => { pillAt(ctx, s, x, y + 118, col, pop(t, t0), sz, col === C.muted ? C.bg : C.bg, 'left'); x += textW(ctx, s, font(sz, 800, DISPLAY)) + sz * 0.9 + 22; });
  });
  stack(ctx, t, T.s2 + 0.1, 'Beginners-ന്', 'ഈ ക്രമത്തിൽ', C.green);
}
const RULES = ['Price ആദ്യം, indicator lag ചെയ്യും', 'EMA = trend-ന്റെ ദിശ', 'Crossover = filter, entry അല്ല', 'EMA = moving zone, line അല്ല', 'VWAP = intraday മാത്രം',
  'RSI 70 / 30 = zone, signal അല്ല', 'Divergence = warning മാത്രം', 'Supertrend sideways-ൽ fail', 'SL buffer = ATR നോക്കി', 'ഒന്നോ രണ്ടോ indicators മതി'];
function sceneSheet(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const k = clamp(SPR(t, T.s3 + 0.2, SPRING.snappy));
  withAlpha(ctx, k, () => {
    rrect(ctx, 50, 630, W - 100, 640, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.acc; ctx.lineWidth = 4; ctx.stroke();
    text(ctx, 'INDICATORS CHEAT SHEET', 90, 690, font(36, 900, DISPLAY), C.acc, 'left');
  });
  RULES.forEach((s, j) => {
    const kr = clamp(SPR(t, T.rules[j] - 0.1, SPRING.snappy)); if (kr <= 0) return;
    const y = 750 + j * 52;
    withAlpha(ctx, kr, () => { chipL(ctx, String(j + 1), 110, y - 11, C.acc, 1, 32); text(ctx, s, 150, y, font(33, 700, UI), C.fg, 'left'); });
  });
  const sv = pop(t, T.save);
  if (sv > 0) { ctx.save(); ctx.translate(W - 170, 660); ctx.rotate(0.1); ctx.scale(sv, sv); rrect(ctx, -100, -38, 200, 76, 16); ctx.fillStyle = C.acc; ctx.fill();
    bookmark(ctx, -55, 0, 34, C.bg); text(ctx, 'SAVE', 25, 15, font(40, 900, DISPLAY), C.bg, 'center'); ctx.restore(); }
  stack(ctx, t, T.s3 + 0.1, 'Cheat sheet', 'Save ചെയ്ത് വെക്കൂ');
}
function teaser(ctx, x0, y0, w, h, t) {
  const d = gen(30, (i) => 100 + 0.25 * i + 1.3 * Math.sin(i * 0.55), 21), m = miniCandles(ctx, d, x0, y0, w, h, 98, 109);
  ctx.fillStyle = withA(C.green, 0.25); ctx.fillRect(x0, m.py(101.6), w, m.py(100.8) - m.py(101.6));
  pline(ctx, m.px, m.py, ema(d, 8), 29 * E.inOutCubic(prog(t, WT(60), WT(60) + 1)), C.acc, 5);
}
const END = { series: 'INDICATORS MASTERCLASS', part: 10, stamp: 'NEXT SERIES', cut: T.end, tQ: WT(53), tC: WT(58), tTeaser: WT(60), tStamp: WT(62), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['ഏറ്റവും ഉപകാരപ്പെട്ട part', 'ഏതായിരുന്നു, എന്തുകൊണ്ട്?'], teaserTitle: 'Levels + Indicators setups', teaser };
function scene(ctx, t) { chain(ctx, t, [[0, sceneHook], [T.s2, sceneTiers], [T.s3, sceneSheet], [T.end, (c, tt) => endCard(c, tt, END)]]); }
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  for (let j = 0; j < 9; j++) h(0.05 + j * 0.12, 'chip ' + j, 'tick');
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'tiers', 'whoosh', { len: 0.4 });
  [T.ema, T.vwap, T.rsi].forEach((x, j) => h(x, 'start ' + j, 'pop', { pitch: ['C5', 'E5', 'G5'][j] }));
  h(T.st, 'next 1', 'pop', { pitch: 'C5' }); h(T.atr, 'next 2', 'pop', { pitch: 'E5' });
  h(T.s3, 'sheet', 'whoosh', { len: 0.4 }); h(T.save, 'SAVE', 'impact');
  T.rules.forEach((x, j) => h(x, 'rule ' + j, 'tick'));
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(58), 'comment', 'boing'); h(WT(60), 'teaser', 'riser'); h(WT(62), 'NEXT', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
