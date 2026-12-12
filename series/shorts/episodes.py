"""Short-format lessons (15-20 s). See render_short.py for the beat format.

Charts are illustrative (generated), never real or recent prices (SEBI 30-day data rule).
"""
import random

HANDLE = "@thepremium_chaser"
PROMISE = "1 chart pattern a day · under 20 seconds"


def uptrend(n, start, step, seed):
    rnd, out, p = random.Random(seed), [], start
    for i in range(n):
        o = p
        c = p + step + rnd.uniform(-0.6, 0.6) * step
        if i in (3, 7):  # small pullbacks so it looks real
            c = p - step * 0.5
        out.append((o, max(o, c) + rnd.uniform(0.2, 0.7), min(o, c) - rnd.uniform(0.2, 0.7), c))
        p = c
    return out


# ---- Tweezer top: uptrend, two candles with the exact same high (green then red), then the fall ----
_UP = uptrend(11, 100, 1.5, seed=14)
_TOP = _UP[-1][3] + 3.2
_A = (_UP[-1][3], _TOP, _UP[-1][3] - 0.5, _TOP - 1.0)          # green, high = _TOP
_B = (_TOP - 0.9, _TOP, _TOP - 4.4, _TOP - 4.0)                 # red, same high
_FALL = []
p = _B[3]
for d in (-2.6, -1.8, 0.9, -3.0, -2.4, -1.6):
    o, c = p, p + d
    _FALL.append((o, max(o, c) + 0.5, min(o, c) - 0.6, c))
    p = c
TWEEZER = _UP + [_A, _B] + _FALL
IA, IB = len(_UP), len(_UP) + 1

EPISODES = {
    "tweezer": {
        "handle": HANDLE, "promise": PROMISE, "candles": TWEEZER, "first_show": 4,
        "beats": [
            {"say": "This top warned you two candles early.",
             "text": "This top warned you\n2 candles early.", "show": IA, "grow_time": 2.0,
             "sfx": [(0.0, "whoosh")]},
            {"say": "Same high. Twice. Buyers hit a wall at the exact same price.",
             "text": "Same high. Twice.", "sub": "Buyers hit a wall at the same price",
             "show": IB + 1, "grow_time": 0.6, "hline": _TOP, "marks": [IA, IB], "mark_at": 0.7,
             "sfx": [(0.7, "pop")]},
            {"say": None, "dur": 2.0, "text": "Then this.", "color": "red",
             "show": len(TWEEZER), "grow_time": 1.9, "marks": [IA, IB],
             "sfx": [(0.0, "whoosh")]},
            {"say": "That's a tweezer top. It only counts after an uptrend, when the second candle turns red.",
             "text": "TWEEZER TOP", "color": "accent", "size": 96,
             "sub": "Only after an uptrend\n+ the 2nd candle is red", "sub_at": 1.2,
             "marks": [IA, IB], "hline": _TOP, "label": (IA + 0.5, "Tweezer top"),
             "sfx": [(0.0, "ding")]},
            {"say": "Spot the next one before the fall. Follow for one pattern a day.",
             "text": "Spot the next one\nbefore the fall.", "marks": [IA, IB], "end_card": True, "min": 3.2},
        ],
    },
}


# ---- Malayalam voice versions (on-screen text stays English) ----
ML_SAY = {
    "tweezer": [
        "ഈ ടോപ്പ്, രണ്ട് കാൻഡിൽ മുൻപേ തന്നെ നിങ്ങൾക്ക് വാണിംഗ് തന്നിരുന്നു.",
        "ഒരേ ഹൈ. രണ്ട് തവണ. ഒരേ പ്രൈസിൽ ബയേഴ്സ് ഒരു മതിലിൽ ഇടിച്ചു നിന്നു.",
        None,
        "ഇതാണ് ട്വീസർ ടോപ്പ്. ഒരു അപ്ട്രെൻഡിന് ശേഷം, രണ്ടാമത്തെ കാൻഡിൽ റെഡ് ആകുമ്പോൾ മാത്രമേ ഇത് കണക്കാക്കൂ.",
        "അടുത്ത ഫോളിന് മുൻപേ ഇത് കണ്ടുപിടിക്കൂ. ദിവസവും ഒരു പാറ്റേൺ പഠിക്കാൻ ഫോളോ ചെയ്യൂ.",
    ],
}


def _malayalam(key):
    ep = dict(EPISODES[key], voice="ml-IN-Chirp3-HD-Aoede", rate=1.12)
    ep["beats"] = [dict(b, say=say) for b, say in zip(EPISODES[key]["beats"], ML_SAY[key])]
    return ep


EPISODES["tweezer_ml"] = _malayalam("tweezer")
