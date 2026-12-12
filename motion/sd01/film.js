// Shibu's Trade Diary, Ep 1: "Operator എന്നെ നോക്കി വെച്ചിരിക്കുവാ" (stop-loss hunting). Pure function of time.
// Screenplay 1 of reports/Malayalam trading Reels hook strategy.md, timed to its second-by-second table.
//
//   default        ANIMATIC: AI-shot slots drawn as slates (shot id, action, line), canvas inserts final,
//                  every overlay (hook text, subtitles, name tag, AI tag, end card) on top.
//   ?layer=clean   INSERTS ONLY: the three canvas inserts with 0.25 s handles, no overlays, slots black.
//                  Render with --range to cut each insert for the edit (see docs/production.md).
//
// Subtitle times are PLANNED from the screenplay. Once the real VO exists, re-time SUBS (or switch to a
// words.json karaoke like the lb/in films). Charts are illustrative, hand-built, no ticker, no prices.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, text, fill, rrect, bump, U } = M;
const CLEAN = window.LAYER === 'clean' || new URLSearchParams(location.search).get('layer') === 'clean';

const C = {
  bg: '#0D1117', grid: '#1B222B', fg: '#EBEEF2', muted: '#8B949E', dim: '#4A525C',
  green: '#26A69A', red: '#EF5350', acc: '#FFC107', card: '#161B22', slate: '#141A24', line: '#2B3546',
};
const DISPLAY = 'Display', UI = 'UI';
// ------------------------------------------------------------------ clock: everything is timed from the real VO
// words.json / vo_lines.json come from audio/build_vo.py (ElevenLabs takes: Liam = Shibu, Bill = Mash).
const WORDS = await fetch('words.json').then((r) => r.json());
const LN = Object.fromEntries((await fetch('vo_lines.json').then((r) => r.json())).map((l) => [l.line, l]));
const WT = (line, i) => WORDS.find((w) => w.line === line && w.i === i).t0;
const T = {};
T.A0 = LN.L02.w0 - 0.15; T.A1 = LN.L03.w0 - 0.2;                  // insert A: phone screen
T.S3 = LN.L04.w0 - 0.25;                                           // Mash enters
T.B0 = LN.L05.w0 - 0.2; T.B1 = LN.L07.w0 - 0.25;                   // insert B: the crowd's SL
T.C0 = LN.L08.w0 - 0.25; T.C1 = LN.L09.w0 - 0.3;                   // insert C: far SL, small quantity
T.E0 = LN.L09.w1 + 0.25; T.END = T.E0 + 2.2;                       // end card, loop shot
T.low = WT('L05', 4); T.crowd = WT('L05', 6); T.all = WT('L05', 7);
T.wick = WT('L06', 0); T.hit = WT('L06', 4); T.rally = WT('L06', 5);
T.move = WT('L08', 0) + 0.05; T.qty = WT('L08', 2); T.safe = WT('L08', 3) + 0.45;
T.me = WT('L09', 3);
const DUR = T.END;
const SPR = (t, t0, cfg = SPRING.snappy) => springU(U(t), U(t0), cfg);
const pop = (t, t0) => (t < t0 ? 0 : clamp(SPR(t, t0, SPRING.bouncy), 0, 1.25));
const HITS = [];

