// ------------------------------------------------------------------ data (illustrative, generated): sideways, then a strong uptrend
const PRICE = gen(80, (i) => (i < 30 ? 100 + 0.8 * Math.sin(i * 0.7) : 100 + 0.42 * (i - 30) + 1.1 * Math.sin(i * 0.7)), 61);
const RS = rsi(PRICE, 14), KF = 37, N = 80, WIN = 46;
const PY0 = 640, PY1 = 985, RY0 = 1030, RY1 = 1250;
