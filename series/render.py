#!/usr/bin/env python3
"""Render a tutorial episode (list of scenes) to a 1080x1920 MP4 with voice-over.

Usage:  .venv/bin/python series/render.py phase1 1      -> series/phase1/out/ep01.mp4
Needs: ffmpeg, Pillow, numpy, macOS `say`.
"""
import importlib.util
import json
import math
import random
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import os

os.environ.setdefault("GRPC_VERBOSITY", "ERROR")  # hide harmless gRPC fork warnings
os.environ.setdefault("GLOG_minloglevel", "2")

from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
TTS_ENGINE = "google"  # "google" (natural neural voice) or "mac" (built-in `say`, offline fallback)
GOOGLE_VOICE, GOOGLE_RATE = "en-IN-Chirp3-HD-Aoede", 0.9  # Indian-English female, slightly slow
GCP_KEY = Path(__file__).resolve().parent.parent / "gcp-key.json"
VOICE, RATE = "Samantha", 145  # mac fallback: voice, words per minute
SENTENCE_PAUSE_MS, COMMA_PAUSE_MS = 450, 200  # mac fallback only
LEAD_IN, SCENE_PAD = 0.35, 1.1  # seconds of silence before / after each scene's voice
VOICE_FX = ("loudnorm=I=-16:TP=-1.5:LRA=11" if TTS_ENGINE == "google"
            else "highshelf=f=6000:g=-3,aecho=0.8:0.6:40:0.12,loudnorm=I=-16:TP=-1.5:LRA=11")

BG = (13, 17, 23)
GRID = (30, 37, 46)
FG = (235, 238, 242)
MUTED = (139, 148, 158)
GREEN = (38, 166, 154)
RED = (239, 83, 80)
ACCENT = (255, 193, 7)
BLUE = (88, 166, 255)

FONT_B = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
FONT_R = "/System/Library/Fonts/Supplemental/Arial.ttf"
_fonts = {}


def font(size, bold=True):
    key = (size, bold)
    if key not in _fonts:
        _fonts[key] = ImageFont.truetype(FONT_B if bold else FONT_R, size)
    return _fonts[key]


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def wrap(draw, text, fnt, max_w):
    lines = []
    for para in text.split("\n"):
        words, cur = para.split(), ""
        for w in words:
            test = (cur + " " + w).strip()
            if draw.textlength(test, font=fnt) <= max_w:
                cur = test
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
    return lines


def text_block(draw, text, y, size, color=FG, bold=True, max_w=W - 140, alpha=1.0, align="center", x=None):
    fnt = font(size, bold)
    col = tuple(int(c * alpha + b * (1 - alpha)) for c, b in zip(color, BG))
    for line in wrap(draw, text, fnt, max_w):
        lw = draw.textlength(line, font=fnt)
        lx = (W - lw) / 2 if align == "center" else (x if x is not None else 70)
        draw.text((lx, y), line, font=fnt, fill=col)
        y += int(size * 1.25)
    return y


# ---------- chart helpers ----------
class PriceBox:
    """Maps prices to pixel y inside a rectangle."""

    def __init__(self, top, bottom, lo, hi):
        self.top, self.bottom, self.lo, self.hi = top, bottom, lo, hi

    def y(self, p):
        return self.bottom - (p - self.lo) / (self.hi - self.lo) * (self.bottom - self.top)


def draw_grid(draw, top, bottom):
    for i in range(6):
        y = top + i * (bottom - top) / 5
        draw.line([(60, y), (W - 60, y)], fill=GRID, width=2)


def draw_candle(draw, cx, width, o, h, l, c, box, alpha=1.0, outline=None):
    color = GREEN if c >= o else RED
    col = tuple(int(v * alpha + b * (1 - alpha)) for v, b in zip(color, BG))
    wick_w = max(3, int(width * 0.12))
    draw.line([(cx, box.y(h)), (cx, box.y(l))], fill=col, width=wick_w)
    y1, y2 = sorted([box.y(o), box.y(c)])
    if y2 - y1 < 4:
        y1, y2 = (y1 + y2) / 2 - 2, (y1 + y2) / 2 + 2
    draw.rectangle([cx - width / 2, y1, cx + width / 2, y2], fill=col)
    if outline:
        pad = 16
        draw.rounded_rectangle([cx - width / 2 - pad, box.y(h) - pad, cx + width / 2 + pad, box.y(l) + pad],
                               radius=14, outline=outline, width=5)


def label_arrow(draw, x_from, y, x_to, text, color=FG, size=44, alpha=1.0):
    col = tuple(int(v * alpha + b * (1 - alpha)) for v, b in zip(color, BG))
    draw.line([(x_from, y), (x_to, y)], fill=col, width=4)
    fnt = font(size)
    lines = text.split("\n")
    line_h = size * 1.15
    y0 = y - size * 0.6 - (len(lines) - 1) * line_h / 2
    for i, line in enumerate(lines):
        ly = y0 + i * line_h
        if x_to > x_from:
            draw.text((x_to + 14, ly), line, font=fnt, fill=col)
        else:
            tw = draw.textlength(line, font=fnt)
            draw.text((x_to - 14 - tw, ly), line, font=fnt, fill=col)