// ------------------------------------------------------------------ small helpers
function withAlpha(ctx, a, fn) { if (a <= 0.003) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
function textW(ctx, s, f) { ctx.font = f; return ctx.measureText(s).width; }
function centerText(ctx, s, y, f, col) { text(ctx, s, W / 2, y, f, col, 'center'); }
function fitFont(ctx, s, size, weight, fam, maxW) { const w = textW(ctx, s, font(size, weight, fam)); return font(w > maxW ? size * maxW / w : size, weight, fam); }
function wrap(ctx, s, f, maxW) {
  const out = []; let line = '';
  s.split(' ').forEach((w) => { const t = line ? line + ' ' + w : w; if (textW(ctx, t, f) > maxW && line) { out.push(line); line = w; } else line = t; });
  if (line) out.push(line);
  return out;
}
function pill(ctx, s, x, y, bg, fg, k, size = 40, align = 'center') {
  if (k <= 0) return;
  const f = font(size, 800, UI), w = textW(ctx, s, f) + size * 0.9, h = size * 1.5;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save(); ctx.translate(x0 + w / 2, y); ctx.scale(k, k);
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  text(ctx, s, 0, size * 0.36, f, fg, 'center');
  ctx.restore();
}
function check(ctx, cx, cy, s, col, w = 9) {          // drawn check mark (the font has no ✓)
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy); ctx.lineTo(cx - s * 0.12, cy + s * 0.38); ctx.lineTo(cx + s * 0.55, cy - s * 0.4); ctx.stroke(); ctx.restore();
}
function arrowUp(ctx, x, y0, y1, col, p, w = 10) {
  if (p <= 0) return;
  const y = lerp(y0, y1, clamp(p));
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y + w * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - w); ctx.lineTo(x - w * 2.4, y + w * 2.6); ctx.lineTo(x + w * 2.4, y + w * 2.6); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------ the illustrative chart (one series for every insert)
// Down-leg into an obvious swing low (i9), bounce, pullback, then i21: a wick through the low into the crowd's
// stop-losses that closes back up, then the rally. No ticker, no price axis.
const CLOSES = [108.0, 107.2, 107.6, 106.4, 105.5, 105.9, 104.6, 103.2, 101.9, 100.6,
  101.8, 102.9, 102.4, 103.8, 104.4, 103.9, 104.2, 103.0, 102.1, 101.6, 101.2,
  101.4, 102.6, 103.5, 103.2, 104.7, 105.8, 105.4, 106.9, 108.1, 107.7, 109.2, 110.4, 111.2];
const OVER = { 9: { l: 99.7 }, 10: { l: 100.3 }, 21: { o: 101.2, h: 101.6, l: 98.95 } };
const DATA = (() => { let prev = 108.3; return CLOSES.map((c, i) => {
  const o = OVER[i]?.o ?? prev, w1 = 0.2 + 0.5 * M.hash01(i, 11), w2 = 0.2 + 0.5 * M.hash01(i + 77, 11);
  prev = c; return [o, OVER[i]?.h ?? Math.max(o, c) + w1, OVER[i]?.l ?? Math.min(o, c) - w2, c]; }); })();
const LOW = 99.7, HUNT = 21, CROWD = [99.52, 99.44, 99.36, 99.28, 99.2, 99.12], SHIBU = 2, GOOD_SL = 98.45;

function chart(ctx, vis, box, { lo = 97.8, hi = 112, n = 36 } = {}) {
  const step = (box.x1 - box.x0) / n;
  const px = (i) => box.x0 + (i + 0.5) * step;
  const py = (p) => box.y1 - (p - lo) / (hi - lo) * (box.y1 - box.y0);
  for (let i = 0; i < Math.min(DATA.length, Math.ceil(vis)); i++) {
    const g = E.outCubic(clamp(vis - i)); if (g <= 0) continue;
    const [o, h, l, c] = DATA[i], col = c >= o ? C.green : C.red;
    const cc = lerp(o, c, g), hh = lerp(Math.max(o, cc), h, g), ll = lerp(Math.min(o, cc), l, g);
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, step * 0.12);
    ctx.beginPath(); ctx.moveTo(px(i), py(hh)); ctx.lineTo(px(i), py(ll)); ctx.stroke();
    let y1 = py(Math.max(o, cc)), y2 = py(Math.min(o, cc)); if (y2 - y1 < 4) { const m = (y1 + y2) / 2; y1 = m - 2; y2 = m + 2; }
    ctx.fillStyle = col; ctx.fillRect(px(i) - step * 0.32, y1, step * 0.64, y2 - y1);
  }
  return { px, py, step };
}
function grid(ctx, box) {
  ctx.strokeStyle = C.grid; ctx.lineWidth = 2;
  for (let k = 0; k <= 6; k++) { const y = box.y0 + k * (box.y1 - box.y0) / 6; ctx.beginPath(); ctx.moveTo(box.x0 - 40, y); ctx.lineTo(box.x1 + 40, y); ctx.stroke(); }
}
function hl(ctx, x0, x1, y, col, w, dash) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore(); }
function illus(ctx, y) { text(ctx, 'Illustrative chart · not a real stock', W - 70, y, font(26, 600, UI), C.muted, 'right'); }
function stamp(ctx, s, x, y, col, k, rot = -0.08, size = 54) {
  if (k <= 0) return;
  const f = font(size, 900, DISPLAY), w = textW(ctx, s, f) + 60, h = size * 1.55;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.fillStyle = col; ctx.fill();
  text(ctx, s, 0, size * 0.36, f, C.fg, 'center'); ctx.restore();
}

