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
// ------------------------------------------------------------------ Levels + Indicators Part 5: when indicators disagree
const T = {
  sup: WT(1), ema: WT(3), rsi: WT(6), q: WT(8), mind: WT(9),
  s2: WT(12) - 0.2, norm: WT(17),
  s3: WT(19) - 0.2, r1: WT(22), r2: WT(26), r3: WT(30),
  s4: WT(31) - 0.2, valid: WT(34), cap: WT(37),
  s6: WT(39) - 0.2, size: WT(40), skip: WT(43), fell: WT(47),
  end: WT(49) - 0.2,
};
function both(ctx, vis) {
  const r = twoPanel(ctx, PRICE, vis, LO, HI, WIN, { kind: 'rsi', vals: RS });
  band(ctx, r.py, Z.top, Z.bot, C.green, 0.8);
  pline(ctx, r.px, r.py, E20, Math.min(vis, N) - 1, C.acc, 6, 1, 14);
  return r;
}
function status(ctx, t, t1, t2, t3) {
  pillAt(ctx, 'SUPPORT', W / 2 - 320, 1300, C.green, pop(t, t1), 34, C.bg, 'center');
  pillAt(ctx, 'EMA UP', W / 2 - 20, 1300, C.green, pop(t, t2), 34, C.bg, 'center');
  pillAt(ctx, 'RSI DOWN', W / 2 + 290, 1300, C.red, pop(t, t3), 34, C.fg, 'center');
}
// ---------------------------------------------------------------- hook: support yes, EMA up, but RSI falling. What now?
function sceneHook(ctx, t) {
  const r = both(ctx, KF);
  ringAt(ctx, r.px(KF - 1), r.ry(RS[KF - 1]), t, T.rsi, C.red);
  status(ctx, t, T.sup, T.ema, T.rsi);
  swap(ctx, t, -1, ['Signals തമ്മിൽ തെറ്റി.', 'എന്ത് ചെയ്യും?'], T.mind, ['മനസ്സിൽ', 'ഉത്തരം വെക്കൂ']);
}
// ---------------------------------------------------------------- disagreement is normal
const LIGHTS = [['Level', 'Support-ൽ', C.green], ['20 EMA', 'Up', C.green], ['RSI', 'താഴേക്ക്', C.red]];
function sceneNorm(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  LIGHTS.forEach(([a, b, col], j) => {
    const t0 = T.s2 + 0.3 + j * 0.35, k = clamp(SPR(t, t0, SPRING.snappy)); if (k <= 0) return;
    const y = 680 + j * 180 + (1 - k) * 30;
    withAlpha(ctx, k, () => { rrect(ctx, 80, y, W - 160, 150, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, a, 140, y + 92, font(50, 900, DISPLAY), C.fg, 'left'); text(ctx, b, W - 220, y + 90, font(40, 800, DISPLAY), col, 'right'); });
    badge(ctx, W - 160, y + 75, 34, pop(t, t0 + 0.2), col, () => {});
  });
  pillAt(ctx, 'ഇത് സാധാരണം', W / 2, 1300, C.card, pop(t, T.norm), 38, C.acc, 'center');
  stack(ctx, t, T.s2 + 0.1, 'Indicators എപ്പോഴും', 'ഒരുമിച്ച് പറയില്ല');
}
// ---------------------------------------------------------------- the rule: how many agree sets the size
const RULES = [[T.r1, [1, 1, 1], 'NORMAL SIZE', C.green], [T.r2, [1, 1, 0], 'SIZE കുറയ്ക്കൂ', C.acc], [T.r3, [1, 0, 0], 'SKIP', C.red]];
function sceneRules(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  RULES.forEach(([t0, pat, s, col], j) => {
    const k = clamp(SPR(t, t0 - 0.4, SPRING.snappy)); if (k <= 0) return;
    const y = 680 + j * 190 + (1 - k) * 30;
    withAlpha(ctx, k, () => { rrect(ctx, 80, y, W - 160, 160, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke(); });
    pat.forEach((g, i) => badge(ctx, 160 + i * 80, y + 80, 28, pop(t, t0 - 0.3 + i * 0.08), g ? C.green : C.red, () => {}));
    withAlpha(ctx, k, () => text(ctx, s, W - 130, y + 98, font(50, 900, DISPLAY), col, 'right'));
  });
  stack(ctx, t, T.s3 + 0.1, 'എത്ര signals', 'agree ചെയ്യുന്നു?');
}
// ---------------------------------------------------------------- no trade is a valid decision
function sceneNo(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  bigPill(ctx, 'NO TRADE', W / 2, 820, pop(t, T.s4 + 0.3), C.card, C.fg, 80, -0.03);
  okPill(ctx, 'Valid decision', W / 2, 1010, pop(t, T.valid), C.green);
  okPill(ctx, 'Capital സുരക്ഷിതം', W / 2, 1150, pop(t, T.cap), C.green);
  stack(ctx, t, T.s4 + 0.1, 'No trade =', 'Valid decision', C.green);
}
// ---------------------------------------------------------------- answer: size down or skip; price kept falling
function sceneAns(ctx, t) {
  const vis = KF + (N - KF) * E.inOutSine(prog(t, T.skip, T.fell + 0.6));
  const r = both(ctx, vis);
  let lo = KF; for (let i = KF; i < Math.min(vis, N); i++) if (PRICE[i][3] < PRICE[lo][3]) lo = i;
  if (vis > KF + 2) ringAt(ctx, r.px(lo), r.py(PRICE[lo][3]), t, T.fell, C.red);
  pillAt(ctx, 'Price പിന്നെയും താഴേക്ക്', W - 70, 690, C.red, pop(t, T.fell), 30, C.fg, 'right');
  pillAt(ctx, 'SIZE കുറയ്ക്കൂ', W / 2 - 180, 1300, C.acc, pop(t, T.size), 38, C.bg, 'center');
  pillAt(ctx, 'SKIP', W / 2 + 200, 1300, C.card, pop(t, T.skip), 38, C.fg, 'center');
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'Size കുറയ്ക്കൂ / skip', C.green);
}
function teaser(ctx, x0, y0, w, h, t) { lineTeaser(ctx, x0, y0, w, h, t, WT(56), 7); }
const END = { series: 'LEVELS + INDICATORS', part: 5, cut: T.end, tQ: WT(49), tC: WT(54), tTeaser: WT(56), tStamp: WT(57), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['Signals തെറ്റിയാൽ നിങ്ങൾ', 'എന്ത് ചെയ്യും?'], teaserTitle: 'Full trade plan: 7 steps', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneNorm], [T.s3, sceneRules], [T.s4, sceneNo], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.sup, 'support', 'pop', { pitch: 'C5' }); h(T.ema, 'ema', 'pop', { pitch: 'E5' }); h(T.rsi, 'rsi down', 'thud'); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'normal', 'whoosh', { len: 0.4 }); h(T.norm, 'normal', 'tick');
  h(T.s3, 'rules', 'whoosh', { len: 0.4 }); h(T.r1, 'r1', 'bell', { pitch: 'E6' }); h(T.r2, 'r2', 'pop', { pitch: 'G5' }); h(T.r3, 'r3', 'thud');
  h(T.s4, 'no trade', 'whoosh', { len: 0.4 }); h(T.s4 + 0.3, 'NO TRADE', 'impact'); h(T.valid, 'valid', 'bell', { pitch: 'E6' }); h(T.cap, 'capital', 'bell', { pitch: 'G6' });
  h(T.s6, 'answer', 'riser'); h(T.size, 'size', 'pop', { pitch: 'C5' }); h(T.skip, 'skip', 'pop', { pitch: 'E5' }); h(T.fell, 'fell', 'thud');
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(54), 'comment', 'boing'); h(WT(56), 'teaser', 'riser'); h(WT(57), 'PART 6', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
