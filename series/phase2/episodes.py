"""Phase 2: Market Structure. Short format (30-40 s)."""

SERIES = {"series": "MARKET STRUCTURE", "handle": "@thepremium_chaser", "total": 11}
SHORT = {"lead_in": 0.1, "pad": 0.45}


def zigzag(points, per_leg=3, wick=0.5):
    """Candles walking between pivot prices. Returns (candles, pivots) where pivots = [(index, 'high'|'low')]."""
    candles, pivots = [], []
    for a, b in zip(points, points[1:]):
        step = (b - a) / per_leg
        for i in range(per_leg):
            o = a + step * i
            c = a + step * (i + 1)
            candles.append((o, max(o, c) + wick, min(o, c) - wick, c))
        pivots.append((len(candles) - 1, "high" if b > a else "low"))
    return candles, pivots[:-1]  # last leg end isn't a confirmed swing


def labelled(points, names, per_leg=3):
    """names: function(i, kind, price, prev_same_kind_price) -> (text, color)."""
    candles, piv = zigzag(points, per_leg)
    last = {"high": None, "low": None}
    labels = []
    for idx, kind in piv:
        price = candles[idx][1] if kind == "high" else candles[idx][2]
        text, color = names(kind, price, last[kind])
        last[kind] = price
        if text:
            labels.append((idx, kind, text, color))
    return candles, labels


def _swing(kind, price, prev):
    return ("Swing High", "red") if kind == "high" else ("Swing Low", "green")


def _structure(kind, price, prev):
    if prev is None:
        return ("H" if kind == "high" else "L", "muted")
    if kind == "high":
        return ("HH", "green") if price > prev else ("LH", "red")
    return ("HL", "green") if price > prev else ("LL", "red")


SWING_C, SWING_L = labelled([100, 108, 103, 111, 105, 113, 107], _swing, per_leg=2)
UP_C, UP_L = labelled([100, 108, 104, 112, 107, 117, 111, 121], _structure, per_leg=2)
DN_C, DN_L = labelled([121, 113, 117, 109, 114, 105, 110, 101], _structure, per_leg=2)
BREAK_C, BREAK_L = labelled([100, 108, 104, 112, 107, 110, 102, 105], _structure, per_leg=2)


def _cta(title, say):
    return {"type": "title", "title": title, "subtitle": "Save this & follow", "say": say}


