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
// ------------------------------------------------------------------ Levels + Indicators helpers
const PY0 = 640, PY1 = 985, RY0 = 1030, RY1 = 1250;
function pwl(K, i) { for (let k = 1; k < K.length; k++) if (i <= K[k][0]) return lerp(K[k - 1][1], K[k][1], (i - K[k - 1][0]) / (K[k][0] - K[k - 1][0])); return K[K.length - 1][1]; }
function twoPanel(ctx, data, vis, lo, hi, win, lower) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = withCH(PY0, PY1, () => chart(ctx, data, vis, { lo, hi, win, lead: 1 }));
  r.py = (p) => PY1 - (p - lo) / (hi - lo) * (PY1 - PY0);
  rrect(ctx, 40, RY0 - 14, W - 80, RY1 - RY0 + 28, 18); ctx.fillStyle = withA(C.card, 0.9); ctx.fill();
  const n = Math.min(Math.ceil(vis), data.length);
  if (lower.kind === 'rsi') {
    const ry = (v) => RY1 - (v - 10) / 90 * (RY1 - RY0); r.ry = ry;
    withAlpha(ctx, 0.6, () => { ctx.strokeStyle = C.muted; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(50, ry(50)); ctx.lineTo(W - 50, ry(50)); ctx.stroke(); ctx.setLineDash([]); });
    text(ctx, '50', W - 60, ry(50) - 10, font(24, 800, UI), C.muted, 'right');
    pline(ctx, r.px, ry, lower.vals, Math.min(vis, data.length) - 1, PURPLE, 6, 1, 14);
    text(ctx, 'RSI 14', 60, RY0 + 26, font(28, 800, UI), PURPLE, 'left');
  } else {
    const mx = Math.max(...lower.vals), vy = (v) => RY1 - 6 - v / mx * (RY1 - RY0 - 60); r.vy = vy;
    for (let i = 0; i < n; i++) {
      const g = E.outCubic(clamp(vis - i)), c = (lower.hl && lower.hl(i)) || withA(C.muted, 0.55), y = vy(lower.vals[i] * g);
      ctx.fillStyle = c; ctx.fillRect(r.px(i) - r.step * 0.3, y, r.step * 0.6, RY1 - 6 - y);
    }
    if (lower.avg) withAlpha(ctx, 0.9, () => { ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(50, vy(lower.avg)); ctx.lineTo(W - 50, vy(lower.avg)); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, 'Average', W - 60, vy(lower.avg) - 10, font(24, 800, UI), C.fg, 'right'); });
    text(ctx, 'Volume', 60, RY0 + 26, font(28, 800, UI), C.acc, 'left');
  }
  return r;
}
function seg(ctx, pts, col, p, w = 6) {
  if (p <= 0) return; const n = pts.length - 1, e = p * n;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let k = 1; k <= n; k++) { if (k <= e) ctx.lineTo(...pts[k]); else { const f = e - (k - 1); if (f > 0) ctx.lineTo(lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f)); break; } }
  ctx.stroke(); ctx.restore();
  pts.forEach(([x, y], k) => { if (k <= e + 0.01) dot(ctx, x, y, 9, col); });
}
function heads(ctx, t, list) {   // successive two-line headlines: [[t0, l1, l2, col], ...]
  let k = 0; for (let j = 0; j < list.length; j++) if (t >= list[j][0] - 0.05) k = j;
  const [t0, a, b, c] = list[k]; stack(ctx, t, t0, a, b, c || C.acc);
}
function slLine(ctx, r, y, col, label, k, right = true) {
  if (k <= 0) return; hline(ctx, r.py(y), col, 5, 1, k, [18, 12]);
  pillAt(ctx, label, right ? W - 70 : 70, r.py(y) + 40, col, k, 30, col === C.green ? C.bg : C.fg, right ? 'right' : 'left');
}
function lineTeaser(ctx, x0, y0, w, h, t, t0, n = 6) {
  const p = prog(t, t0, t0 + 1);
  for (let j = 0; j < n; j++) { if (j / n > p) break; const y = y0 + 20 + j * (h - 30) / n; dot(ctx, x0 + 20, y, 8, C.acc); ctx.fillStyle = withA(C.fg, 0.35); ctx.fillRect(x0 + 40, y - 7, w * (0.45 + 0.35 * M.hash01(j, 4)), 14); }
}
// ------------------------------------------------------------------ Levels + Indicators Part 2: pullback to support + 20 EMA
const T = {
  q: WT(5), mind: WT(6),
  s2: WT(9) - 0.2, ema: WT(13), up: WT(16),
  s3: WT(17) - 0.2, zone: WT(20), emaz: WT(23), good: WT(26),
  s4: WT(27) - 0.2, wait: WT(29), close: WT(31),
  s5: WT(34) - 0.2, sl: WT(36), atr: WT(39),
  s6: WT(42) - 0.2, no: WT(43), yes: WT(45), entry: WT(49),
  end: WT(50) - 0.2,
};
function main(ctx, vis, eTo = 1, aZ = 0) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  if (aZ > 0) { band(ctx, r.py, Z.top, Z.bot, C.green, aZ); withAlpha(ctx, aZ, () => pillAt(ctx, 'Support zone', 70, r.py(Z.bot) + 44, C.green, 1, 30, C.bg, 'left')); }
  pline(ctx, r.px, r.py, E20, 14 + (Math.min(vis, N) - 1 - 14) * eTo, C.acc, 7, eTo > 0 ? 1 : 0, 14);
  return r;
}
// ---------------------------------------------------------------- hook: a pullback in an uptrend, buy here?
function sceneHook(ctx, t) {
  const r = main(ctx, PB + 1, 0);
  chipL(ctx, '?', r.px(PB), r.py(PRICE[PB][2]) + 80, C.acc, pop(t, T.q), 44);
  stack(ctx, t, -1, 'Uptrend-ൽ pullback.', 'ഇവിടെ buy ചെയ്യാമോ?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
// ---------------------------------------------------------------- 1: is the trend up?
function sceneTrend(ctx, t) {
  main(ctx, PB + 1, E.inOutCubic(prog(t, T.ema - 0.3, T.ema + 1.0)));
  pillAt(ctx, '20 EMA', 70, 690, C.card, pop(t, T.ema), 32, C.acc, 'left');
  okPill(ctx, 'Price > 20 EMA', W / 2, 1300, pop(t, T.up), C.green);
  stack(ctx, t, T.s2 + 0.1, 'ആദ്യം:', 'Trend up ആണോ?');
}
// ---------------------------------------------------------------- 2: pullback into a support zone, the EMA there too
function sceneZone(ctx, t) {
  const r = main(ctx, PB + 1, 1, E.outCubic(prog(t, T.zone - 0.3, T.zone + 0.4)));
  ringAt(ctx, r.px(PB), r.py(E20[PB]), t, T.emaz, C.acc);
  pillAt(ctx, '20 EMA', 70, 690, C.card, 1, 32, C.acc, 'left');
  okPill(ctx, 'Zone + EMA ഒരുമിച്ച്', W / 2, 1300, pop(t, T.good), C.green);
  stack(ctx, t, T.s3 + 0.1, 'രണ്ട്:', 'Support zone + 20 EMA');
}
// ---------------------------------------------------------------- 3: wait for a bullish candle close
function sceneTrig(ctx, t) {
  const vis = PB + 1 + E.inOutSine(prog(t, T.wait, T.close + 0.1));
  const r = main(ctx, vis, 1, 1);
  if (vis > PB + 1.6) ringAt(ctx, r.px(PB + 1), r.py(PRICE[PB + 1][3]), t, T.close, C.green);
  okPill(ctx, 'Bullish close', W / 2, 1300, pop(t, T.close), C.green);
  stack(ctx, t, T.s4 + 0.1, 'മൂന്ന്:', 'Bullish close-ന് കാത്തിരിക്കൂ');
}
// ---------------------------------------------------------------- stop loss: below the zone plus an ATR buffer
function sceneSL(ctx, t) {
  const r = main(ctx, PB + 2, 1, 1);
  const k = E.outCubic(prog(t, T.sl - 0.3, T.sl + 0.4));
  slLine(ctx, r, SLV, C.red, 'SL', k);
  const ka = E.outCubic(prog(t, T.atr - 0.3, T.atr + 0.4));
  if (ka > 0) { arrowV(ctx, W - 300, r.py(Z.bot), r.py(SLV), C.acc, ka, 5); pillAt(ctx, '1 ATR', W - 270, (r.py(Z.bot) + r.py(SLV)) / 2, C.acc, ka, 28, C.bg, 'left'); }
  stack(ctx, t, T.s5 + 0.1, 'Stop loss:', 'Zone-ന് താഴെ + ATR buffer', C.red);
}
// ---------------------------------------------------------------- answer: not yet; entry after the bullish close
function sceneAns(ctx, t) {
  const vis = PB + 2 + (N - PB - 2) * E.inOutSine(prog(t, T.yes, T.entry + 0.8));
  const r = main(ctx, vis, 1, 1);
  hline(ctx, r.py(SLV), C.red, 4, 0.6, 1, [18, 12]);
  okPill(ctx, 'Pullback-ൽ ഉടനെ', W / 2 - 230, 1300, pop(t, T.no), C.card, false);
  okPill(ctx, 'Bullish close', W / 2 + 230, 1300, pop(t, T.yes), C.green);
  const k = pop(t, T.entry);
  if (k > 0) { dot(ctx, r.px(PB + 1), r.py(PRICE[PB + 1][3]), 11 * k, C.acc); pillAt(ctx, 'ENTRY', r.px(PB + 1), r.py(PRICE[PB + 1][1]) - 60, C.acc, k, 32, C.bg, 'center'); }
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'ഇപ്പോൾ അല്ല', C.green);
}
// teaser: an intraday chart with a VWAP line
const TZ = gen(36, (i) => 100 + 1.6 * Math.sin(i * 0.25) - 0.04 * i, 13);
function teaser(ctx, x0, y0, w, h, t) {
  const m = miniCandles(ctx, TZ, x0, y0, w, h, 97, 103.2), vw = vwap(TZ, TZ.map((_, i) => 1 + (i % 5 === 0 ? 2 : 0)));
  pline(ctx, m.px, m.py, vw, 35 * E.inOutCubic(prog(t, WT(57), WT(57) + 1)), PURPLE, 5);
}
const END = { series: 'LEVELS + INDICATORS', part: 2, cut: T.end, tQ: WT(50), tC: WT(55), tTeaser: WT(57), tStamp: WT(58), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Pullback-ൽ നിങ്ങൾ', 'എന്ത് trigger നോക്കും?'], teaserTitle: 'VWAP + level: intraday', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneTrend], [T.s3, sceneZone], [T.s4, sceneTrig], [T.s5, sceneSL], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.q, '?', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'trend', 'whoosh', { len: 0.4 }); h(T.ema, 'ema', 'riser'); h(T.up, 'up ok', 'bell', { pitch: 'E6' });
  h(T.s3, 'zone', 'whoosh', { len: 0.4 }); h(T.zone, 'zone', 'tick'); h(T.emaz, 'ema in zone', 'pop', { pitch: 'G5' }); h(T.good, 'confluence', 'bell', { pitch: 'G6' });
  h(T.s4, 'trigger', 'whoosh', { len: 0.4 }); h(T.close, 'bullish close', 'impact');
  h(T.s5, 'sl', 'whoosh', { len: 0.4 }); h(T.sl, 'sl', 'thud'); h(T.atr, 'atr', 'pop', { pitch: 'C5' });
  h(T.s6, 'answer', 'riser'); h(T.no, 'not now', 'thud'); h(T.yes, 'close', 'pop', { pitch: 'G5' }); h(T.entry, 'ENTRY', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(55), 'comment', 'boing'); h(WT(57), 'teaser', 'riser'); h(WT(58), 'PART 3', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
