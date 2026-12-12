# Audit of @thepremium_chaser's existing Reels (hooks, craft, analytics)

Scope: every Reel on the account (54 Reels returned by the Graph API; 65 media in total), the 33 Malayalam/Hindi motion films in `motion/`, and the older Hinglish Pillow renders in `series/`. Analytics were pulled read-only on 12 Dec 2026 from the Graph API (v27.0, graph.facebook.com, same token handling as `ig.py`); nothing was posted, edited or refreshed. Raw pulls: `/private/tmp/claude-502/-Users-ajaybaburaj-Documents-ajay-instagram-api/87964df0-eec0-4e21-9fdc-bcbceec50cce/scratchpad/media_insights.json` and `.../scratchpad/rows.json` (scratchpad, may be cleared).

Source keys used below (local, not web):
- **[API]** = Graph API `/{media-id}/insights` (metrics: views, reach, likes, comments, shares, saved, ig_reels_avg_watch_time, reels_skip_rate) and `/{ig-user-id}/insights` (follows_and_unfollows, profile_views, reach, views, follower_count), pulled 12 Dec 2026.
- **[script]** = `motion/<film>/audio/script.txt`; **[words]** = `motion/<film>/words.json` (word timings); **[film.json]** = `motion/<film>/film.json` (duration); **[caption]** = `motion/<film>/docs/caption.txt`; **[shotlist]** = `motion/snr/docs/shotlist.md`.
- **[frames]** = frames I extracted with ffmpeg from `motion/out/<film>/final.mp4` at 0.2 s, 1.5 s and 2.5 s, and from `series/*/out/*.mp4` at 0.5 s, and viewed.
- **[audit-1204]** = `reports/2026-12-04-growth-audit.md`; **[plan-lm]** = `series/levels_masterclass/PLAN.md`; **[plan-in]** = `series/indicators_ml/PLAN.md`; **[drivers]** = `reports/Indian trading Reels view drivers.md`; **[lm-research]** = `reports/Levels masterclass lesson research.md`.

Duration for Hinglish reels = ffprobe of `series/<s>/out/epNN.mp4`, matched to the posted Reel by the caption's first line; for Malayalam = `final.mp4`. Times are converted to IST (API returns UTC).

---

## Q1. Per-reel metrics: which reels did best/worst, and by series/format

### Takeaway
VERIFIED: switching to Malayalam motion Reels lifted median views about 5–8x (119 → 620–1,001) and saves per reach about 1.5x, but did **not** fix the opening: median skip rate only moved from 77.5% to ~71%, and average watch is still only 7–12 s on 29–46 s Reels (17–28% of length). The best Reel by every measure is still the first Malayalam one, Support & Resistance (2,238 views, 48 saves, 20 shares, 65% skip, 11.0 s avg watch).

### Cited Findings

**Per-reel table (all Reels from Dec 2026, plus 3 older ones).** AW = average watch time (s); AW% = AW ÷ duration; Skip = reels_skip_rate (% who left within 3 s). Follows per Reel: **not available** — the API returns "(#100) The Media Insights API does not support the follows metric for this media product type" for Reels (same for profile_visits, profile_activity) — [API].

Malayalam motion Reels (posted 4–11 Dec):

