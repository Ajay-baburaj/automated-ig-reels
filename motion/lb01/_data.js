// ------------------------------------------------------------------ data (illustrative, generated): a range under resistance, a volume breakout, a retest that holds
const K = [[0, 100.6], [6, 102.1], [11, 100.7], [17, 102.2], [22, 100.9], [28, 102.1], [31, 101.8], [32, 103.4], [35, 104.6], [37, 103.4], [38, 103.2], [39, 104.0], [46, 106.4]];
const PRICE = gen(47, (i) => pwl(K, i) + 0.18 * Math.sin(i * 1.9), 61);
const Z = { top: 102.6, bot: 102.1 }, BO = 32, RT = 38, N = 47, WIN = 47, LO = 99.8, HI = 107.2;
for (let i = 0; i < BO; i++) { const [o, h, l, c] = PRICE[i]; PRICE[i][1] = Math.max(o, c, Math.min(h, 102.7)); }
PRICE[BO] = [102.0, 103.6, 101.9, 103.45];
PRICE[RT] = [103.5, 103.7, 102.55, 103.3];
PRICE[RT + 1] = [103.3, 104.2, 103.2, 104.1];
const VOL = PRICE.map((_, i) => (i === BO ? 2.6 : i > BO && i < 36 ? 1.5 : i >= 36 && i <= RT ? 0.7 : 0.85 + 0.35 * M.hash01(i, 3)));
const AVG = VOL.slice(0, BO).reduce((a, b) => a + b, 0) / BO;
const RS = rsi(PRICE, 14);
