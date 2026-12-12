// ------------------------------------------------------------------ shared helpers (indicators series)
const BLUE = '#64B5F6', PURPLE = '#BA68C8';
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function swap(ctx, t, ta, A, tb, B) {
  withAlpha(ctx, 1 - prog(t, tb - 0.3, tb - 0.05), () => stack(ctx, t, ta, A[0], A[1], A[2] || C.acc));
  if (t >= tb - 0.05) stack(ctx, t, tb, B[0], B[1], B[2] || C.acc);
}
function bigPill(ctx, s, x, y, k, col, txt, size = 56, rot = 0) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const f = font(size, 900, DISPLAY), w = textW(ctx, s, f) + 80;
  rrect(ctx, -w / 2, -size * 0.8, w, size * 1.6, 22); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, s, 0, size * 0.36, f, txt, 'center'); ctx.restore();
}
function pline(ctx, px, py, vals, to, col, w = 6, a = 1, from = 0) {
  if (to <= from || a <= 0) return;
  withAlpha(ctx, a, () => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(px(from), py(vals[from]));
    const n = Math.min(vals.length - 1, Math.floor(to));
    for (let i = from + 1; i <= n; i++) ctx.lineTo(px(i), py(vals[i]));
    const f = to - n; if (f > 0 && n + 1 < vals.length) ctx.lineTo(lerp(px(n), px(n + 1), f), py(lerp(vals[n], vals[n + 1], f)));
    ctx.stroke(); ctx.restore();
  });
}
const pop = (t, t0) => clamp(SPR(t, t0, SPRING.bouncy));
function okPill(ctx, s, x, y, k, col, good = true) {   // pill with a check / cross badge on its left
  pillAt(ctx, s, x + 24, y, col, k, 40, col === C.card || !good ? C.fg : C.bg, 'center');
  badge(ctx, x + 24 - textW(ctx, s, font(40, 800, DISPLAY)) / 2 - 54, y - 2, 28, k, good ? C.green : C.red,
    (c) => (good ? checkMark(c, 0, 0, 26, 1, C.bg) : crossMark(c, 0, 0, 22, 1, C.fg)));
}
// ------------------------------------------------------------------ indicator maths (on hand-built illustrative candles)
function gen(n, f, seed) { return series(Array.from({ length: n }, (_, i) => f(i)), f(0) - 0.3, {}, seed); }
function ema(d, n) { const k = 2 / (n + 1); const out = []; d.forEach((c, i) => out.push(i ? c[3] * k + out[i - 1] * (1 - k) : c[3])); return out; }
function rsi(d, n = 14) {
  let ag = 0, al = 0; const out = [50];
  for (let i = 1; i < d.length; i++) {
    const ch = d[i][3] - d[i - 1][3], g = Math.max(ch, 0), l = Math.max(-ch, 0);
    if (i <= n) { ag += g / n; al += l / n; } else { ag = (ag * (n - 1) + g) / n; al = (al * (n - 1) + l) / n; }
    out.push(al === 0 ? 100 : 100 - 100 / (1 + ag / al));
  }
  return out;
}
function trs(d) { return d.map((c, i) => Math.max(c[1] - c[2], i ? Math.abs(c[1] - d[i - 1][3]) : 0, i ? Math.abs(c[2] - d[i - 1][3]) : 0)); }
function atr(d, n = 14) { const tr = trs(d); let a = tr[0]; return tr.map((v, i) => (a = i ? (a * (n - 1) + v) / n : v)); }
function supertrend(d, n = 10, m = 3) {
  const A = atr(d, n); let fu = 0, fl = 0, up = true; const val = [], dir = [];
  d.forEach((c, i) => {
    const mid = (c[1] + c[2]) / 2, bu = mid + m * A[i], bl = mid - m * A[i];
    if (i === 0) { fu = bu; fl = bl; } else {
      fu = (bu < fu || d[i - 1][3] > fu) ? bu : fu; fl = (bl > fl || d[i - 1][3] < fl) ? bl : fl;
      if (up && c[3] < fl) up = false; else if (!up && c[3] > fu) up = true;
    }
    val.push(up ? fl : fu); dir.push(up);
  });
  return { val, dir };
}
function vwap(d, vol, day = d.length) {   // resets every `day` candles
  let pv = 0, v = 0; return d.map((c, i) => { if (i % day === 0) { pv = 0; v = 0; } const tp = (c[1] + c[2] + c[3]) / 3; pv += tp * vol[i]; v += vol[i]; return pv / v; });
}
function withCH(y0, y1, fn) { const a = CH.y0, b = CH.y1; CH.y0 = y0; CH.y1 = y1; try { return fn(); } finally { CH.y0 = a; CH.y1 = b; } }
// a value series in its own panel (e.g. RSI): returns py for that panel
function panel(ctx, px, vals, from, to, y0, y1, lo, hi, col, w = 5, a = 1) {
  const py = (v) => y1 - (v - lo) / (hi - lo) * (y1 - y0);
  pline(ctx, px, py, vals, to, col, w, a, from);
  return py;
}
function zoneAlong(ctx, px, py, vals, from, to, half, col, a) {   // a band that follows a moving line
  if (a <= 0 || to <= from) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.beginPath();
  const n = Math.min(vals.length - 1, Math.floor(to));
  for (let i = from; i <= n; i++) ctx.lineTo(px(i), py(vals[i] + half));
  for (let i = n; i >= from; i--) ctx.lineTo(px(i), py(vals[i] - half));
  ctx.closePath(); ctx.fillStyle = withA(col, 0.22); ctx.fill(); ctx.restore();
}
// ------------------------------------------------------------------ Indicators Masterclass Part 5: VWAP
const T = {
  b: WT(5), s: WT(7), mind: WT(9),
  s2: WT(12) - 0.2, line: WT(14), sw2: WT(18), heavy: WT(22),
  s3: WT(26) - 0.2, reset: WT(30), only: WT(32),
  s4: WT(34) - 0.2, above: WT(36), below: WT(41),
  s5: WT(44) - 0.2, idx: WT(46), fut: WT(50),
  s6: WT(53) - 0.2, ans: WT(54), rej: WT(58),
  end: WT(61) - 0.2,
};
const PY0 = 640, PY1 = 1070, VY0 = 1110, VY1 = 1250;
function volBars(ctx, r, data, vol, vis, k = 1, hi = null) {
  const vm = Math.max(...vol);
  for (let i = 0; i < Math.min(vis, data.length); i++) {
    const x = r.px(i); if (x < -r.step || x > W + r.step) continue;
    const h = (VY1 - VY0) * vol[i] / vm * k * E.outCubic(clamp(vis - i)), up = data[i][3] >= data[i][0];
    ctx.fillStyle = hi && hi(i) ? C.acc : withA(up ? C.green : C.red, 0.55);
    ctx.fillRect(x - r.step * 0.3, VY1 - h, r.step * 0.6, h);
  }
}
function day(ctx, vis, aV = 1, aVol = 1, hi = null) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = withCH(PY0, PY1, () => chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: N, lead: 1 }));
  r.py = (p) => PY1 - (p - LO) / (HI - LO) * (PY1 - PY0);
  if (aVol > 0) withAlpha(ctx, aVol, () => volBars(ctx, r, PRICE, VOL, vis, 1, hi));
  pline(ctx, r.px, r.py, VW, aV >= 1 ? Math.min(vis, N) - 1 : (Math.min(vis, N) - 1) * aV, PURPLE, 7, aV > 0 ? 1 : 0);
  return r;
}
// ---------------------------------------------------------------- hook: who is in control right now?
function sceneHook(ctx, t) {
  const r = day(ctx, RJ + 1);
  pillAt(ctx, 'VWAP', 70, 690, C.card, 1, 32, PURPLE, 'left');
  pillAt(ctx, 'BUYERS?', W / 2 - 170, 1310, C.green, pop(t, T.b), 42, C.bg, 'center');
  pillAt(ctx, 'SELLERS?', W / 2 + 170, 1310, C.red, pop(t, T.s), 42, C.fg, 'center');
  stack(ctx, t, -1, 'Intraday-ൽ control', 'ആരുടെ കൈയിൽ?');
}
// ---------------------------------------------------------------- what VWAP is
function sceneDef(ctx, t) {
  const p = E.inOutCubic(prog(t, T.line - 0.2, T.line + 1.2));
  const hiV = (i) => t > T.heavy - 0.1 && VOL[i] > 1.9;
  const r = day(ctx, N, p, 1, hiV);
  pillAt(ctx, 'Volume കൂടിയ candles = കൂടുതൽ weight', W / 2, 1310, C.acc, pop(t, T.heavy), 32, C.bg, 'center');
  swap(ctx, t, T.s2 + 0.1, ['VWAP =', 'Volume Weighted Average Price', PURPLE], T.sw2, ['ഇന്നത്തെ', 'average price', PURPLE]);
}
// ---------------------------------------------------------------- resets every morning
function sceneReset(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const vis = 40 + 40 * E.inOutSine(prog(t, T.s3 + 0.2, T.reset + 0.2));
  const lo = 97.6, hi = 104;
  const r = withCH(PY0, 1250, () => chart(ctx, D2, vis, { lo, hi, win: 80, lead: 1 }));
  const py = (p) => 1250 - (p - lo) / (hi - lo) * (1250 - PY0);
  pline(ctx, r.px, py, VWD, Math.min(vis, 40) - 1, PURPLE, 6);
  if (vis > 40.5) { pline(ctx, r.px, py, VWD, vis - 1, PURPLE, 6, 1, 40); }
  const kd = E.outCubic(prog(t, T.reset - 0.3, T.reset + 0.2));
  if (kd > 0) { const x = (r.px(39) + r.px(40)) / 2; withAlpha(ctx, kd, () => { ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(x, PY0 - 20); ctx.lineTo(x, 1260); ctx.stroke(); ctx.setLineDash([]); }); }
  pillAt(ctx, 'Day 1', 70, 690, C.card, 1, 30, C.muted, 'left');
  pillAt(ctx, 'Day 2: RESET', (r.px(39) + r.px(40)) / 2 + 20, 690, PURPLE, pop(t, T.reset), 30, C.fg, 'left');
  pillAt(ctx, 'Intraday മാത്രം', W / 2, 1310, C.card, pop(t, T.only), 38, C.fg, 'center');
  stack(ctx, t, T.s3 + 0.1, 'എല്ലാ ദിവസവും', 'രാവിലെ reset', PURPLE);
}
// ---------------------------------------------------------------- above = buyers ahead, below = sellers ahead
function sceneSides(ctx, t) {
  const r = day(ctx, N, 1, 0.35);
  const ka = E.outCubic(prog(t, T.above - 0.3, T.above + 0.3)), kb = E.outCubic(prog(t, T.below - 0.3, T.below + 0.3));
  const shade = (k, col, up) => {
    if (k <= 0) return;
    ctx.save(); ctx.beginPath();
    for (let i = 0; i < N; i++) ctx.lineTo(r.px(i), r.py(VW[i]));
    ctx.lineTo(r.px(N - 1), up ? PY0 - 20 : PY1 + 10); ctx.lineTo(r.px(0), up ? PY0 - 20 : PY1 + 10); ctx.closePath();
    ctx.fillStyle = withA(col, 0.14 * k); ctx.fill(); ctx.restore();
  };
  shade(ka, C.green, true); shade(kb, C.red, false);
  pillAt(ctx, 'മുകളിൽ: buyers-ന് മുൻതൂക്കം', 70, 690, C.green, pop(t, T.above), 32, C.bg, 'left');
  pillAt(ctx, 'താഴെ: sellers-ന് മുൻതൂക്കം', 70, 1310, C.red, pop(t, T.below), 32, C.fg, 'left');
  stack(ctx, t, T.s4 + 0.1, 'Price vs VWAP', 'ഇതുവരെ ആര് മുന്നിൽ?', PURPLE);
}
// ---------------------------------------------------------------- an index has no volume of its own
function sceneIndex(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  [[T.idx, 'Index', 'സ്വന്തമായി volume ഇല്ല', false, 720], [T.fut, 'Futures VWAP', 'Traders നോക്കുന്നത്', true, 980]].forEach(([t0, a, b, good, y0]) => {
    const k = clamp(SPR(t, t0 - 0.5, SPRING.snappy)); if (k <= 0) return;
    const y = y0 + (1 - k) * 40, col = good ? C.green : C.red;
    withAlpha(ctx, k, () => {
      rrect(ctx, 80, y, W - 160, 200, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = pop(t, t0) > 0.5 ? col : C.dim; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, a, 140, y + 88, font(56, 900, DISPLAY), C.fg, 'left');
      text(ctx, b, 140, y + 146, font(36, 700, UI), C.muted, 'left');
    });
    badge(ctx, W - 180, y + 100, 52, pop(t, t0), col, (c) => (good ? checkMark(c, 0, 0, 50, 1, C.bg) : crossMark(c, 0, 0, 42, 1, C.fg)));
  });
  stack(ctx, t, T.s5 + 0.1, 'Index-ൽ VWAP?', 'Futures നോക്കൂ', PURPLE);
}
// ---------------------------------------------------------------- answer: sellers, rejected at VWAP
function sceneAns(ctx, t) {
  const vis = RJ + 1 + (N - RJ - 1) * E.inOutSine(prog(t, T.s6 + 0.3, T.rej + 0.4));
  const r = day(ctx, vis);
  pillAt(ctx, 'VWAP', 70, 690, C.card, 1, 32, PURPLE, 'left');
  ringAt(ctx, r.px(RJ), r.py(PRICE[RJ][1]), t, T.rej, C.red);
  pillAt(ctx, 'REJECT', r.px(RJ), r.py(PRICE[RJ][1]) - 70, C.red, pop(t, T.rej), 32, C.fg, 'center');
  okPill(ctx, 'SELLERS', W / 2, 1310, pop(t, T.ans), C.red);
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Sellers', C.red);
}
// teaser: an RSI meter
function teaser(ctx, x0, y0, w, h, t) {
  const p = E.inOutCubic(prog(t, WT(68), WT(68) + 1));
  ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
  [0.3, 0.7].forEach((v) => { ctx.beginPath(); ctx.moveTo(x0, y0 + h * v); ctx.lineTo(x0 + w, y0 + h * v); ctx.stroke(); }); ctx.setLineDash([]);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w * p, h); ctx.clip(); ctx.strokeStyle = PURPLE; ctx.lineWidth = 6; ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const u = i / 60; ctx.lineTo(x0 + u * w, y0 + h * (0.6 - 0.45 * u - 0.1 * Math.sin(u * 14))); } ctx.stroke(); ctx.restore();
  withAlpha(ctx, p, () => text(ctx, '75?', x0 + w - 10, y0 + 30, font(40, 900, DISPLAY), C.acc, 'right'));
}
const END = { series: 'INDICATORS MASTERCLASS', part: 5, cut: T.end, tQ: WT(61), tC: WT(66), tTeaser: WT(68), tStamp: WT(69), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ intraday-ൽ VWAP', 'ഉപയോഗിക്കാറുണ്ടോ, എങ്ങനെ?'], teaserTitle: 'RSI 75: sell ചെയ്യണോ?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneDef], [T.s3, sceneReset], [T.s4, sceneSides], [T.s5, sceneIndex], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.b, 'buyers?', 'pop', { pitch: 'C5' });
  h(T.s, 'sellers?', 'pop', { pitch: 'E5' });
  h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'def', 'whoosh', { len: 0.4 });
  h(T.line, 'line', 'riser');
  h(T.heavy, 'heavy', 'tick');
  h(T.s3, 'reset', 'whoosh', { len: 0.4 });
  h(T.reset, 'RESET', 'thud');
  h(T.s4, 'sides', 'whoosh', { len: 0.4 });
  h(T.above, 'above', 'pop', { pitch: 'G5' });
  h(T.below, 'below', 'pop', { pitch: 'C5' });
  h(T.s5, 'index', 'whoosh', { len: 0.4 });
  h(T.idx, 'no volume', 'thud');
  h(T.fut, 'futures', 'bell', { pitch: 'E6' });
  h(T.s6, 'answer', 'riser');
  h(T.ans, 'SELLERS', 'impact');
  h(T.rej, 'reject', 'pop', { pitch: 'C5' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(66), 'comment', 'boing');
  h(WT(68), 'teaser', 'riser');
  h(WT(69), 'PART 6', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
