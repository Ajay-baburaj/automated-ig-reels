// ------------------------------------------------------------------ data (illustrative)
// A range sitting on a support zone just above a round ₹100. Candle 13 spikes through the stops under it, then closes back inside.
const CL = [103.4, 102.4, 101.4, 100.9, 101.8, 102.7, 102.0, 101.2, 100.8, 101.6, 102.3, 101.7, 101.0, 100.5, 101.6, 102.4, 103.0];
const OV = { 3: { l: 100.15 }, 8: { l: 100.1 }, 12: { l: 100.4 }, 13: { o: 101.0, h: 101.1, l: 99.15 } };
const PRICE = series(CL, 104.0, OV, 51);
const PRE = PRICE.map((c, i) => i === 13 ? [101.0, 101.1, 99.25, 99.35] : c);
const ZR = { top: 100.6, bot: 100.05 }, LO = 98.6, HI = 104.0, WIN = 17;
// stop orders clustered just under the zone / round number (positions are illustrative)
const STOPS = Array.from({ length: 14 }, (_, k) => [7.4 + (k % 7) * 1.3 + (Math.floor(k / 7) ? 0.65 : 0), 99.82 - Math.floor(k / 7) * 0.4]);
