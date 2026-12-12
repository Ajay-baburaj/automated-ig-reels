#!/usr/bin/env python3
"""Motivation Reel 2, "Stop-loss hit?": price hits the stop-loss, then keeps crashing. The SL saved the account.

No voice. English on-screen text + glow line + two sound effects. Music is attached on Instagram via audio_id.
Illustrative (generated) chart, never real prices.
Usage: .venv/bin/python series/motivation/render_m2.py [frames]  ->  series/motivation/out/m02.mp4
"""
import random
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from render import ACCENT, BG, FG, FPS, GREEN, GRID, H, MUTED, RED, W, ease, font, wrap  # noqa: E402

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
DUR = 10.0
UP_COL = (60, 230, 200)
TOP, BOTTOM, LEFT, RIGHT = 780, 1720, 60, W - 60

# ---- illustrative series: small rally, drop to the stop-loss, then a much bigger crash ----
rnd = random.Random(21)
vals, v = [], 100.0
for i in range(170):
    if i < 40:
        v += 0.35 + rnd.gauss(0, 0.6)
    elif i < 75:
        v += -0.55 + rnd.gauss(0, 0.6)
    else:
        v += -1.25 + rnd.gauss(0, 0.9)
    vals.append(v)
ENTRY = 8
SL = vals[ENTRY] - 7.0
HIT = next(i for i in range(ENTRY + 1, len(vals)) if vals[i] <= SL)
N = len(vals)

DRAW_T = (0.3, 3.0)     # line walks from start to the stop-loss hit
HIT_T = 3.0             # SL hit: pop
CRASH_T = (3.9, 6.4)    # "ghost" line keeps crashing, camera pulls back
WIN0 = (0, HIT + 18)
WIN1 = (0, N - 1)


def fit(a, b, extra=()):
    seg = list(vals[a:b + 1]) + list(extra)
    lo, hi = min(seg), max(seg)
    pad = (hi - lo) * 0.14
    return lo - pad, hi + pad


R0 = fit(0, HIT, (SL - 3,))
R1 = fit(0, N - 1)


def camera(t):
    k = ease((t - CRASH_T[0]) / (CRASH_T[1] - CRASH_T[0]))
    k = 1 - (1 - k) ** 2
    a = WIN0[0] + (WIN1[0] - WIN0[0]) * k
    b = WIN0[1] + (WIN1[1] - WIN0[1]) * k
    lo = R0[0] + (R1[0] - R0[0]) * k
    hi = R0[1] + (R1[1] - R0[1]) * k
    return a, b, lo, hi, k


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


def dim(col, a):
    return tuple(int(c * a) for c in col)


