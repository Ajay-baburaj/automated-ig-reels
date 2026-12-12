// ------------------------------------------------------------------ data (illustrative, generated)
function ema(d, n) { const k = 2 / (n + 1); const out = []; d.forEach((c, i) => out.push(i ? c[3] * k + out[i - 1] * (1 - k) : c[3])); return out; }
const gen = (n, f, seed) => series(Array.from({ length: n }, (_, i) => f(i)), f(0) - 0.3, {}, seed);
function crosses(a, b, from) { const r = []; for (let i = Math.max(1, from); i < a.length; i++) { const s0 = a[i - 1] - b[i - 1], s1 = a[i] - b[i]; if (s0 <= 0 && s1 > 0) r.push([1, i]); if (s0 >= 0 && s1 < 0) r.push([-1, i]); } return r; }
// sideways range: the hook freezes on an up-cross, the answer shows it failing
const PRICE = gen(118, (i) => 100 + 2.6 * Math.sin(i * 0.33) + 0.8 * Math.sin(i * 1.7) + 0.4 * Math.sin(i * 0.07), 81);
const F20 = ema(PRICE, 20), S50 = ema(PRICE, 50), XR = crosses(F20, S50, 55);
const XUP = 98, XDN = 109, RWIN = 45;
const RLO = 95.2, RHI = 104.8;
// V-shaped move: the up-cross arrives well after the low
const VD = gen(110, (i) => (i < 70 ? 112 - 0.2 * i : 98 + 0.42 * (i - 70)) + 0.9 * Math.sin(i * 0.9) + 0.5 * Math.sin(i * 2.1), 23);
const VF = ema(VD, 20), VS = ema(VD, 50), VX = 88, VLOW = 68, VWIN = 50;
const VLO = Math.min(...VD.slice(60).map((c) => c[2])) - 1, VHI = Math.max(...VD.slice(60).map((c) => c[1])) + 1.5;