| Posted (IST) | Film | Hook (first spoken line, translated) | Dur s | Views | Reach | AW s | AW% | Skip % | Shares | Saves | Likes | Comm. |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 Dec 21:39 | snr | "Will price bounce at this level, or break? Answer at the end." | 43.5 | **2,238** | 1,910 | 11.0 | 25% | 65.3 | **20** | **48** | 56 | 3 |
| 5 Dec 12:25 | trend | "Which is the correct trendline? 1, 2 or 3? Comment. Answer at the end." | 39.5 | 1,126 | 943 | 8.5 | 21% | 70.1 | 2 | 10 | 20 | 1 |
| 5 Dec 18:00 | lm01 | "Where is support on this chart? A, B or C? Keep the answer in mind." | 43.8 | 1,429 | 1,221 | **12.3** | **28%** | 66.0 | 3 | 25 | 24 | 0 |
| 5 Dec 19:01 | lm02 | "In Part 1 we drew a zone. But which zone is stronger? 1 or 2?…" | 46.0 | 1,360 | 1,138 | 10.8 | 23% | 72.0 | 5 | 21 | 23 | 0 |
| 5 Dec 20:01 | lm03 | "That zone from Part 2 broke. Real breakout or fakeout?…" | 35.5 | 435 | 361 | 8.6 | 24% | 71.1 | 0 | 4 | 13 | 2 |
| 5 Dec 21:01 | lm04 | "Two breakouts. Which has volume support, A or B?…" | 37.4 | 1,344 | 1,148 | 10.1 | 27% | 66.7 | 7 | 12 | 17 | 0 |
| 6 Dec 18:00 | lm05 | "Get in on the breakout candle itself, or wait?…" | 34.2 | 1,261 | 1,083 | 8.2 | 24% | 67.7 | 4 | 11 | 29 | 0 |
| 6 Dec 19:01 | lm06 | "If the retest fails, stop-loss at A or B?…" | 36.3 | 592 | 516 | 6.6 | 18% | 73.5 | 0 | 7 | 9 | 0 |
| 6 Dec 20:01 | lm07 | "Did support break, or is it a stop hunt?…" | 36.7 | 466 | 397 | 10.0 | 27% | 68.2 | 2 | 0 | 11 | 0 |
| 6 Dec 21:00 | lm08 | "Is this trendline valid, or forced?…" | 34.2 | 369 | 321 | 6.9 | 20% | **78.5** | 0 | 3 | 5 | 0 |
| 6 Dec 22:00 | lm09 | "Trendline broke. Has the trend changed?…" | 35.2 | 648 | 542 | 7.7 | 22% | 77.3 | 1 | 8 | 15 | 0 |
| 7 Dec 22:10 | mt01 (motivation) | "Is your SL getting hit again and again?" | 29.0 | 604 | 478 | 7.0 | 24% | 69.5 | 7 | 5 | 15 | **4** |
| 8 Dec 20:33 | lm10 | "Which is the strongest zone on this chart? A, B or C?…" | 34.2 | 314 | 280 | 8.5 | 25% | 64.3 | 1 | 5 | 3 | 0 |
| 8 Dec 20:33 | lm11 | "Final exam! Three charts, three questions…" | 29.4 | 442 | 376 | 5.4 | 18% | 75.6 | 0 | 8 | 6 | 0 |
| 8 Dec 20:34 | lm12 | "Final exam answers. Was your answer right?" | 31.0 | **190** | 152 | 5.9 | 19% | 75.5 | 0 | 1 | 5 | 0 |
| 9 Dec 18:01 | in01 | "How many indicators does this chart need?…" | 36.0 | 367 | 314 | 7.9 | 22% | 69.7 | 2 | 7 | 10 | 0 |
| 9 Dec 21:00 | in02 | "Is the trend up, down or sideways?…" | 37.5 | 742 | 651 | 7.3 | 20% | 74.2 | 2 | 13 | 12 | 0 |
| 10 Dec 18:01 | in03 | "20 EMA crossed above 50 EMA. If you buy here, what happens?…" | 40.9 | 1,260 | 1,068 | 7.1 | 17% | 75.5 | 8 | 16 | 21 | 2 |
| 10 Dec 21:00 | in04 | "In an uptrend price is coming down. Where will it stop?…" | 37.2 | 462 | 400 | 6.7 | 18% | 72.7 | 2 | 8 | 14 | 0 |
| 11 Dec 18:00 | in05 | "Intraday, who's in control now? Buyers or sellers?…" | 40.0 | 1,274 | 1,088 | 9.0 | 22% | 66.3 | 4 | 24 | 15 | 0 |
| 11 Dec 21:01 | in06 | "RSI hit 75. Should you sell now?…" | 36.4 | 1,311 | 1,122 | 7.7 | 21% | 69.8 | **11** | 16 | 15 | 0 |

— all metrics [API]; hooks [script]; durations [film.json]/ffprobe. Not yet posted (no data): lb01–lb06, in07–in10, bk01, snr_hi (Hindi version) — [API] (no matching captions in the media list).

Hinglish Pillow-render Reels (2–4 Dec), one line each — [API]:

