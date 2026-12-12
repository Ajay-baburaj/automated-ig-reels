"""Phase 1 episode scripts. Each scene: type, say (voice-over), caption (on-screen), plus type-specific data."""

SERIES = {
    "series": "CANDLESTICK BASICS",
    "handle": "@thepremium_chaser",
    "total": 16,
}

EPISODES = {
    1: {
        "title": "What is a candlestick?",
        "caption_post": (
            "Every chart is made of candles. Learn to read ONE and you can read the market. 🕯️\n\n"
            "Open • High • Low • Close: the 4 prices inside every candle.\n\n"
            "Ep 1/16 of Candlestick Basics. Save this and follow for the full series.\n\n"
            "Educational content only, not financial advice.\n\n"
            "#candlestickpatterns #tradingforbeginners #priceaction #nifty #stockmarketindia #learntrading"
        ),
        "scenes": [
            {"type": "title", "title": "What is a\nCandlestick?", "subtitle": "Read one candle. Read the market.",
             "say": "Every chart you see is made of candles. Learn to read one, and you can read the market."},
            {"type": "form_candle", "path": [100, 97, 108, 105], "timer": "5-minute candle forming…",
             "caption": "One candle = what price did in one time period",
             "say": "One candle shows what price did in a fixed period of time, like five minutes or one day. Watch this one form."},
            {"type": "ohlc", "ohlc": (100, 108, 97, 105),
             "caption": "4 prices: Open, High, Low, Close",
             "say": "High is the highest price reached. Open is where the period started. "
                    "Close is where it ended. And low is the lowest price reached."},
            {"type": "body_wick", "ohlc": (100, 108, 97, 105),
             "caption": "Body = open to close. Wicks = the extremes",
             "say": "The thick part between open and close is the body. The thin lines above and below are the wicks, also called shadows."},
            {"type": "chart", "n": 14, "seed": 11, "drift": 0.3, "reveal": True,
             "caption": "Many candles side by side = a candlestick chart",
             "say": "Put many candles side by side and you get a candlestick chart. Each candle is one round of buyers versus sellers."},
            {"type": "bullets", "heading": "Quick recap",
             "bullets": ["4 prices: Open, High, Low, Close", "Body: from open to close", "Wicks: the high and low extremes"],
             "say": "Quick recap. Four prices: open, high, low, close. The body runs from open to close. The wicks show the extremes."},
            {"type": "title", "title": "Next: Bullish vs\nBearish candles", "subtitle": "Follow so you don't miss Ep 2",
             "say": "Next episode: bullish versus bearish candles. Follow so you don't miss it."},
        ],
    },
    2: {
        "title": "Bullish vs Bearish candles",
        "scenes": [
            {"type": "title", "title": "Bullish vs\nBearish Candles", "subtitle": "Who won the fight?",
             "say": "Every candle tells you who won that period. Buyers, or sellers. Here's how to tell in one second."},
            {"type": "compare", "candles": [
                {"ohlc": (100, 106, 99, 105), "label": "Bullish", "sub": "Close above open"},
                {"ohlc": (105, 106, 99, 100), "label": "Bearish", "sub": "Close below open"}],
             "caption": "Green = closed higher. Red = closed lower",
             "say": "If price closes higher than it opened, the candle is bullish, usually shown in green. "
                    "If it closes lower than it opened, it's bearish, usually shown in red."},
            {"type": "form_candle", "path": [100, 98.5, 106, 105], "timer": "Buyers in control…",
             "notes": [{"price": 100, "text": "Open", "side": "left", "color": "blue", "at": 0.85},
                       {"price": 105, "text": "Close", "side": "left", "color": "blue", "at": 0.9}],
             "caption": "Bullish: buyers pushed price up",
             "say": "In a bullish candle, buyers pushed price up during the period. "
                    "The open is at the bottom of the body, and the close is at the top."},
            {"type": "form_candle", "path": [105, 106.5, 99, 100], "timer": "Sellers in control…",
             "notes": [{"price": 105, "text": "Open", "side": "left", "color": "blue", "at": 0.85},
                       {"price": 100, "text": "Close", "side": "left", "color": "blue", "at": 0.9}],
             "caption": "Bearish: sellers pushed price down",
             "say": "In a bearish candle, sellers took control. "
                    "The open is at the top of the body, and the close is at the bottom."},
            {"type": "chart", "n": 16, "seed": 4, "drift": 0.6, "reveal": True,
             "caption": "Colour = direction of ONE candle, not the trend",
             "say": "Colour only tells you the direction of that one candle. "
                    "A single red candle in an uptrend doesn't mean the trend is over. Always read candles in context."},
            {"type": "bullets", "heading": "Quick recap",
             "bullets": ["Bullish (green): close above open", "Bearish (red): close below open", "One candle is not the whole trend"],
             "say": "Quick recap. Bullish means close above open. Bearish means close below open. "
                    "And one candle never tells you the whole trend."},
            {"type": "title", "title": "Next: What wicks\ntell you", "subtitle": "Follow so you don't miss Ep 3",
             "say": "Next episode: what wicks tell you. Follow so you don't miss it."},
        ],
    },
    3: {
        "title": "What wicks tell you",
        "scenes": [
            {"type": "title", "title": "What Wicks\nTell You", "subtitle": "The hidden fight inside a candle",
             "say": "The wick is where the real story hides. It shows the prices the market tried, and rejected."},
            {"type": "form_candle", "path": [100, 109, 101.2], "timer": "Watch the top…",
             "notes": [{"price": 107, "text": "Sellers\npushed back", "side": "left", "color": "red", "at": 0.82}],
             "caption": "Long upper wick = higher prices rejected",
             "say": "Here, buyers pushed price all the way up to one hundred and nine. "
                    "But sellers pushed it back down, and it closed near one hundred and one. "
                    "That long upper wick means higher prices were rejected."},
            {"type": "form_candle", "path": [100, 91, 99.2], "timer": "Watch the bottom…",
             "notes": [{"price": 93, "text": "Buyers\nstepped in", "side": "left", "color": "green", "at": 0.82}],
             "caption": "Long lower wick = lower prices rejected",
             "say": "Now the opposite. Sellers dragged price down to ninety one, "
                    "but buyers stepped in and pushed it back up, close to the open. "
                    "A long lower wick means lower prices were rejected."},
            {"type": "compare", "candles": [
                {"ohlc": (100, 105.6, 99.6, 105), "label": "Short wicks", "sub": "Little resistance"},
                {"ohlc": (100, 110, 93, 102), "label": "Long wicks", "sub": "Big fight", "color": "accent"}],
             "caption": "Long wicks on both sides = a tug of war",
             "say": "Short wicks mean price moved with little resistance. "
                    "Long wicks on both sides mean a big fight, with neither side fully in control."},
            {"type": "bullets", "heading": "Where wicks matter most",
             "bullets": ["Upper wick near resistance: sellers defending", "Lower wick near support: buyers defending",
                         "Wait for the next candle to confirm"],
             "say": "Wicks matter most at key levels. A long upper wick near resistance shows sellers defending it. "
                    "A long lower wick near support shows buyers defending it. And always wait for the next candle to confirm."},
            {"type": "bullets", "heading": "Quick recap",
             "bullets": ["Long upper wick: rejected from above", "Long lower wick: rejected from below", "Context + confirmation"],
             "say": "Quick recap. A long upper wick is rejection from above. A long lower wick is rejection from below. "
                    "And always read it with context and confirmation."},
            {"type": "title", "title": "Next:\nBody Size", "subtitle": "Follow so you don't miss Ep 4",
             "say": "Next episode: what body size tells you. Follow so you don't miss it."},
        ],
    },
    4: {
        "title": "What body size tells you",
        "scenes": [
            {"type": "title", "title": "What Body Size\nTells You", "subtitle": "Read momentum at a glance",
             "say": "Wicks show rejection. The body shows momentum. Here's how to read it."},
            {"type": "compare", "candles": [
                {"ohlc": (100, 111, 99.5, 110.5), "label": "Big body", "sub": "Strong momentum"},
                {"ohlc": (104, 106.5, 103, 104.8), "label": "Small body", "sub": "Weak momentum"}],
             "caption": "Body size = how far price travelled",
             "say": "A big body means price travelled a long way from open to close, so one side was clearly in control. "
                    "A small body means price barely moved. Momentum is weak."},
            {"type": "form_candle", "path": [100, 99.6, 105, 104, 110.6], "timer": "Buyers keep pushing…",
             "notes": [{"price": 105, "text": "Body", "side": "left", "color": "accent", "at": 0.85}],
             "caption": "Big body closing near the high = strong buyers",
             "say": "Watch this candle. Buyers keep pushing, and it closes near the high. That's strong buying momentum."},
            {"type": "chart", "highlight": [4, 5, 6], "candles": [
                (100, 104.5, 99.6, 104), (104, 108.8, 103.6, 108.5), (108.5, 112.4, 108, 112),
                (112, 114.6, 111.4, 114), (114, 115.8, 113.4, 115), (115, 116.4, 114.5, 115.5),
                (115.5, 116.2, 114.8, 115.2), (115.2, 115.6, 112, 112.4), (112.4, 112.8, 108.5, 109)],
             "caption": "Shrinking bodies = momentum fading",
             "say": "Now look at a trend. The bodies start big, then get smaller and smaller. That's momentum fading. "
                    "Buyers are running out of strength, and here, sellers took over."},
            {"type": "bullets", "heading": "How to use it",
             "bullets": ["Compare body size to the last few candles", "Big body breaking a level = strong move",
                         "Shrinking bodies in a trend = be careful"],
             "say": "Here's how to use it. Always compare a body to the last few candles. "
                    "A big body breaking a key level shows a strong move. And shrinking bodies in a trend are a warning sign."},
            {"type": "bullets", "heading": "Quick recap",
             "bullets": ["Big body: strong momentum", "Small body: weak momentum", "Watch bodies shrink or grow"],
             "say": "Quick recap. Big body, strong momentum. Small body, weak momentum. "
                    "And watch whether bodies are growing or shrinking."},
            {"type": "title", "title": "Next: The Doji", "subtitle": "Follow so you don't miss Ep 5",
             "say": "Next episode: the doji. Follow so you don't miss it."},
        ],
    },
}


