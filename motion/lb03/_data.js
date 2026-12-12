// ------------------------------------------------------------------ data (illustrative, generated): morning sell-off into support, VWAP reclaim, first pullback holds; plus a failed version
const K = [[0, 102.6], [12, 99.2], [18, 99.4], [23, 101.2], [27, 100.9], [36, 102.8]];
const PRICE = gen(37, (i) => pwl(K, i) + 0.15 * Math.sin(i * 1.7), 63);
const VOL = PRICE.map((_, i) => (i < 5 ? 2.4 - 0.3 * i : i >= 19 && i <= 23 ? 1.8 : 0.9 + 0.3 * M.hash01(i, 5)));
let VW = vwap(PRICE, VOL);
const PB = 27; PRICE[PB][2] = VW[PB] - 0.06; PRICE[PB][3] = Math.max(PRICE[PB][3], VW[PB] + 0.3); PRICE[PB][1] = Math.max(PRICE[PB][1], PRICE[PB][3] + 0.1);
VW = vwap(PRICE, VOL);
let CR = 13; while (CR < PB && PRICE[CR][3] <= VW[CR]) CR++;
const Z = { top: 99.65, bot: 99.0 }, N = 37, WIN = 37, LO = 98.2, HI = 103.4;
const FD = PRICE.slice(0, PB + 1).concat(gen(9, (i) => PRICE[PB][3] - 0.32 * (i + 1), 64));
const FVW = vwap(FD, VOL);
let FX = PB + 1; while (FX < FD.length - 1 && FD[FX][3] >= FVW[FX]) FX++;