| Film | Caption hook | Dur | Views | AW s | AW% | Skip | Sh | Sv | Lk |
|---|---|---|---|---|---|---|---|---|---|
| phase1/ep01 | "Chart dekh ke confuse ho jaate ho? Start here." (What is a candlestick?) | 60.9 | 175 | 13.3 | 22% | 76.1 | 1 | 2 | 10 |
| phase1/ep02–04 | Green ya red / wick / body size | 65.6–77.4 | 84–134 | 4.5–7.4 | 6–10% | 75.6–86.1 | 0 | 0–1 | 5–6 |
| phase1/ep05–16 (Doji…Practice) | "Market confuse hai? Doji bata deta hai" etc. | 31.5–42.1 | 31–154 | 3.3–6.4 | 8–17% | 62.5–**92.1** (ep14 Tweezer) | 0–1 | 0–2 | 2–6 |
| phase2/ep01–10 (market structure) | "Har trend inhi 2 points se banta hai" … "Ek hi chart, do kahaniyan" | 25.5–38.7 | 106–263 | 3.4–**14.9** (ep03) | 11–39% | 75.2–87.6 | 0–3 | 0–3 | 4–10 |
| indicators/ep01–03 | Tier list / "Yellow ya blue, kaunsi 20 EMA?" / "control kiske paas?" | 38.8–62.6 | 147–223 | 6.4–9.5 | 15–18% | 62.9–77.5 | 0–2 | 1–3 | 4–8 |
| motivation/m01 | "Took a loss today? Zoom out." | 9.5 | 176 | 5.3 | **55%** | **56.3** | 4 | 1 | 4 |
| Older (Jun–Aug): DAY 9 Nifty expiry review; 2 motivation | — | ? | 46–259 | 7.3–13.6 | ? | 50–58 | 0 | 0–1 | 3–4 |

**Summary by format** (medians; rates are totals ÷ total reach) — computed from [API]:

| Format | n | Median views | Median AW | Median AW% | Median skip | Shares /1k reach | Saves /1k reach | Likes /1k reach | Comments total |
|---|---|---|---|---|---|---|---|---|---|
| Hinglish Pillow lessons (Ep-header template) | 29 | 119 | 5.4 s | 15% | 77.5% | 3.7 | 10.6 | 53.8 | 8 |
| Hinglish motivation m01 (9.5 s) | 1 | 176 | 5.3 s | 55% | 56.3% | **31.0** | 7.8 | 31.0 | 0 |
| Malayalam motion: S&R, trendline, Levels 1–12 | 14 | 620 | 8.5 s | 24% | 70.6% | 4.3 | 15.7 | 22.7 | 6 |
| Malayalam motion: Indicators 1–6 | 6 | 1,001 | 7.5 s | 20% | 71.3% | 6.2 | **18.1** | 18.7 | 2 |
| Malayalam motivation mt01 | 1 | 604 | 7.0 s | 24% | 69.5% | 14.6 | 10.5 | 31.4 | 4 |

**Best Malayalam performers:** snr (2,238 views; most saves 48 and shares 20), lm01 (1,429; longest AW 12.3 s), lm02 (1,360), lm04 (1,344), in06 (1,311; 11 shares), in05 (1,274; 24 saves), in03 (1,260; 8 shares), lm05 (1,261) — [API].
**Worst Malayalam performers:** lm12 (190), lm10 (314), in01 (367), lm08 (369; worst skip 78.5%), lm03 (435), lm11 (442), in04 (462), lm07 (466) — [API].
**Worst overall:** phase1/ep11 (31 views), phase1/ep13–14 (45–46 views; ep14 Tweezer 92.1% skip, AW 3.3 s) — [API], already dissected in [audit-1204].

Across the 21 Malayalam Reels, Pearson correlation of views with avg watch time = **+0.65**, with skip rate = **−0.47** (n=21; my calculation from [API]).

### Inferences
- HYPOTHESIS: most of the Malayalam lift is **audience/language fit and low competition**, not better hooks — skip only improved ~7 points while views rose ~5–8x. Malayalam viewers who stay, stay longer (AW 7–12 s vs 3–6 s) and save more.
- HYPOTHESIS: the Levels series decayed (1,429 → 314 by Part 10) partly from **series fatigue / part-dependence** and partly from **cannibalisation by posting 4–5 per day** (5–6 Dec) and three in one minute (8 Dec: lm10/11/12 = 314/442/190). lm10 had the *lowest* skip of all (64.3%) yet only 314 views — a distribution problem, not a hook problem. Indicators at 2/day recovered to 1,260–1,311.
- Within a day, the 18:00 IST slot was usually ≥ the later slots on 4–5-post days (5 Dec: 1,429 vs 435 at 20:01; 6 Dec: 1,261 vs 369–648), but on 2-post days 21:00 did as well or better (in02 742 vs in01 367; in06 1,311 ≈ in05 1,274). No clean time effect.