def random_walk(n, seed=7, start=100.0, drift=0.0, vol=1.6):
    rnd = random.Random(seed)
    out, price = [], start
    for _ in range(n):
        o = price
        c = o + rnd.gauss(drift, vol)
        h = max(o, c) + abs(rnd.gauss(0, vol * 0.6))
        l = min(o, c) - abs(rnd.gauss(0, vol * 0.6))
        out.append((o, h, l, c))
        price = c
    return out


# ---------- scene painters: fn(draw, t_seconds, dur, scene) ----------
def header(draw, ep):
    draw.text((70, 90), ep["series"], font=font(38), fill=ACCENT)
    draw.text((70, 140), f"Ep {ep['num']}/{ep['total']}", font=font(34, False), fill=MUTED)
    handle = ep.get("handle", "")
    hw = draw.textlength(handle, font=font(34, False))
    draw.text((W - 70 - hw, 140), handle, font=font(34, False), fill=MUTED)


def caption(draw, text, t):
    if text:
        text_block(draw, text, 1420, 50, FG, bold=True, alpha=ease(t / 0.3))


def scene_title(draw, t, dur, s):
    a = ease(t / 0.6)
    y = text_block(draw, s["title"], 700, 110, FG, alpha=a)
    if s.get("subtitle"):
        text_block(draw, s["subtitle"], y + 40, 54, ACCENT, bold=False, alpha=ease((t - 0.4) / 0.6))


def scene_form_candle(draw, t, dur, s):
    """A single candle forms by following a price path."""
    path = s["path"]  # e.g. [100, 97, 108, 105]
    lo, hi = min(path) - 3, max(path) + 3
    box = PriceBox(400, 1320, lo, hi)
    draw_grid(draw, 400, 1320)
    form_t = min(1.0, t / (dur * 0.8))
    seg = form_t * (len(path) - 1)
    i = min(int(seg), len(path) - 2)
    cur = path[i] + (path[i + 1] - path[i]) * ease(seg - i)
    seen = path[: i + 1] + [cur]
    draw_candle(draw, W / 2, 200, path[0], max(seen), min(seen), cur, box)
    draw.text((W / 2 + 160, box.y(cur) - 28), f"{cur:.1f}", font=font(44), fill=ACCENT)
    draw_notes(draw, t, dur, s.get("notes"), box, W / 2)
    if s.get("timer"):
        draw.text((70, 1345), f"{s["timer"]} {int(form_t * 100)}%", font=font(40, False), fill=MUTED)


def scene_ohlc(draw, t, dur, s):
    o, h, l, c = s["ohlc"]
    box = PriceBox(400, 1320, l - 3, h + 3)
    draw_grid(draw, 400, 1320)
    draw_candle(draw, W / 2, 200, o, h, l, c, box)
    labels = s.get("labels", [("High", h), ("Open", o), ("Close", c), ("Low", l)])
    step = dur * 0.8 / max(1, len(labels))
    for k, (name, price) in enumerate(labels):
        a = ease((t - k * step) / 0.4)
        if a <= 0:
            continue
        side = 1 if name in ("High", "Close", "Body") else -1
        x0 = W / 2 + side * 110
        label_arrow(draw, x0, box.y(price), x0 + side * 120, f"{name}  {price:g}", ACCENT if name in ("High", "Low") else BLUE, alpha=a)


def scene_body_wick(draw, t, dur, s):
    o, h, l, c = s["ohlc"]
    box = PriceBox(400, 1320, l - 3, h + 3)
    draw_grid(draw, 400, 1320)
    draw_candle(draw, W / 2, 200, o, h, l, c, box)
    a1, a2, a3 = ease(t / 0.5), ease((t - dur * 0.3) / 0.5), ease((t - dur * 0.55) / 0.5)
    top, bot = max(o, c), min(o, c)
    if a1 > 0:
        col = tuple(int(v * a1 + b * (1 - a1)) for v, b in zip(ACCENT, BG))
        draw.rounded_rectangle([W / 2 - 125, box.y(top) - 10, W / 2 + 125, box.y(bot) + 10], radius=10, outline=col, width=5)
        label_arrow(draw, W / 2 + 135, box.y((top + bot) / 2), W / 2 + 230, "Body", ACCENT, alpha=a1)
    if a2 > 0:
        label_arrow(draw, W / 2 - 20, box.y((h + top) / 2), W / 2 - 180, "Upper wick", BLUE, size=40, alpha=a2)
    if a3 > 0:
        label_arrow(draw, W / 2 - 20, box.y((l + bot) / 2), W / 2 - 180, "Lower wick", BLUE, size=40, alpha=a3)