// ------------------------------------------------------------------ INSERT A (T.A0-T.A1): Shibu's phone screen
// SL line sliced by the wick, "SL HIT", then price rockets. A plain, unbranded trading-app look.
function insertA(ctx, t) {
  const a = t - T.A0, la = T.A1 - T.A0;
  fill(ctx, '#0B0F14');
  // status bar + app header (generic, no broker branding)
  text(ctx, '10:47', 80, 120, font(34, 700, UI), C.fg, 'left');
  rrect(ctx, W - 150, 96, 64, 30, 8); ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = C.fg; ctx.fillRect(W - 146, 100, 40, 22);
  text(ctx, 'My position', 80, 560, font(52, 800, UI), C.fg, 'left');
  text(ctx, 'Intraday · 5 min', 80, 610, font(32, 600, UI), C.muted, 'left');
  const box = { x0: 60, x1: W - 60, y0: 760, y1: 1330 };
  grid(ctx, box);
  const vis = a < 0.3 ? lerp(19.2, 21.6, E.outCubic(clamp(a / 0.3))) : lerp(21.6, 34, E.inOutCubic(prog(a, 0.35, la - 0.15)));
  const r = chart(ctx, vis, box);
  const hit = clamp((vis - 20.6) * 3);                    // the wick has crossed the SL line
  hl(ctx, box.x0, box.x1, r.py(CROWD[SHIBU]), hit > 0 ? C.dim : C.red, 5, [18, 12]);
  pill(ctx, 'YOUR SL', box.x1 - 10, r.py(CROWD[SHIBU]) + 44, C.red, C.fg, 1, 30, 'right');
  stamp(ctx, 'SL HIT', r.px(HUNT) - 150, r.py(98.95) + 20, C.red, pop(t, T.A0 + 0.22), -0.08, 46);
  // P&L chip: the loss is booked and stays booked while price flies
  const pk = pop(t, T.A0 + 0.3);
  if (pk > 0) { pill(ctx, 'P&L  −₹2,340', W - 80, 575, C.red, C.fg, pk, 40, 'right'); text(ctx, 'Exited', W - 80, 650, font(30, 600, UI), C.muted, 'right'); }
  arrowUp(ctx, r.px(33) + 6, r.py(103), r.py(111.6) - 40, C.green, prog(a, 0.7, la - 0.1), 10);
  illus(ctx, box.y0 - 20);
}

// ------------------------------------------------------------------ INSERT B (T.B0-T.B1): where everyone's SL sits, and the hunt
const BOX = { x0: 60, x1: W - 60, y0: 640, y1: 1330 };
function crowd(ctx, r, t, tIn, tHit) {
  CROWD.forEach((p, j) => {
    const k = pop(t, tIn + j * 0.08); if (k <= 0) return;
    const x = r.px(10.5 + j * 2.1), y = r.py(p), me = j === SHIBU, hit = t >= tHit + j * 0.09;
    const col = hit ? C.red : me ? C.acc : '#C2453F';
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    rrect(ctx, -26, -14, 52, 28, 7); ctx.fillStyle = col; ctx.fill();
    text(ctx, hit ? 'HIT' : 'SL', 0, 8, font(19, 900, UI), me && !hit ? C.bg : C.fg, 'center');
    ctx.restore();
    if (me) withAlpha(ctx, k, () => { ctx.strokeStyle = C.acc; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 60); ctx.stroke(); pill(ctx, 'ഷിബു', x, y - 84, C.acc, C.bg, 1, 26); });
  });
}
function insertB(ctx, t) {
  fill(ctx, C.bg); grid(ctx, BOX);
  const tw = prog(t, T.wick, T.wick + 0.6);                // the hunting wick forms on "Price…"
  const vis = t < T.wick ? 21 : t < T.rally ? 21 + 0.999 * E.outCubic(tw) : lerp(22, 34, E.inOutCubic(prog(t, T.rally, Math.min(T.rally + 2.0, T.B1 - 0.1))));
  const r = chart(ctx, vis, BOX);
  // swing low, ringed
  const rk = E.outCubic(prog(t, T.low - 0.1, T.low + 0.4));
  if (rk > 0) {
    withAlpha(ctx, rk, () => { ctx.strokeStyle = C.fg; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(r.px(9), r.py(LOW), 46 + (1 - rk) * 40, 0, M.TAU); ctx.stroke(); });
    pill(ctx, 'Low', r.px(9), r.py(LOW) - 82, C.card, C.fg, pop(t, T.low + 0.1), 32);
    hl(ctx, BOX.x0, BOX.x1, r.py(LOW), C.fg, 3, [10, 10]);
  }
  crowd(ctx, r, t, T.crowd, T.hit);
  pill(ctx, 'എല്ലാരുടെയും SL', r.px(15.5), r.py(99.3) + 72, C.red, C.fg, pop(t, T.all), 34);
  if (t >= T.wick) stamp(ctx, 'SL hunt', r.px(HUNT) + 150, r.py(101.5), C.red, pop(t, T.hit + 0.15) * (1 - prog(t, T.rally + 0.4, T.rally + 0.7)), -0.06, 40);
  arrowUp(ctx, r.px(33) + 6, r.py(102.5), r.py(111.2) - 30, C.green, prog(t, T.rally + 0.8, Math.min(T.rally + 2.0, T.B1 - 0.1)), 10);
  illus(ctx, BOX.y0 - 20);
}

