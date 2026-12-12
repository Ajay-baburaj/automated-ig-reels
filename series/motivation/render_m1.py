#!/usr/bin/env python3
"""Motivation Reel 1, "Zoom out": a red crash, then the camera pulls back to show it's a dip in a long uptrend.

No voice. Text + glow line + one whoosh. Music is attached on Instagram via audio_id (not baked in).
The chart is illustrative (generated), never real prices.
Usage: .venv/bin/python series/motivation/render_m1.py  ->  series/motivation/out/m01.mp4
"""
import math
import random
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from render import ACCENT, BG, FG, FPS, GREEN, GRID, H, MUTED, RED, W, ease, font, wrap  # noqa: E402

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
DUR = 9.5
UP_COL = (60, 230, 200)  # glowing teal for the uptrend
TOP, BOTTOM, LEFT, RIGHT = 760, 1720, 40, W - 40

# ---- illustrative series: long uptrend with one sharp dip near the end ----
rnd = random.Random(12)
N, DIP0, DIP1 = 520, 360, 388  # dip runs from DIP0 (peak) to DIP1 (bottom)
vals, v = [], 100.0
for i in range(N):
    if DIP0 <= i < DIP1:
        v += -1.6 + rnd.gauss(0, 0.9)
    else:
        v += 0.55 + rnd.gauss(0, 1.1)
    vals.append(v)

# camera: (first index, last index) of the visible window
START_WIN = (DIP0 - 8, DIP1)
END_WIN = (0, N - 1)
DRAW_T = (0.3, 2.9)     # line draws down the crash
ZOOM_T = (3.0, 6.0)     # camera pulls back
WHOOSH_AT = ZOOM_T[0]


def window(t):
    if t < ZOOM_T[0]:
        k = 0.0
    else:
        k = ease((t - ZOOM_T[0]) / (ZOOM_T[1] - ZOOM_T[0]))
    k = 1 - (1 - k) ** 2  # fast start, soft landing
    a = START_WIN[0] + (END_WIN[0] - START_WIN[0]) * k
    b = START_WIN[1] + (END_WIN[1] - START_WIN[1]) * k
    return a, b, k


def visible_end(t):
    if t < DRAW_T[0]:
        return START_WIN[0] + 2
    if t < DRAW_T[1]:
        return int(START_WIN[0] + 2 + (DIP1 - START_WIN[0] - 2) * ((t - DRAW_T[0]) / (DRAW_T[1] - DRAW_T[0])))
    if t < ZOOM_T[0]:
        return DIP1
    return int(DIP1 + (N - 1 - DIP1) * ease((t - ZOOM_T[0]) / (ZOOM_T[1] - ZOOM_T[0] + 0.3)))


def y_range(a, b, k):
    def fit(lo_i, hi_i):
        seg = vals[lo_i:hi_i + 1]
        lo, hi = min(seg), max(seg)
        pad = (hi - lo) * 0.12
        return lo - pad, hi + pad
    s, e = fit(*START_WIN), fit(*END_WIN)
    return s[0] + (e[0] - s[0]) * k, s[1] + (e[1] - s[1]) * k


def put_text(draw, text, y, size, color, alpha):
    if alpha <= 0:
        return y
    fnt = font(size)
    col = tuple(int(c * alpha + b * (1 - alpha)) for c, b in zip(color, BG))
    for line in wrap(draw, text, fnt, W - 140):
        lw = draw.textlength(line, font=fnt)
        draw.text(((W - lw) / 2, y), line, font=fnt, fill=col)
        y += int(size * 1.22)
    return y


def stick_figure(draw, x, y, slope, t, alpha):
    """A small figure walking down the line, head bowed."""
    col = tuple(int(255 * alpha + b * (1 - alpha)) for b in BG)
    s = 1.0
    step = math.sin(t * 2 * math.pi * 1.6)
    hip = (x, y - 70 * s)
    neck = (x + 6, y - 135 * s)
    head = (x + 14, y - 165 * s)
    w = max(5, int(7 * s))
    draw.line([hip, neck], fill=col, width=w)
    draw.ellipse([head[0] - 20, head[1] - 20, head[0] + 20, head[1] + 20], fill=col)
    draw.line([hip, (x + 22 * step, y - 2)], fill=col, width=w)
    draw.line([hip, (x - 22 * step, y - 2)], fill=col, width=w)
    draw.line([(neck[0], neck[1] + 15), (x + 10 - 14 * step, y - 70)], fill=col, width=w - 1)
    draw.line([(neck[0], neck[1] + 15), (x + 10 + 14 * step, y - 70)], fill=col, width=w - 1)


