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
// ------------------------------------------------------------------ Levels + Indicators Part 6: the full trade plan + quiz
const T = {
  s2: WT(10) - 0.2,
  s3: WT(33) - 0.2, miss: WT(34), nt: WT(36),
  s4: WT(38) - 0.2, quiz: WT(41), ans: WT(45), sl: WT(46),
  end: WT(49) - 0.2,
};
const ITEMS = [['Trend', WT(11)], ['Level', WT(13)], ['Trigger candle', WT(15)], ['Confirmation: volume, RSI', WT(18)], ['Stop loss', WT(22)], ['Target: അടുത്ത level', WT(25)], ['Risk: എത്ര നഷ്ടം?', WT(29)]];
function list(ctx, t, missK = 0) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  ITEMS.forEach(([s, t0], j) => {
    const y = 648 + j * 87, on = t >= t0 - 0.1, bad = j === 4 && missK > 0, col = bad ? C.red : on ? C.green : C.dim;
    rrect(ctx, 70, y, W - 140, 76, 18); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = on ? 4 : 2; ctx.stroke();
    text(ctx, String(j + 1), 120, y + 52, font(40, 900, DISPLAY), on ? C.acc : C.muted, 'center');
    if (on) { const k = clamp(SPR(t, t0 - 0.1, SPRING.snappy)); withAlpha(ctx, k, () => text(ctx, s, 170 + (1 - k) * 30, y + 52, font(38, 800, DISPLAY), C.fg, 'left')); }
    else { ctx.fillStyle = withA(C.fg, 0.12); ctx.fillRect(170, y + 30, 300, 16); }
    if (bad) badge(ctx, W - 120, y + 38, 26, missK, C.red, (c) => crossMark(c, 0, 0, 20, 1, C.fg));
    else badge(ctx, W - 120, y + 38, 26, on ? pop(t, t0 + 0.1) : 0, C.green, (c) => checkMark(c, 0, 0, 24, 1, C.bg));
  });
}
// ---------------------------------------------------------------- hook + the 7 questions, filled in as they are spoken
function sceneList(ctx, t) {
  list(ctx, t);
  heads(ctx, t, [[-1, 'Trade-ന് മുമ്പ്', '7 ചോദ്യങ്ങൾ'], [WT(5), 'എത്ര എണ്ണം നിങ്ങൾ', 'check ചെയ്യാറുണ്ട്?'], [T.s2, 'Trade plan:', '7 steps']]);
}
// ---------------------------------------------------------------- one missing = no trade
function sceneMiss(ctx, t) {
  list(ctx, 99, pop(t, T.miss));
  bigPill(ctx, 'NO TRADE', W / 2, 1310, pop(t, T.nt), C.red, C.fg, 44, -0.02);
  stack(ctx, t, T.s3 + 0.1, 'ഒന്ന് miss ആയാൽ', 'Trade ഇല്ല', C.red);
}
// ---------------------------------------------------------------- quiz: which step is missing here?
function sceneQuiz(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, Q, 30, { lo: QLO, hi: QHI, win: 30, lead: 1 });
  const ke = pop(t, T.s4 + 0.3);
  if (ke > 0) { dot(ctx, r.px(QE), r.py(Q[QE][3]), 11 * ke, C.acc); pillAt(ctx, 'ENTRY', r.px(QE), r.py(Q[QE][1]) - 60, C.acc, ke, 30, C.bg, 'center'); }
  slLine(ctx, r, QT, C.green, 'Target', E.outCubic(prog(t, T.s4 + 0.4, T.s4 + 1.0)));
  chipL(ctx, '?', W - 200, r.py(Q[QE][3]) + 160, C.acc, pop(t, T.quiz) * (1 - prog(t, T.sl - 0.2, T.sl)), 46);
  const ks = E.outCubic(prog(t, T.sl - 0.2, T.sl + 0.4));
  slLine(ctx, r, Q[QE][3] - 1.6, C.red, 'SL ???', ks);
  bigPill(ctx, 'NO STOP LOSS', W / 2, 1300, pop(t, T.ans), C.red, C.fg, 42, -0.02);
  swap(ctx, t, T.s4 + 0.1, ['Quiz:', 'ഏത് step miss ആയി?'], T.ans, ['ഉത്തരം:', 'Stop loss ഇല്ല', C.red]);
}
function teaser(ctx, x0, y0, w, h, t) { lineTeaser(ctx, x0, y0, w, h, t, WT(58), 7); }
const END = { series: 'LEVELS + INDICATORS', part: 6, stamp: 'SAVE IT', cut: T.end, tQ: WT(49), tC: WT(56), tTeaser: WT(58), tStamp: WT(59), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['ഏത് setup നിങ്ങൾ', 'try ചെയ്യും?'], teaserTitle: 'Trade plan checklist', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneList], [T.s3, sceneMiss], [T.s4, sceneQuiz], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(WT(5), 'how many', 'blip', { pitch: 'C6' });
  ITEMS.forEach(([_, t0], j) => h(t0, 'item ' + (j + 1), 'pop', { pitch: ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5'][j] }));
  h(T.s3, 'miss', 'whoosh', { len: 0.4 }); h(T.miss, 'cross', 'thud'); h(T.nt, 'NO TRADE', 'impact');
  h(T.s4, 'quiz', 'whoosh', { len: 0.4 }); h(T.quiz, '?', 'pop', { pitch: 'E5' }); h(T.ans, 'answer', 'impact'); h(T.sl, 'sl', 'thud');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(56), 'comment', 'boing'); h(WT(58), 'teaser', 'riser'); h(WT(59), 'SAVE', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
