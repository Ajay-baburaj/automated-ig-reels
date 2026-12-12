// ------------------------------------------------------------------ data (illustrative)
// An uptrend: old resistance at ₹100 broke, price is pulling back to where the rising trendline, the ₹100 zone and the round number meet (C).
const CL = [96.4, 97.3, 98.4, 99.5, 99.9, 98.9, 98.2, 99.3, 100.6, 101.7, 102.9, 103.8, 103.1, 102.2, 101.4, 100.8, 100.5, 101.3, 102.4];
const OV = { 3: { h: 100.25 }, 4: { h: 100.3 }, 6: { l: 97.55 }, 11: { h: 104.1 }, 16: { l: 100.1 }, 17: { o: 100.5, l: 99.85 } };
const PRICE = series(CL, 95.9, OV, 131);
const TL = { i0: 0, p0: 96.0, k: 0.25 }, Z = { top: 100.35, bot: 99.7 }, ZA = { top: 104.25, bot: 103.75 };
const LO = 95.2, HI = 105.6, WIN = 20, EXIT = 99.15;
const SPOT = { A: [11, 104.0], B: [6, 97.5], C: [16.6, 100.15] };
