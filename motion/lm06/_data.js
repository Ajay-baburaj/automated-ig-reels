// ------------------------------------------------------------------ data (illustrative)
// Long from a retest of a flipped zone (100.6-101.4). A dip wicks through the level line (A) but not below the zone + buffer (B).
const PRICE = series([102.8, 103.4, 102.6, 101.9, 102.5, 103.0, 102.6, 101.9, 101.3, 102.4, 103.3, 104.1, 104.6], 102.2,
  { 3: { l: 101.5 }, 7: { l: 101.6 }, 8: { o: 101.9, h: 102.0, l: 100.45 } }, 41);
const GAP = series([103.6, 102.8, 102.1, 101.4, 100.9, 98.6], 104.2, { 5: { o: 99.1, h: 99.4, l: 98.1 } }, 43);
const ZR = { top: 101.4, bot: 100.6 }, SLA = 101.0, SLB = 100.0, LO = 99.3, HI = 105.2, WIN = 13;