# ---------- Ep 5+ : short format (30-40 s): hook on frame 1, shape, context, one mistake, quick CTA ----------
def trend(start, n, step, wick=0.6):
    """n candles moving by ~step each (negative = downtrend). Returns (candles, last_close)."""
    out, p = [], start
    for i in range(n):
        o = p
        c = o + step * (1 + 0.25 * ((i % 3) - 1))
        out.append((o, max(o, c) + wick, min(o, c) - wick, c))
        p = c
    return out, p


SHORT = {"lead_in": 0.1, "pad": 0.45}

_up, _p = trend(100, 6, 2.2)
DOJI_CHART = _up + [(_p, _p + 1.6, _p - 1.6, _p + 0.05), (_p, _p + 0.3, _p - 3.2, _p - 2.8)]
_dn, _q = trend(120, 6, -2.2)
HAMMER_CHART = _dn + [(_q, _q + 0.8, _q - 5.0, _q + 0.6), (_q + 0.6, _q + 3.8, _q + 0.3, _q + 3.4)]
STAR_CHART = _up + [(_p, _p + 5.0, _p - 0.8, _p - 0.6), (_p - 0.6, _p - 0.3, _p - 3.9, _p - 3.5)]
MARU_CHART = [(100, 101.2, 99.2, 100.6), (100.6, 101.4, 99.4, 99.8), (99.8, 100.9, 99.1, 100.4),
              (100.4, 101.3, 99.5, 99.9), (99.9, 101.0, 99.2, 100.5), (100.5, 106.5, 100.5, 106.5),
              (106.5, 108.0, 106.0, 107.6)]
