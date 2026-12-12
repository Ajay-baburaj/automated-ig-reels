// ------------------------------------------------------------------ Motivation: continuous SL hits -> stop, backtest, journal
const T = {
  sB: WT(4) - 0.2, stop: WT(5), brk: WT(7),
  sC: WT(9) - 0.2, bt: WT(12),
  sD: WT(14) - 0.2, wrong: WT(15), jr: WT(17),
  sE: WT(19) - 0.2, part: WT(21), but: WT(22), chase: WT(24), no: WT(25),
  sG: WT(26) - 0.2, risk: WT(29), ok: WT(31),
  sH: WT(33) - 0.2, lim: WT(37), hit: WT(40), quit: WT(43),
  sF: WT(44) - 0.2, fr: WT(49), cm: WT(50),
};
function chain(ctx, t, segs) {
  let k = 0; while (k + 1 < segs.length && t >= segs[k + 1][0] - 0.17) k++;
  if (k > 0 && t < segs[k][0] + 0.17) return whipTo(ctx, t, segs[k][0], (c) => segs[k - 1][1](c, t), (c) => segs[k][1](c, t));
  segs[k][1](ctx, t);
}
function withA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function slTag(ctx, x, y, k, col = C.red) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  rrect(ctx, -36, -24, 72, 48, 10); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'SL', 0, 12, font(32, 900, DISPLAY), C.fg, 'center'); ctx.restore();
}
function swap(ctx, t, ta, A, tb, B) {
  withAlpha(ctx, 1 - prog(t, tb - 0.3, tb - 0.05), () => stack(ctx, t, ta, A[0], A[1], A[2] || C.acc));
  if (t >= tb - 0.05) stack(ctx, t, tb, B[0], B[1], B[2] || C.acc);
}
function bigPill(ctx, s, x, y, k, col, txt, size = 60, rot = 0) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const f = font(size, 900, DISPLAY), w = textW(ctx, s, f) + 80;
  rrect(ctx, -w / 2, -size * 0.8, w, size * 1.6, 22); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, s, 0, size * 0.36, f, txt, 'center'); ctx.restore();
}
// ---------------------------------------------------------------- A: the losing streak (frame 0 already shows it)
function streak(ctx, t, dim = 1) {
  const n = 3 + 3 * E.outCubic(prog(t, 0.25, 1.9));
  ctx.strokeStyle = withA(C.red, dim); ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.beginPath();
  ctx.moveTo(...STREAK[0]);
  for (let k = 0; k < 6 && k < n; k++) {
    const [x0, y0] = STREAK[k], [x1, y1] = STREAK[k + 1], f = clamp(n - k);
    const mx = x0 + 70, my = y0 - 45;
    if (f < 0.5) ctx.lineTo(lerp(x0, mx, f * 2), lerp(y0, my, f * 2));
    else { ctx.lineTo(mx, my); ctx.lineTo(lerp(mx, x1, f * 2 - 1), lerp(my, y1, f * 2 - 1)); }
  }
  ctx.stroke();
  let cnt = 0;
  for (let k = 1; k <= 6; k++) {
    const tk = k <= 3 ? -1 : 0.25 + (k - 3) * 0.55 - 0.3;
    const sk = clamp(SPR(t, tk, SPRING.bouncy)); if (sk > 0.5) cnt++;
    withAlpha(ctx, dim, () => slTag(ctx, STREAK[k][0], STREAK[k][1] + 50, sk));
  }
  return cnt;
}
function sceneA(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const cnt = streak(ctx, t);
  bigPill(ctx, `SL HIT × ${cnt}`, W / 2, 1300, 1 + 0.12 * Math.max(0, 1 - (t % 0.55) * 4) * (t < 1.9 ? 1 : 0), C.red, C.fg, 56, -0.04);
  stack(ctx, t, -1, 'തുടർച്ചയായി', 'SL hit ആകുന്നുണ്ടോ?', C.red);
}
// ---------------------------------------------------------------- B: stop, take a break
function sceneB(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  withAlpha(ctx, 0.22, () => streak(ctx, 3));
  const k = clamp(SPR(t, T.stop - 0.05, SPRING.bouncy)), cx = W / 2, cy = 960;
  if (k > 0) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 210, 0, M.TAU); ctx.fillStyle = C.card; ctx.fill();
    ctx.lineWidth = 16; ctx.strokeStyle = C.dim; ctx.stroke();
    const r = E.inOutSine(prog(t, T.brk, T.brk + 1.0));
    if (r > 0) { ctx.strokeStyle = C.green; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 210, -Math.PI / 2, -Math.PI / 2 + M.TAU * r); ctx.stroke(); ctx.lineCap = 'butt'; }
    ctx.fillStyle = C.fg; rrect(ctx, -75, -95, 50, 190, 14); ctx.fill(); rrect(ctx, 25, -95, 50, 190, 14); ctx.fill();
    ctx.restore();
  }
  bigPill(ctx, 'TAKE A BREAK', W / 2, 1290, clamp(SPR(t, T.brk + 0.1, SPRING.bouncy)), C.green, C.bg, 56);
  swap(ctx, t, T.sB + 0.1, ['ഒന്ന് നിർത്തൂ.', '', C.fg], T.brk - 0.1, ['ഒന്ന് നിർത്തൂ.', 'ഒരു break എടുക്കൂ', C.green]);
}
// ---------------------------------------------------------------- C: backtest the strategy
function sceneC(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx);
  const { px, py } = chart(ctx, PRICE, 22, { lo: LO, hi: HI, win: WIN, lead: 1, alpha: 0.85 });
  const cp = E.inOutSine(prog(t, T.bt - 0.4, T.sD - 0.35)), cx = lerp(px(0) - 20, px(21) + 20, cp);
  if (cp > 0) { ctx.strokeStyle = C.acc; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, 650); ctx.lineTo(cx, 1250); ctx.stroke();
    ctx.fillStyle = withA(C.bg, 0.55); ctx.fillRect(cx, 640, W - cx, 630); }
  let win = 0, loss = 0;
  TRADES.forEach(([i, ok]) => {
    if (cx < px(i)) return; ok ? win++ : loss++;
    const tt = T.bt - 0.4 + (T.sD - 0.35 - T.bt + 0.4) * (px(i) - px(0) + 20) / (px(21) - px(0) + 40), y = py(PRICE[i][1]) - 55;
    if (ok) checkMark(ctx, px(i), y, 46, E.outCubic(prog(t, tt, tt + 0.25)), C.green); else crossMark(ctx, px(i), y, 40, E.outCubic(prog(t, tt, tt + 0.25)), C.red);
  });
  pillAt(ctx, 'BACKTEST', 70, 690, C.acc, clamp(SPR(t, T.sC + 0.2, SPRING.bouncy)), 40, C.bg, 'left');
  const tk = clamp(SPR(t, T.bt, SPRING.bouncy));
  pillAt(ctx, `WIN ${win}`, W / 2 - 30, 1310, C.green, tk, 48, C.bg, 'right');
  pillAt(ctx, `LOSS ${loss}`, W / 2 + 30, 1310, C.red, tk, 48, C.fg, 'left');
  stack(ctx, t, T.sC + 0.1, 'നിങ്ങളുടെ strategy', 'backtest ചെയ്യൂ');
}
// ---------------------------------------------------------------- D: the journal shows what's going wrong
const ROWS = [['Rules follow ചെയ്തു', false], ['Entry നേരത്തെ', true], ['SL line-ൽ തന്നെ', false], ['Revenge trade', false], ['Entry നേരത്തെ', true]];
function sceneD(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const ck = clamp(SPR(t, T.sD + 0.05, SPRING.snappy)); if (ck <= 0) return;
  withAlpha(ctx, ck, () => {
    const y0 = 650 + (1 - ck) * 60;
    rrect(ctx, 70, y0, W - 140, 600, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, 'TRADE JOURNAL', 110, y0 + 62, font(38, 900, DISPLAY), C.acc, 'left');
    ROWS.forEach(([note, bad], r) => {
      const rk = clamp(SPR(t, T.sD + 0.25 + r * 0.14, SPRING.snappy)); if (rk <= 0) return;
      const y = y0 + 150 + r * 95;
      withAlpha(ctx, rk, () => {
        text(ctx, `#${r + 1}`, 110, y + 14, font(36, 800, UI), C.muted, 'left');
        pillAt(ctx, 'SL', 190, y, C.red, 1, 32, C.fg, 'left');
        text(ctx, note, 300, y + 14, font(40, 800, UI), C.fg, 'left');
        const hk = E.outCubic(prog(t, T.wrong + (r === 4 ? 0.2 : 0), T.wrong + 0.4 + (r === 4 ? 0.2 : 0)));
        if (bad && hk > 0) { ctx.strokeStyle = C.acc; ctx.lineWidth = 6; rrect(ctx, 95, y - 42, (W - 230) * hk, 84, 16); ctx.stroke(); }
      });
    });
  });
  bigPill(ctx, 'ഒരേ തെറ്റ് വീണ്ടും!', W / 2, 1310, clamp(SPR(t, T.jr, SPRING.bouncy)), C.acc, C.bg, 50, -0.03);
  stack(ctx, t, T.sD + 0.1, 'എവിടെയാണ് തെറ്റുന്നത്?', 'Journal-ൽ നോക്കൂ');
}
// ---------------------------------------------------------------- E: loss is part of it, but don't chase it
function sceneE(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.6);
  const dim = 1 - 0.65 * prog(t, T.but - 0.2, T.but + 0.2);
  const n = (EQ.length - 1) * E.inOutSine(prog(t, T.sE + 0.1, T.part + 0.3));
  const P = (k) => [110 + k * (W - 220) / (EQ.length - 1), 1080 - EQ[k] / 4.4 * 400];
  withAlpha(ctx, dim, () => {
    ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let k = 0; k < EQ.length - 1 && k < n; k++) {
      const f = clamp(n - k), [x0, y0] = P(k), [x1, y1] = P(k + 1);
      ctx.strokeStyle = EQ[k + 1] >= EQ[k] ? C.green : C.red; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, f), lerp(y0, y1, f)); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    pillAt(ctx, 'Loss ഉണ്ടായിട്ടും മുന്നോട്ട്', W / 2, 1180, C.green, clamp(SPR(t, T.part, SPRING.bouncy)), 44, C.bg, 'center');
  });
  const rk = clamp(SPR(t, T.chase - 0.1, SPRING.bouncy));
  bigPill(ctx, 'REVENGE TRADE', W / 2, 880, rk, C.red, C.fg, 70, -0.04);
  const xk = E.outCubic(prog(t, T.no, T.no + 0.35));
  if (xk > 0) crossMark(ctx, W / 2, 880, 260, xk, C.fg);
  swap(ctx, t, T.sE + 0.1, ['Loss trading-ന്റെ', 'ഭാഗമാണ്', C.green], T.but, ['പക്ഷേ loss-ന് പിന്നാലെ', 'ഓടരുത്', C.red]);
}
// ---------------------------------------------------------------- G: risk only what you can afford to lose
function sceneG(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const x0 = 100, x1 = W - 100, y = 820, h = 130;
  const bk = clamp(SPR(t, T.sG + 0.15, SPRING.snappy));
  withAlpha(ctx, bk, () => {
    text(ctx, 'CAPITAL', x0, y - 24, font(40, 900, DISPLAY), C.fg, 'left');
    rrect(ctx, x0, y, (x1 - x0) * bk, h, 22); ctx.fillStyle = withA(C.green, 0.85); ctx.fill();
  });
  const r = E.outCubic(prog(t, T.risk - 0.2, T.risk + 0.4)), rw = 110 * r;
  if (r > 0) {
    ctx.save(); rrect(ctx, x0, y, x1 - x0, h, 22); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(x1 - rw, y, rw, h); ctx.restore();
    ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x1 - 55, y + h + 10); ctx.lineTo(x1 - 55, y + h + 70); ctx.stroke();
    pillAt(ctx, 'ഒരു trade-ലെ SL', x1 - 20, y + h + 110, C.red, r, 42, C.fg, 'right');
  }
  const ok = clamp(SPR(t, T.ok, SPRING.bouncy));
  if (ok > 0) { bigPill(ctx, 'ഇത് പോയാലും OK', W / 2, 1220, ok, C.green, C.bg, 56); }
  stack(ctx, t, T.sG + 0.1, 'SL: നഷ്ടപ്പെടുത്താൻ', 'പറ്റുന്ന തുക മാത്രം', C.acc);
}
// ---------------------------------------------------------------- H: a total loss limit for the day
function sceneH(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const x0 = 100, x1 = W - 100, y = 820, h = 130, seg = (x1 - x0) / 3;
  const bk = clamp(SPR(t, T.sH + 0.15, SPRING.snappy));
  withAlpha(ctx, bk, () => {
    text(ctx, "TODAY'S LOSS", x0, y - 24, font(40, 900, DISPLAY), C.fg, 'left');
    rrect(ctx, x0, y, x1 - x0, h, 22); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 4; ctx.stroke();
  });
  const lk = E.outCubic(prog(t, T.lim - 0.2, T.lim + 0.3));
  if (lk > 0) { ctx.strokeStyle = C.acc; ctx.lineWidth = 7; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(x1, y - 30); ctx.lineTo(x1, lerp(y - 30, y + h + 30, lk)); ctx.stroke(); ctx.setLineDash([]);
    pillAt(ctx, 'DAILY LIMIT', x1, y - 70, C.acc, lk, 36, C.bg, 'right'); }
  const ts = [T.sH + 0.5, T.lim + 0.35, T.hit];
  ts.forEach((t0, k) => {
    const f = E.outCubic(prog(t, t0, t0 + 0.35)); if (f <= 0) return;
    ctx.save(); rrect(ctx, x0, y, x1 - x0, h, 22); ctx.clip();
    ctx.fillStyle = C.red; ctx.fillRect(x0 + k * seg + 4, y + 4, (seg - 8) * f, h - 8); ctx.restore();
    slTag(ctx, x0 + (k + 0.5) * seg, y + h / 2, clamp(SPR(t, t0 + 0.1, SPRING.bouncy)), C.bg);
  });
  const qk = clamp(SPR(t, T.quit - 0.05, SPRING.bouncy));
  bigPill(ctx, 'ഇന്നത്തേക്ക് STOP', W / 2, 1180, qk, C.red, C.fg, 70, -0.05);
  swap(ctx, t, T.sH + 0.1, ['ഒരു ദിവസത്തെ', 'total loss limit വെക്കൂ'], T.hit - 0.1, ['Limit എത്തിയാൽ', 'അന്ന് trading നിർത്തൂ', C.red]);
}
// ---------------------------------------------------------------- F: mention a friend + save / follow
function sceneF(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  stack(ctx, t, T.sF + 0.1, 'തുടർച്ചയായി SL hit ആകുന്ന', 'ഒരു friend ഉണ്ടോ?');
  const ck = clamp(SPR(t, T.sF + 0.5, SPRING.snappy));
  if (ck > 0) withAlpha(ctx, ck, () => {
    const y0 = 700 + (1 - ck) * 50;
    rrect(ctx, 80, y0, W - 160, 230, 26); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.stroke();
    dot(ctx, 170, y0 + 115, 52, C.dim);
    text(ctx, '@', 170, y0 + 135, font(56, 900, DISPLAY), C.fg, 'center');
    const s = '@your_friend', nch = Math.floor(s.length * clamp(prog(t, T.fr - 0.3, T.fr + 0.5)));
    text(ctx, s.slice(0, nch), 260, y0 + 100, font(54, 900, DISPLAY), C.acc, 'left');
    if (Math.floor(t * 2.5) % 2 === 0) { ctx.fillStyle = C.fg; ctx.fillRect(260 + textW(ctx, s.slice(0, nch), font(54, 900, DISPLAY)) + 6, y0 + 52, 5, 60); }
    withAlpha(ctx, clamp(prog(t, T.fr + 0.4, T.fr + 0.7)), () => text(ctx, 'ഇത് നിനക്കുള്ളതാണ്', 260, y0 + 175, font(40, 800, UI), C.fg, 'left'));
  });
  const c = SPR(t, T.cm - 0.1, SPRING.bouncy);
  if (c > 0) {
    const f = font(46, 800, UI), s = 'Comment-ൽ mention ചെയ്യൂ', w = textW(ctx, s, f) + 140;
    ctx.save(); ctx.translate(W / 2, 1040); ctx.scale(c, c);
    rrect(ctx, -w / 2, -44, w, 88, 44); ctx.fillStyle = C.acc; ctx.fill();
    bubble(ctx, -w / 2 + 64, -2, 54, C.bg); text(ctx, s, -w / 2 + 116, 16, f, C.bg, 'left'); ctx.restore();
  }
  const sv = SPR(t, DUR - 2.3, SPRING.bouncy);
  if (sv > 0) { ctx.save(); ctx.translate(W / 2 - 200, 1260); ctx.scale(sv, sv);
    bookmark(ctx, -110, -20, 56, C.acc); text(ctx, 'Save', 10, 6, font(66, 900, DISPLAY), C.fg, 'center'); ctx.restore(); }
  const fk = SPR(t, DUR - 1.9, SPRING.bouncy);
  withAlpha(ctx, clamp(fk), () => text(ctx, 'Follow', W / 2 + 170, 1266 + (1 - fk) * 20, font(66, 900, DISPLAY), C.acc, 'center'));
}
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneA], [T.sB, sceneB], [T.sC, sceneC], [T.sD, sceneD], [T.sE, sceneE], [T.sG, sceneG], [T.sH, sceneH], [T.sF, sceneF]]);
}
runFilm(scene, (h) => {
  h(0.02, 'open', 'whoosh', { len: 0.3 });
  for (let k = 4; k <= 6; k++) h(0.25 + (k - 3) * 0.55 - 0.3, 'sl ' + k, 'thud');
  h(T.sB, 'stop', 'whoosh', { len: 0.35 });
  h(T.stop, 'pause', 'impact');
  h(T.brk, 'break', 'swell');
  h(T.sC, 'backtest', 'whoosh', { len: 0.35 });
  h(T.bt, 'replay', 'riser');
  h(T.sD, 'journal', 'whoosh', { len: 0.35 });
  h(T.wrong, 'mistake', 'pop', { pitch: 'E5' });
  h(T.jr, 'same', 'bell', { pitch: 'A5' });
  h(T.sE, 'equity', 'whoosh', { len: 0.35 });
  h(T.chase, 'revenge', 'impact');
  h(T.no, 'no', 'thud');
  h(T.sG, 'risk', 'whoosh', { len: 0.35 });
  h(T.risk, 'slice', 'pop', { pitch: 'C5' });
  h(T.ok, 'ok', 'bell', { pitch: 'E6' });
  h(T.sH, 'daily', 'whoosh', { len: 0.35 });
  h(T.sH + 0.5, 'loss1', 'thud');
  h(T.lim + 0.35, 'loss2', 'thud');
  h(T.hit, 'loss3', 'thud');
  h(T.quit, 'STOP', 'impact');
  h(T.sF, 'friend', 'whoosh', { len: 0.35 });
  h(T.fr, 'type', 'tick');
  h(T.cm, 'comment', 'boing');
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
