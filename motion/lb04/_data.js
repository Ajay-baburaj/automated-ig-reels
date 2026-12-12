// ------------------------------------------------------------------ data (illustrative, generated): a strong first push, a weak low-volume breakout with RSI divergence, then a fall back
const K = [[0, 99.6], [14, 99.9], [22, 104.2], [29, 102.3], [37, 104.6], [38, 104.95], [40, 103.6], [45, 102.3]];
const PRICE = gen(46, (i) => pwl(K, i) + 0.15 * Math.sin(i * 1.9), 65);
const H1 = 22, BO = 38, FB = 40, N = 46, WIN = 46, LO = 98.6, HI = 106.4;
const Z = { top: 104.7, bot: 104.1 };
PRICE[H1][1] = Math.max(PRICE[H1][1], 104.5);
for (let i = 0; i < BO; i++) if (i !== H1) { const [o, h, l, c] = PRICE[i]; PRICE[i][1] = Math.max(o, c, Math.min(h, 104.45)); }
PRICE[BO] = [104.55, 105.4, 104.45, 104.95];
PRICE[BO + 1] = [104.95, 105.0, 104.2, 104.3];
PRICE[FB] = [104.3, 104.4, 103.3, 103.5];
const VOL = PRICE.map((_, i) => (i === BO ? 0.55 : i >= 15 && i <= 22 ? 1.8 : 0.85 + 0.35 * M.hash01(i, 7)));
const AVG = VOL.reduce((a, b) => a + b, 0) / N;
const RS = rsi(PRICE, 14);
