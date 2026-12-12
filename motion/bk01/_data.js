// ------------------------------------------------------------------ data (illustrative)
// Price drifts down to a level at ₹100. Candle 10 wicks to 99.8, taking out stops placed exactly on the line, then price flies.
const CL = [104.6, 103.8, 104.2, 103.1, 102.5, 102.9, 101.8, 101.2, 101.6, 100.9, 100.75, 102.0, 103.2, 104.1, 105.0, 105.8];
const OV = { 7: { l: 100.35 }, 9: { l: 100.25 }, 10: { o: 100.9, h: 101.0, l: 99.5 } };
const PRICE = series(CL, 105.0, OV, 17);
const LO = 98.2, HI = 106.6, WIN = 16, LV = 100.0, ZB = { top: 100.6, bot: 99.4 }, NEW_SL = 98.85;
// stops everyone puts right on the line (illustrative)
const TAGS = Array.from({ length: 9 }, (_, k) => [3.2 + k * 1.5, LV + (k % 2 ? -0.16 : 0.16)]);
