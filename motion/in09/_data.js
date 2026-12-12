// ------------------------------------------------------------------ data (illustrative, generated): a support zone, a noise wick, and a breakout with volume
const PRICE = gen(46, (i) => (i < 38 ? 102.2 + 1.6 * Math.sin(i * 0.45 + 0.6) : 100.9 + 0.5 * (i - 38)), 91);
const WK = 38; PRICE[WK] = [100.7, 101.2, 99.72, 100.95];
const Z = { top: 100.8, bot: 100.15 }, AT = atr(PRICE, 14), A = AT[WK - 1];
const SLT = Z.bot - 0.12, SLA = Z.bot - A, LO = Math.min(SLA - 0.5, 98.8), HI = 104.6, WIN = 46;
const BO = gen(30, (i) => (i < 24 ? 100 + 0.7 * Math.sin(i * 0.8) : 101 + (i - 24) * 0.6), 92);
const BV = BO.map((_, i) => (i === 24 ? 3.2 : i > 24 ? 1.8 : 0.8 + 0.4 * M.hash01(i, 3)));