// ------------------------------------------------------------------ INSERT C (T.C0-T.C1): SL where the idea breaks, smaller quantity
const BOXC = { x0: 60, x1: W - 60, y0: 640, y1: 1230 };
function insertC(ctx, t) {
  const BOX = BOXC;
  fill(ctx, C.bg); grid(ctx, BOX);
  const r = chart(ctx, t < T.safe - 0.5 ? 21 : 21 + E.outCubic(prog(t, T.safe - 0.5, T.safe)), BOX);
  hl(ctx, BOX.x0, BOX.x1, r.py(LOW), C.fg, 3, [10, 10]);
  const m = E.inOutCubic(prog(t, T.move, T.move + 0.8)), y = r.py(lerp(CROWD[SHIBU], GOOD_SL, m));
  withAlpha(ctx, m, () => { ctx.fillStyle = 'rgba(255,193,7,0.10)'; ctx.fillRect(BOX.x0, r.py(LOW), BOX.x1 - BOX.x0, y - r.py(LOW)); });
  withAlpha(ctx, 1 - m, () => pill(ctx, 'Crowd SL', BOX.x1 - 10, r.py(CROWD[SHIBU]) + 40, C.red, C.fg, 1, 28, 'right'));
  hl(ctx, BOX.x0, BOX.x1, y, m < 1 ? C.red : C.acc, 6, [18, 12]);
  pill(ctx, 'Idea തെറ്റുന്നിടത്ത്', BOX.x1 - 10, y + 44, C.acc, C.bg, pop(t, T.move + 0.7), 30, 'right');
  // quantity bar shrinks so the rupee risk stays the same
  const qy = 1330, q = lerp(1, 0.45, E.inOutCubic(prog(t, T.qty, T.qty + 0.8)));
  text(ctx, 'Quantity', 70, qy - 18, font(32, 700, UI), C.muted, 'left');
  rrect(ctx, 70, qy, W - 140, 44, 12); ctx.fillStyle = C.card; ctx.fill();
  rrect(ctx, 70, qy, (W - 140) * q, 44, 12); ctx.fillStyle = C.acc; ctx.fill();
  pill(ctx, 'Risk ₹ same', W - 70, qy - 30, C.card, C.fg, pop(t, T.qty + 0.5), 28, 'right');
  // the same wick now stops above the stop
  const sk = pop(t, T.safe);
  if (sk > 0) { const x = r.px(HUNT) + 110, yy = r.py(98.95) + 4; ctx.save(); ctx.translate(x, yy); ctx.scale(sk, sk);
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, M.TAU); ctx.fillStyle = C.green; ctx.fill(); check(ctx, 0, 0, 34, C.fg, 8); ctx.restore(); }
  illus(ctx, BOX.y0 - 20);
}

