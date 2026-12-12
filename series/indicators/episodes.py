"""Indicators series. Ep 1 is a tier list of the indicators Indian traders use most, ranked for beginners.

Charts are illustrative (generated), never real or recent prices (SEBI 30-day data rule).
"""

SERIES = {"series": "INDICATORS", "handle": "@thepremium_chaser", "total": 9}
SHORT = {"lead_in": 0.1, "pad": 0.45}

# Order of placement keeps S tier for last, so the reveal answers the opening question.
CARDS = [
    ("RSI", "rsi", "B", "RSI. It shows when a move is stretched, but beginners exit too early. B tier."),
    ("MACD", "macd", "C", "MACD. Signals come late, and two lines plus bars confuse beginners. C tier."),
    ("SUPERTREND", "supertrend", "A", "Supertrend. India's favourite. Green line below price, red line above. A tier."),
    ("BOLLINGER", "bollinger", "B", "Bollinger Bands. Great for spotting a squeeze before a big move. B tier."),
    ("CPR", "cpr", "A", "C P R. The pivot range Bank Nifty traders mark every morning. A tier."),
    ("ADX", "adx", "C", "A D X. It tells you trend strength, but not the direction. C tier."),
    ("EMA", "ema", "S", "E M A. The twenty and fifty show the trend at one glance. S tier."),
    ("VWAP", "vwap", "S", "V WAP. The average price of the day. Above it, buyers are in control. S tier."),
]


def _tier_list():
    scenes = [{"type": "tier_hook", "question": "Which indicator\nis S tier?",
               "names": "Supertrend  ·  VWAP  ·  RSI  ·  CPR  ·  EMA  ·  MACD",
               "prompt_text": "Guess before the reveal",
               "say": "Which indicator is S tier for a beginner? Guess before the reveal."}]
    placed = []
    for name, kind, tier, say in CARDS:
        card = {"name": name, "kind": kind, "tier": tier}
        scenes.append({"type": "tier_card", "card": card, "placed": list(placed), "say": say})
        placed.append(card)
    scenes.append({"type": "tier_reveal", "placed": placed, "answer": "S tier: EMA & VWAP",
                   "say": "So S tier is E M A and V WAP. Did you guess it? Save this, and follow to learn each one."})
    return scenes


def path(points, per_leg=3, wick=0.6, seed=1):
    """Candles walking between pivot prices, with a little irregularity so lines look natural."""
    import random
    rnd, out = random.Random(seed), []
    for a, b in zip(points, points[1:]):
        step = (b - a) / per_leg
        for i in range(per_leg):
            o = a + step * i + (rnd.uniform(-0.4, 0.4) if out else 0)
            c = a + step * (i + 1)
            out.append((o, max(o, c) + wick * rnd.uniform(0.5, 1.5), min(o, c) - wick * rnd.uniform(0.5, 1.5), c))
    return out


def ema(candles, n):
    k, out = 2 / (n + 1), []
    for o, h, l, c in candles:
        out.append(c if not out else out[-1] + k * (c - out[-1]))
    return out


def vwap(candles, seed=4):
    import random
    rnd, pv, vol, out = random.Random(seed), 0.0, 0.0, []
    for o, h, l, c in candles:
        v = rnd.uniform(0.6, 1.6)
        pv, vol = pv + (h + l + c) / 3 * v, vol + v
        out.append(pv / vol)
    return out


# EMA: uptrend with pullbacks, then rolls over
EMA_C = path([100, 108, 105, 113, 110, 117, 113, 110, 104, 106, 101], per_leg=2, seed=3)
EMA_FAST, EMA_SLOW = ema(EMA_C, 4), ema(EMA_C, 9)
EMA_UP = EMA_C[:12]
EMA_LINES = [{"values": EMA_FAST, "color": "accent"}, {"values": EMA_SLOW, "color": "blue"}]
EMA_LABELLED = [{"values": EMA_FAST, "color": "accent", "label": "20 EMA (fast)"},
                {"values": EMA_SLOW, "color": "blue", "label": "50 EMA (slow)", "at": 0.25}]