def scene_chart(draw, t, dur, s):
    candles = s.get("candles") or random_walk(s.get("n", 14), s.get("seed", 7), drift=s.get("drift", 0.0))
    overlays, hlines = s.get("overlays", []), s.get("hlines", [])
    extra = [v for o in overlays for v in o["values"] if v is not None] + [h["price"] for h in hlines]
    lo = min([x[2] for x in candles] + extra) - 2
    hi = max([x[1] for x in candles] + extra) + 2
    top = s.get("top", 400)
    box = PriceBox(top, 1320, lo, hi)
    draw_grid(draw, top, 1320)
    n = len(candles)
    slot = (W - 160) / n
    shown = n if not s.get("reveal") else min(n, int(t / (dur * 0.7) * n) + 1)
    hl = set(s.get("highlight", []))
    hl_at = s.get("hl_at", 0.4)
    hide_last = s.get("hide_last", False)
    for k in range(shown):
        cx = 80 + slot * (k + 0.5)
        if hide_last and k == n - 1:
            # mystery candle: pulsing "?" box where the next candle will be
            pulse = 0.6 + 0.4 * abs(math.sin(t * 3))
            col = tuple(int(v * pulse + b * (1 - pulse)) for v, b in zip(ACCENT, BG))
            mid = candles[k - 1][3] if k else (hi + lo) / 2
            span = (hi - lo) * 0.2
            y1, y2 = box.y(min(hi, mid + span)), box.y(max(lo, mid - span))
            draw.rounded_rectangle([cx - slot * 0.42, y1, cx + slot * 0.42, y2], radius=14, outline=col, width=5)
            qf = font(int(min(110, slot * 0.9)))
            qw = draw.textlength("?", font=qf)
            draw.text((cx - qw / 2, (y1 + y2) / 2 - qf.size * 0.6), "?", font=qf, fill=col)
            continue
        draw_candle(draw, cx, slot * 0.62, *candles[k], box,
                    outline=ACCENT if (k in hl and t >= dur * hl_at) else None)
    # horizontal levels: {"price", "color", "label", "at" (0..1 of scene)}; dashed line across the chart
    for hline in hlines:
        a = ease((t - dur * hline.get("at", 0.0)) / 0.4)
        if a <= 0:
            continue
        col = _mix(COLORS.get(hline.get("color", "accent"), ACCENT), a)
        y = box.y(hline["price"])
        for x in range(70, W - 70, 36):
            draw.line([(x, y), (min(W - 70, x + 20), y)], fill=col, width=4)
        if hline.get("label"):
            fnt = font(36)
            draw.text((86, y - 46), hline["label"], font=fnt, fill=col)
    # indicator lines: {"values": [per candle or None], "color", "label"}; drawn as far as candles are shown
    for j, ov in enumerate(overlays):
        a = ease((t - dur * ov.get("at", 0.0)) / 0.5)
        if a <= 0:
            continue
        col = _mix(COLORS.get(ov.get("color", "accent"), ACCENT), a)
        pts = [(80 + slot * (k + 0.5), box.y(v)) for k, v in enumerate(ov["values"][:shown]) if v is not None]
        if len(pts) > 1:
            draw.line(pts, fill=col, width=7, joint="curve")
        if ov.get("label"):
            draw.text((90, top + 14 + j * 50), "— " + ov["label"], font=font(38), fill=col)
    # swing labels: [(index, "high"|"low", text, color)], revealed one by one
    labels = s.get("swing_labels", [])
    lab_at = s.get("label_at", 0.3)
    step = (dur * 0.6) / max(1, len(labels))
    for j, (k, where, txt, col) in enumerate(labels):
        if k >= shown:
            continue
        a = 1.0 if lab_at == 0 else ease((t - dur * lab_at - j * step) / 0.35)
        if a <= 0:
            continue
        cx = 80 + slot * (k + 0.5)
        color = COLORS.get(col, ACCENT)
        c = tuple(int(v * a + b * (1 - a)) for v, b in zip(color, BG))
        fnt = font(40)
        tw = draw.textlength(txt, font=fnt)
        o, h, l, cl = candles[k]
        y = box.y(h) - 62 if where == "high" else box.y(l) + 16
        draw.text((cx - tw / 2, y), txt, font=fnt, fill=c)
        dy = box.y(h) - 12 if where == "high" else box.y(l) + 12
        draw.ellipse([cx - 7, dy - 7, cx + 7, dy + 7], fill=c)


def scene_hook(draw, t, dur, s):
    """Opening scene: bold claim on screen from frame 1, with the pattern on a mini chart."""
    text_block(draw, s["claim"], 250, 80, FG, alpha=1.0)
    scene_chart(draw, t, dur, dict(s, top=640, hl_at=0.0, label_at=0))