SPIN_CHART = _up + [(_p, _p + 2.4, _p - 2.4, _p + 0.9), (_p + 0.9, _p + 1.5, _p - 1.0, _p - 0.4)]

EPISODES.update({
    5: dict(SHORT, title="Doji", scenes=[
        {"type": "hook", "claim": "When the market\ncan't decide…", "candles": DOJI_CHART, "highlight": [6],
         "caption": "Doji = indecision",
         "say": "This tiny candle can warn you that a trend is running out of steam. It's called a doji."},
        {"type": "compare", "candles": [
            {"ohlc": (100, 103, 97, 100.1), "label": "Standard", "sub": "Wicks both sides", "color": "accent"},
            {"ohlc": (100, 100.3, 94, 100.1), "label": "Dragonfly", "sub": "Long lower wick", "color": "accent"},
            {"ohlc": (100, 106, 99.7, 99.9), "label": "Gravestone", "sub": "Long upper wick", "color": "accent"}],
         "caption": "Open ≈ Close",
         "say": "A doji opens and closes at almost the same price. Standard: wicks on both sides. "
                "Dragonfly: a long lower wick. Gravestone: a long upper wick."},
        {"type": "chart", "candles": DOJI_CHART, "highlight": [6], "reveal": True,
         "caption": "After a trend = warning. Wait for confirmation",
         "say": "After a strong move up, a doji shows buyers are losing control. "
                "If the next candle falls, that's your confirmation."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["A doji alone is NOT a buy or sell signal", "In a sideways market it means very little"],
         "say": "But a doji alone is not a signal. In a sideways market, it means very little."},
        {"type": "title", "title": "Next: The Hammer", "subtitle": "Save this & follow",
         "say": "Save this, and follow for the hammer."},
    ]),
    6: dict(SHORT, title="Hammer", scenes=[
        {"type": "hook", "claim": "This candle can\nmark the bottom", "candles": HAMMER_CHART, "highlight": [6],
         "caption": "The Hammer",
         "say": "After a fall, this candle can mark the bottom. It's called a hammer."},
        {"type": "form_candle", "path": [100, 94, 100.6], "timer": "Sellers push, buyers fight back…",
         "notes": [{"price": 96, "text": "Long\nlower wick\n(2x body+)", "side": "left", "color": "green", "at": 0.8},
                   {"price": 100.3, "text": "Small body\nnear top", "side": "left", "color": "accent", "at": 0.9}],
         "caption": "Small body on top, long lower wick",
         "say": "A hammer has a small body near the top, and a long lower wick, at least twice the body. "
                "Sellers pushed price down, but buyers pushed it all the way back."},
        {"type": "chart", "candles": HAMMER_CHART, "highlight": [6], "reveal": True,
         "caption": "Only after a downtrend. Wait for confirmation",
         "say": "It only counts after a downtrend. Wait for the next candle to close higher to confirm it."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["Same shape after an UPtrend = Hanging Man", "That's a warning, not a buy signal"],
         "say": "Careful. The same shape after an uptrend is called a hanging man. That's a warning, not a buy signal."},
        {"type": "title", "title": "Next: Shooting Star", "subtitle": "Save this & follow",
         "say": "Save this, and follow for the shooting star."},
    ]),
    7: dict(SHORT, title="Shooting Star", scenes=[
        {"type": "hook", "claim": "This candle can\nmark the top", "candles": STAR_CHART, "highlight": [6],
         "caption": "The Shooting Star",
         "say": "After a rally, this candle can mark the top. It's called a shooting star."},
        {"type": "form_candle", "path": [110, 116, 109.4], "timer": "Buyers push, sellers slam it down…",
         "notes": [{"price": 114, "text": "Long\nupper wick\n(2x body+)", "side": "left", "color": "red", "at": 0.8},
                   {"price": 109.7, "text": "Small body\nnear bottom", "side": "left", "color": "accent", "at": 0.9}],
         "caption": "Small body at bottom, long upper wick",
         "say": "A shooting star has a small body near the bottom, and a long upper wick, at least twice the body. "
                "Buyers pushed price up, but sellers slammed it back down."},
        {"type": "chart", "candles": STAR_CHART, "highlight": [6], "reveal": True,
         "caption": "Only after an uptrend. Wait for confirmation",
         "say": "It only counts after an uptrend. Confirmation comes when the next candle closes lower."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["Same shape after a DOWNtrend = Inverted Hammer", "That can actually be bullish"],
         "say": "The same shape after a downtrend is called an inverted hammer, and it can actually be bullish."},
        {"type": "title", "title": "Next: Marubozu", "subtitle": "Save this & follow",
         "say": "Save this, and follow for the marubozu."},
    ]),
    8: dict(SHORT, title="Marubozu", scenes=[
        {"type": "hook", "claim": "Full control.\nZero hesitation.", "candles": MARU_CHART, "highlight": [5],
         "caption": "The Marubozu",
         "say": "When you see this candle, one side is in complete control. It's called a marubozu."},
        {"type": "compare", "candles": [
            {"ohlc": (100, 110, 100, 110), "label": "Bullish", "sub": "Low → High"},
            {"ohlc": (110, 110, 100, 100), "label": "Bearish", "sub": "High → Low"}],
         "caption": "All body. Little or no wick",
         "say": "A marubozu is all body, with little or no wick. A bullish one opens at the low and closes at the high. "
                "A bearish one opens at the high and closes at the low."},
        {"type": "chart", "candles": MARU_CHART, "highlight": [5], "reveal": True,
         "caption": "Breaking out of a range = strong move",
         "say": "One side controlled the entire session. When it breaks out of a range, it often starts a strong move."},
        {"type": "bullets", "heading": "Watch out",
         "bullets": ["After a long rally it can mean exhaustion", "Big candle = far stop-loss. Size carefully"],
         "say": "One caution. After a long rally, a huge marubozu can mean exhaustion. "
                "And because it's so big, your stop loss is far away. Size your trade carefully."},
        {"type": "title", "title": "Next: Spinning Top", "subtitle": "Save this & follow",
         "say": "Save this, and follow for the spinning top."},
    ]),
    9: dict(SHORT, title="Spinning Top", scenes=[
        {"type": "hook", "claim": "The trend just\npaused.", "candles": SPIN_CHART, "highlight": [6],
         "caption": "The Spinning Top",
         "say": "This candle tells you the trend just paused. It's called a spinning top."},
        {"type": "form_candle", "path": [100, 104, 96, 100.8], "timer": "Both sides try…",
         "notes": [{"price": 103, "text": "Wicks on\nboth sides", "side": "left", "color": "blue", "at": 0.8},
                   {"price": 100.4, "text": "Small body\nin the middle", "side": "left", "color": "accent", "at": 0.9}],
         "caption": "Small body, long wicks on both sides",
         "say": "A spinning top has a small body in the middle, with wicks on both sides. "
                "Buyers and sellers both tried, and neither won."},
        {"type": "chart", "candles": SPIN_CHART, "highlight": [6], "reveal": True,
         "caption": "Pause, not reversal. Watch the next candle",
         "say": "In a strong trend, it shows momentum slowing down. It's a pause, not a reversal. Watch the next candle."},
        {"type": "bullets", "heading": "Spinning Top vs Doji",
         "bullets": ["Doji: almost no body", "Spinning top: small but visible body"],
         "say": "How is it different from a doji? A doji has almost no body. A spinning top has a small, but visible body."},
        {"type": "title", "title": "Next: Bullish Engulfing", "subtitle": "Save this & follow",
         "say": "Save this, and follow for bullish engulfing."},
    ]),
})


