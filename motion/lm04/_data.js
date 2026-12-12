// ------------------------------------------------------------------ data (illustrative stock, not an index)
// Two breakouts above the same kind of resistance zone (~100.6-101.3): A on a volume spike, B on thin volume.
const BASE = [98.4, 99.3, 100.4, 99.6, 98.9, 99.8, 100.7, 99.9, 99.4, 100.3];
const PA = series([...BASE, 102.9, 103.4, 103.9, 104.2], 97.8, { 2: { h: 101.2 }, 6: { h: 101.3 }, 10: { o: 100.4, h: 103.1 } }, 21);
const PB = series([...BASE, 102.1, 102.3, 102.0, 102.4], 97.8, { 2: { h: 101.2 }, 6: { h: 101.3 }, 10: { o: 100.4, h: 102.4 } }, 22);
const VA = [4, 3, 5, 4, 3, 4, 5, 3, 3, 4, 13, 8, 6, 5];
const VB = [5, 4, 5, 4, 5, 4, 5, 4, 4, 5, 4.4, 3.6, 3.2, 3.0];
const ZR = { top: 101.3, bot: 100.6 };
const PRICE = PA;
