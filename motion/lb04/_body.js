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
// ------------------------------------------------------------------ Levels + Indicators Part 4: fakeout filter
const T = {
  real: WT(2), fake: WT(4), mind: WT(6),
  s2: WT(9) - 0.2, lv: WT(12), two: WT(15),
  s3: WT(18) - 0.2, low: WT(21), less: WT(22),
  s4: WT(23) - 0.2, hh: WT(25), lh: WT(29), bear: WT(31),
  s5: WT(33) - 0.2, sus: WT(35), cq: WT(36),
  s6: WT(42) - 0.2, fk: WT(43), fall: WT(47), filt: WT(50),
  end: WT(55) - 0.2,
};
function main(ctx, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  band(ctx, r.py, Z.top, Z.bot, C.red, 1);
  pillAt(ctx, 'Resistance zone', 70, r.py(Z.top) - 40, C.red, 1, 30, C.fg, 'left');
  return r;
}
// ---------------------------------------------------------------- hook: real or fake?
function sceneHook(ctx, t) {
  const r = main(ctx, BO + 1);
  ringAt(ctx, r.px(BO), r.py(PRICE[BO][3]), t, 0.3, C.acc);
  pillAt(ctx, 'REAL?', W / 2 - 160, 1300, C.green, pop(t, T.real), 44, C.bg, 'center');
  pillAt(ctx, 'FAKE?', W / 2 + 160, 1300, C.red, pop(t, T.fake), 44, C.fg, 'center');
  swap(ctx, t, -1, ['ഈ breakout', 'Real ആണോ, fake ആണോ?'], T.mind, ['മനസ്സിൽ', 'ഉത്തരം വെക്കൂ']);
}
// ---------------------------------------------------------------- recall the Levels series; two warning signs today
function sceneRecall(ctx, t) {
  main(ctx, BO + 1);
  pillAt(ctx, 'Levels Masterclass: fakeout', W / 2, 1300, C.card, pop(t, T.lv), 34, C.muted, 'center');
  bigPill(ctx, '2 WARNING SIGNS', W / 2 + 160, 1130, pop(t, T.two), C.red, C.fg, 50, -0.03);
  stack(ctx, t, T.s2 + 0.1, 'Fakeout', 'എങ്ങനെ നേരത്തെ സംശയിക്കാം?');
}
// ---------------------------------------------------------------- 1: low volume on the breakout candle
function sceneVol(ctx, t) {
  const r = twoPanel(ctx, PRICE, BO + 1, LO, HI, WIN, { kind: 'vol', vals: VOL, avg: AVG, hl: (i) => (i === BO && t > T.low - 0.1 ? C.red : null) });
  band(ctx, r.py, Z.top, Z.bot, C.red, 0.7);
  ringAt(ctx, r.px(BO), r.vy(VOL[BO]), t, T.low, C.red);
  okPill(ctx, 'Volume കുറവ്', W / 2, 1300, pop(t, T.less), C.red, false);
  stack(ctx, t, T.s3 + 0.1, 'ഒന്ന്:', 'Breakout-ൽ volume കുറവ്', C.red);
}
// ---------------------------------------------------------------- 2: higher high on price, lower high on RSI
function sceneDiv(ctx, t) {
  const r = twoPanel(ctx, PRICE, BO + 1, LO, HI, WIN, { kind: 'rsi', vals: RS });
  band(ctx, r.py, Z.top, Z.bot, C.red, 0.7);
  seg(ctx, [[r.px(H1), r.py(PRICE[H1][1]) - 14], [r.px(BO), r.py(PRICE[BO][1]) - 14]], C.green, E.inOutCubic(prog(t, T.hh - 0.3, T.hh + 0.5)));
  seg(ctx, [[r.px(H1), r.ry(RS[H1]) - 10], [r.px(BO), r.ry(RS[BO]) - 10]], C.red, E.inOutCubic(prog(t, T.lh - 0.3, T.lh + 0.5)));
  pillAt(ctx, 'HIGHER HIGH', r.px(BO) - 30, r.py(PRICE[BO][1]) - 60, C.green, pop(t, T.hh + 0.3), 28, C.bg, 'right');
  pillAt(ctx, 'LOWER HIGH', r.px(BO) - 30, r.ry(RS[BO]) - 50, C.red, pop(t, T.lh + 0.3), 28, C.fg, 'right');
  bigPill(ctx, 'BEARISH DIVERGENCE', W / 2, 1300, pop(t, T.bear), C.red, C.fg, 40, -0.02);
  stack(ctx, t, T.s4 + 0.1, 'രണ്ട്:', 'Price HH, RSI LH', C.red);
}
// ---------------------------------------------------------------- both together: suspicious; does the close hold above?
function sceneSus(ctx, t) {
  const r = main(ctx, BO + 1);
  okPill(ctx, 'Low volume', W / 2 - 240, 1300, pop(t, T.sus - 0.3), C.red, false);
  okPill(ctx, 'Divergence', W / 2 + 200, 1300, pop(t, T.sus - 0.1), C.red, false);
  bigPill(ctx, 'SUSPICIOUS', W / 2 + 190, 1130, pop(t, T.sus), C.acc, C.bg, 50, -0.04);
  ringAt(ctx, r.px(BO), r.py(PRICE[BO][3]), t, T.cq + 0.5, C.acc);
  swap(ctx, t, T.s5 + 0.1, ['രണ്ടും കണ്ടാൽ', 'Suspicious', C.red], T.cq, ['Close zone-ന് മുകളിൽ', 'നിൽക്കുമോ?']);
}
// ---------------------------------------------------------------- answer: fake, it fell back into the zone
function sceneAns(ctx, t) {
  const vis = BO + 1 + (N - BO - 1) * E.inOutSine(prog(t, T.s6 + 0.3, T.fall + 0.6));
  const r = main(ctx, vis);
  if (vis > FB + 0.6) ringAt(ctx, r.px(FB), r.py(PRICE[FB][3]), t, T.fall, C.red);
  bigPill(ctx, 'FAKE', W - 240, 1150, pop(t, T.fk), C.red, C.fg, 64, -0.06);
  pillAt(ctx, 'Guarantee അല്ല, filter മാത്രം', W / 2, 1300, C.card, pop(t, T.filt), 36, C.acc, 'center');
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Fake', C.red);
}
// teaser: three signals, one disagreeing
function teaser(ctx, x0, y0, w, h, t) {
  [['Level', C.green], ['EMA', C.green], ['RSI', C.red]].forEach(([s, col], j) => {
    const k = pop(t, WT(60) + j * 0.2), cx = x0 + w * (j + 0.5) / 3, cy = y0 + h * 0.42;
    badge(ctx, cx, cy, 34, k, col, () => {}); withAlpha(ctx, clamp(k), () => text(ctx, s, cx, cy + 80, font(30, 800, UI), C.fg, 'center'));
  });
}
const END = { series: 'LEVELS + INDICATORS', part: 4, cut: T.end, tQ: WT(55), tC: WT(58), tTeaser: WT(60), tStamp: WT(61), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Fakeout-ൽ നിങ്ങൾ', 'കുടുങ്ങിയിട്ടുണ്ടോ?'], teaserTitle: 'Indicators disagree?', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneRecall], [T.s3, sceneVol], [T.s4, sceneDiv], [T.s5, sceneSus], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.real, 'real', 'pop', { pitch: 'C5' }); h(T.fake, 'fake', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'recall', 'whoosh', { len: 0.4 }); h(T.lv, 'levels', 'tick'); h(T.two, '2 signs', 'impact');
  h(T.s3, 'vol', 'whoosh', { len: 0.4 }); h(T.low, 'low vol', 'thud');
  h(T.s4, 'div', 'whoosh', { len: 0.4 }); h(T.hh, 'hh', 'pop', { pitch: 'G5' }); h(T.lh, 'lh', 'pop', { pitch: 'C5' }); h(T.bear, 'BEARISH', 'impact');
  h(T.s5, 'sus', 'whoosh', { len: 0.4 }); h(T.sus, 'SUSPICIOUS', 'thud'); h(T.cq + 0.5, 'close?', 'tick');
  h(T.s6, 'answer', 'riser'); h(T.fk, 'FAKE', 'impact'); h(T.fall, 'fall', 'thud'); h(T.filt, 'filter', 'pop', { pitch: 'E5' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(58), 'comment', 'boing'); h(WT(60), 'teaser', 'riser'); h(WT(61), 'PART 5', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