// ------------------------------------------------------------------ AI shot slots (animatic slates)
const SHOTS = [
  { id: 'SH-01', t0: 0.0, t1: T.A0, who: 'ഷിബു', kind: 'AI · silent (VO on top)', cam: 'ECU, handheld, slow push-in. Night, phone glow.', act: 'Eyes widen, jaw drops.', line: 'ദാ… SL അടിച്ചു.' },
  { id: 'SH-02', t0: T.A1, t1: T.S3, who: 'ഷിബു', kind: 'AI · LIP-SYNC', cam: 'MCU to camera, slow dolly-in.', act: 'Dead-serious face.', line: 'Operator എന്നെ personal ആയിട്ട് നോക്കി വെച്ചിരിക്കുവാ. ഉറപ്പാ.' },
  { id: 'SH-03', t0: T.S3, t1: T.B0, who: 'മാഷ്', kind: 'AI · LIP-SYNC (or VO over)', cam: 'Wide two-shot, Mash in the doorway, steel tumbler.', act: 'Amused, one eyebrow raised.', line: 'Operator-ന് നിന്റെ പേര് പോലും അറിയില്ല, മോനേ.' },
  { id: 'SH-04', t0: T.B1, t1: T.C0, who: 'മാഷ്', kind: 'AI · LIP-SYNC', cam: 'MCU, slight handheld.', act: 'Serious, warm. Small hand gesture.', line: 'SL വെക്കുന്നത് സൗകര്യം നോക്കിയല്ല. നിന്റെ idea തെറ്റിയെന്ന് chart പറയുന്നിടത്താ.' },
  { id: 'SH-05', t0: T.C1, t1: T.E0, who: 'ഷിബു', kind: 'AI · LIP-SYNC', cam: 'CU. One-beat pause, then a guilty grin to camera.', act: 'Realisation, then sheepish.', line: 'അപ്പൊ… operator അല്ല. ഞാനാ.' },
  { id: 'SH-06', t0: T.E0, t1: T.END, who: 'ഷിബു', kind: 'AI · silent (loop shot)', cam: 'Matches SH-01 framing exactly.', act: 'Phone buzzes again. Hold.', line: '' },
];
function slate(ctx, t, s) {
  fill(ctx, CLEAN ? '#000' : C.slate);
  if (CLEAN) return;
  const p = prog(t, s.t0, s.t1);
  ctx.strokeStyle = C.line; ctx.lineWidth = 3; rrect(ctx, 60, 300, W - 120, 1180, 28); ctx.stroke();
  text(ctx, s.id, 110, 700, font(96, 900, DISPLAY), C.acc, 'left');
  text(ctx, `${s.t0.toFixed(1)}–${s.t1.toFixed(1)} s`, W - 110, 690, font(40, 700, UI), C.muted, 'right');
  pill(ctx, s.kind, 110, 775, s.kind.includes('LIP') ? C.red : C.card, C.fg, 1, 30, 'left');
  text(ctx, s.who, 110, 890, font(64, 800, DISPLAY), C.fg, 'left');
  const f = font(40, 600, UI); let y = 970;
  [s.cam, s.act].forEach((str) => wrap(ctx, str, f, W - 220).forEach((ln) => { text(ctx, ln, 110, y, f, C.muted, 'left'); y += 56; }));
  // a stand-in silhouette so the frame reads as "person here"
  ctx.fillStyle = C.line; ctx.beginPath(); ctx.arc(W - 260, 1170, 70, 0, M.TAU); ctx.fill();
  rrect(ctx, W - 390, 1250, 260, 140, 90); ctx.fill();
  ctx.fillStyle = C.acc; ctx.fillRect(60, 1476, (W - 120) * p, 8);
}