def scene_guess(draw, t, dur, s):
    """Open loop: a question from frame 1, chart with the answer hidden, 'answer at the end' prompt."""
    text_block(draw, s["question"], 230, 84, FG, alpha=1.0)
    scene_chart(draw, t, dur, dict(s, top=600, hl_at=0.0, label_at=0, reveal=False,
                                   swing_labels=s.get("swing_labels_q", [])))
    if s.get("prompt", True):
        a = ease((t - 0.8) / 0.4)
        text_block(draw, s.get("prompt_text", "Guess now. Answer at the end"), 1390, 48, ACCENT, alpha=a)


def scene_reveal(draw, t, dur, s):
    """Close the loop: show the hidden answer with a big verdict."""
    text_block(draw, "Answer:", 200, 56, MUTED, alpha=1.0)
    text_block(draw, s["answer"], 270, 92, COLORS.get(s.get("answer_color", "accent"), ACCENT), alpha=ease(t / 0.3))
    n = len(s["candles"])
    hl = s.get("highlight_reveal", [n - 1])
    scene_chart(draw, t, dur, dict(s, top=600, hl_at=0.0, label_at=0, reveal=False, hide_last=False, highlight=hl))


def scene_bullets(draw, t, dur, s):
    y = 520
    if s.get("heading"):
        y = text_block(draw, s["heading"], 420, 72, ACCENT) + 40
    step = dur * 0.75 / max(1, len(s["bullets"]))
    for k, b in enumerate(s["bullets"]):
        a = ease((t - k * step) / 0.4)
        if a <= 0:
            continue
        col = tuple(int(v * a + bb * (1 - a)) for v, bb in zip(FG, BG))
        draw.ellipse([90, y + 18, 114, y + 42], fill=tuple(int(v * a + bb * (1 - a)) for v, bb in zip(GREEN, BG)))
        y = text_block(draw, b, y, 56, FG, alpha=a, align="left", x=140, max_w=W - 210) + 36


COLORS = {"green": GREEN, "red": RED, "accent": ACCENT, "blue": BLUE, "fg": FG, "muted": MUTED}


def draw_notes(draw, t, dur, notes, box, cx, half=110):
    """Arrow labels pointing at a price. note = {price, text, side: 'left'|'right', color, at (0..1 of scene)}."""
    for n in notes or []:
        a = ease((t - n.get("at", 0.8) * dur) / 0.4)
        if a <= 0:
            continue
        side = 1 if n.get("side", "right") == "right" else -1
        x0 = cx + side * (half + 10)
        label_arrow(draw, x0, box.y(n["price"]), x0 + side * 90, n["text"],
                    COLORS.get(n.get("color", "accent"), ACCENT), size=n.get("size", 42), alpha=a)


def scene_compare(draw, t, dur, s):
    """Candles side by side, each with a label above. candles = [{ohlc, label, sub, notes}]."""
    items = s["candles"]
    lo = min(c["ohlc"][2] for c in items) - 3
    hi = max(c["ohlc"][1] for c in items) + 3
    box = PriceBox(520, 1320, lo, hi)
    draw_grid(draw, 520, 1320)
    k = len(items)
    slot = (W - 160) / k
    step = dur * 0.5 / k
    for i, c in enumerate(items):
        a = ease((t - i * step) / 0.5)
        if a <= 0:
            continue
        cx = 80 + slot * (i + 0.5)
        o, h, l, cl = c["ohlc"]
        draw_candle(draw, cx, min(170, slot * 0.45), o, h, l, cl, box, alpha=a)
        color = c.get("color") or (GREEN if cl >= o else RED)
        color = COLORS.get(color, color) if isinstance(color, str) else color
        big, small = (62, 42) if k <= 2 else (46, 32)
        for txt, y, size, col, bold in ((c.get("label", ""), 300, big, color, True), (c.get("sub", ""), 385, small, MUTED, False)):
            if txt:
                fnt = font(size, bold)
                tw = draw.textlength(txt, font=fnt)
                cc = tuple(int(v * a + b * (1 - a)) for v, b in zip(col, BG))
                draw.text((cx - tw / 2, y), txt, font=fnt, fill=cc)
        draw_notes(draw, t, dur, c.get("notes"), box, cx, half=min(85, slot * 0.25))


# ---------- tier list (S/A/B/C board, one card flies in per scene) ----------
TIERS = [("S", GREEN), ("A", BLUE), ("B", ACCENT), ("C", RED)]
TIER_COLOR = dict(TIERS)
CARD_BG = (22, 28, 36)
ROW_TOP, ROW_H, ROW_GAP = 350, 175, 14
SLOT_W, SLOT_H, SLOT_X0, SLOT_GAP = 200, 155, 250, 14
BIG = (310, 1150, 770, 1420)  # card on show before it flies into its row
_ind_cache = {}


def _mix(col, a):
    return tuple(int(v * a + b * (1 - a)) for v, b in zip(col, BG))


def _ema(xs, n):
    k, out = 2 / (n + 1), []
    for x in xs:
        out.append(x if not out else out[-1] + k * (x - out[-1]))
    return out