# ---------- Ep 10-16 (short format) ----------
_q = _dn[-1][3]  # last close of the 6-candle downtrend
_P = _up[-1][3]  # last close of the 6-candle uptrend
BULL_ENG = [(_q, _q + 0.5, _q - 2.2, _q - 1.8), (_q - 2.2, _q + 1.6, _q - 2.6, _q + 1.2)]
BULL_ENG_CHART = _dn + BULL_ENG + [(_q + 1.2, _q + 3.8, _q + 0.9, _q + 3.4)]
BEAR_ENG = [(_P, _P + 2.2, _P - 0.5, _P + 1.8), (_P + 2.2, _P + 2.6, _P - 1.6, _P - 1.2)]
BEAR_ENG_CHART = _up + BEAR_ENG + [(_P - 1.2, _P - 0.9, _P - 3.8, _P - 3.4)]
MORNING = [(_q, _q + 0.4, _q - 5.0, _q - 4.6), (_q - 5.0, _q - 4.3, _q - 6.2, _q - 5.3), (_q - 5.0, _q - 0.8, _q - 5.3, _q - 1.2)]
MORNING_CHART = _dn + MORNING
EVENING = [(_P, _P + 5.0, _P - 0.4, _P + 4.6), (_P + 5.0, _P + 6.2, _P + 4.3, _P + 5.3), (_P + 5.0, _P + 5.3, _P + 0.8, _P + 1.2)]
EVENING_CHART = _up + EVENING
TWEEZ_TOP = [(_P, _P + 2.5, _P - 0.3, _P + 2.0), (_P + 2.0, _P + 2.5, _P - 0.5, _P)]
TWEEZ_TOP_CHART = _up + TWEEZ_TOP + [(_P, _P + 0.3, _P - 2.6, _P - 2.2)]
TWEEZ_BOT = [(_q, _q + 0.3, _q - 2.5, _q - 2.0), (_q - 2.0, _q + 0.5, _q - 2.5, _q)]
TWEEZ_BOT_CHART = _dn + TWEEZ_BOT + [(_q, _q + 2.6, _q - 0.3, _q + 2.2)]
INSIDE = [(_P, _P + 4.0, _P - 0.5, _P + 3.5), (_P + 3.0, _P + 3.6, _P + 1.0, _P + 1.8)]
INSIDE_CHART = _up + INSIDE + [(_P + 1.8, _P + 6.2, _P + 1.5, _P + 5.8)]
_h = _q
PRACTICE_CHART = _dn + [(_h, _h + 0.8, _h - 5.0, _h + 0.6), (_h + 0.6, _h + 3.0, _h + 0.3, _h + 2.7),
                        (_h + 2.7, _h + 5.0, _h + 2.4, _h + 4.6), (_h + 4.6, _h + 9.4, _h + 4.0, _h + 4.1),
                        (_h + 4.1, _h + 4.4, _h + 1.2, _h + 1.5)]