// ------------------------------------------------------------------ overlays (final-edit layer; drawn in the animatic only)
// Karaoke subtitles from the aligned words: a chunk = one clause of one line (split at , . ? ! …), wrapped
// to fit; said words light up, the word being spoken pops, English trading terms are yellow.
const CHUNKS = [];
function buildChunks(ctx) {
  const f = font(58, 800, UI), maxW = W - 150;
  let cur = [];
  const emit = () => {
    if (!cur.length) return;
    let n = 1; const fits = (k) => { const sz = Math.ceil(cur.length / k);
      for (let j = 0; j < cur.length; j += sz) if (textW(ctx, cur.slice(j, j + sz).map((w) => w.show).join(' '), f) > maxW) return false; return true; };
    while (!fits(n)) n++;
    const sz = Math.ceil(cur.length / n);
    for (let j = 0; j < cur.length; j += sz) CHUNKS.push(cur.slice(j, j + sz));
    cur = [];
  };
  WORDS.forEach((w, k) => { if (k && WORDS[k - 1].line !== w.line) emit(); cur.push(w); if (/[,.?!…]$/.test(w.show)) emit(); });
  emit();
}
function subtitles(ctx, t) {
  const k0 = CHUNKS.findIndex((ch, k) => t >= ch[0].t0 - 0.08 && (k + 1 >= CHUNKS.length || t < CHUNKS[k + 1][0].t0 - 0.08));
  if (k0 < 0) return;
  const ch = CHUNKS[k0], endT = ch[ch.length - 1].t1 + 0.5;
  const fb = font(58, 800, UI), gap = 16;
  const ws = ch.map((w) => textW(ctx, w.show, fb)), total = ws.reduce((x, y) => x + y, 0) + gap * (ch.length - 1);
  const k = E.outCubic(prog(t, ch[0].t0 - 0.08, ch[0].t0 + 0.1)) * clamp((endT - t) / 0.2);
  let x = (W - total) / 2;
  withAlpha(ctx, k, () => ch.forEach((w, j) => {
    const said = t >= w.t0, now = said && t < w.t1 + 0.05, sc = now ? 1 + 0.07 * bump(t, w.t0 + 0.08, 0.16) : 1;
    ctx.save(); ctx.translate(x + ws[j] / 2, 1450 + (1 - k) * 20); ctx.scale(sc, sc);
    ctx.font = fb; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = C.bg; ctx.strokeText(w.show, 0, 0);
    ctx.fillStyle = w.latin ? (said ? C.acc : 'rgba(255,193,7,0.45)') : (said ? C.fg : 'rgba(235,238,242,0.45)'); ctx.fillText(w.show, 0, 0);
    ctx.restore(); x += ws[j] + gap;
  }));
}
function hookText(ctx, t) {
  const big = (s, t0, t1, col) => {
    const k = pop(t, t0) * clamp((t1 - t) / 0.12); if (k <= 0) return;
    const f = fitFont(ctx, s, 92, 900, DISPLAY, W - 140);
    ctx.save(); ctx.translate(W / 2, 400); ctx.scale(k, k); ctx.font = f; ctx.textAlign = 'center';
    ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = C.bg; ctx.strokeText(s, 0, 0); ctx.fillStyle = col; ctx.fillText(s, 0, 0); ctx.restore();
  };
  big('SL അടിച്ചു…', 0.0, T.A0, C.fg);
  big('…പിന്നെ price പറന്നു', T.A0, T.A1, C.acc);
}
function lowerText(ctx, t) {   // the screenplay's on-screen lines over Mash's shot and insert C
  const two = (l1, l2, t0, t1, c2) => {
    const k = pop(t, t0) * clamp((t1 - t) / 0.15); if (k <= 0) return;
    withAlpha(ctx, clamp(k), () => {
      centerText(ctx, l1, 430 + (1 - k) * 30, fitFont(ctx, l1, 60, 900, DISPLAY, W - 140), C.fg);
      centerText(ctx, l2, 520 + (1 - k) * 30, fitFont(ctx, l2, 74, 900, DISPLAY, W - 140), c2);
    });
  };
  two('SL =', 'idea തെറ്റുന്ന സ്ഥലം', LN.L07.w0 + 0.3, T.C0, C.acc);
  two('SL ദൂരെയാണോ?', 'Quantity കുറയ്ക്ക്', T.C0 + 0.3, T.C1, C.acc);
}
function nameTag(ctx, t) {
  const k = pop(t, T.S3 + 0.4) * clamp((T.B0 - t) / 0.15); if (k <= 0) return;
  ctx.save(); ctx.translate(70, 1270); ctx.scale(k, k);
  rrect(ctx, 0, -50, 640, 100, 18); ctx.fillStyle = 'rgba(13,17,23,0.86)'; ctx.fill(); ctx.fillStyle = C.acc; ctx.fillRect(0, -50, 10, 100);
  text(ctx, 'മാഷ് · 62', 34, -4, font(44, 900, DISPLAY), C.fg, 'left');
  text(ctx, 'retired maths teacher', 34, 36, font(30, 600, UI), C.muted, 'left');
  ctx.restore();
}
function endCard(ctx, t) {
  const k = pop(t, T.E0 + 0.05); if (k <= 0) return;
  withAlpha(ctx, clamp(k), () => {
    ctx.fillStyle = 'rgba(13,17,23,0.82)'; rrect(ctx, 60, 360, W - 120, 330, 30); ctx.fill();
    pill(ctx, 'EP 1 · SHIBU\'S TRADE DIARY', W / 2, 440, C.acc, C.bg, 1, 34);
    centerText(ctx, 'ഓരോ ആഴ്ചയും', 545, font(54, 800, DISPLAY), C.fg);
    centerText(ctx, 'Shibu-വിന്റെ ഒരു mistake', 625, fitFont(ctx, 'Shibu-വിന്റെ ഒരു mistake', 62, 900, DISPLAY, W - 180), C.acc);
  });
  pill(ctx, 'Follow', W / 2, 790, C.acc, C.bg, pop(t, T.E0 + 0.5), 52);
}
function aiTag(ctx) { pill(ctx, 'AI · fictional story', W - 70, 250, 'rgba(13,17,23,0.75)', C.muted, 1, 26, 'right'); }
function slateTag(ctx, t) { text(ctx, `ANIMATIC · ${t.toFixed(2)} s`, 70, 252, font(26, 700, UI), C.dim, 'left'); }