### Gaps
- Per-Reel follows and profile visits are not exposed for Reels by the API (verified error), so follower conversion can't be attributed per Reel; check in-app Insights ("Follows" on each Reel) manually.
- Reels posted 10–11 Dec are 1–2 days old; their totals will still grow, so in03–in06 are understated vs Levels parts.
- No retention curve (drop-off by second) via API; only avg watch time and skip rate. The in-app retention graph would show exactly where viewers leave.
- Music effect can't be isolated (see Q3).

---

## Q2. What do our first frames and first lines actually say/show? Hook type?

### Takeaway
VERIFIED: the suspicion is correct. Of 33 Malayalam/Hindi motion scripts, **every one** opens with a lesson-style question over an illustrative chart, read by one synthetic narrator; 25 of 33 say the same tag "മനസ്സിൽ ഉത്തരം വെക്കൂ" ("keep the answer in your mind") and 26 reference a "Part". Hooks are curiosity-by-quiz; none is humour-driven, none has a person, story, character or stakes for the viewer's own money; only mt01 and bk01 are emotion/relatability-led. All first frames share one visual template, so consecutive Reels look interchangeable.

### Cited Findings
- **Voice starts at 0.35–0.43 s** in every motion film (first word `t0`), so there is no silent build-in — [words]. The hook question finishes ("?" word end) at **2.2–6.2 s**: fastest lm01 2.18 s, in01 2.21 s, trend 2.28 s; slowest lm11 6.2 s, in03 6.0 s, lm02/lm03/lm04/lb05 ~4.7–4.9 s, bk01 4.9 s — [words].
- Speech rate ~103–127 words/min (Malayalam words are long/agglutinative), steady across films — [words].
- Hook phrasing by type (from [script], all 33 films):
  - **Binary/multiple-choice quiz on a chart** (A/B/C, 1/2, bounce/break, valid/forced, real/fake): snr, trend, lm01–lm10, in02, lb04 — the dominant type.
  - **"Should I act now?" decision with a number/trigger**: in03 ("20 EMA crossed 50 EMA… if you buy here, what happens?"), in06 ("RSI 75. Sell now?"), in08 ("Supertrend went green. Take the trade?"), lb01 ("Breakout above resistance. Buy now?"), lb02, lb03, lm05 ("enter on the breakout candle or wait?").
  - **Definition/knowledge question**: in01 ("how many indicators?"), in10 ("which indicators to learn first?"), lb06 ("7 questions before a trade").
  - **Series-dependent opener** ("In Part 1 we…", "That zone from Part 2…", "Final exam…"): lm02, lm03, lm11, lm12.
  - **Pain/relatability (emotion)**: mt01 ("SL getting hit again and again?"), bk01 ("SL hit. Then price flew. Has this happened to you?") — bk01 not yet posted.
- Scripts contain **no first-person narrator** ("ഞാൻ/എന്റെ" = 0 hits), no colloquial address terms (e.g. "അളിയാ", "ചേട്ടാ" = 0 hits), no anecdote, no named character, no joke — [script] grep across 33 files. The only "നമ്മൾ" ("we") is lm02/lb04 recall lines.
- Voice: ElevenLabs "Alice" reading Malayalam, with a synthesized lo-fi bed (A minor, 90 bpm) ducked under it — [shotlist]; same voice across Levels/Indicators — [plan-lm], [plan-in].
- **First frames** ([frames], viewed): identical template on every Malayalam Reel — near-black #0D1117 background, tiny "@thepremium_chaser · Illustrative chart · Education only, not advice" at top, a 2-line bold headline (white + yellow) in the top third, a hand-built candlestick chart mid-frame, karaoke subtitle band below. No face, no photo, no real-world object, no colour change between series.
  - snr (best Reel) at 0.2 s shows **no headline at all** — just a few candles climbing to a dashed level; the BOUNCE?/BREAK? buttons drop in on the spoken words by ~2 s, and a "?" pulses on the level — [frames], [shotlist] ("Candles are already climbing on frame 0… freezes just above it").
  - lm01 at 0.2 s: "Support എവിടെ?" over a falling chart, A/B/C not yet visible. lm02 at 0.2 s: only a small "Part 1: level = zone" recall chip and a chart, no question yet. lm10 at 1.5 s: "Part 9: trendline break" chip + "ഏറ്റവും strong zone ഏത്? A, B അതോ C?" over a busy chart. lm12: "Final exam ഉത്തരങ്ങൾ" over three mini-charts — [frames].
  - mt01 at 0.2 s: "തുടർച്ചയായി SL hit ആകുന്നുണ്ടോ?" in red with a zig-zag line and "SL HIT × 3" stamp, which ticks to "× 6" by 2.5 s — the only first frame with an escalating "pain" visual. bk01: "SL hit ആയി…" with "YOUR SL" marker, turning to "SL HIT" + "പിന്നെ price പറന്നു!" (green rally) by 2.5 s — [frames].
