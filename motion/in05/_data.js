// ------------------------------------------------------------------ data (illustrative, generated): one intraday session, 40 candles
function pwl(K, i) { for (let k = 1; k < K.length; k++) if (i <= K[k][0]) return lerp(K[k - 1][1], K[k][1], (i - K[k - 1][0]) / (K[k][0] - K[k - 1][0])); return K[K.length - 1][1]; }
const K1 = [[0, 100], [10, 102.5], [15, 102], [25, 98.8], [31, 100.4], [39, 98.7]];
const PRICE = gen(40, (i) => pwl(K1, i) + 0.35 * Math.sin(i * 1.7), 51);
const VOL = PRICE.map((_, i) => (i < 4 ? 2.6 - 0.4 * i : i >= 18 && i <= 24 ? 2.0 + 0.3 * Math.sin(i) : 0.9 + 0.3 * M.hash01(i, 5)));
let VW = vwap(PRICE, VOL);
PRICE[31][1] = Math.max(PRICE[31][1], VW[31] + 0.25); PRICE[31][3] = Math.min(PRICE[31][3], VW[31] - 0.35);
VW = vwap(PRICE, VOL);
const RJ = 31, N = 40, LO = 97.6, HI = 103.6;
// two sessions for the reset
const K2 = [[0, 99.4], [12, 101.8], [26, 101.2], [39, 103]];
const D2 = PRICE.concat(gen(40, (i) => pwl(K2, i) + 0.35 * Math.sin(i * 1.3), 52));
const V2 = VOL.concat(VOL), VWD = vwap(D2, V2, 40);