// ------------------------------------------------------------------ timeline
const INSERTS = [[T.A0, T.A1, insertA], [T.B0, T.B1, insertB], [T.C0, T.C1, insertC]];
function scene(ctx, t) {
  const hand = CLEAN ? 0.25 : 0;
  const ins = INSERTS.find(([a, b]) => t >= a - hand && t < b + hand);
  if (ins) return ins[2](ctx, clamp(t, ins[0], ins[1] - 1e-3));
  const s = SHOTS.find((q) => t >= q.t0 && t < q.t1) || SHOTS[SHOTS.length - 1];
  slate(ctx, t, s);
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(60, 700, UI)], hits: HITS, samples: 8,
  init(ctx) {
    buildChunks(ctx);
    const h = (t, label, sfx, opts) => HITS.push([U(t), label, sfx, opts]);
    h(WT('L01', 1), 'SL hit (dull thud)', 'thud');
    h(T.A0 + 0.1, 'price flies', 'whoosh', { len: 0.45 });
    h(T.A0 + 0.22, 'SL HIT stamp', 'tok', { pitch: 'C3' });
    h(T.S3 + 0.05, 'Mash enters', 'click');
    h(T.B0, 'to the chart', 'whoosh', { len: 0.35 });
    h(T.low, 'swing low', 'blip', { pitch: 'E5' });
    CROWD.forEach((_, j) => h(T.crowd + j * 0.08, 'SL ' + (j + 1), 'tick'));
    h(T.all, 'everyone\'s SL', 'blip', { pitch: 'A5' });
    CROWD.forEach((_, j) => h(T.hit + j * 0.09, 'HIT ' + (j + 1), 'pop', { pitch: ['C5', 'D5', 'E5', 'F5', 'G5', 'A5'][j] }));
    h(T.hit + 0.15, 'SL hunt stamp', 'thud');
    h(T.rally + 0.8, 'rally', 'riser', { len: 1.0 });
    h(T.move, 'SL moves', 'whoosh', { len: 0.3 });
    h(T.qty, 'quantity shrinks', 'boing', { pitch: 'G4', to: 'C4' });
    h(T.safe, 'SL safe', 'bell', { pitch: 'E6' });
    h(T.me, 'ഞാനാ sting', 'impact');
    h(T.E0 + 0.05, 'end card', 'pop', { pitch: 'E5' });
    h(T.E0 + 0.5, 'Follow', 'bell', { pitch: 'A5' });
  },
  draw(ctx, u, t) {
    scene(ctx, t);
    if (CLEAN) return;
    hookText(ctx, t); lowerText(ctx, t); nameTag(ctx, t); subtitles(ctx, t); endCard(ctx, t); aiTag(ctx); slateTag(ctx, t);
  },
});
