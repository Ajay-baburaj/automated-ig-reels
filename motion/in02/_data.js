// ------------------------------------------------------------------ data (illustrative, generated)
function ema(d, n) { const k = 2 / (n + 1); const out = []; d.forEach((c, i) => out.push(i ? c[3] * k + out[i - 1] * (1 - k) : c[3])); return out; }
const gen = (n, f, seed) => series(Array.from({ length: n }, (_, i) => f(i)), f(0) - 0.3, {}, seed);
// hook: a choppy uptrend (50 candles; the first 20 only warm the 20 EMA up and stay off screen)
const PRICE = gen(50, (i) => 100 + 0.16 * i + 1.6 * Math.sin(i * 0.5) + 0.7 * Math.sin(i * 1.37), 61);
const E20 = ema(PRICE, 20), N = PRICE.length, WIN = 30;
const LO = Math.min(...PRICE.slice(20).map((c) => c[2])) - 1.2, HI = Math.max(...PRICE.slice(20).map((c) => c[1])) + 1.2;
// the three states
const UPD = gen(44, (i) => 100 + 0.28 * i + 0.9 * Math.sin(i * 0.9), 5);
const DND = gen(44, (i) => 112 - 0.28 * i + 0.9 * Math.sin(i * 0.9 + 1), 6);
const SWD = gen(44, (i) => 104 + 1.4 * Math.sin(i * 0.55) + 0.6 * Math.sin(i * 1.7), 7);
