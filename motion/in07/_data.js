// ------------------------------------------------------------------ data (illustrative, generated): three rising highs on fading momentum, then a break
const f7 = (i) => { if (i < 20) return 100 + 0.5 * Math.sin(i * 0.8); if (i < 30) return 100 + 0.9 * (i - 20); if (i < 35) return 109 - 0.7 * (i - 30);
  if (i < 45) return 105.5 + 0.45 * (i - 35); if (i < 49) return 110 - 0.5 * (i - 45); if (i < 57) return 108 + 0.33 * (i - 49); return 110.6 - 1.0 * (i - 57); };
const PRICE = gen(68, f7, 71);
const HS = [30, 45, 57], SL = 49, BRK = 60, N = 68, WIN = 46;
PRICE[30][1] = Math.max(PRICE[30][1], 109.4); PRICE[45][1] = Math.max(PRICE[45][1], 110.4); PRICE[57][1] = Math.max(PRICE[57][1], 110.9);
for (const i of [29, 31, 44, 46, 56, 58]) PRICE[i][1] = Math.min(PRICE[i][1], PRICE[HS.find((h) => Math.abs(h - i) === 1)][1] - 0.2);
const RS = rsi(PRICE, 14);
const MIR = PRICE.map(([o, h, l, c]) => [220 - o, 220 - l, 220 - h, 220 - c]), RSM = rsi(MIR, 14);
const PY0 = 640, PY1 = 985, RY0 = 1030, RY1 = 1250;
