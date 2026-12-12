// ------------------------------------------------------------------ data (illustrative)
// Main chart: a steady uptrend with pullbacks. Lag chart: a rise, a top, a fall (the EMA turns later than price).
const CL = [100, 100.8, 101.5, 101.1, 102.2, 103, 102.6, 103.8, 104.5, 104, 103.2, 102.5, 103.1, 104.2, 105, 105.8, 105.3, 106.4,
  107.2, 106.6, 105.8, 106.5, 107.6, 108.4, 108, 109.1, 109.8, 109.3];
const PRICE = series(CL, 99.6, {}, 211);
const LO = 98.2, HI = 111.2, WIN = 30;
const LAGD = series([100, 101, 102.1, 103, 104.2, 105, 105.9, 106.5, 106.8, 106.4, 105.6, 104.6, 103.5, 102.6, 101.6, 100.8, 100.1,
  99.5, 98.8, 98.2], 99.4, { 8: { h: 107.4 } }, 57);
const LLO = 96.8, LHI = 108.6, LWIN = 22;

// indicator maths on the illustrative data
function ema(d, n) { const k = 2 / (n + 1); const out = []; d.forEach((c, i) => out.push(i ? c[3] * k + out[i - 1] * (1 - k) : c[3])); return out; }
function bands(d, n, m) {
  const up = [], dn = [];
  d.forEach((_, i) => {
    const s = d.slice(Math.max(0, i - n + 1), i + 1).map((c) => c[3]);
    const mu = s.reduce((a, b) => a + b, 0) / s.length, sd = Math.sqrt(s.reduce((a, b) => a + (b - mu) ** 2, 0) / s.length);
    up.push(mu + m * Math.max(sd, 0.4)); dn.push(mu - m * Math.max(sd, 0.4));
  });
  return [up, dn];
}
function supertrend(d, n, m) {
  const tr = d.map((c, i) => Math.max(c[1] - c[2], i ? Math.abs(c[1] - d[i - 1][3]) : 0, i ? Math.abs(c[2] - d[i - 1][3]) : 0));
  let fu = 0, fl = 0, up = true; const val = [], dir = [];
  d.forEach((c, i) => {
    const atr = tr.slice(Math.max(0, i - n + 1), i + 1).reduce((a, b) => a + b, 0) / Math.min(n, i + 1);
    const mid = (c[1] + c[2]) / 2, bu = mid + m * atr, bl = mid - m * atr;
    if (i === 0) { fu = bu; fl = bl; } else {
      fu = (bu < fu || d[i - 1][3] > fu) ? bu : fu;
      fl = (bl > fl || d[i - 1][3] < fl) ? bl : fl;
      if (up && c[3] < fl) up = false; else if (!up && c[3] > fu) up = true;
    }
    val.push(up ? fl : fu); dir.push(up);
  });
  return { val, dir };
}
const E9 = ema(PRICE, 5), E21 = ema(PRICE, 12), BB = bands(PRICE, 8, 1.6), ST = supertrend(PRICE, 5, 1.4);
const LE = ema(LAGD, 6);
const LTOP = LAGD.reduce((b, c, i) => (c[3] > LAGD[b][3] ? i : b), 0), LETOP = LE.reduce((b, v, i) => (v > LE[b] ? i : b), 0);