def _cta(title, say):
    return {"type": "title", "title": title, "subtitle": "Save this & follow", "say": say}


EPISODES.update({
    10: dict(SHORT, title="Bullish Engulfing", scenes=[
        {"type": "hook", "claim": "Buyers just took\nover. Completely.", "candles": BULL_ENG_CHART, "highlight": [6, 7],
         "caption": "Bullish Engulfing",
         "say": "After a fall, these two candles show buyers taking full control. It's called a bullish engulfing pattern."},
        {"type": "compare", "candles": [
            {"ohlc": BULL_ENG[0], "label": "Candle 1", "sub": "Small red"},
            {"ohlc": BULL_ENG[1], "label": "Candle 2", "sub": "Big green covers it"}],
         "caption": "Green body fully covers the red body",
         "say": "First, a small red candle. Then a bigger green candle whose body completely covers the red body. "
                "Sellers had the day, and buyers wiped it out."},
        {"type": "chart", "candles": BULL_ENG_CHART, "highlight": [6, 7], "reveal": True,
         "caption": "Strongest after a downtrend, near support",
         "say": "It matters most after a downtrend, especially near a support level. Wait for the next candle to confirm."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["In a sideways market it means very little", "Only the BODIES need to engulf, not the wicks"],
         "say": "In a sideways market it means very little. And remember, only the bodies need to engulf, not the wicks."},
        _cta("Next: Bearish Engulfing", "Save this, and follow for bearish engulfing."),
    ]),
    11: dict(SHORT, title="Bearish Engulfing", scenes=[
        {"type": "hook", "claim": "Sellers just took\nover. Completely.", "candles": BEAR_ENG_CHART, "highlight": [6, 7],
         "caption": "Bearish Engulfing",
         "say": "After a rally, these two candles show sellers taking full control. It's called a bearish engulfing pattern."},
        {"type": "compare", "candles": [
            {"ohlc": BEAR_ENG[0], "label": "Candle 1", "sub": "Small green"},
            {"ohlc": BEAR_ENG[1], "label": "Candle 2", "sub": "Big red covers it"}],
         "caption": "Red body fully covers the green body",
         "say": "First, a small green candle. Then a bigger red candle whose body completely covers the green body. "
                "Buyers had the day, and sellers wiped it out."},
        {"type": "chart", "candles": BEAR_ENG_CHART, "highlight": [6, 7], "reveal": True,
         "caption": "Strongest after an uptrend, near resistance",
         "say": "It matters most after an uptrend, especially near resistance. Confirmation comes when the next candle falls."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["After a tiny rally it's a weak signal", "Bigger red body = stronger signal"],
         "say": "After a tiny rally, it's a weak signal. And the bigger the red body, the stronger the message."},
        _cta("Next: Morning Star", "Save this, and follow for the morning star."),
    ]),
    12: dict(SHORT, title="Morning Star", scenes=[
        {"type": "hook", "claim": "Three candles.\nOne bottom.", "candles": MORNING_CHART, "highlight": [6, 7, 8],
         "caption": "Morning Star",
         "say": "These three candles can mark the end of a downtrend. It's called a morning star."},
        {"type": "compare", "candles": [
            {"ohlc": MORNING[0], "label": "1", "sub": "Big red"},
            {"ohlc": MORNING[1], "label": "2", "sub": "Small star", "color": "accent"},
            {"ohlc": MORNING[2], "label": "3", "sub": "Big green"}],
         "caption": "Big red → small star → big green",
         "say": "One: a big red candle, sellers in control. Two: a small candle, the fight slows down. "
                "Three: a big green candle that closes well into the first candle's body."},
        {"type": "chart", "candles": MORNING_CHART, "highlight": [6, 7, 8], "reveal": True,
         "caption": "Only after a downtrend",
         "say": "It only counts after a downtrend. The higher the third candle closes, the stronger the reversal."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["Candle 3 should close past the MIDDLE of candle 1", "A weak third candle = weak signal"],
         "say": "The third candle should close past the middle of the first candle. If it's weak, so is the signal."},
        _cta("Next: Evening Star", "Save this, and follow for the evening star."),
    ]),
    13: dict(SHORT, title="Evening Star", scenes=[
        {"type": "hook", "claim": "Three candles.\nOne top.", "candles": EVENING_CHART, "highlight": [6, 7, 8],
         "caption": "Evening Star",
         "say": "These three candles can mark the end of an uptrend. It's called an evening star."},
        {"type": "compare", "candles": [
            {"ohlc": EVENING[0], "label": "1", "sub": "Big green"},
            {"ohlc": EVENING[1], "label": "2", "sub": "Small star", "color": "accent"},
            {"ohlc": EVENING[2], "label": "3", "sub": "Big red"}],
         "caption": "Big green → small star → big red",
         "say": "One: a big green candle, buyers in control. Two: a small candle, momentum stalls. "
                "Three: a big red candle that closes well into the first candle's body."},
        {"type": "chart", "candles": EVENING_CHART, "highlight": [6, 7, 8], "reveal": True,
         "caption": "Only after an uptrend",
         "say": "It only counts after an uptrend. The deeper the third candle closes, the stronger the reversal."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["Candle 3 should close past the MIDDLE of candle 1", "It's the mirror of the Morning Star"],
         "say": "Again, the third candle should close past the middle of the first. It's simply the mirror image of the morning star."},
        _cta("Next: Tweezers", "Save this, and follow for tweezer tops and bottoms."),
    ]),
    14: dict(SHORT, title="Tweezer Top & Bottom", scenes=[
        {"type": "hook", "claim": "Same high. Twice.\nThat's a wall.", "candles": TWEEZ_TOP_CHART, "highlight": [6, 7],
         "caption": "Tweezer Top",
         "say": "When price hits the same high twice in a row and fails, that's a tweezer top."},
        {"type": "compare", "candles": [
            {"ohlc": (100, 110, 99, 108), "label": "Tweezer Top", "sub": "Matching highs"},
            {"ohlc": (108, 110, 101, 102), "label": "", "sub": ""},
            {"ohlc": (104, 105, 94, 96), "label": "Tweezer Bottom", "sub": "Matching lows"},
            {"ohlc": (96, 103, 94, 102), "label": "", "sub": ""}],
         "caption": "Two candles, same high or same low",
         "say": "A tweezer top: two candles with the same high, after an uptrend. "
                "A tweezer bottom: two candles with the same low, after a downtrend."},
        {"type": "chart", "candles": TWEEZ_BOT_CHART, "highlight": [6, 7], "reveal": True,
         "caption": "Tweezer Bottom = buyers defending a level",
         "say": "The matching level shows one side defending a price, twice. "
                "At a tweezer bottom, buyers refused to let price go lower."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["Matching highs in a range mean little", "Best when candle 2 reverses direction"],
         "say": "Matching highs in a sideways range mean very little. It's strongest when the second candle reverses direction."},
        _cta("Next: Inside Bar", "Save this, and follow for the inside bar."),
    ]),
    15: dict(SHORT, title="Inside Bar", scenes=[
        {"type": "hook", "claim": "The calm before\nthe breakout.", "candles": INSIDE_CHART, "highlight": [6, 7],
         "caption": "Inside Bar",
         "say": "This quiet little candle often comes right before a big move. It's called an inside bar."},
        {"type": "compare", "candles": [
            {"ohlc": INSIDE[0], "label": "Mother bar", "sub": "Big range"},
            {"ohlc": INSIDE[1], "label": "Inside bar", "sub": "Fits inside it", "color": "accent"}],
         "caption": "Whole range inside the previous candle",
         "say": "An inside bar's entire range, high to low, fits inside the previous candle, called the mother bar."},
        {"type": "chart", "candles": INSIDE_CHART, "highlight": [6, 7], "reveal": True,
         "caption": "Compression → breakout",
         "say": "It shows the market is compressing. Traders watch for a break above or below the mother bar."},
        {"type": "bullets", "heading": "Don't make this mistake",
         "bullets": ["The breakout can go EITHER way", "Fake breakouts happen. Wait for a close"],
         "say": "The breakout can go either way, and fake breakouts happen. Wait for a candle to close outside the mother bar."},
        _cta("Next: Practice Routine", "Save this, and follow for the practice routine."),
    ]),
    16: dict(SHORT, title="Practice routine", scenes=[
        {"type": "hook", "claim": "Do this daily.\nRead any chart.", "candles": PRACTICE_CHART, "highlight": [6, 9],
         "caption": "The 50-candle practice routine",
         "say": "You've learned fifteen candle lessons. Here's how to actually remember them."},
        {"type": "bullets", "heading": "The routine",
         "bullets": ["Open any chart", "Point out every pattern you see", "Note what happened AFTER it",
                     "Do 50 candles a day"],
         "say": "Open any chart. Point out every pattern you can find. Note what happened after each one. "
                "And do this for fifty candles, every day."},
        {"type": "chart", "candles": PRACTICE_CHART, "highlight": [6, 9], "reveal": True,
         "caption": "Hammer → rally. Shooting star → drop",
         "say": "Like here: a hammer, then a rally. A shooting star, then a drop. "
                "After a few weeks, you'll spot them instantly."},
        {"type": "bullets", "heading": "Phase 1 complete",
         "bullets": ["Candle basics", "Single-candle patterns", "Two & three-candle patterns"],
         "say": "That's phase one complete: candle basics, single candle patterns, and multi candle patterns."},
        _cta("Phase 2 starts next", "Save this whole series, and follow. Phase two starts next."),
    ]),
})