EPISODES = {
    1: dict(SHORT, title="Swing High & Swing Low", scenes=[
        {"type": "hook", "claim": "Every trend is built\nfrom these points.", "candles": SWING_C, "swing_labels": SWING_L,
         "caption": "Swing Highs & Swing Lows",
         "say": "Every trend on every chart is built from just two kinds of points. Swing highs, and swing lows."},
        {"type": "chart", "candles": SWING_C, "swing_labels": [l for l in SWING_L if l[1] == "high"], "label_at": 0.15,
         "caption": "Swing High = a peak where price turned down",
         "say": "A swing high is a peak. Price rises, makes a high, and then turns down. "
                "The candles on both sides have lower highs."},
        {"type": "chart", "candles": SWING_C, "swing_labels": [l for l in SWING_L if l[1] == "low"], "label_at": 0.15,
         "caption": "Swing Low = a valley where price turned up",
         "say": "A swing low is a valley. Price falls, makes a low, and then turns back up. "
                "The candles on both sides have higher lows."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["Not every tiny wiggle is a swing", "Look for clear turns, 2+ candles each side"],
         "say": "Not every tiny wiggle is a swing. Look for clear turning points, with at least two candles on each side."},
        _cta("Next: HH & HL", "Save this, and follow for higher highs and higher lows."),
    ]),
    2: dict(SHORT, title="Higher High & Higher Low", scenes=[
        {"type": "hook", "claim": "This is what an\nuptrend really is.", "candles": UP_C, "swing_labels": UP_L,
         "caption": "Higher Highs & Higher Lows",
         "say": "Forget the colour of the candles. This is what an uptrend really looks like."},
        {"type": "chart", "candles": UP_C, "swing_labels": UP_L, "label_at": 0.1,
         "caption": "HH = peak above the last peak. HL = dip above the last dip",
         "say": "A higher high is a swing high above the previous swing high. "
                "A higher low is a pullback that stops above the previous swing low."},
        {"type": "bullets", "heading": "How to spot them",
         "bullets": ["Compare each peak to the LAST peak", "Compare each dip to the LAST dip", "HH + HL repeating = uptrend"],
         "say": "Compare each peak with the last peak, and each dip with the last dip. "
                "Higher highs and higher lows, repeating, means an uptrend."},
        {"type": "chart", "candles": BREAK_C, "swing_labels": BREAK_L, "label_at": 0.1,
         "caption": "A Lower Low = uptrend structure broken",
         "say": "Here's the key. The uptrend is only broken when price makes a lower low, not just one lower high."},
        _cta("Next: LH & LL", "Save this, and follow for lower highs and lower lows."),
    ]),
    3: dict(SHORT, title="Lower High & Lower Low", scenes=[
        {"type": "hook", "claim": "This is what a\ndowntrend really is.", "candles": DN_C, "swing_labels": DN_L,
         "caption": "Lower Highs & Lower Lows",
         "say": "Here's the mirror image. This is what a downtrend really looks like."},
        {"type": "chart", "candles": DN_C, "swing_labels": DN_L, "label_at": 0.1,
         "caption": "LH = peak below the last peak. LL = dip below the last dip",
         "say": "A lower high is a bounce that fails below the previous swing high. "
                "A lower low is a new swing low below the previous one."},
        {"type": "bullets", "heading": "How to spot them",
         "bullets": ["Each bounce fails lower = LH", "Each drop goes deeper = LL", "LH + LL repeating = downtrend"],
         "say": "Each bounce fails at a lower price, and each drop goes deeper. "
                "Lower highs and lower lows, repeating, means a downtrend."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["One green candle doesn't end a downtrend", "A Higher High breaks the structure"],
         "say": "One green candle doesn't end a downtrend. The structure only breaks when price makes a higher high."},
        _cta("Next: Uptrend Structure", "Save this, and follow for uptrend structure."),
    ]),
}


# ---------- Open-loop hooks: guess at the start, reveal before the CTA ----------
def add_loop(num, scene_guess, scene_reveal):
    s = EPISODES[num]["scenes"]
    EPISODES[num]["scenes"] = [scene_guess] + s[1:-1] + [scene_reveal, s[-1]]


add_loop(1,
    {"type": "guess", "question": "How many swing highs\ncan you spot?", "candles": SWING_C,
     "say": "How many swing highs can you spot on this chart? Count them. The answer is at the end."},
    {"type": "reveal", "answer": "3 swing highs", "answer_color": "red", "candles": SWING_C,
     "swing_labels": [l for l in SWING_L if l[1] == "high"], "highlight_reveal": [],
     "say": "Did you get it? Three swing highs. Three clear peaks where price turned down."})
add_loop(2,
    {"type": "guess", "question": "Is this uptrend\nstill alive?", "candles": BREAK_C,
     "say": "Is this uptrend still alive? Yes or no? Make your guess. The answer is at the end."},
    {"type": "reveal", "answer": "NO. It's broken", "answer_color": "red", "candles": BREAK_C,
     "swing_labels": BREAK_L, "highlight_reveal": [],
     "say": "Did you get it? No. Price made a lower low, and that broke the uptrend structure."})
add_loop(3,
    {"type": "guess", "question": "Bounce or\nbreakdown?", "candles": DN_C, "hide_last": True,
     "say": "Price just bounced. Will it break the high, or break down again? Guess now. The answer is at the end."},
    {"type": "reveal", "answer": "BREAKDOWN", "answer_color": "red", "candles": DN_C,
     "swing_labels": DN_L, "highlight_reveal": [len(DN_C) - 1],
     "say": "Did you get it? The bounce made a lower high, and price broke down to a lower low. The downtrend continued."})


# Varied prompt lines under the chart
EPISODES[1]["scenes"][0]["prompt_text"] = "Count them. Answer at the end"
EPISODES[2]["scenes"][0]["prompt_text"] = "Yes or no? Most get this wrong"
EPISODES[3]["scenes"][0]["prompt_text"] = "Make your guess before the reveal"


