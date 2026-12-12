// ------------------------------------------------------------------ Breakout 1: SL hit, then price flies
const T = {
  hit: WT(1), fly: WT(5), q: WT(6) - 0.15,
  sB: WT(9) - 0.2, sl: WT(10), line: WT(12), all: WT(14), wick: WT(17), small: WT(19),
  sC: WT(21) - 0.2, zone: WT(22), down: WT(23), buf: WT(25), safe: WT(27),
  end: WT(28) - 0.15, cm: WT(33),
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
  rrect(ctx, -32, -21, 64, 42, 10); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'SL', 0, 11, font(30, 900, DISPLAY), C.fg, 'center'); ctx.restore();
}
// headline that swaps from A to B at tb
function swap(ctx, t, ta, A, tb, B, cB = C.acc) {
  withAlpha(ctx, 1 - prog(t, tb - 0.3, tb - 0.05), () => stack(ctx, t, ta, A[0], A[1], A[2] || C.acc));
  if (t >= tb - 0.05) stack(ctx, t, tb, B[0], B[1], cB);
}
// candle 10 with its wick at depth p (0 = not yet, 1 = full wick), close recovers after the wick
function wickData(p, rec) {
  const low = lerp(100.82, 99.5, p);
  return PRICE.map((c, i) => i === 10 ? [100.9, 101.0, Math.min(100.82, low), rec > 0 ? lerp(low, 100.75, rec) : low] : c);
}
function base(ctx, data, vis) {
  fill(ctx, C.bg); drawGrid(ctx);
  return chart(ctx, data, vis, { lo: LO, hi: HI, win: WIN, lead: 1 });
}
function levelLine(ctx, py, a = 1) {
  hline(ctx, py(LV), C.fg, 4, a);
  withAlpha(ctx, a, () => text(ctx, 'LEVEL ₹100', 70, py(LV) - 16, font(30, 800, UI), C.fg, 'left'));
}
function oldSL(ctx, py, a = 1, y = py(LV)) {
  hline(ctx, y, C.red, 6, a, 1, [22, 14]);
  withAlpha(ctx, a, () => pillAt(ctx, 'YOUR SL', 70, y + 44, C.red, 1, 32, C.fg, 'left'));
}
function stamp(ctx, s, x, y, k, col, txt = C.fg, rot = -0.06, size = 70) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const f = font(size, 900, DISPLAY), w = textW(ctx, s, f) + 70;
  rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 18); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.bg; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, s, 0, size * 0.36, f, txt, 'center'); ctx.restore();
}
// ---------------------------------------------------------------- A: the pain (frame 0 already tells the story)
function sceneHook(ctx, t) {
  const p = E.inCubic(prog(t, 0.0, 0.7)), rec = E.outCubic(prog(t, 0.85, 1.5));
  const vis = 11 + 5 * E.outCubic(prog(t, T.fly - 0.7, T.fly + 0.5));
  const { px, py } = base(ctx, wickData(p, rec), vis);
  levelLine(ctx, py);
  oldSL(ctx, py);
  const hk = clamp(SPR(t, T.hit - 0.05, SPRING.bouncy));
  if (hk > 0) { ringAt(ctx, px(10), py(99.5), t, T.hit - 0.1, C.red); stamp(ctx, 'SL HIT', px(10) - 10, py(98.7), hk, C.red); }
  const fk = clamp(SPR(t, T.fly - 0.1, SPRING.bouncy));
  if (fk > 0) { arrowV(ctx, px(15) - 10, py(101.6), py(106.1), C.bg, fk, 22); arrowV(ctx, px(15) - 10, py(101.6), py(106.1), C.green, fk, 14); }
  swap(ctx, t, -1, ['SL hit ആയി…', ''], T.q, ['നിങ്ങൾക്കും ഇത്', 'സംഭവിച്ചിട്ടുണ്ടോ?']);
  if (t < T.q - 0.05) { const k = SPR(t, WT(3) - 0.05, SPRING.bouncy);
    withAlpha(ctx, clamp(k) * (1 - prog(t, T.q - 0.3, T.q - 0.05)), () => centerText(ctx, 'പിന്നെ price പറന്നു!', 545 + (1 - k) * 40, font(76, 900, DISPLAY), C.green)); }
}
// ---------------------------------------------------------------- B: why (everyone's SL is on the line)
function sceneWhy(ctx, t) {
  const p = E.inOutSine(prog(t, T.wick - 0.1, T.small + 0.15));
  const { px, py } = base(ctx, wickData(p, E.outCubic(prog(t, T.small + 0.25, T.small + 0.7))), 11);
  levelLine(ctx, py);
  oldSL(ctx, py, 1 - prog(t, T.all - 0.2, T.all + 0.3));
  const live = lerp(100.82, 99.5, p);
  TAGS.forEach(([i, q], k) => {
    const th = T.all + k * 0.09;
    if (live > q) slTag(ctx, px(i), py(q), 1.25 * clamp(SPR(t, th, SPRING.bouncy)));
    else { const tt = T.wick - 0.1 + (T.small + 0.25 - T.wick) * clamp((100.82 - q) / 1.32);
      ringAt(ctx, px(i), py(q), t, tt, C.red); withAlpha(ctx, 1 - prog(t, tt, tt + 0.3), () => slTag(ctx, px(i), py(q), 1.25)); }
  });
  if (t < T.all) { const k = clamp(SPR(t, T.sl, SPRING.bouncy)); slTag(ctx, px(11.5), py(LV), k); ringAt(ctx, px(11.5), py(LV), t, T.line, C.fg); }
  const wk = clamp(SPR(t, T.small, SPRING.bouncy));
  pillAt(ctx, 'ചെറിയ wick മതി', px(10) - 40, py(98.85), C.fg, wk, 40, C.bg, 'right');
  swap(ctx, t, T.sB + 0.1, ['കാരണം?', 'SL level line-ൽ തന്നെ', C.red], T.all, ['എല്ലാവരുടെയും SL', 'ഒരേ സ്ഥലത്ത്'], C.red);
}
// ---------------------------------------------------------------- C: the fix (below the zone + buffer)
function sceneFix(ctx, t) {
  const p = E.inOutSine(prog(t, T.safe - 0.55, T.safe - 0.1)), rec = E.outCubic(prog(t, T.safe - 0.05, T.safe + 0.4));
  const { px, py } = base(ctx, wickData(p, rec), 11);
  band(ctx, py, ZB.top, ZB.bot, C.green, clamp(prog(t, T.zone - 0.3, T.zone + 0.1)));
  withAlpha(ctx, clamp(prog(t, T.zone - 0.3, T.zone + 0.1)), () => text(ctx, 'ZONE', 70, py(ZB.top) - 16, font(30, 800, UI), C.green, 'left'));
  levelLine(ctx, py, 1 - prog(t, T.zone - 0.3, T.zone));
  const m = E.inOutCubic(prog(t, T.down - 0.25, T.down + 0.45));
  const y = lerp(py(LV), py(NEW_SL), m);
  hline(ctx, y, m < 1 ? C.red : C.green, 6, 1, 1, [22, 14]);
  pillAt(ctx, m < 0.5 ? 'YOUR SL' : 'NEW SL', 70, y + 44, m < 0.5 ? C.red : C.green, 1, 32, m < 0.5 ? C.fg : C.bg, 'left');
  const bk = clamp(SPR(t, T.buf, SPRING.bouncy));
  if (bk > 0) { const x = W - 150, y1 = py(ZB.bot), y2 = py(NEW_SL);
    ctx.strokeStyle = C.acc; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 24, y1); ctx.lineTo(x, y1); ctx.lineTo(x, lerp(y1, y2, bk)); ctx.lineTo(x - 24, lerp(y1, y2, bk)); ctx.stroke();
    pillAt(ctx, 'BUFFER', x - 40, (y1 + y2) / 2 + 2, C.acc, bk, 34, C.bg, 'right'); }
  const sk = clamp(SPR(t, T.safe + 0.05, SPRING.bouncy));
  if (sk > 0) { stamp(ctx, 'SAFE', px(10) + 200, py(102.4), sk, C.green, C.bg, -0.05, 66);
    checkMark(ctx, px(10) + 80, py(100.25), 60, E.outCubic(prog(t, T.safe, T.safe + 0.35)), C.green); }
  stack(ctx, t, T.sC + 0.1, 'പകരം: zone-ന് താഴെ', '+ ഒരു buffer', C.green);
}
// ---------------------------------------------------------------- end card: open question, recap, save / follow
function sceneEnd(ctx, t) {
  fill(ctx, C.bg); drawGrid(ctx, 0.5);
  const q = SPR(t, T.end + 0.05, SPRING.bouncy);
  withAlpha(ctx, clamp(q), () => {
    const fit = (str, b) => Math.min(b, b * (W - 100) / textW(ctx, str, font(b, 900, DISPLAY)));
    centerText(ctx, 'ഇതിൽ നിന്ന് നിങ്ങൾ', 470 + (1 - q) * 40, font(fit('ഇതിൽ നിന്ന് നിങ്ങൾ', 64), 900, DISPLAY), C.fg);
    centerText(ctx, 'എന്ത് പഠിച്ചു?', 560 + (1 - q) * 40, font(fit('എന്ത് പഠിച്ചു?', 80), 900, DISPLAY), C.acc);
  });
  const c = SPR(t, T.cm - 0.1, SPRING.bouncy);
  if (c > 0) {
    const f = font(46, 800, UI), s = 'Comment-ൽ പറയൂ', w = textW(ctx, s, f) + 140;
    ctx.save(); ctx.translate(W / 2, 680); ctx.scale(c, c);
    rrect(ctx, -w / 2, -44, w, 88, 44); ctx.fillStyle = C.acc; ctx.fill();
    bubble(ctx, -w / 2 + 64, -2, 54, C.bg); text(ctx, s, -w / 2 + 116, 16, f, C.bg, 'left'); ctx.restore();
  }
  // recap: two cards
  [[60, 'SL line-ൽ', C.red, false, T.end + 0.35], [560, 'Zone + buffer', C.green, true, T.end + 0.6]].forEach(([x0, lab, col, ok, t0]) => {
    const k = clamp(SPR(t, t0, SPRING.snappy)); if (k <= 0) return;
    withAlpha(ctx, k, () => {
      const y0 = 800 + (1 - k) * 50;
      rrect(ctx, x0, y0, 460, 380, 24); ctx.fillStyle = C.card; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      const cy = y0 + 150;
      ctx.fillStyle = withA(C.green, 0.18); ctx.fillRect(x0 + 20, cy - 30, 420, 70);
      ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash([16, 10]); const sy = ok ? cy + 95 : cy;
      ctx.beginPath(); ctx.moveTo(x0 + 30, sy); ctx.lineTo(x0 + 430, sy); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + 230, cy - 90); ctx.lineTo(x0 + 230, cy + 30); ctx.stroke();
      ctx.fillStyle = C.green; ctx.fillRect(x0 + 212, cy - 70, 36, 40);
      if (ok) checkMark(ctx, x0 + 380, y0 + 70, 50, 1, C.green); else crossMark(ctx, x0 + 380, y0 + 70, 44, 1, C.red);
      text(ctx, lab, x0 + 230, y0 + 340, font(46, 900, DISPLAY), col, 'center');
    });
  });
  const sv = SPR(t, DUR - 2.3, SPRING.bouncy);
  if (sv > 0) { ctx.save(); ctx.translate(W / 2 - 200, 1300); ctx.scale(sv, sv);
    bookmark(ctx, -110, -20, 56, C.acc); text(ctx, 'Save', 10, 6, font(66, 900, DISPLAY), C.fg, 'center'); ctx.restore(); }
  const fk = SPR(t, DUR - 1.9, SPRING.bouncy);
  withAlpha(ctx, clamp(fk), () => text(ctx, 'Follow', W / 2 + 170, 1306 + (1 - fk) * 20, font(66, 900, DISPLAY), C.acc, 'center'));
}
function scene(ctx, t) {
  chain(ctx, t, [[0, sceneHook], [T.sB, sceneWhy], [T.sC, sceneFix], [T.end, sceneEnd]]);
}
runFilm(scene, (h) => {
  h(0.02, 'drop', 'whoosh', { len: 0.3 });
  h(T.hit, 'SL HIT', 'impact');
  h(T.fly - 0.7, 'rise', 'riser');
  h(T.fly, 'fly', 'pop', { pitch: 'G5' });
  h(T.q, 'question', 'blip', { pitch: 'C6' });
  h(T.sB, 'why', 'whoosh', { len: 0.35 });
  h(T.sl, 'your sl', 'pop', { pitch: 'E5' });
  for (let k = 0; k < 10; k += 2) h(T.all + k * 0.09, 'tag ' + k, 'tick');
  h(T.small, 'wick', 'thud');
  h(T.sC, 'fix', 'whoosh', { len: 0.35 });
  h(T.zone, 'zone', 'pop', { pitch: 'C5' });
  h(T.down, 'move sl', 'swell');
  h(T.buf, 'buffer', 'pop', { pitch: 'E5' });
  h(T.safe + 0.05, 'SAFE', 'bell', { pitch: 'A5' });
  h(T.end, 'end', 'whoosh', { len: 0.35 });
  h(T.cm, 'comment', 'boing');
  h(DUR - 2.3, 'save', 'pop', { pitch: 'E5' });
});