# ---------- Open-loop hooks: guess at the start, reveal before the CTA (Ep 10-16) ----------
MORNING_Q = MORNING_CHART + [(MORNING[2][3], MORNING[2][3] + 3.2, MORNING[2][3] - 0.3, MORNING[2][3] + 2.8)]
EVENING_Q = EVENING_CHART + [(EVENING[2][3], EVENING[2][3] + 0.3, EVENING[2][3] - 3.2, EVENING[2][3] - 2.8)]

UPDOWN_SAY = "Will the next candle go up, or down? Make your guess. The answer is at the end."


def add_loop(num, candles, highlight, question, answer, color, reveal_say, guess_say=UPDOWN_SAY):
    scenes = EPISODES[num]["scenes"]
    guess = {"type": "guess", "question": question, "candles": candles, "highlight": highlight, "hide_last": True,
             "say": guess_say}
    reveal = {"type": "reveal", "answer": answer, "answer_color": color, "candles": candles,
              "highlight_reveal": highlight + [len(candles) - 1], "say": reveal_say}
    EPISODES[num]["scenes"] = [guess] + scenes[1:-1] + [reveal, scenes[-1]]


add_loop(10, BULL_ENG_CHART, [6, 7], "Up or down\nnext?", "UP", "green",
         "Did you get it? After a bullish engulfing at the bottom, buyers pushed price higher.")
