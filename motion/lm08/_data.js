// ------------------------------------------------------------------ data (illustrative)
// An uptrend channel: lows on L(i) = 100 + 0.3 (i - 2), highs on L(i) + 3. Candle 7's wick pokes a little under L.
const Lv = (i) => 100 + 0.3 * (i - 2), Uv = (i) => Lv(i) + 3, Fv = (i) => 100 + 0.38 * (i - 2);
const RAW = series([100.9, 100.4, 101.0, 102.0, 102.8, 103.4, 102.6, 102.0, 102.6, 103.5, 104.4, 105.2, 104.5, 103.9, 104.3, 105.0, 106.0, 107.0, 106.3, 105.8], 101.4,
  { 2: { o: 100.4, l: 100.0 }, 5: { h: 103.9 }, 7: { o: 102.6, l: 101.3 }, 8: { o: 102.1, l: 101.8 }, 11: { h: 105.7 }, 14: { o: 103.9, l: 103.6 }, 17: { h: 107.5 } }, 81);
const TOUCH_L = [2, 8, 14], TOUCH_U = [5, 11, 17];
const PRICE = RAW.map(([o, h, l, c], i) => [o,
  TOUCH_U.includes(i) ? h : Math.min(h, Uv(i) - 0.15),
  TOUCH_L.includes(i) || i === 7 ? l : Math.max(l, Lv(i) + 0.12), c]);
const LO = 98.8, HI = 108.8, WIN = 20;
