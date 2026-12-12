#!/usr/bin/env python3
"""Short lesson format (15-20 s), built from the 4 Dec 2026 growth audit:
- one continuous chart, no scene cuts, motion from frame 0
- no "Ep X/Y" header; voice starts on frame 0
- payoff by ~9 s, one name + one rule, follow ask = a concrete promise
- the last 0.4 s cross-fades into frame 0 so the Reel loops

An episode is a list of beats. Each beat lasts as long as its voice line (or `dur` if silent) and sets the
chart state: how many candles are shown, highlight boxes, a level line, a label, and the on-screen text.
Charts are illustrative (generated), never real prices.

Usage: .venv/bin/python series/shorts/render_short.py <episode key> [frames]
"""
import importlib.util
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import render as R  # noqa: E402
R.GOOGLE_RATE = 1.0  # shorts: normal speaking pace
from render import ACCENT, BG, FG, FPS, GREEN, GRID, H, MUTED, RED, W, ease, font, wrap  # noqa: E402

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
CH_TOP, CH_BOT, CH_L, CH_R = 700, 1470, 70, W - 70
GAP = 0.12            # silence between voice lines
LOOP_FADE = 0.4
COLORS = {"fg": FG, "accent": ACCENT, "green": GREEN, "red": RED, "muted": MUTED}


def load(key):
    spec = importlib.util.spec_from_file_location("short_eps", HERE / "episodes.py")
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m.EPISODES[key]


def put_text(d, text, y, size, color, alpha=1.0, bold=True):
    if not text or alpha <= 0:
        return y
    fnt = font(size, bold)
    col = tuple(int(c * alpha + b * (1 - alpha)) for c, b in zip(color, BG))
    for line in sum((wrap(d, p, fnt, W - 140) for p in text.split("\n")), []):
        lw = d.textlength(line, font=fnt)
        d.text(((W - lw) / 2, y), line, font=fnt, fill=col)
        y += int(size * 1.2)
    return y


class Timeline:
    """Beat start times, worked out from the real voice-line lengths."""

    def __init__(self, ep, voice_durs):
        self.beats, t = [], 0.0
        shown = ep.get("first_show", 3)
        for b, vd in zip(ep["beats"], voice_durs):
            b["_prev_show"] = shown
            shown = b.setdefault("show", shown)
            length = max(b.get("dur", 0), (vd + GAP) if vd else 0, b.get("min", 0))
            self.beats.append((t, length, b, vd))
            t += length
        self.total = t + ep.get("tail", 0.6)

    def at(self, t):
        cur = self.beats[0]
        for beat in self.beats:
            if t >= beat[0]:
                cur = beat
        return cur


def frame(ep, tl, t):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    candles = ep["candles"]
    start, length, b, _ = tl.at(t)
    lt = t - start
    prev_show, show = b["_prev_show"], b["show"]
    grow = b.get("grow_time", min(length * 0.8, 0.22 * max(1, show - prev_show)))
    shown_f = prev_show + (show - prev_show) * min(1.0, lt / grow) if grow > 0 else show

    # chart
    for i in range(6):
        y = CH_TOP + i * (CH_BOT - CH_TOP) / 5
        d.line([(40, y), (W - 40, y)], fill=GRID, width=2)
    lo = min(c[2] for c in candles)
    hi = max(c[1] for c in candles)
    pad = (hi - lo) * 0.08
    box = R.PriceBox(CH_TOP + 10, CH_BOT - 10, lo - pad, hi + pad)
    n = len(candles)
    step = (CH_R - CH_L) / n
    xs = [CH_L + step * (i + 0.5) for i in range(n)]
    for i, c in enumerate(candles):
        a = max(0.0, min(1.0, shown_f - i))
        if a > 0:
            R.draw_candle(d, xs[i], step * 0.62, *c, box, alpha=ease(a))

    if b.get("hline") is not None:
        ha = ease(lt / 0.3)
        yy = box.y(b["hline"])
        col = tuple(int(v * ha + bg * (1 - ha)) for v, bg in zip(COLORS[b.get("hline_color", "accent")], BG))
        for x in range(40, W - 40, 44):
            d.line([(x, yy), (x + 24, yy)], fill=col, width=4)
    for i in b.get("marks", []):
        ma = ease((lt - b.get("mark_at", 0.0)) / 0.25)
        if ma > 0:
            o, hh, ll, cc = candles[i]
            pd = 9 + 10 * (1 - ma)
            d.rounded_rectangle([xs[i] - step * 0.31 - pd, box.y(hh) - pd, xs[i] + step * 0.31 + pd, box.y(ll) + pd],
                                radius=12, outline=ACCENT, width=5)
    if b.get("label"):
        i, text = b["label"]
        la = ease((lt - b.get("label_at", 0.0)) / 0.3)
        if la > 0:
            hh = max(candles[int(i)][1], candles[int(i + 0.5)][1])
            fnt = font(46)
            tw = d.textlength(text, font=fnt)
            x = min(W - 50 - tw, max(50, xs[int(i)] + (xs[int(i + 0.5)] - xs[int(i)]) / 2 - tw / 2))
            col = tuple(int(v * la + bg * (1 - la)) for v, bg in zip(ACCENT, BG))
            d.text((x, box.y(hh) - 100), text, font=fnt, fill=col)

    # text
    d.text((W / 2 - d.textlength(ep["handle"], font=font(32, False)) / 2, 230), ep["handle"],
           font=font(32, False), fill=MUTED)
    ta = 1.0 if start == 0 else ease(lt / 0.18)  # opening line is on screen from frame 0
    y = put_text(d, b.get("text"), 330, b.get("size", 82), COLORS[b.get("color", "fg")], ta)
    put_text(d, b.get("sub"), y + 18, 50, COLORS[b.get("sub_color", "muted")], ease((lt - b.get("sub_at", 0.3)) / 0.25))
    if b.get("end_card"):
        ea = ease((lt - 0.4) / 0.3)
        put_text(d, ep["promise"], 1530, 46, FG, ea, bold=False)
        put_text(d, "Follow " + ep["handle"], 1600, 52, ACCENT, ea)
    return img