add_loop(11, BEAR_ENG_CHART, [6, 7], "Up or down\nnext?", "DOWN", "red",
         "Did you get it? After a bearish engulfing at the top, sellers pushed price lower.")
add_loop(12, MORNING_Q, [6, 7, 8], "Up or down\nnext?", "UP", "green",
         "Did you get it? The morning star marked the bottom, and price moved up.")
add_loop(13, EVENING_Q, [6, 7, 8], "Up or down\nnext?", "DOWN", "red",
         "Did you get it? The evening star marked the top, and price moved down.")
add_loop(14, TWEEZ_TOP_CHART, [6, 7], "Up or down\nnext?", "DOWN", "red",
         "Did you get it? The same high got rejected twice, and price fell.")
add_loop(15, INSIDE_CHART, [6, 7], "Which way will\nit break?", "UP", "green",
         "Did you get it? Price broke out above the mother bar, and the move continued up.",
         guess_say="Price is squeezing inside the last candle. Which way will it break? Guess now. The answer is at the end.")
add_loop(16, HAMMER_CHART, [6], "What happens\nafter this candle?", "UP", "green",
         "Did you get it? A hammer after a fall, and price rallied. That's why we practise spotting them.",
         guess_say="Look at the last candle. What happens next, up or down? Guess now. The answer is at the end.")