def frame(t):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    for i in range(9):
        yy = TOP - 120 + i * (BOTTOM - TOP + 200) / 8
        d.line([(0, yy), (W, yy)], fill=GRID, width=2)
    for i in range(7):
        d.line([(i * W / 6, TOP - 120), (i * W / 6, H)], fill=GRID, width=2)

    a, b, lo, hi, k = camera(t)

    def px(i):
        return LEFT + (i - a) / (b - a) * (RIGHT - LEFT)

    def py(val):
        return BOTTOM - (val - lo) / (hi - lo) * (BOTTOM - TOP)

    # how far the live line has drawn, then the ghost continuation after the hit
    if t < DRAW_T[0]:
        live_end = 2
    elif t < DRAW_T[1]:
        live_end = int(2 + (HIT - 2) * (t - DRAW_T[0]) / (DRAW_T[1] - DRAW_T[0]))
    else:
        live_end = HIT
    ghost_end = HIT if t < CRASH_T[0] else int(HIT + (N - 1 - HIT) * ease((t - CRASH_T[0]) / (CRASH_T[1] - CRASH_T[0])))

    glow = Image.new("RGB", (W, H), (0, 0, 0))
    g = ImageDraw.Draw(glow)
    width = int(10 - 3 * k)
    for i in range(1, live_end + 1):
        col = UP_COL if vals[i] >= vals[i - 1] or i < 40 else RED
        g.line([(px(i - 1), py(vals[i - 1])), (px(i), py(vals[i]))], fill=col, width=width)
    for i in range(HIT + 1, ghost_end + 1):
        g.line([(px(i - 1), py(vals[i - 1])), (px(i), py(vals[i]))], fill=dim(RED, 0.55), width=max(4, width - 3))
    small = glow.resize((W // 4, H // 4)).filter(ImageFilter.GaussianBlur(7)).resize((W, H))
    img = ImageChops.screen(img, ImageChops.add(ImageChops.add(small, small), glow))
    d = ImageDraw.Draw(img)

    # stop-loss level (dashed) and entry marker
    sy = py(SL)
    for x in range(0, W, 46):
        d.line([(x, sy), (x + 24, sy)], fill=RED, width=4)
    d.text((LEFT, sy + 12), "STOP-LOSS", font=font(38), fill=RED)
    ex, ey = px(ENTRY), py(vals[ENTRY])
    d.ellipse([ex - 12, ey - 12, ex + 12, ey + 12], fill=FG)
    d.text((ex + 18, ey + 6), "Entry", font=font(36, False), fill=MUTED)

    # exit marker at the hit
    if t >= HIT_T:
        pa = ease((t - HIT_T) / 0.25)
        hx, hy = px(HIT), py(vals[HIT])
        r = 16 + 14 * (1 - pa)
        d.ellipse([hx - r, hy - r, hx + r, hy + r], outline=ACCENT, width=6)
        lab = "Exit: small loss"
        lw = d.textlength(lab, font=font(38))
        d.text((min(W - 40 - lw, hx + 30), hy - 75), lab, font=font(38), fill=dim(ACCENT, pa))
    # label on the crash
    if t >= CRASH_T[0] + 1.0:
        ga = ease((t - CRASH_T[0] - 1.0) / 0.4)
        gx, gy = px(ghost_end), py(vals[ghost_end])
        lab = "Without a stop-loss"
        lw = d.textlength(lab, font=font(40))
        d.text((max(40, min(W - 40 - lw, gx - lw - 30)), gy - 20), lab, font=font(40), fill=dim(RED, ga))

    d.text((W / 2 - d.textlength("@thepremium_chaser", font=font(34, False)) / 2, 250),
           "@thepremium_chaser", font=font(34, False), fill=MUTED)
    q_a = ease((t - 0.2) / 0.4) * (1 - ease((t - 3.7) / 0.4))
    put_text(d, "Stop-loss hit again?", 420, 88, FG, q_a)
    put_text(d, "Feels like you lost?", 545, 54, MUTED, q_a * ease((t - 1.2) / 0.4))
    w_a = ease((t - 4.2) / 0.35) * (1 - ease((t - 6.3) / 0.3))
    put_text(d, "Watch what happened next.", 470, 64, ACCENT, w_a)
    e_a = ease((t - 6.6) / 0.45)
    y = put_text(d, "That stop-loss", 420, 82, FG, e_a)
    put_text(d, "saved your account.", y, 82, GREEN, ease((t - 7.2) / 0.45))
    return img


def main():
    OUT.mkdir(exist_ok=True)
    silent = OUT / "m02.silent.mp4"
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                          "-crf", "18", str(silent)], stdin=subprocess.PIPE)
    for f in range(int(DUR * FPS)):
        p.stdin.write(frame(f / FPS).tobytes())
    p.stdin.close()
    p.wait()
    sfx = HERE.parent / "sfx"
    pop, whoosh = int(HIT_T * 1000), int(CRASH_T[0] * 1000)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(silent), "-i", str(sfx / "pop.wav"),
                    "-i", str(sfx / "whoosh.wav"), "-filter_complex",
                    f"[1:a]adelay={pop}|{pop},volume=0.8[p];[2:a]adelay={whoosh}|{whoosh},volume=0.8[w];"
                    "[p][w]amix=inputs=2:normalize=0,apad[a]",
                    "-map", "0:v", "-map", "[a]", "-t", str(DUR), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    str(OUT / "m02.mp4")], check=True)
    silent.unlink()
    print(OUT / "m02.mp4")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "frames":
        OUT.mkdir(exist_ok=True)
        for t in (1.8, 3.4, 5.5, 9.0):
            frame(t).save(OUT / f"f2_{t}.png")
    else:
        main()