def _ind_data(kind):
    """Illustrative candles + indicator series for a mini chart (no real prices)."""
    if kind in _ind_cache:
        return _ind_cache[kind]
    drift = {"supertrend": 0.0, "macd": 0.0, "rsi": 0.0, "bollinger": 0.0}.get(kind, 0.6)
    seed = {"ema": 3, "vwap": 11, "supertrend": 5, "cpr": 8, "rsi": 21, "macd": 4, "bollinger": 9, "adx": 2}[kind]
    if kind in ("supertrend", "macd", "rsi"):  # up-leg then down-leg so the indicator flips
        c = random_walk(10, seed, 100, 1.1, 1.2)
        c += random_walk(8, seed + 1, c[-1][3], -1.4, 1.2)
    else:
        c = random_walk(18, seed, 100, drift, 1.3)
    closes = [x[3] for x in c]
    lines, panel = [], None
    if kind == "ema":
        lines = [(_ema(closes, 3), ACCENT), (_ema(closes, 8), BLUE)]
    elif kind == "vwap":
        tp = [(h + l + cl) / 3 for _, h, l, cl in c]
        lines = [([sum(tp[:i + 1]) / (i + 1) for i in range(len(tp))], ACCENT)]
    elif kind == "supertrend":
        st, up, prev = [], True, None
        for i, (o, h, l, cl) in enumerate(c):
            atr = sum(x[1] - x[2] for x in c[max(0, i - 2):i + 1]) / min(3, i + 1)
            mid = (h + l) / 2
            lo_b, hi_b = mid - 1.6 * atr, mid + 1.6 * atr
            if prev is None:
                val = lo_b
            elif up:
                val = max(prev, lo_b)
                if cl < val:
                    up, val = False, hi_b
            else:
                val = min(prev, hi_b)
                if cl > val:
                    up, val = True, lo_b
            st.append((val, GREEN if up else RED))
            prev = val
        lines = [("st", st)]
    elif kind == "bollinger":
        mid, upp, low = [], [], []
        for i in range(len(closes)):
            w = closes[max(0, i - 4):i + 1]
            m = sum(w) / len(w)
            sd = (sum((x - m) ** 2 for x in w) / len(w)) ** 0.5 + 0.8
            mid.append(m), upp.append(m + 2 * sd), low.append(m - 2 * sd)
        lines = [(upp, BLUE), (mid, MUTED), (low, BLUE)]
    elif kind == "cpr":
        lines = [("cpr", None)]
    elif kind == "rsi":
        g = [max(0, b - a) for a, b in zip(closes, closes[1:])]
        ls = [max(0, a - b) for a, b in zip(closes, closes[1:])]
        ag, al = _ema(g, 5), _ema(ls, 5)
        panel = ("rsi", [50] + [100 - 100 / (1 + a / (b + 1e-9)) for a, b in zip(ag, al)])
    elif kind == "macd":
        m = [a - b for a, b in zip(_ema(closes, 4), _ema(closes, 9))]
        sig = _ema(m, 3)
        panel = ("macd", (m, sig))
    elif kind == "adx":
        panel = ("adx", [12 + 30 * (1 - math.exp(-i / 6)) for i in range(len(c))])
    _ind_cache[kind] = (c, lines, panel)
    return _ind_cache[kind]