# ---------- Ep 4-11 ----------
def _range_names(kind, price, prev):
    return ("Top", "red") if kind == "high" else ("Base", "green")


UP2_C, UP2_L = labelled([100, 110, 105, 116, 110, 122, 115, 128], _structure, per_leg=2)
DN2_C, DN2_L = labelled([128, 118, 123, 112, 117, 106, 111, 100], _structure, per_leg=2)
RNG_C, RNG_L = labelled([100, 110, 101, 111, 100, 110, 101, 109], _range_names, per_leg=2)
BOS_C, BOS_L = labelled([100, 108, 103, 112, 106, 119], _structure, per_leg=2)
BOS_HIGH = BOS_C[5][1]  # the swing high that gets broken (HH at index 5)
CH_C, CH_L = labelled([100, 109, 104, 114, 108, 111, 99, 103], _structure, per_leg=2)
CH_LOW = CH_C[7][2]     # last higher low before the break
PB_C, PB_L = labelled([100, 110, 104, 115, 108, 120], _structure, per_leg=2)
REV_C, REV_L = labelled([100, 110, 104, 115, 101, 106], _structure, per_leg=2)
MTF_C, MTF_L = labelled([100, 112, 106, 120, 117, 118.5, 115, 116, 113, 124], _structure, per_leg=2)
PR_C, PR_L = labelled([100, 108, 104, 113, 108, 111, 102, 106, 97, 101], _structure, per_leg=2)