- Older Hinglish first frames ([frames]): yellow "CANDLESTICK BASICS · Ep 14/16" / "MARKET STRUCTURE Ep 3/11" / "INDICATORS Ep 1/9" header + white question ("What's special about these 2 candles?", "Bounce or breakdown?", "Which indicator is S tier?"); ep01 is a plain title card "What is a Candlestick?". Motivation m01/m02: "Took a loss today?" / "Stop-loss hit again?" with a stick figure / entry-to-stop-loss line — consistent with [audit-1204].
- Captions mirror the hook and lean on "watch till the end" ("വീഡിയോയുടെ അവസാനം ഉത്തരം ഉണ്ട് 👀"), and the Levels lm01 caption leads with a contrarian claim ("Support ഒരു line അല്ല, ഒരു zone ആണ്") — [caption].
- [drivers] already established that result-first/specific-number/contrarian hooks beat windups, and [lm-research] flagged "A, B or C?"/"1, 2 or 3? Comment" as engagement-bait risk; trend's caption still says "Comment-ൽ നിങ്ങളുടെ ഉത്തരം പറയൂ" — [caption].

### Inferences
- What distinguishes the top Malayalam hooks' first 3 s (snr, lm01, lm04, in05, in06, in03) from the bottom (lm08, lm09, lm11, lm12, lm03, in01): **(a)** the question is a concrete decision about *price moving* or *what to do with money* ("bounce or break?", "RSI 75 — sell?", "buy on this crossover?", "who's in control?"), answerable by a beginner on sight; vs **(b)** jargon-classification ("valid or forced?" trendline, 78.5% skip), recall-dependent openers ("Part 2's zone…", "Final exam answers") or abstract counts ("how many indicators?"). HYPOTHESIS, consistent with the numbers but n is small and posting-slot confounded.
- snr's opening (motion first, no text card for the first ~0.5 s, two big coloured choice buttons, one binary prediction) is the closest the account has come to a "visual" hook; later films front-loaded headline text instead. HYPOTHESIS that this contributed to its outlier status (it was also first-in-language and novel to the audience).
- The repeated "മനസ്സിൽ ഉത്തരം വെക്കൂ" + "ഉത്തരം അവസാനം" pattern promises a 30-s wait — the same mechanism [audit-1204] identified ("Answer at the end" tells them the payoff is 30+ s away).
- The identical visual template means a viewer who skipped one Reel likely recognises and skips the next within a frame (HYPOTHESIS; supported only indirectly by stable ~70% skip across 20 Reels).

### Gaps
- Can't verify how natural ElevenLabs Alice sounds to native Malayalam ears (accent, stress on English loanwords); no listener feedback or comments about the voice in the data. Needs a native-speaker listen test.
- No A/B of the same lesson with different hooks (Trial Reels were recommended in [lm-research] but none appear to have been run).

---

## Q3. Craft audit: storytelling, dialogue, performance, visuals, emotion, pacing, music, relatability, shareability, ending/CTA

### Takeaway
VERIFIED craft is clean and consistent (sync-checked animation, karaoke subtitles, readable charts, on-screen disclaimer), but the content is a lecture: no story arc beyond question→rules→answer, no character, no humour, no Malayali cultural texture, and the payoff lands at ~30 s when viewers leave at 7–12 s. Endings stack three asks (comment + next-part teaser + save/follow) and comments almost never come.