def draw_indicator(draw, kind, rect, a):
    x0, y0, x1, y1 = rect
    c, lines, panel = _ind_data(kind)
    split = y0 + (y1 - y0) * (0.58 if panel else 1.0)
    vals = [v for x in c for v in x[1:3]]
    for ser, _ in lines:
        if ser not in ("st", "cpr"):
            vals += ser
    lo, hi = min(vals), max(vals)
    pad = (hi - lo) * 0.08
    box = PriceBox(y0 + 4, split - 4, lo - pad, hi + pad)
    n = len(c)
    step = (x1 - x0) / n
    xs = [x0 + step * (i + 0.5) for i in range(n)]
    lw = max(2, int((x1 - x0) / 120))
    if lines and lines[0][0] == "cpr":
        mid = (lo + hi) / 2
        tc, bc = box.y(mid + (hi - lo) * 0.06), box.y(mid - (hi - lo) * 0.06)
        draw.rectangle([x0, tc, x1, bc], fill=_mix((40, 70, 110), a))
        for yy, col in ((box.y(hi - (hi - lo) * 0.1), RED), (box.y(lo + (hi - lo) * 0.1), GREEN)):
            for xx in range(int(x0), int(x1), lw * 6):
                draw.line([(xx, yy), (min(x1, xx + lw * 3), yy)], fill=_mix(col, a), width=lw)
    for i, (o, h, l, cl) in enumerate(c):
        draw_candle(draw, xs[i], step * 0.6, o, h, l, cl, box, alpha=a)
    for ser, col in lines:
        if ser == "st":
            for i in range(1, n):
                (v0, c0), (v1, c1) = col[i - 1], col[i]
                if c0 == c1:
                    draw.line([(xs[i - 1], box.y(v0)), (xs[i], box.y(v1))], fill=_mix(c1, a), width=lw + 1)
        elif ser != "cpr":
            draw.line([(xs[i], box.y(v)) for i, v in enumerate(ser)], fill=_mix(col, a), width=lw + 1)
    if panel:
        py0, py1 = split + 6, y1 - 4
        draw.line([(x0, split + 2), (x1, split + 2)], fill=_mix(GRID, a), width=2)
        kind_p, data = panel
        if kind_p == "rsi":
            pb = PriceBox(py0, py1, 0, 100)
            for lvl, col in ((70, RED), (30, GREEN)):
                draw.line([(x0, pb.y(lvl)), (x1, pb.y(lvl))], fill=_mix(col, a * 0.7), width=max(1, lw - 1))
            draw.line([(xs[i], pb.y(v)) for i, v in enumerate(data)], fill=_mix((180, 130, 255), a), width=lw + 1)
        elif kind_p == "adx":
            pb = PriceBox(py0, py1, 0, 50)
            draw.line([(xs[i], pb.y(v)) for i, v in enumerate(data)], fill=_mix(ACCENT, a), width=lw + 1)
        else:
            m, sig = data
            r = max(abs(v) for v in m + sig) + 1e-6
            pb = PriceBox(py0, py1, -r, r)
            for i, v in enumerate(m):
                draw.rectangle([xs[i] - step * 0.3, min(pb.y(0), pb.y(v)), xs[i] + step * 0.3, max(pb.y(0), pb.y(v))],
                               fill=_mix(GREEN if v >= 0 else RED, a * 0.6))
            draw.line([(xs[i], pb.y(v)) for i, v in enumerate(m)], fill=_mix(BLUE, a), width=lw)
            draw.line([(xs[i], pb.y(v)) for i, v in enumerate(sig)], fill=_mix(ACCENT, a), width=lw)


def draw_card(draw, card, rect, a=1.0, border=None):
    x0, y0, x1, y1 = rect
    w = x1 - x0
    draw.rounded_rectangle(rect, radius=int(w * 0.06), fill=_mix(CARD_BG, a),
                           outline=_mix(border or GRID, a), width=max(2, int(w / 90)))
    name_size = max(24, int(w * 0.12))
    fnt = font(name_size)
    pad = w * 0.06
    draw_indicator(draw, card["kind"], (x0 + pad, y0 + pad, x1 - pad, y1 - name_size * 1.55), a)
    tw = draw.textlength(card["name"], font=fnt)
    draw.text((x0 + (w - tw) / 2, y1 - name_size * 1.35), card["name"], font=fnt, fill=_mix(FG, a))


def slot_rect(tier, i):
    r = [t for t, _ in TIERS].index(tier)
    y = ROW_TOP + r * (ROW_H + ROW_GAP) + (ROW_H - SLOT_H) / 2
    x = SLOT_X0 + i * (SLOT_W + SLOT_GAP)
    return (x, y, x + SLOT_W, y + SLOT_H)


def draw_board(draw, placed, glow=None, glow_a=0.0):
    text_block(draw, "INDICATOR TIER LIST", 205, 64, FG)
    text_block(draw, "Ranked for beginners  |  Nifty & Bank Nifty", 285, 34, MUTED, bold=False)
    for r, (tier, col) in enumerate(TIERS):
        y = ROW_TOP + r * (ROW_H + ROW_GAP)
        draw.rounded_rectangle([232, y, W - 60, y + ROW_H], radius=18, fill=(19, 24, 31))
        draw.rounded_rectangle([70, y, 220, y + ROW_H], radius=18, fill=_mix(col, 0.22), outline=col, width=4)
        fnt = font(92)
        tw = draw.textlength(tier, font=fnt)
        draw.text((145 - tw / 2, y + 22), tier, font=fnt, fill=col)
        if glow == tier and glow_a > 0:
            draw.rounded_rectangle([62, y - 8, W - 52, y + ROW_H + 8], radius=24,
                                   outline=_mix(ACCENT, glow_a), width=7)
    count = {}
    for card in placed:
        i = count.get(card["tier"], 0)
        count[card["tier"]] = i + 1
        draw_card(draw, card, slot_rect(card["tier"], i), border=TIER_COLOR[card["tier"]])
    return count


def tier_fly_times(dur):
    start = max(0.6, dur - 0.95)
    return start, start + 0.4  # flight start, landing (pop)


def scene_tier_hook(draw, t, dur, s):
    draw_board(draw, [])
    y = text_block(draw, s["question"], 1130, 76, FG)
    a = ease((t - 0.8) / 0.4)
    text_block(draw, s.get("names", ""), y + 25, 38, MUTED, bold=False, alpha=a)
    text_block(draw, s.get("prompt_text", "Guess before the reveal"), y + 100, 48, ACCENT, alpha=a)


