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
// ------------------------------------------------------------------ Indicators Masterclass Part 8: Supertrend
const T = {
  g: WT(1), tr: WT(3), mind: WT(5),
  s2: WT(8) - 0.2, atr: WT(9), below: WT(20), above: WT(22),
  s3: WT(23) - 0.2, work: WT(27), trail: WT(31),
  s4: WT(34) - 0.2, f: [WT(37), WT(38), WT(39), WT(40)], loss: WT(45),
  s5: WT(46) - 0.2, check: WT(49), guar: WT(55),
  s6: WT(57) - 0.2, side: WT(60), red: WT(63),
  end: WT(66) - 0.2,
};
function lohi(d, a, b, st) { const s = d.slice(a, b); return [Math.min(...s.map((c) => c[2]), ...st.val.slice(a, b)) - 0.6, Math.max(...s.map((c) => c[1]), ...st.val.slice(a, b)) + 0.6]; }
function stChart(ctx, d, st, vis, win = WIN) {
  fill(ctx, C.bg); drawGrid(ctx);
  const a = Math.max(12, Math.ceil(vis) - win), b = Math.min(d.length, Math.ceil(vis));
  const [lo, hi] = lohi(d, a, b, st);
  const r = chart(ctx, d, vis, { lo, hi, win, lead: 1 });
  for (let i = Math.max(a, 1); i < Math.min(vis, d.length); i++) {
    if (st.dir[i] !== st.dir[i - 1]) continue;
    ctx.strokeStyle = st.dir[i] ? C.green : C.red; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(r.px(i - 1), r.py(st.val[i - 1])); ctx.lineTo(r.px(i), r.py(st.val[i])); ctx.stroke();
  }
  return r;
}
// ---------------------------------------------------------------- hook: Supertrend turned green. Trade?
function sceneHook(ctx, t) {
  const r = stChart(ctx, RNG, SR, FG + 1);
  ringAt(ctx, r.px(FG), r.py(SR.val[FG]), t, T.g, C.green);
  pillAt(ctx, 'GREEN', r.px(FG) - 20, r.py(SR.val[FG]) + 60, C.green, pop(t, T.g), 34, C.bg, 'right');
  pillAt(ctx, 'TRADE?', W / 2, 1310, C.card, pop(t, T.tr), 46, C.acc, 'center');
  stack(ctx, t, -1, 'Supertrend green ആയി.', 'Trade എടുക്കണോ?');
}
// ---------------------------------------------------------------- an ATR-based line
function sceneDef(ctx, t) {
  const r = stChart(ctx, TRD, STT, 70);
  const i = 62, ka = E.outCubic(prog(t, T.atr - 0.2, T.atr + 0.5));
  if (ka > 0) {
    const mid = (TRD[i][1] + TRD[i][2]) / 2;
    arrowV(ctx, r.px(i) + 34, r.py(mid), r.py(STT.val[i]), C.acc, ka, 7);
    pillAt(ctx, '3 x ATR', r.px(i) + 10, (r.py(mid) + r.py(STT.val[i])) / 2, C.acc, pop(t, T.atr + 0.2), 32, C.bg, 'right');
  }
  pillAt(ctx, 'Price-ന് താഴെ = GREEN', 70, 690, C.green, pop(t, T.below), 32, C.bg, 'left');
  pillAt(ctx, 'മുകളിൽ = RED', 70, 760, C.red, pop(t, T.above), 32, C.fg, 'left');
  stack(ctx, t, T.s2 + 0.1, 'Supertrend =', 'ATR വെച്ചുള്ള line', C.green);
}
// ---------------------------------------------------------------- works in a clean trend: a trailing stop
function sceneTrend(ctx, t) {
  const vis = 40 + 30 * E.inOutSine(prog(t, T.s3 + 0.2, T.trail));
  const r = stChart(ctx, TRD, STT, vis);
  const e = Math.min(Math.floor(vis) - 1, 69);
  ringAt(ctx, r.px(e), r.py(STT.val[e]), t, T.trail, C.green);
  pillAt(ctx, 'Trailing stop', r.px(e) - 20, r.py(STT.val[e]) + 64, C.green, pop(t, T.trail), 34, C.bg, 'right');
  stack(ctx, t, T.s3 + 0.1, 'Clean trend-ൽ', 'നന്നായി work ചെയ്യും', C.green);
}
// ---------------------------------------------------------------- sideways: flip after flip
function sceneSide(ctx, t) {
  const r = stChart(ctx, RNG, SR, 100, 50);
  FLIPS.filter((i) => i >= 50).slice(0, 4).forEach((i, j) => {
    const k = pop(t, T.f[j]); if (k <= 0) return;
    const col = SR.dir[i] ? C.green : C.red;
    ringAt(ctx, r.px(i), r.py(SR.val[i]), t, T.f[j], col);
    pillAt(ctx, SR.dir[i] ? 'GREEN' : 'RED', r.px(i), Math.min(1215, r.py(SR.val[i]) + (SR.dir[i] ? 55 : -60)), col, k, 28, SR.dir[i] ? C.bg : C.fg, 'center');
  });
  bigPill(ctx, 'ഓരോ flip = ചെറിയ loss', W / 2, 1295, pop(t, T.loss), C.red, C.fg, 44, -0.02);
  stack(ctx, t, T.s4 + 0.1, 'Sideways market-ൽ', 'green, red, green, red', C.red);
}
// ---------------------------------------------------------------- check the trend first; no guarantee
function sceneCheck(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  [[T.check, 'Trend ഉണ്ടോ?', 'ആദ്യം ഇത് നോക്കൂ', true, 720], [T.guar, 'Guarantee', 'Supertrend-ന് ഇല്ല', false, 980]].forEach(([t0, a, b, good, y0]) => {
    const k = clamp(SPR(t, t0 - 0.5, SPRING.snappy)); if (k <= 0) return;
    const y = y0 + (1 - k) * 40, col = good ? C.green : C.red;
    withAlpha(ctx, k, () => {
      rrect(ctx, 80, y, W - 160, 200, 28); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = pop(t, t0) > 0.5 ? col : C.dim; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, a, 140, y + 88, font(56, 900, DISPLAY), C.fg, 'left');
      text(ctx, b, 140, y + 146, font(36, 700, UI), C.muted, 'left');
    });
    badge(ctx, W - 180, y + 100, 52, pop(t, t0), col, (c) => (good ? checkMark(c, 0, 0, 50, 1, C.bg) : crossMark(c, 0, 0, 42, 1, C.fg)));
  });
  stack(ctx, t, T.s5 + 0.1, 'ആദ്യം market', 'trend-ൽ ആണോ?');
}
// ---------------------------------------------------------------- answer: it was sideways, green turned red fast
function sceneAns(ctx, t) {
  const vis = FG + 1 + (FR + 2 - FG - 1) * E.inOutSine(prog(t, T.s6 + 0.3, T.red - 0.1));
  const r = stChart(ctx, RNG, SR, vis);
  dot(ctx, r.px(FG), r.py(SR.val[FG]), 11, C.green);
  if (vis > FR + 0.5) { ringAt(ctx, r.px(FR), r.py(SR.val[FR]), t, T.red, C.red); pillAt(ctx, 'പെട്ടെന്ന് RED', r.px(FR) - 20, r.py(SR.val[FR]) - 60, C.red, pop(t, T.red), 32, C.fg, 'right'); }
  okPill(ctx, 'SIDEWAYS ആയിരുന്നു', W / 2, 1310, pop(t, T.side), C.card);
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Market sideways', C.red);
}
// teaser: candle ranges (ATR)
function teaser(ctx, x0, y0, w, h, t) {
  const d = gen(24, (i) => 100 + 0.15 * i + 0.8 * Math.sin(i * 0.9), 19), m = miniCandles(ctx, d, x0, y0, w, h, 97.5, 105);
  const p = E.inOutCubic(prog(t, WT(74), WT(74) + 1));
  d.forEach((c, i) => { if (i / 24 > p) return; ctx.strokeStyle = withA(C.acc, 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m.px(i) + 12, m.py(c[1])); ctx.lineTo(m.px(i) + 12, m.py(c[2])); ctx.stroke(); });
}
const END = { series: 'INDICATORS MASTERCLASS', part: 8, cut: T.end, tQ: WT(66), tC: WT(72), tTeaser: WT(74), tStamp: WT(75), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Supertrend-ന്റെ ഏത് setting', 'നിങ്ങൾ ഉപയോഗിക്കുന്നു?'], teaserTitle: 'ATR: SL buffer എത്ര?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneDef], [T.s3, sceneTrend], [T.s4, sceneSide], [T.s5, sceneCheck], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.g, 'green', 'bell', { pitch: 'E6' }); h(T.tr, 'trade?', 'pop', { pitch: 'G5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'def', 'whoosh', { len: 0.4 }); h(T.atr, 'atr', 'riser'); h(T.below, 'below', 'pop', { pitch: 'G5' }); h(T.above, 'above', 'pop', { pitch: 'C5' });
  h(T.s3, 'trend', 'whoosh', { len: 0.4 }); h(T.trail, 'trailing', 'pop', { pitch: 'E5' });
  h(T.s4, 'side', 'whoosh', { len: 0.4 }); T.f.forEach((x, j) => h(x, 'flip ' + j, 'pop', { pitch: j % 2 ? 'C5' : 'G5' })); h(T.loss, 'loss', 'impact');
  h(T.s5, 'check', 'whoosh', { len: 0.4 }); h(T.check, 'check', 'bell', { pitch: 'E6' }); h(T.guar, 'no guarantee', 'thud');
  h(T.s6, 'answer', 'riser'); h(T.side, 'sideways', 'tick'); h(T.red, 'red', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(72), 'comment', 'boing'); h(WT(74), 'teaser', 'riser'); h(WT(75), 'PART 9', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
