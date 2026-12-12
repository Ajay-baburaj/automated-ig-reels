// ------------------------------------------------------------------ data (illustrative, generated): price at support, EMA still rising, RSI fading; then it breaks lower
const K = [[0, 99], [20, 105.2], [26, 103.9], [31, 105.0], [36, 103.75], [40, 102.6], [46, 100.9]];
const PRICE = gen(47, (i) => pwl(K, i) + 0.15 * Math.sin(i * 1.9), 66);
const KF = 37, N = 47, WIN = 47, LO = 98.4, HI = 106.4;
const Z = { top: 104.0, bot: 103.4 };
const E20 = ema(PRICE, 20), RS = rsi(PRICE, 14);
