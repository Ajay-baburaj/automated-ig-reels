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
// ------------------------------------------------------------------ Levels + Indicators Part 1: breakout + volume + RSI
const T = {
  q: WT(5), mind: WT(6),
  s2: WT(9) - 0.2, close: WT(13), wick: WT(16),
  s3: WT(19) - 0.2, vol: WT(20), avg: WT(22),
  s4: WT(24) - 0.2, r50: WT(26), div: WT(28),
  s5: WT(30) - 0.2, rt: WT(31), old: WT(34), sup: WT(36),
  s6: WT(38) - 0.2, no: WT(39), hold: WT(41), entry: WT(45),
  end: WT(46) - 0.2,
};
function main(ctx, vis, sup = false) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  const zc = sup ? C.green : C.red;
  band(ctx, r.py, Z.top, Z.bot, zc, 1);
  pillAt(ctx, sup ? 'New support' : 'Resistance zone', 70, r.py(Z.top) - 40, zc, 1, 30, sup ? C.bg : C.fg, 'left');
  return r;
}
// ---------------------------------------------------------------- hook: breakout above resistance, buy now?
function sceneHook(ctx, t) {
  const r = main(ctx, BO + 1);
  chipL(ctx, '?', r.px(BO), r.py(PRICE[BO][1]) - 80, C.acc, pop(t, T.q), 44);
  stack(ctx, t, -1, 'Resistance breakout.', 'ഇപ്പോൾ buy ചെയ്യണോ?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
// ---------------------------------------------------------------- 1: a close above the zone, not just a wick
function sceneClose(ctx, t) {
  const r = main(ctx, BO + 1);
  ringAt(ctx, r.px(BO), r.py(PRICE[BO][3]), t, T.close, C.green);
  okPill(ctx, 'Close > zone', W / 2 - 220, 1300, pop(t, T.close), C.green);
  okPill(ctx, 'Wick മാത്രം', W / 2 + 230, 1300, pop(t, T.wick), C.card, false);
  stack(ctx, t, T.s2 + 0.1, 'ആദ്യം:', 'Zone-ന് മുകളിൽ close');
}
// ---------------------------------------------------------------- 2: volume above average
function sceneVol(ctx, t) {
  const r = twoPanel(ctx, PRICE, BO + 1, LO, HI, WIN, { kind: 'vol', vals: VOL, avg: AVG, hl: (i) => (i === BO && t > T.vol - 0.1 ? C.acc : null) });
  band(ctx, r.py, Z.top, Z.bot, C.red, 0.7);
  ringAt(ctx, r.px(BO), r.vy(VOL[BO]), t, T.vol, C.acc);
  okPill(ctx, 'Volume > average', W / 2, 1300, pop(t, T.avg), C.green);
  stack(ctx, t, T.s3 + 0.1, 'രണ്ട്:', 'Volume average-ന് മുകളിൽ');
}
// ---------------------------------------------------------------- 3: RSI above 50, no divergence
function sceneRsi(ctx, t) {
  const r = twoPanel(ctx, PRICE, BO + 1, LO, HI, WIN, { kind: 'rsi', vals: RS });
  band(ctx, r.py, Z.top, Z.bot, C.red, 0.7);
  ringAt(ctx, r.px(BO), r.ry(RS[BO]), t, T.r50, C.green);
  okPill(ctx, 'RSI > 50', W / 2 - 250, 1300, pop(t, T.r50), C.green);
  okPill(ctx, 'No divergence', W / 2 + 170, 1300, pop(t, T.div), C.green);
  stack(ctx, t, T.s4 + 0.1, 'മൂന്ന്:', 'RSI 50-ന് മുകളിൽ');
}
// ---------------------------------------------------------------- 4: wait for the retest; old resistance, new support
function sceneRetest(ctx, t) {
  const vis = BO + 1 + (RT - BO) * E.inOutSine(prog(t, T.s5 + 0.2, T.rt + 0.9));
  const r = main(ctx, vis, t > T.sup);
  if (vis > RT + 0.6) ringAt(ctx, r.px(RT), r.py(PRICE[RT][2]), t, T.sup, C.green);
  pillAt(ctx, 'Retest', r.px(RT), r.py(PRICE[RT][2]) + 70, C.acc, pop(t, T.rt + 0.9), 30, C.bg, 'center');
  pillAt(ctx, 'Old resistance = new support?', W / 2, 1300, C.card, pop(t, T.old), 34, C.fg, 'center');
  stack(ctx, t, T.s5 + 0.1, 'നാല്:', 'Retest-ന് കാത്തിരിക്കൂ');
}
// ---------------------------------------------------------------- answer: not immediately; entry after the retest held
function sceneAns(ctx, t) {
  const vis = RT + 1 + (N - RT - 1) * E.inOutSine(prog(t, T.hold, T.entry + 0.8));
  const r = main(ctx, vis, true);
  okPill(ctx, 'ഉടനെ', W / 2 - 250, 1300, pop(t, T.no), C.card, false);
  okPill(ctx, 'Retest hold', W / 2 + 160, 1300, pop(t, T.hold), C.green);
  const k = pop(t, T.entry);
  if (k > 0) { dot(ctx, r.px(RT + 1), r.py(PRICE[RT + 1][3]), 11 * k, C.acc); pillAt(ctx, 'ENTRY', r.px(RT + 1), r.py(PRICE[RT + 1][1]) - 60, C.acc, k, 32, C.bg, 'center'); }
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'ഉടനെ അല്ല', C.green);
}
// teaser: an uptrend pulling back to its 20 EMA
const TZ = gen(36, (i) => 100 + 0.18 * i + 1.2 * Math.sin(i * 0.4), 13);
function teaser(ctx, x0, y0, w, h, t) {
  const m = miniCandles(ctx, TZ, x0, y0, w, h, 98.4, 108);
  pline(ctx, m.px, m.py, ema(TZ, 20), 35 * E.inOutCubic(prog(t, WT(53), WT(53) + 1)), C.acc, 5, 1, 14);
}
const END = { series: 'LEVELS + INDICATORS', part: 1, cut: T.end, tQ: WT(46), tC: WT(51), tTeaser: WT(53), tStamp: WT(54), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Breakout-ൽ നിങ്ങൾ ആദ്യം', 'എന്ത് നോക്കും?'], teaserTitle: 'Pullback + 20 EMA setup', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneClose], [T.s3, sceneVol], [T.s4, sceneRsi], [T.s5, sceneRetest], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.q, '?', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'close', 'whoosh', { len: 0.4 }); h(T.close, 'close ok', 'bell', { pitch: 'E6' }); h(T.wick, 'wick no', 'thud');
  h(T.s3, 'vol', 'whoosh', { len: 0.4 }); h(T.vol, 'spike', 'impact'); h(T.avg, 'vol ok', 'bell', { pitch: 'G6' });
  h(T.s4, 'rsi', 'whoosh', { len: 0.4 }); h(T.r50, 'rsi ok', 'pop', { pitch: 'C5' }); h(T.div, 'no div', 'pop', { pitch: 'E5' });
  h(T.s5, 'retest', 'whoosh', { len: 0.4 }); h(T.rt + 0.9, 'retest', 'tick'); h(T.sup, 'support', 'bell', { pitch: 'E6' });
  h(T.s6, 'answer', 'riser'); h(T.no, 'not now', 'thud'); h(T.hold, 'hold', 'pop', { pitch: 'G5' }); h(T.entry, 'ENTRY', 'impact');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(51), 'comment', 'boing'); h(WT(53), 'teaser', 'riser'); h(WT(54), 'PART 2', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
