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