CROSS = next(i for i in range(10, len(EMA_C)) if EMA_FAST[i] < EMA_SLOW[i])

# VWAP: opens up, fades below VWAP
VW_C = path([100, 106, 104, 109, 105, 103, 98, 100, 96], per_leg=2, seed=6)
VW = vwap(VW_C)
VW_UP = path([100, 103, 101, 106, 104, 109, 107, 112], per_leg=2, seed=8)

EPISODES = {
    1: dict(SHORT, title="Indicator Tier List", scenes=_tier_list()),
    2: dict(SHORT, title="EMA", scenes=[
        {"type": "guess", "question": "Which line is\nthe 20 EMA?", "candles": EMA_C, "overlays": EMA_LINES,
         "prompt_text": "Yellow or blue? Answer at the end",
         "say": "One of these lines is the twenty E M A. Yellow, or blue? Guess before the reveal."},
        {"type": "chart", "candles": EMA_UP, "overlays": [dict(o, values=o["values"][:12]) for o in EMA_LABELLED],
         "caption": "EMA = average price, recent candles count more",
         "say": "E M A means exponential moving average. It's the average price, but recent candles count more, so it reacts faster."},
        {"type": "chart", "candles": EMA_C, "overlays": EMA_LABELLED, "highlight": [CROSS], "hl_at": 0.45,
         "caption": "Fast EMA crosses below slow = trend weakening",
         "say": "Price above both lines, with the fast one on top, shows an uptrend. When the fast line crosses below the slow one, the trend is weakening."},
        {"type": "bullets", "heading": "How beginners use it",
         "bullets": ["Price above 20 & 50 = uptrend", "Price below both = downtrend", "It confirms. It can't predict"],
         "say": "Price above the twenty and fifty means uptrend. Below both means downtrend. Remember, it confirms the trend, it can't predict it."},
        {"type": "reveal", "answer": "YELLOW = 20 EMA", "answer_color": "accent", "candles": EMA_C,
         "overlays": EMA_LABELLED, "highlight_reveal": [],
         "say": "Did you get it? Yellow is the twenty. Fewer candles in the average, so it hugs the price more closely."},
        {"type": "title", "title": "Next: VWAP", "subtitle": "Save this & follow",
         "say": "Save this, and follow for V WAP next."},
    ]),
    3: dict(SHORT, title="VWAP", scenes=[
        {"type": "guess", "question": "Buyers or sellers\nin control now?", "candles": VW_C,
         "overlays": [{"values": VW, "color": "accent"}],
         "prompt_text": "One line tells you. Answer at the end",
         "say": "Buyers, or sellers? Who is in control right now? One line tells you. Guess before the reveal."},
        {"type": "chart", "candles": VW_UP, "overlays": [{"values": vwap(VW_UP), "color": "accent", "label": "VWAP"}],
         "caption": "VWAP = the day's average price, weighted by volume",
         "say": "V WAP is the volume weighted average price. The average price everyone has paid today, with bigger volume counting more."},
        {"type": "bullets", "heading": "How to read it",
         "bullets": ["Above VWAP = buyers in control", "Below VWAP = sellers in control", "Resets every day. Intraday tool"],
         "say": "Price above V WAP, buyers are in control. Below it, sellers are in control. It resets every morning, so it's an intraday tool."},
        {"type": "chart", "candles": VW_C, "overlays": [{"values": VW, "color": "accent", "label": "VWAP"}],
         "highlight": [next(i for i, c in enumerate(VW_C) if i > 4 and c[3] < VW[i])], "hl_at": 0.4,
         "caption": "The close below VWAP is the shift",
         "say": "Watch the moment price closes below V WAP. That's when control shifts from buyers to sellers."},
        {"type": "reveal", "answer": "SELLERS", "answer_color": "red", "candles": VW_C,
         "overlays": [{"values": VW, "color": "accent", "label": "VWAP"}], "highlight_reveal": [len(VW_C) - 1],
         "say": "The answer is sellers. Price is trading below V WAP, the day's average price."},
        {"type": "title", "title": "Next: Supertrend", "subtitle": "Save this & follow",
         "say": "Save this, and follow for Supertrend next."},
    ]),
}
