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
// ------------------------------------------------------------------ Indicators Masterclass Part 9: volume + ATR for the SL buffer
const T = {
  sl: WT(3), q: WT(7), mind: WT(8),
  s2: WT(11) - 0.2, spike: WT(13), sup: WT(15), proof: WT(20),
  s3: WT(22) - 0.2, bars: WT(27), val: WT(34),
  s4: WT(36) - 0.2, near: WT(38), hit: WT(44),
  s5: WT(46) - 0.2, buf: WT(50), more: WT(54),
  s6: WT(57) - 0.2, r1: WT(58), r2: WT(61), r3: WT(64),
  end: WT(68) - 0.2,
};
function base(ctx, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  const r = chart(ctx, PRICE, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
  band(ctx, r.py, Z.top, Z.bot, C.green, 1);
  pillAt(ctx, 'Support zone', 70, r.py(Z.top) - 40, C.green, 1, 30, C.bg, 'left');
  return r;
}
function slLine(ctx, r, y, col, label, k, right = true) {
  if (k <= 0) return; hline(ctx, r.py(y), col, 5, 1, k, [18, 12]);
  pillAt(ctx, label, right ? W - 70 : 70, r.py(y) + 40, col, k, 30, col === C.green ? C.bg : C.fg, right ? 'right' : 'left');
}
// ---------------------------------------------------------------- hook: SL under the zone, but how much buffer?
function sceneHook(ctx, t) {
  const r = base(ctx, WK);
  slLine(ctx, r, SLT, C.red, 'SL', pop(t, T.sl));
  const kq = pop(t, T.q);
  if (kq > 0) { arrowV(ctx, W - 300, r.py(Z.bot), r.py(SLT) + 2, C.acc, kq, 5); chipL(ctx, '?', W - 240, (r.py(Z.bot) + r.py(SLT)) / 2, C.acc, kq, 36); }
  stack(ctx, t, -1, 'SL zone-ന് താഴെ.', 'പക്ഷേ എത്ര buffer?');
  pillAt(ctx, 'മനസ്സിൽ ഉത്തരം വെക്കൂ', W / 2, 1310, C.card, pop(t, T.mind), 38, C.fg, 'center');
}
// ---------------------------------------------------------------- volume: support, not proof
function sceneVol(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const lo = 98.6, hi = 104.8, y0 = 640, y1 = 1070;
  const r = withCH(y0, y1, () => chart(ctx, BO, 30, { lo, hi, win: 30, lead: 1 }));
  const py = (p) => y1 - (p - lo) / (hi - lo) * (y1 - y0);
  hline(ctx, py(100.8), C.red, 4, 0.8, 1, [14, 10]);
  BV.forEach((v, i) => { const h = 130 * v / 3.2; ctx.fillStyle = i === 24 && t > T.spike - 0.1 ? C.acc : withA(C.muted, 0.5); ctx.fillRect(r.px(i) - r.step * 0.3, 1250 - h, r.step * 0.6, h); });
  ringAt(ctx, r.px(24), 1250 - 130, t, T.spike, C.acc);
  okPill(ctx, 'Volume support', W / 2 - 190, 1310, pop(t, T.sup), C.card);
  okPill(ctx, 'Proof', W / 2 + 230, 1310, pop(t, T.proof), C.card, false);
  stack(ctx, t, T.s2 + 0.1, 'ആദ്യം volume', 'നല്ലത്, പക്ഷേ proof അല്ല');
}
// ---------------------------------------------------------------- ATR: how far a candle normally moves
function sceneAtr(ctx, t) {
  const r = base(ctx, WK);
  const kb = prog(t, T.bars - 0.3, T.val - 0.3);
  for (let j = 0; j < 14; j++) {
    const i = WK - 14 + j; if (j / 14 > kb) break;
    ctx.strokeStyle = C.acc; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(r.px(i) + r.step * 0.45, r.py(PRICE[i][1])); ctx.lineTo(r.px(i) + r.step * 0.45, r.py(PRICE[i][2])); ctx.stroke();
  }
  pillAt(ctx, `ATR 14 = ${A.toFixed(1)}`, W / 2, 1310, C.acc, pop(t, T.val), 40, C.bg, 'center');
  stack(ctx, t, T.s3 + 0.1, 'ATR =', 'Average True Range');
}
// ---------------------------------------------------------------- SL hugging the zone gets hit by noise
function sceneHit(ctx, t) {
  const vis = WK + 4 * E.inOutSine(prog(t, T.near, T.hit + 0.6));
  const r = base(ctx, vis);
  slLine(ctx, r, SLT, C.red, 'SL zone-ന് തൊട്ട് താഴെ', 1, false);
  if (vis > WK + 0.7) { ringAt(ctx, r.px(WK), r.py(PRICE[WK][2]), t, T.hit - 0.15, C.red); }
  bigPill(ctx, 'SL HIT', W - 230, r.py(SLT) + 130, pop(t, T.hit), C.red, C.fg, 50, -0.04);
  pillAt(ctx, 'വെറും noise', W / 2, 1310, C.card, pop(t, T.hit + 0.5), 38, C.fg, 'center');
  stack(ctx, t, T.s4 + 0.1, 'SL വളരെ അടുത്ത്?', 'Noise തന്നെ hit ചെയ്യും', C.red);
}
// ---------------------------------------------------------------- an example: one ATR below the zone
function sceneBuf(ctx, t) {
  const r = base(ctx, 46);
  const kb = E.outCubic(prog(t, T.buf - 0.3, T.buf + 0.4));
  if (kb > 0) {
    slLine(ctx, r, SLA, C.green, 'SL = zone - 1 ATR', kb);
    arrowV(ctx, r.px(WK) + 70, r.py(Z.bot), r.py(SLA), C.acc, kb, 5);
    pillAt(ctx, '1 ATR', r.px(WK) + 95, (r.py(Z.bot) + r.py(SLA)) / 2, C.acc, kb, 28, C.bg, 'left');
  }
  dot(ctx, r.px(WK), r.py(PRICE[WK][2]), 10, C.acc);
  pillAt(ctx, 'ഉദാഹരണം മാത്രം', W / 2, 1310, C.card, pop(t, T.buf + 0.3), 34, C.muted, 'center');
  swap(ctx, t, T.s5 + 0.1, ['ഉദാഹരണം:', 'zone-ന് താഴെ 1 ATR', C.green], T.more, ['ATR കൂടുമ്പോൾ', 'buffer-ഉം കൂടും', C.green]);
}
// ---------------------------------------------------------------- answer
function sceneAns(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  [[T.r1, 'Fixed number', false], [T.r2, 'ATR നോക്കി buffer', true], [T.r3, 'Position size കുറയ്ക്കൂ', true]].forEach(([t0, s, good], j) => {
    const k = clamp(SPR(t, t0 - 0.3, SPRING.snappy)); if (k <= 0) return;
    const y = 700 + j * 190 + (1 - k) * 30, col = good ? C.green : C.red;
    withAlpha(ctx, k, () => { rrect(ctx, 80, y, W - 160, 150, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      text(ctx, s, 140, y + 92, font(50, 900, DISPLAY), C.fg, 'left'); });
    badge(ctx, W - 170, y + 75, 46, pop(t, t0), col, (c) => (good ? checkMark(c, 0, 0, 44, 1, C.bg) : crossMark(c, 0, 0, 36, 1, C.fg)));
  });
  stack(ctx, t, T.s6 + 0.1, 'ഉത്തരം:', 'ATR നോക്കി buffer', C.green);
}
// teaser: cheat sheet card
function teaser(ctx, x0, y0, w, h, t) {
  const p = prog(t, WT(75), WT(75) + 1);
  for (let j = 0; j < 6; j++) { if (j / 6 > p) break; const y = y0 + 20 + j * 42; dot(ctx, x0 + 20, y, 8, C.acc); ctx.fillStyle = withA(C.fg, 0.35); ctx.fillRect(x0 + 40, y - 8, w * (0.5 + 0.35 * M.hash01(j, 4)), 16); }
}
const END = { series: 'INDICATORS MASTERCLASS', part: 9, cut: T.end, tQ: WT(68), tC: WT(73), tTeaser: WT(75), tStamp: WT(76), tSave: DUR - 2.3, tFollow: DUR - 1.9,
  q: ['നിങ്ങൾ SL buffer എങ്ങനെ', 'തീരുമാനിക്കുന്നു?'], teaserTitle: 'Indicators cheat sheet', teaser };
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.s2, sceneVol], [T.s3, sceneAtr], [T.s4, sceneHit], [T.s5, sceneBuf], [T.s6, sceneAns], [T.end, (c, tt) => endCard(c, tt, END)]]);
}
runFilm(scene, (h) => {
  h(0.02, 'hook whoosh', 'whoosh', { len: 0.4 });
  h(T.sl, 'sl', 'pop', { pitch: 'C5' }); h(T.q, '?', 'pop', { pitch: 'E5' }); h(T.mind, 'think', 'blip', { pitch: 'C6' });
  h(T.s2, 'vol', 'whoosh', { len: 0.4 }); h(T.spike, 'spike', 'impact'); h(T.sup, 'support', 'bell', { pitch: 'E6' }); h(T.proof, 'not proof', 'thud');
  h(T.s3, 'atr', 'whoosh', { len: 0.4 }); h(T.bars, 'bars', 'tick'); h(T.val, 'value', 'pop', { pitch: 'G5' });
  h(T.s4, 'hit', 'whoosh', { len: 0.4 }); h(T.hit, 'SL HIT', 'impact');
  h(T.s5, 'buffer', 'whoosh', { len: 0.4 }); h(T.buf, 'atr buffer', 'riser');
  h(T.s6, 'answer', 'riser'); h(T.r1, 'r1', 'thud'); h(T.r2, 'r2', 'bell', { pitch: 'E6' }); h(T.r3, 'r3', 'bell', { pitch: 'G6' });
  h(T.end, 'end card', 'whoosh', { len: 0.35 });
  h(WT(73), 'comment', 'boing'); h(WT(75), 'teaser', 'riser'); h(WT(76), 'PART 10', 'bell', { pitch: 'A5' });
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