EPISODES.update({
    4: dict(SHORT, title="Uptrend Structure", scenes=[
        {"type": "guess", "question": "Which candle proves\nthe uptrend?", "candles": UP2_C, "hide_last": False,
         "prompt_text": "Spot it before the answer",
         "say": "One swing on this chart proves the uptrend is real. Can you spot which one? The answer is at the end."},
        {"type": "chart", "candles": UP2_C, "swing_labels": UP2_L, "label_at": 0.1,
         "caption": "Uptrend = HH + HL, again and again",
         "say": "An uptrend is a staircase. Higher high, higher low, higher high, higher low. Each step builds on the last one."},
        {"type": "bullets", "heading": "Uptrend checklist",
         "bullets": ["Each peak above the last peak", "Each dip holds above the last dip", "Buyers step in higher every time"],
         "say": "Every peak is above the last peak. Every dip holds above the last dip. Buyers keep stepping in at higher prices."},
        {"type": "reveal", "answer": "The Higher Low", "answer_color": "green", "candles": UP2_C,
         "swing_labels": [l for l in UP2_L if l[2] == "HL"], "highlight_reveal": [],
         "say": "Did you get it? The higher low. When a dip holds above the last dip, buyers are defending the trend."},
        _cta("Next: Downtrend Structure", "Save this, and follow for downtrend structure."),
    ]),
    5: dict(SHORT, title="Downtrend Structure", scenes=[
        {"type": "guess", "question": "Buy the dip here?\nTrue or false", "candles": DN2_C,
         "prompt_text": "Decide now. Answer at the end",
         "say": "Price keeps falling. Is this a good place to buy the dip? True or false? The answer is at the end."},
        {"type": "chart", "candles": DN2_C, "swing_labels": DN2_L, "label_at": 0.1,
         "caption": "Downtrend = LH + LL, again and again",
         "say": "A downtrend is a staircase going down. Lower high, lower low, lower high, lower low."},
        {"type": "bullets", "heading": "Downtrend checklist",
         "bullets": ["Each bounce fails lower", "Each drop breaks the last low", "Sellers win every fight"],
         "say": "Every bounce fails at a lower price, and every drop breaks the last low. Sellers are in control."},
        {"type": "reveal", "answer": "FALSE", "answer_color": "red", "candles": DN2_C,
         "swing_labels": DN2_L, "highlight_reveal": [],
         "say": "The answer is false. Until price makes a higher high, every dip in a downtrend can keep going lower."},
        _cta("Next: Sideways Market", "Save this, and follow for the sideways market."),
    ]),
    6: dict(SHORT, title="Sideways / Range", scenes=[
        {"type": "guess", "question": "Uptrend, downtrend,\nor neither?", "candles": RNG_C,
         "prompt_text": "Pick one. Answer at the end",
         "say": "Uptrend, downtrend, or neither? Pick one before the reveal."},
        {"type": "chart", "candles": RNG_C, "swing_labels": RNG_L, "label_at": 0.1,
         "caption": "Equal tops + equal bases = range",
         "say": "Look at the swings. The tops stop at the same level, and the bases hold at the same level. No higher highs, no lower lows."},
        {"type": "bullets", "heading": "In a range",
         "bullets": ["Price bounces between top & base", "Trend rules don't work inside", "Wait for a clean break out"],
         "say": "In a range, price just bounces between the top and the base. Trend rules don't work here. Patient traders wait for a clean break."},
        {"type": "reveal", "answer": "NEITHER. Sideways", "answer_color": "accent", "candles": RNG_C,
         "swing_labels": RNG_L, "highlight_reveal": [],
         "say": "The answer is neither. It's a sideways market, a range. Most of the time, markets are sideways."},
        _cta("Next: Break of Structure", "Save this, and follow for break of structure."),
    ]),
    7: dict(SHORT, title="Break of Structure (BOS)", scenes=[
        {"type": "guess", "question": "Will it break\nthe last high?", "candles": BOS_C, "hide_last": True,
         "hlines": [{"price": BOS_HIGH, "color": "accent", "label": "last high"}],
         "prompt_text": "Make your call. Answer at the end",
         "say": "Price is right below the last swing high. Will it break through, or get rejected? The answer is at the end."},
        {"type": "chart", "candles": BOS_C, "swing_labels": BOS_L, "label_at": 0.1,
         "hlines": [{"price": BOS_HIGH, "color": "accent", "label": "BOS", "at": 0.5}],
         "caption": "BOS = price closes beyond the last swing",
         "say": "A break of structure, or B O S, is when price closes beyond the last swing high in an uptrend. It confirms the trend is continuing."},
        {"type": "bullets", "heading": "BOS rules",
         "bullets": ["Needs a candle CLOSE beyond", "A wick poke is not a BOS", "BOS = trend continues"],
         "say": "It needs a candle to close beyond the level. A wick poking through is not a break. A B O S means the trend continues."},
        {"type": "reveal", "answer": "YES. BOS", "answer_color": "green", "candles": BOS_C,
         "hlines": [{"price": BOS_HIGH, "color": "accent", "label": "BOS"}],
         "swing_labels": BOS_L, "highlight_reveal": [len(BOS_C) - 1],
         "say": "Did you get it? Yes. The candle closed above the last high. That's a break of structure, and the uptrend continues."},
        _cta("Next: Change of Character", "Save this, and follow for change of character."),
    ]),
    8: dict(SHORT, title="Change of Character (CHoCH)", scenes=[
        {"type": "guess", "question": "What just\nchanged here?", "candles": CH_C,
         "hlines": [{"price": CH_LOW, "color": "red", "label": "last HL"}],
         "prompt_text": "Name it before the reveal",
         "say": "Something important just changed on this chart. Can you name it? The answer is at the end."},
        {"type": "chart", "candles": CH_C, "swing_labels": CH_L, "label_at": 0.1,
         "hlines": [{"price": CH_LOW, "color": "red", "label": "CHoCH", "at": 0.55}],
         "caption": "CHoCH = the first break against the trend",
         "say": "A change of character is the first time price breaks structure against the trend. Here, the uptrend's last higher low gets broken."},
        {"type": "bullets", "heading": "BOS vs CHoCH",
         "bullets": ["BOS: break WITH the trend", "CHoCH: first break AGAINST it", "CHoCH = warning, not proof"],
         "say": "A B O S breaks with the trend. A change of character is the first break against it. Treat it as a warning, not proof of a reversal."},
        {"type": "reveal", "answer": "Change of Character", "answer_color": "red", "candles": CH_C,
         "hlines": [{"price": CH_LOW, "color": "red", "label": "CHoCH"}],
         "swing_labels": CH_L, "highlight_reveal": [],
         "say": "Did you name it? A change of character. The uptrend lost its higher low, so the buyers are losing control."},
        _cta("Next: Pullback vs Reversal", "Save this, and follow for pullback versus reversal."),
    ]),
    9: dict(SHORT, title="Pullback vs Reversal", scenes=[
        {"type": "guess", "question": "Pullback or\nreversal?", "candles": REV_C, "hide_last": True,
         "prompt_text": "Guess now. Most traders get this wrong",
         "say": "Price is dropping after an uptrend. Is this just a pullback, or a full reversal? Guess now."},
        {"type": "chart", "candles": PB_C, "swing_labels": PB_L, "label_at": 0.1,
         "caption": "Pullback = dip holds above the last low",
         "say": "A pullback is a dip that holds above the last swing low. The structure stays intact, and the trend continues."},
        {"type": "chart", "candles": REV_C, "swing_labels": REV_L, "label_at": 0.1,
         "caption": "Reversal = dip breaks the last low",
         "say": "A reversal breaks below the last swing low. The structure is broken, and the trend may be changing."},
        {"type": "reveal", "answer": "REVERSAL", "answer_color": "red", "candles": REV_C,
         "swing_labels": REV_L, "highlight_reveal": [],
         "say": "The answer is reversal. The drop broke below the last higher low, so it's no longer just a pullback."},
        _cta("Next: Multi-Timeframe", "Save this, and follow for multi timeframe structure."),
    ]),
    10: dict(SHORT, title="Multi-Timeframe Structure", scenes=[
        {"type": "guess", "question": "Is this chart\nbullish or bearish?", "candles": MTF_C,
         "prompt_text": "Trick question. Answer at the end",
         "say": "Is this chart bullish or bearish? Careful, it's a trick question. The answer is at the end."},
        {"type": "chart", "candles": MTF_C, "swing_labels": [l for l in MTF_L if l[0] <= 6], "label_at": 0.1,
         "caption": "Big picture: higher highs, higher lows",
         "say": "Zoom out, and the big picture is an uptrend. Higher highs and higher lows."},
        {"type": "chart", "candles": MTF_C, "swing_labels": [l for l in MTF_L if l[0] >= 7], "label_at": 0.1,
         "highlight": list(range(8, 16)), "hl_at": 0.1,
         "caption": "Zoom in: a small downtrend inside it",
         "say": "Zoom in, and there's a small downtrend inside it. That's just a pullback on the bigger timeframe."},
        {"type": "reveal", "answer": "BOTH. Depends on timeframe", "answer_color": "accent", "candles": MTF_C,
         "swing_labels": MTF_L, "highlight_reveal": [],
         "say": "The answer is both. Always check the higher timeframe first, then trade in its direction."},
        _cta("Next: Practice Chart", "Save this, and follow for a practice chart."),
    ]),
    11: dict(SHORT, title="Practice: Read the Structure", scenes=[
        {"type": "guess", "question": "Read this chart.\nWhat's the story?", "candles": PR_C,
         "prompt_text": "Test yourself. Answer at the end",
         "say": "Final test. Read this chart from left to right. What's the story? The answer is at the end."},
        {"type": "chart", "candles": PR_C, "swing_labels": PR_L, "label_at": 0.05,
         "caption": "Label every swing first",
         "say": "Start by labelling every swing. Higher high, higher low, then watch for the first break."},
        {"type": "bullets", "heading": "Read it in 3 steps",
         "bullets": ["1. Label the swings", "2. Find the first break", "3. Check what comes after"],
         "say": "Three steps. Label the swings. Find the first break. Then check what structure comes after it."},
        {"type": "reveal", "answer": "Uptrend → CHoCH → Downtrend", "answer_color": "red", "candles": PR_C,
         "swing_labels": PR_L, "highlight_reveal": [],
         "say": "The story is an uptrend, then a change of character, then a new downtrend with lower highs and lower lows."},
        _cta("Market Structure: done ✅", "That's market structure complete. Save this, and follow for support and resistance next."),
    ]),
})