# ---------- Varied hooks (one style per episode, so the feed doesn't repeat itself) ----------
def set_loop(num, guess, reveal):
    s = EPISODES[num]["scenes"]
    s[0] = dict(guess, type="guess")
    s[-2] = dict(reveal, type="reveal")


# Ep 10 — SPOT IT: full chart, nothing hidden, viewer hunts for the signal
set_loop(10,
    {"question": "Can you spot the\nreversal signal?", "candles": BULL_ENG_CHART, "highlight": [],
     "prompt_text": "Pause & find it. Answer at the end",
     "say": "There's a reversal signal hiding on this chart. Can you spot it? Pause and look. I'll show you at the end."},
    {"answer": "Candles 7 + 8", "answer_color": "green", "candles": BULL_ENG_CHART, "highlight_reveal": [6, 7],
     "say": "Here it is. Candles seven and eight, a bullish engulfing at the bottom. And price went up from there."})
# Ep 11 — UP OR DOWN (the only one using this format)
set_loop(11,
    {"question": "Up or down\nnext?", "candles": BEAR_ENG_CHART, "highlight": [6, 7], "hide_last": True,
     "prompt_text": "Most beginners get this wrong",
     "say": "After this rally, will the next candle go up, or down? Most beginners get this wrong. Answer at the end."},
    {"answer": "DOWN", "answer_color": "red", "candles": BEAR_ENG_CHART, "highlight_reveal": [6, 7, 8],
     "say": "Did you get it? Down. A bearish engulfing at the top, and sellers took over."})
# Ep 12 — PICK A / B / C
set_loop(12,
    {"question": "A, B or C: which\none is the 'star'?", "candles": MORNING_Q, "highlight": [],
     "swing_labels_q": [(6, "high", "A", "accent"), (7, "high", "B", "accent"), (8, "high", "C", "accent")],
     "prompt_text": "Pick one. Answer at the end",
     "say": "This pattern has a star in it. Is it candle A, B, or C? Pick one. The answer is at the end."},
    {"answer": "B: the small one", "answer_color": "accent", "candles": MORNING_Q, "highlight_reveal": [7],
     "swing_labels": [(6, "high", "A", "muted"), (7, "high", "B", "accent"), (8, "high", "C", "muted")],
     "say": "It's B. The small candle in the middle is the star, and after the morning star, price moved up."})
# Ep 13 — WILL IT CONTINUE?
set_loop(13,
    {"question": "Is this rally\nabout to end?", "candles": EVENING_Q, "highlight": [], "hide_last": True,
     "prompt_text": "Yes or no? Answer in 30 seconds",
     "say": "Big green candles, strong rally. Is it about to end? Yes or no? The answer is in thirty seconds."},
    {"answer": "YES. It ended", "answer_color": "red", "candles": EVENING_Q, "highlight_reveal": [6, 7, 8, 9],
     "say": "Yes. Those three candles formed an evening star, and the rally ended right there."})
# Ep 14 — WHAT'S SPECIAL?
set_loop(14,
    {"question": "What's special about\nthese 2 candles?", "candles": TWEEZ_TOP_CHART, "highlight": [6, 7],
     "prompt_text": "Look closely at the top",
     "say": "Look at these two highlighted candles. What's special about them? Look closely at the top. Answer at the end."},
    {"answer": "Same high, twice", "answer_color": "red", "candles": TWEEZ_TOP_CHART, "highlight_reveal": [6, 7, 8],
     "say": "They have exactly the same high. Price got rejected at that level twice, and then it fell."})
# Ep 15 — WHICH WAY?
set_loop(15,
    {"question": "Which way will\nit break?", "candles": INSIDE_CHART, "highlight": [6, 7], "hide_last": True,
     "prompt_text": "Up or down? Decide before the reveal",
     "say": "Price is squeezing inside the last candle. Which way will it break? Decide now. Answer at the end."},
    {"answer": "UP", "answer_color": "green", "candles": INSIDE_CHART, "highlight_reveal": [6, 7, 8],
     "say": "Did you get it? Up. Price broke above the mother bar, and the move continued."})
# Ep 16 — NAME IT
set_loop(16,
    {"question": "Can you name\nthis candle?", "candles": HAMMER_CHART[:-1], "highlight": [6],
     "prompt_text": "You learned it in this series",
     "say": "You've learned this candle in this series. Can you name it? Think fast. Answer at the end."},
    {"answer": "Hammer → UP", "answer_color": "green", "candles": HAMMER_CHART, "highlight_reveal": [6, 7],
     "say": "It's a hammer. After a fall, and price rallied right after. That's why we practise spotting them."})