### Cited Findings
- **Storytelling structure** (all Levels/Indicators): hook question (0–5 s) → 3–4 rule beats → reveal → "comment" ask → next-part cliffhanger — [script], [plan-lm]. Example snr: hook 0–5.4 s, support 5.6–13.6, resistance 13.7–20.4, role reversal 21–26.3, trap 26.7–33.4, **reveal 33.6–38.4 s**, end card 38.6–43.5 — [shotlist]. With AW 11.0 s, the median viewer leaves during the "support" definition, ~22 s before the answer — [API]+[shotlist].
- **Retention**: Malayalam AW% 17–28% (median ~22%); Hinglish lessons 6–39% (median 15%); 9.5-s motivation m01 55% — [API]. No Malayalam lesson has a sub-60% skip; the best is 64.3% (lm10) — [API]. [drivers] cites Socialinsider's 65.5% baseline skip for 1–5k-follower accounts, so Malayalam Reels are only at baseline.
- **Dialogue/register**: textbook Malayalam with English trading terms transliterated ("ബ്രേക്ക്ഔട്ട്", "സപ്പോർട്ട്") and shown in yellow English in subtitles ("support", "breakout") — [script], [words] (`show` vs `ml` fields). Imperatives are formal-polite ("വെക്കൂ", "ചെയ്യൂ", "പറയൂ"); no slang, no humour, no personal story — [script].
- **Pacing/visuals**: "Something new happens every 2–4 s: a touch, a ring, a label, a chip, a stamp or a cut" — [shotlist]. Self-scored critiques rate hook 8, readability 8, motion 8 — `motion/snr/docs/critique.md`, `motion/lm01/docs/critique.md` (self-assessment, not audience data).
- **Music**: Malayalam motion films have a synthesized lo-fi bed baked in (`audio/music.wav` present in all 33 films) — [shotlist], file listing. Older Hinglish Reels instead attached Instagram-library tracks (e.g. "Cool - LAVLO", "Seasons - LAVLO") via `audio_id` at volume 20 — `cloud/make_queue.py`, `README.md`.
- **Emotional engagement / relatability**: the two pain-led Reels share far more per reach than lessons — mt01 14.6 shares/1k reach and 4 comments (the most of any Malayalam Reel); m01 31 shares/1k reach — vs 4.3–6.2 for Malayalam lessons — [API]. But they save less (mt01 10.5 vs 15.7–18.1 saves/1k) — [API].
- **Shareability**: top shares came from snr (20), in06 "RSI 75, sell now?" (11), in03 "crossover, buy?" (8), lm04 (7), mt01 (7) — [API]. 9 of 21 Malayalam Reels got 0–1 shares — [API].
- **Saves**: Malayalam lessons are save-driven (snr 48, lm01 25, in05 24, lm02 21) — [API]; they function as reference material.
- **Ending/CTA**: 30 of 33 scripts end with "കമന്റിൽ പറയൂ" (open "why" question) plus a next-part teaser; some add "സേവ് ചെയ്യൂ, ഫോളോ ചെയ്യൂ" — [script]. Result: **6 comments across 14 Levels/S&R/trend Reels and 2 across 6 Indicators Reels** — [API]. mt01's "mention a friend who keeps hitting SL" CTA drew 4 comments on 478 reach — [API], [script].
- **Follower conversion (account level)**: daily follows 4 (2 Dec), 2 (3 Dec), **43 (4 Dec, snr posted 21:39)**, **59 (5 Dec, trend + lm01–lm04)**, 15 (6 Dec), 7, 6, 7, 8 (7–10 Dec); followers 169 on 12 Dec vs 12 on 4 Dec ([audit-1204]) — [API] (follows_and_unfollows, FOLLOWER breakdown; `ig.py check`). Follows per 1,000 account reach: 18 on 4 Dec, 16 on 5 Dec, then 6–12 — [API]. Profile views peaked at 49 on 5 Dec — [API].

