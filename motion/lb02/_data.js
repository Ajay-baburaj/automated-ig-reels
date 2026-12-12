// ------------------------------------------------------------------ data (illustrative, generated): an uptrend pulls back into a support zone at the 20 EMA, then a bullish close
const K = [[0, 100], [12, 104.0], [18, 102.8], [30, 107.4], [38, 104.7], [39, 105.4], [48, 108.9]];
const PRICE = gen(49, (i) => pwl(K, i) + 0.2 * Math.sin(i * 1.7), 62);
const PB = 38, N = 49, WIN = 49, LO = 99.4, HI = 110;
const E20 = ema(PRICE, 20);
const Z = { top: E20[PB] + 0.3, bot: E20[PB] - 0.45 };
PRICE[PB][2] = Math.min(PRICE[PB][2], Z.bot + 0.08);
PRICE[PB + 1] = [PRICE[PB][3], Z.top + 1.0, PRICE[PB][3] - 0.1, Z.top + 0.9];
const AT = atr(PRICE, 14), SLV = Z.bot - AT[PB];