def scene_tier_card(draw, t, dur, s):
    card = s["card"]
    count = draw_board(draw, s["placed"])
    target = slot_rect(card["tier"], count.get(card["tier"], 0))
    fly0, land = tier_fly_times(dur)
    if t < fly0:
        a = ease(t / 0.35)
        dy = (1 - a) * 120
        rect = (BIG[0], BIG[1] + dy, BIG[2], BIG[3] + dy)
        draw_card(draw, card, rect, a=a)
        text_block(draw, "Which tier?", 1440, 40, MUTED, bold=False, alpha=a)
    else:
        k = ease((t - fly0) / (land - fly0))
        rect = tuple(b + (g - b) * k for b, g in zip(BIG, target))
        draw_card(draw, card, rect, border=TIER_COLOR[card["tier"]] if k >= 1 else None)


def scene_tier_reveal(draw, t, dur, s):
    glow = 0.55 + 0.45 * math.sin(t * 2 * math.pi * 1.2)
    draw_board(draw, s["placed"], glow="S", glow_a=glow)
    text_block(draw, s["answer"], 1150, 76, GREEN, alpha=ease(t / 0.3))
    text_block(draw, s.get("cta", "Save this & follow"), 1300, 52, ACCENT, alpha=ease((t - dur * 0.45) / 0.4))


PAINTERS = {
    "tier_hook": scene_tier_hook,
    "tier_card": scene_tier_card,
    "tier_reveal": scene_tier_reveal,
    "guess": scene_guess,
    "reveal": scene_reveal,
    "hook": scene_hook,
    "compare": scene_compare,
    "title": scene_title,
    "form_candle": scene_form_candle,
    "ohlc": scene_ohlc,
    "body_wick": scene_body_wick,
    "chart": scene_chart,
    "bullets": scene_bullets,
}


# ---------- audio + video ----------
_gclient = None


def tts(text, out_path):
    if TTS_ENGINE == "google":
        return tts_google(text, out_path)
    return tts_mac(text, out_path)


def tts_google(text, out_path):
    global _gclient
    from google.cloud import texttospeech as gtts
    if _gclient is None:
        _gclient = gtts.TextToSpeechClient.from_service_account_json(str(GCP_KEY))
    r = _gclient.synthesize_speech(
        input=gtts.SynthesisInput(text=text.strip()),
        voice=gtts.VoiceSelectionParams(language_code=GOOGLE_VOICE[:5], name=GOOGLE_VOICE),
        audio_config=gtts.AudioConfig(audio_encoding=gtts.AudioEncoding.LINEAR16,
                                      speaking_rate=GOOGLE_RATE, sample_rate_hertz=48000))
    Path(out_path).write_bytes(r.audio_content)  # WAV (LINEAR16 includes a header)


def tts_mac(text, out_path):
    import re
    text = re.sub(r"([.?!])\s+", rf"\1 [[slnc {SENTENCE_PAUSE_MS}]] ", text.strip())
    text = re.sub(r",\s+", f", [[slnc {COMMA_PAUSE_MS}]] ", text)
    subprocess.run(["say", "-v", VOICE, "-r", str(RATE), "-o", str(out_path), text], check=True)


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


SFX_DIR = Path(__file__).resolve().parent / "sfx"
SFX_GAIN = {"whoosh": 0.34, "pop": 0.45, "ding": 0.42, "tick": 0.4}  # relative to the -16 LUFS voice


def sfx_events(scene, dur):
    """(time_s, sound) pairs timed to the exact moments the painters animate things."""
    t, ev = scene["type"], []
    if t == "tier_hook":
        ev += [(0.0, "whoosh"), (0.8, "pop")]
    elif t == "tier_card":
        ev += [(0.0, "whoosh"), (tier_fly_times(dur)[1], "pop")]
    elif t == "tier_reveal":
        ev.append((0.0, "ding"))
    elif t in ("guess", "hook"):
        ev.append((0.0, "whoosh"))
        if t == "guess" and scene.get("prompt", True):
            ev.append((0.8, "pop"))                      # "Guess now…" line fades in at 0.8 s
    elif t == "reveal":
        ev.append((0.0, "ding"))                         # answer appears
    elif t == "title":
        ev.append((0.0, "whoosh"))
    elif t == "compare":
        k = len(scene["candles"])
        ev += [(i * dur * 0.5 / k, "whoosh") for i in range(k)]
    elif t == "bullets":
        k = len(scene["bullets"])
        ev += [(i * dur * 0.75 / k, "pop") for i in range(k)]
    elif t == "form_candle":
        ev += [(n.get("at", 0.8) * dur, "pop") for n in scene.get("notes", [])]
    elif t in ("ohlc", "body_wick"):
        ev.append((0.0, "whoosh"))
    if t == "chart":
        n = len(scene.get("candles") or []) or scene.get("n", 14)
        if scene.get("reveal"):
            ev += [(k / n * dur * 0.7, "tick") for k in range(1, n)]
        if scene.get("highlight"):
            ev.append((dur * scene.get("hl_at", 0.4), "pop"))
        labels = scene.get("swing_labels", [])
        if labels:
            step = dur * 0.6 / len(labels)
            ev += [(dur * scene.get("label_at", 0.3) + j * step, "pop") for j in range(len(labels))]
    return sorted((round(x, 3), name) for x, name in ev if 0 <= x < dur - 0.05)


