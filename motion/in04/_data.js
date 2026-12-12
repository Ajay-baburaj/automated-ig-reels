// ------------------------------------------------------------------ data (illustrative, generated)
// An uptrend whose pullbacks keep pausing at the 20 EMA; a downtrend mirror; and a trend that breaks below its EMA.
const PRICE = gen(60, (i) => 100 + 0.3 * i + 2.6 * Math.sin(i * 0.42), 41);
const DNT = gen(56, (i) => 112 - 0.3 * i - 2.6 * Math.sin(i * 0.42), 42);
const bb = (i) => 100 + 0.3 * i + 2.0 * Math.sin(i * 0.42);
const BRK = gen(60, (i) => (i < 44 ? bb(i) : bb(44) - 0.55 * (i - 44) + 0.5 * Math.sin(i * 1.1)), 43);
const KF = 53, WIN = 36;