def frame(t):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    for i in range(9):  # faint grid
        yy = TOP - 120 + i * (BOTTOM - TOP + 200) / 8
        d.line([(0, yy), (W, yy)], fill=GRID, width=2)
    for i in range(7):
        xx = i * W / 6
        d.line([(xx, TOP - 120), (xx, H)], fill=GRID, width=2)

    a, b, k = window(t)
    lo, hi = y_range(a, b, k)
    end = visible_end(t)

    def px(i):
        return LEFT + (i - a) / (b - a) * (RIGHT - LEFT)

    def py(v):
        return BOTTOM - (v - lo) / (hi - lo) * (BOTTOM - TOP)

    glow = Image.new("RGB", (W, H), (0, 0, 0))
    g = ImageDraw.Draw(glow)
    first = max(0, int(a) - 1)
    width = int(11 - 5 * k)
    pts = [(px(i), py(vals[i]), RED if DIP0 <= i < DIP1 else UP_COL) for i in range(first, end + 1)]
    for (x0, y0, _), (x1, y1, c1) in zip(pts, pts[1:]):
        g.line([(x0, y0), (x1, y1)], fill=c1, width=width)
    small = glow.resize((W // 4, H // 4)).filter(ImageFilter.GaussianBlur(7)).resize((W, H))
    halo = ImageChops.add(small, small)
    img = ImageChops.screen(img, ImageChops.add(halo, glow))
    d = ImageDraw.Draw(img)

    # figure walks at the tip of the crash, fades as we zoom out
    fig_a = 1.0 - ease((t - ZOOM_T[0]) / 0.6)
    if fig_a > 0 and t >= DRAW_T[0]:
        tip = min(end, DIP1)
        stick_figure(d, px(tip), py(vals[tip]) - 8, 0, t, fig_a)

    d.text((W / 2 - d.textlength("@thepremium_chaser", font=font(34, False)) / 2, 250),
           "@thepremium_chaser", font=font(34, False), fill=MUTED)
    q_a = ease((t - 0.2) / 0.4) * (1 - ease((t - 3.6) / 0.4))
    put_text(d, "Took a loss today?", 420, 92, FG, q_a)
    put_text(d, "Feels like it's over?", 545, 54, MUTED, q_a * ease((t - 1.2) / 0.4))
    z_a = ease((t - 4.0) / 0.35) * (1 - ease((t - 5.9) / 0.3))
    put_text(d, "Zoom out.", 460, 104, ACCENT, z_a)
    e_a = ease((t - 6.2) / 0.45)
    y = put_text(d, "One red day", 420, 80, FG, e_a)
    put_text(d, "is not the whole journey.", y, 80, GREEN, ease((t - 6.8) / 0.45))
    return img


def main():
    OUT.mkdir(exist_ok=True)
    silent = OUT / "m01.silent.mp4"
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                          "-crf", "18", str(silent)], stdin=subprocess.PIPE)
    for f in range(int(DUR * FPS)):
        p.stdin.write(frame(f / FPS).tobytes())
    p.stdin.close()
    p.wait()
    whoosh = HERE.parent / "sfx" / "whoosh.wav"
    ms = int(WHOOSH_AT * 1000)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(silent), "-i", str(whoosh),
                    "-filter_complex", f"[1:a]adelay={ms}|{ms},volume=0.8,apad[a]",
                    "-map", "0:v", "-map", "[a]", "-t", str(DUR), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    str(OUT / "m01.mp4")], check=True)
    silent.unlink()
    print(OUT / "m01.mp4")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "frames":
        OUT.mkdir(exist_ok=True)
        for t in (1.5, 2.9, 4.5, 8.5):
            frame(t).save(OUT / f"frame_{t}.png")
    else:
        main()