def render_scene(ep, scene, audio, out_mp4):
    # opening scenes speak on frame 0 (research: speech in the first second holds viewers)
    lead = 0.0 if scene["type"] in ("guess", "hook", "tier_hook") else scene.get("lead_in", ep.get("lead_in", LEAD_IN))
    dur = lead + duration(audio) + scene.get("pad", ep.get("pad", SCENE_PAD))
    frames = int(math.ceil(dur * FPS))
    events = sfx_events(scene, dur)
    scene["_sfx"] = events  # kept for the sound check
    voice = f"[1:a]adelay={max(1, int(lead * 1000))}:all=1,{VOICE_FX},apad[v]"
    chains = [voice] + [f"[{i + 2}:a]adelay={max(1, int(t0 * 1000))}:all=1,volume={SFX_GAIN[n]},apad[s{i}]"
                        for i, (t0, n) in enumerate(events)]
    mix = ";".join(chains) + ";" + "".join(["[v]"] + [f"[s{i}]" for i in range(len(events))]) + \
        f"amix=inputs={len(events) + 1}:normalize=0:duration=first,alimiter=limit=0.89,aresample=48000[aout]"
    proc = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error",
         "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-i", str(audio), *sum((["-i", str(SFX_DIR / f"{n}.wav")] for _, n in events), []),
         "-filter_complex", mix + f";[aout]atrim=end_sample={frames * 48000 // FPS}[aex]",
         "-map", "0:v", "-frames:v", str(frames),
         "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "20", "-an", str(out_mp4),
         "-map", "[aex]", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", str(Path(out_mp4).with_suffix(".wav"))],
        stdin=subprocess.PIPE)
    painter = PAINTERS[scene["type"]]
    for f in range(frames):
        t = f / FPS
        img = Image.new("RGB", (W, H), BG)
        d = ImageDraw.Draw(img)
        header(d, ep)
        painter(d, t, dur, scene)
        caption(d, scene.get("caption"), t)
        proc.stdin.write(img.tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        sys.exit(f"ffmpeg failed on scene {scene['type']}")
    return frames / FPS


def render_episode(phase, num):
    root = Path(__file__).resolve().parent / phase
    spec = importlib.util.spec_from_file_location("episodes", root / "episodes.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    ep = dict(mod.SERIES, **mod.EPISODES[num])
    ep["num"] = num
    out_dir = root / "out"
    out_dir.mkdir(exist_ok=True)
    final = out_dir / f"ep{num:02d}.mp4"
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        parts, durs = [], []
        for i, scene in enumerate(ep["scenes"]):
            audio = tmp / (f"s{i}.wav" if TTS_ENGINE == "google" else f"s{i}.aiff")
            tts(scene["say"], audio)
            trimmed = tmp / f"s{i}_trim.wav"
            trim = "silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.02"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(audio), "-af",
                            f"{trim},areverse,{trim},areverse", str(trimmed)], check=True)
            audio = trimmed
            part = tmp / f"s{i}.mp4"
            durs.append(render_scene(ep, scene, audio, part))
            parts.append(part)
            print(f"  scene {i + 1}/{len(ep['scenes'])} done")
        vlist, alist = tmp / "v.txt", tmp / "a.txt"
        vlist.write_text("".join(f"file '{p}'\n" for p in parts))
        alist.write_text("".join(f"file '{p.with_suffix('.wav')}'\n" for p in parts))
        total = sum(durs)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error",
                        "-f", "concat", "-safe", "0", "-i", str(vlist),
                        "-f", "concat", "-safe", "0", "-i", str(alist),
                        "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000", "-c:a", "aac", "-b:a", "128k",
                        "-ac", "2", "-t", f"{total:.3f}", "-movflags", "+faststart", str(final)], check=True)
        events = [(round(sum(_p_dur for _p_dur in durs[:i]) + t0, 3), n)
                  for i, sc in enumerate(ep["scenes"]) for t0, n in sc.get("_sfx", [])]
        (out_dir / f"ep{num:02d}.sfx.json").write_text(json.dumps(events))
    print(f"Done: {final}  ({duration(final):.1f}s)")
    return final


if __name__ == "__main__":
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg not found. Install with: brew install ffmpeg")
    if len(sys.argv) != 3:
        sys.exit("Usage: render.py <phase> <episode number>")
    render_episode(sys.argv[1], int(sys.argv[2]))
