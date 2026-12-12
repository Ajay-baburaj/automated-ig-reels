#!/usr/bin/env python3
"""Automatic sound check for a rendered Reel.

Usage: .venv/bin/python series/soundcheck.py series/phase1/out/ep10.mp4
Checks loudness (Instagram ~ -14 LUFS), true peak / clipping, dead-air gaps, audio/video length match,
and that every sound effect in epXX.sfx.json is audible within 2 frames of its animation.
Also writes epXX.spectrogram.png next to the video. Exit code 1 if any check fails.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

FPS, SR = 30, 48000
TOL = 2 / FPS  # 2 frames


def run(args):
    return subprocess.run(args, capture_output=True, text=True).stderr


def probe_duration(path, stream):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", stream, "-show_entries", "stream=duration",
                          "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout.strip()
    return float(out)


def main(video):
    video = Path(video)
    results = []

    def check(name, ok, detail):
        results.append((name, ok, detail))

    # Loudness + true peak (EBU R128)
    r = run(["ffmpeg", "-hide_banner", "-i", str(video), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"])
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
    tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
    check("Loudness", -15.5 <= lufs <= -12.5, f"{lufs:.1f} LUFS (target -14)")
    check("True peak", tp <= -1.0, f"{tp:.1f} dBTP (must be <= -1.0, no clipping)")

    # Dead air: silence > 1.2 s anywhere except the last 0.6 s
    total = probe_duration(video, "a:0")
    r = run(["ffmpeg", "-hide_banner", "-i", str(video), "-vn", "-af", "silencedetect=n=-45dB:d=1.2", "-f", "null", "-"])
    gaps = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r) if float(x) < total - 0.6]
    check("No dead air", not gaps, "none" if not gaps else f"silence > 1.2 s at {', '.join(f'{g:.1f}s' for g in gaps)}")

    # Audio / video length
    vlen = probe_duration(video, "v:0")
    check("A/V length", abs(vlen - total) < 0.05, f"video {vlen:.3f}s, audio {total:.3f}s")

    # Sound-effect sync: high-band energy onset within 2 frames of each planned event
    plan_file = video.with_suffix(".sfx.json")
    if plan_file.exists():
        events = json.loads(plan_file.read_text())
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vn", "-ac", "1", "-ar", str(SR),
                              "-f", "f32le", "-"], capture_output=True).stdout
        x = np.frombuffer(pcm, dtype=np.float32)
        # Each effect is checked at its own pitch, where the voice has little energy
        bands = {"pop": (3300, 3750), "tick": (2050, 2350), "ding": (2550, 2720), "whoosh": (4000, 6000)}
        win, hop = 1024, SR // 200  # ~21 ms window, 5 ms hop
        freqs = np.fft.rfftfreq(win, 1 / SR)
        hann = np.hanning(win)

        def band_energy(t, lo, hi):
            i = int(t * SR) - win // 2
            seg = x[max(0, i):max(0, i) + win]
            if seg.size < win:
                return 0.0
            mag = np.abs(np.fft.rfft(seg * hann))
            return float(mag[(freqs >= lo) & (freqs <= hi)].sum())

        missed = []
        for t, name in events:
            lo, hi = bands[name]
            before = np.mean([band_energy(t - d, lo, hi) for d in (0.10, 0.12, 0.14)]) + 1e-6
            peak = max(band_energy(t + d, lo, hi) for d in np.arange(-TOL, TOL + 1e-9, 1 / 200) + 0.02)
            if peak < before * 2.0:
                missed.append(f"{name}@{t:.2f}s")
        check("SFX in sync", not missed, f"{len(events) - len(missed)}/{len(events)} effects audible within 2 frames"
              + (f"; unclear: {', '.join(missed[:6])}" if missed else ""))
    else:
        check("SFX in sync", False, f"no timeline file {plan_file.name}")

    # Spectrogram for a visual look
    spec = video.with_suffix(".spectrogram.png")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-lavfi",
                    "showspectrumpic=s=1600x500:legend=1:scale=log", str(spec)])

    print(f"Sound check: {video.name}")
    for name, ok, detail in results:
        print(f"  {'PASS' if ok else 'FAIL'}  {name:12} {detail}")
    print(f"  spectrogram: {spec}")
    return all(ok for _, ok, _ in results)


if __name__ == "__main__":
    ok = all([main(v) for v in sys.argv[1:]])
    sys.exit(0 if ok else 1)
