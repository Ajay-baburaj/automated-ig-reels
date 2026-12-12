// ------------------------------------------------------------------ data (illustrative, generated): a clean trend, and a range that makes Supertrend flip
const RNG = gen(100, (i) => (i < 40 ? 100 + 0.35 * i : 114 + 3.5 * Math.sin((i - 40) * 0.3) + 0.6 * Math.sin(i * 1.9)), 81);
const TRD = gen(70, (i) => 100 + 0.4 * i + 1.0 * Math.sin(i * 0.6), 82);
const SR = supertrend(RNG, 10, 3), STT = supertrend(TRD, 10, 3), AT = atr(TRD, 10);
const FLIPS = []; for (let i = 45; i < 100; i++) if (SR.dir[i] !== SR.dir[i - 1]) FLIPS.push(i);
const FG = FLIPS.find((i) => SR.dir[i] && i > 55) ?? FLIPS[1], FR = FLIPS.find((i) => i > FG) ?? FG + 10, WIN = 44;