def build(key, frames_only=False):
    ep = load(key)
    if ep.get("voice"):
        R.GOOGLE_VOICE = ep["voice"]  # e.g. ml-IN-Chirp3-HD-Aoede for Malayalam
    R.GOOGLE_RATE = ep.get("rate", R.GOOGLE_RATE)
    OUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        clips, vdurs = [], []
        for i, b in enumerate(ep["beats"]):
            if not b.get("say"):
                clips.append(None)
                vdurs.append(0.0)
                continue
            raw, trimmed = tmp / f"v{i}.wav", tmp / f"v{i}t.wav"
            R.tts(b["say"], raw)
            trim = "silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.02"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"{trim},areverse,{trim},areverse",
                            str(trimmed)], check=True)
            clips.append(trimmed)
            vdurs.append(R.duration(trimmed))
        tl = Timeline(ep, vdurs)
        print("beats:", [(round(s, 2), round(l, 2)) for s, l, _, _ in tl.beats], "total", round(tl.total, 2))
        if frames_only:
            for s, l, b, _ in tl.beats:
                frame(ep, tl, s + l * 0.85).save(OUT / f"{key}_beat{s:05.2f}.png")
            return

        silent = tmp / "v.mp4"
        nfr = int(tl.total * FPS)
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                              "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                              "-crf", "19", str(silent)], stdin=subprocess.PIPE)
        first = frame(ep, tl, 0.0)
        for f in range(nfr):
            t = f / FPS
            img = frame(ep, tl, t)
            k = (t - (tl.total - LOOP_FADE)) / LOOP_FADE
            if k > 0:
                img = Image.blend(img, first, min(1.0, k))
            p.stdin.write(img.tobytes())
        p.stdin.close()
        p.wait()

        inputs, chains, labels = [], [], []
        for (s, _, b, _), clip in zip(tl.beats, clips):
            if clip:
                inputs += ["-i", str(clip)]
                j = len(inputs) // 2
                chains.append(f"[{j}:a]adelay={max(1, int(s * 1000))}:all=1,{R.VOICE_FX},apad[a{j}]")
                labels.append(f"[a{j}]")
            for t0, name in b.get("sfx", []):
                inputs += ["-i", str(R.SFX_DIR / f"{name}.wav")]
                j = len(inputs) // 2
                chains.append(f"[{j}:a]adelay={max(1, int((s + t0) * 1000))}:all=1,volume={R.SFX_GAIN[name]},apad[a{j}]")
                labels.append(f"[a{j}]")
        mix = ";".join(chains) + ";" + "".join(labels) + \
            f"amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=end={tl.total:.3f}," \
            "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]"
        final = OUT / f"{key}.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(silent), *inputs, "-filter_complex", mix,
                        "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ac", "2",
                        "-t", f"{tl.total:.3f}", "-movflags", "+faststart", str(final)], check=True)
        print(f"Done: {final} ({R.duration(final):.1f}s)")


if __name__ == "__main__":
    build(sys.argv[1], frames_only=len(sys.argv) > 2 and sys.argv[2] == "frames")