### Inferences
- The follow spike tracks novelty (first Malayalam Reels) rather than any single CTA; once the format repeated, follows fell to ~7/day despite similar reach on 10–11 Dec (1,362–2,049). HYPOTHESIS: the account gives no ongoing reason to follow beyond "next part" (no personality/promise), echoing [audit-1204] pattern 3.
- Shares need **social currency** (the viewer's own pain, or a "should I sell at RSI 75?" debate to send a friend); pure classification quizzes don't travel. Supported by the share split above; small n.
- Comment asks are not working and lengthen the ending; the next-part teaser only helps if viewers reach the end (≤ ~25% of runtime is watched on average).

### Gaps
- No per-second retention data, so can't confirm exactly which beat (definition vs rules) loses people.
- No data on replays/loops (API rejected `replays`; only `replies`/`impressions` etc. allowed for that request) — [API error].
- No audience demographics pulled (city/language/age); can't verify the Malayalam audience is Kerala-based.

---

## Q4. Evidence on retention, shares and follower conversion; what to STOP / IMPROVE / CONTINUE

### Takeaway
VERIFIED: retention is the binding constraint (AW 7–12 s, payoff at ~30 s); views correlate more with avg watch (+0.65) than with skip (−0.47); shares come from decision/pain hooks; follows came in a novelty burst and have flattened. The action list below is inference built on that evidence.

### Cited Findings
- Retention vs length: no Reel over 29 s has AW% above 28% in Malayalam; Hinglish 60–77 s Reels had AW% 6–10% except ep01 (22%) — [API]. The only >50% AW% is the 9.5-s motivation Reel — [API].
- Best AW in the catalogue: phase2/ep03 "Downtrend ka asli matlab" 14.9 s (39%), phase1/ep01 13.3 s, lm01 12.3 s, snr 11.0 s — [API].
- Posting density: 5 Levels parts on 6 Dec and 3 parts in the same minute on 8 Dec; [plan-in] itself says "Don't post several at once: each one splits the same day's reach" — [API] timestamps, [plan-in].

### Inferences (STOP / IMPROVE / CONTINUE)

**STOP**
1. Opening every Reel with a classroom quiz + "മനസ്സിൽ ഉത്തരം വെക്കൂ / ഉത്തരം അവസാനം" (25 of 33 scripts). It promises a 30-s wait to people who leave at 7–12 s.
2. Series-dependent openers ("Part 2-ലെ ആ zone…", "Final exam…") and jargon classification hooks ("valid or forced?") — these are among the worst (lm03 435, lm08 369 / 78.5% skip, lm11 442, lm12 190).
3. Posting 3–5 Malayalam Reels per day or several in the same minute.
4. "കമന്റിൽ പറയൂ" on every ending plus save + follow + next-part teaser; 8 comments on 20 Reels shows it isn't working. Also drop "Comment 1, 2 or 3" wording (trend caption) per [lm-research].
5. Identical first-frame template for every Reel (same black frame, same headline block).

**IMPROVE**
1. **Hook = the viewer's money decision or pain, in ≤2 s, spoken and shown**: model on in06 ("RSI 75. Sell now?"), in03 ("crossover — buy here?"), snr ("bounce or break?"), mt01/bk01 ("SL hit, then price flew"). Put the stakes in rupees/"your SL", not the term name.
2. **Move the payoff to 8–12 s** (where viewers currently are) and cut to 20–25 s, or reveal early and then explain "why" — snr's reveal at 33.6 s is seen by a minority.
3. **Give the narrator a character**: first-person Malayali voice, colloquial register, a recurring persona or two-voice dialogue (e.g. a beginner friend asking, a mentor answering), one personal "I lost money here" beat. Zero scripts currently have any of this.
4. **Vary the first frame**: motion before text (as snr did), a striking visual (red "SL HIT × 6" counter, rupee loss figure), different colour moods per series.
5. **Ending**: one concrete follow promise (e.g. "ദിവസവും ഒരു chart trap") + loop back to the first frame; keep the next-part cliffhanger only on series parts.
6. **Measure per Reel in-app**: follows and retention graph (not available via API) for the next 10 posts.

**CONTINUE**
1. Malayalam voice + English trading terms in yellow karaoke subtitles: 5–8x views and higher saves vs Hinglish.
2. Voice from ~0.4 s, motion animation with a change every 2–4 s, clean illustrative charts and on-screen disclaimer.
3. Decision-style topics (breakouts, RSI, EMA crossover, VWAP control) that earned the most saves/shares; and the pain/motivation format (mt01) at ~1 per few days for shares and comments.
4. Two posts a day max, spaced (18:00 and 21:00 IST did comparably on 2-post days).
5. Carousel/cheat-sheet save magnets from [plan-lm] (saves are the strongest Malayalam signal).

### Gaps
- All "why" explanations above are correlational over ≤21 Malayalam Reels with confounds (day, slot, series position, age of post). A hook-only A/B (Trial Reels, same lesson, two openings) is needed to confirm.
- No competitor benchmark for Malayalam trading Reels in these notes (outside this assignment's scope).
