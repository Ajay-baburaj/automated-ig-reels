# Levels, Breakouts, Fakeouts, Retests, Volume, Stops and Stop Hunts: Mainstream Definitions and Evidence (for the "Levels Masterclass" Reel series)

Scope note: Researched 2026-12-05. Some primary sources (Bulkowski's thepatternsite.com returned HTTP 403; the Osler PDFs could not be text-extracted locally) were reached only through abstracts or secondary summaries, and this is flagged where it applies. Classic-text claims (Edwards & Magee, Murphy) were not fetched directly. Where a claim has no source it appears under Gaps or Inferences, not Cited Findings.

## 1. Levels are zones, not lines: definitions and how to draw them

### Takeaway
Mainstream sources (Zerodha Varsity, StockCharts ChartSchool) define support and resistance as prices where buying or selling interest is *expected* to concentrate. Both say the level is usually a range, not one exact price. No mainstream source sets a firm rule on wicks versus bodies, so the honest way to teach it is "draw a zone that covers the cluster of wicks and closes".

### Cited Findings
- Varsity definition: S&R are specific price points on a chart "expected to attract the maximum amount of either buying or selling". Support is below the current price and shows buying interest. Resistance is above the current price and shows selling interest. — [Zerodha Varsity, TA ch. 11](https://zerodha.com/varsity/chapter/support-resistance)
- Varsity says the level "is usually depicted in a range and not at a single price point". Its Cipla example uses about ±3 points around 429 (426–432) and says there is no fixed rule for zone width. — [Zerodha Varsity](https://zerodha.com/varsity/chapter/support-resistance)
- Varsity's drawing method has four steps. Load 3–6 months of data for short-term levels or 12–18 months for long-term levels. Find "sticky" price-action zones where price paused or reversed sharply. Connect at least 3 zones at roughly the same price. Use EOD charts for swing trades (the author suggests 15-minute charts for intraday). — [Zerodha Varsity](https://zerodha.com/varsity/chapter/support-resistance)
- Varsity does not specify wicks versus closes for S&R. One reader comment suggests using open or close rather than wicks for trendlines. This is a comment, not author guidance. — [Zerodha Varsity](https://zerodha.com/varsity/chapter/support-resistance)
- StockCharts says "technical analysis is not an exact science". Zones suit wide, multi-month ranges and exact levels suit tight ranges: "Generally, the tighter the range, the more exact the level". A zone also absorbs intraday spikes, and a close only slightly below support may not be a meaningful break. — [StockCharts ChartSchool, Support & Resistance](https://chartschool.stockcharts.com/table-of-contents/chart-analysis/support-and-resistance.md)
- Varsity says S&R lines "are only indicative of a possible reversal" and should be treated as probabilities. Visual drawing is imprecise, so allow room for error. — [Zerodha Varsity](https://zerodha.com/varsity/chapter/support-resistance)
- Order-level data supports the zone view. Osler's study of about 9,700 real stop-loss and take-profit orders at a large FX dealing bank (Sept 1999 – Apr 2000) found that orders *cluster*, especially at and around round numbers, rather than sitting at one exact tick. — [Osler, NY Fed Staff Report 125](https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr125.html); [Osler, Journal of Finance 2003, 58(5):1791–1819 (RePEc)](https://econpapers.repec.org/RePEc:bla:jfinan:v:58:y:2003:i:5:p:1791-1819)

### Inferences
- Beginner teaching line (Part 1): "Price doesn't respect a single number. It respects an area." In practice, draw the zone from the cluster of wick extremes to the cluster of closes. This is a reasonable teaching synthesis of Varsity and StockCharts, but it is a convention, not a sourced rule.
- Zone width should scale with volatility and timeframe. A Bank Nifty daily zone will be far wider in points than a large-cap stock's 15-minute zone. Varsity's "no fixed rule" supports teaching this as judgement.

### Gaps
- I did not fetch the Murphy and Edwards & Magee texts directly. Their exact wording on zones and on wicks versus closes is not verified here.
- I found no empirical study comparing wick-drawn and body-drawn levels.

## 2. Strong vs weak levels (touches, reaction, timeframe, round numbers, recency; "each test weakens" debate)

### Takeaway
Classic teaching says more touches, more time between touches and a higher timeframe make a level stronger. A competing order-flow view says each test uses up the resting orders, so a heavily tested level is closer to breaking. Both are heuristics without strong empirical proof. The usual reconciliation is that touches show a level *matters*, while frequent, shallow, quick retests show it is being *absorbed*.

### Cited Findings
- Varsity's strength factors: at least three price-action zones at the same level, with more zones making it stronger. Varsity also says "The more distance between two price action zones, the more powerful is the S&R identification", so spacing in time adds strength, and well-spaced reactions make a level "time tested". — [Zerodha Varsity](https://zerodha.com/varsity/chapter/support-resistance)
- StockCharts treats repeated reactions as confirmation. For example, a level was "confirmed when the stock failed to advance past 42.5", and support was "well established" after a second test. The page does not address whether repeated tests weaken a level. — [StockCharts ChartSchool](https://chartschool.stockcharts.com/table-of-contents/chart-analysis/support-and-resistance.md)
- The "each test weakens" view: "each test consumes the resting orders that made the level hold, so heavily tested levels sit closer to breaking." The same source says older textbooks call a level stronger the more often it has held, "because repeated defenses demonstrate participation." — [LuxAlgo, Level Freshness & Decay](https://www.luxalgo.com/library/concept/level-freshness-and-decay.md)
- A retail Bank Nifty educator argues that "After each touch, the level becomes weaker and weaker due to the absorption of the residual orders." This is retail commentary, not research. — [TradingView idea, "Absorption of Demand" (BANKNIFTY)](https://in.tradingview.com/chart/BANKNIFTY/6Zf516Xk-Trading-concept-Absorption-of-Demand)
- Round numbers have the best empirical support. Osler (J. Finance 2003) found that take-profit orders cluster particularly strongly *at* round numbers, which helps explain reversals at S/R. Stop-loss orders cluster just *beyond* round numbers, which helps explain acceleration after a level breaks. — [Osler 2003 abstract via RePEc](https://econpapers.repec.org/RePEc:bla:jfinan:v:58:y:2003:i:5:p:1791-1819); [NY Fed SR125](https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr125.html)
- Detail as reported secondhand: of 9,667 orders, 14.4% of stop-loss buy orders sat at prices ending 01–10, versus 7.4% at 90–99 (that is, just above round numbers). — [Phoenix Technologies blog summarizing Osler](https://thortradecopier.com/blog/does-ict-smart-money-concepts-work) (secondary; vendor blog)
- Osler's related "price cascades" paper says executed stop-loss sell orders cluster just below round numbers and stop-loss buy orders cluster just above them. — [Osler, "Stop-loss orders and price cascades" (conference version)](https://icmaif.soc.uoc.gr/Year/8conf/docs/Osler-Price%20Cascades-03-03.doc)
- Secondary sources claim take-profits favour prices ending in 00 and stop-losses favour prices ending in 50. I could not confirm this against Osler's text, so do not teach it as fact. — [ATAS, "The magic of round numbers"](https://atas.net/blog/the-magic-of-round-numbers/)

### Inferences
- Teaching for Part 2: "Strong level checklist" = higher timeframe (daily/weekly) + multiple reactions spaced well apart in time + sharp reactions (long wicks / big moves away) + coincides with a round number (e.g., Nifty 24,000 / 25,000; Bank Nifty 50,000). Then add the caveat: "if price keeps coming back quickly with smaller and smaller bounces, the level is getting tired". This blends both views honestly.
- Recency: recent levels are more relevant to current traders' positions. This is common practitioner lore, but I found no rigorous source for it here. Present it as a heuristic.

### Gaps
- I found no peer-reviewed study that directly tests "more touches = stronger" against "each test weakens" in equities or Indian markets.
- No India-specific study of order clustering at Nifty/Bank Nifty round numbers was found. Osler's evidence is from FX (1996–2000) and may not transfer.

## 3. Breakout vs fakeout (false breakout): definitions, confirmation filters, failure rates

### Takeaway
A breakout is a decisive move *and acceptance* beyond a level. A fakeout or false breakout pokes beyond the level and then quickly returns inside the range. Standard filters are a candle *close* beyond the level (not just a wick), a minimum penetration (a % or ATR amount), time (holding for N bars) and volume. Failure rates are high, especially inside trading ranges, but published numbers vary by definition and most are secondhand.

### Cited Findings
- StockCharts says a breakout is more meaningful on a *close* beyond the level. Its Lucent example "closed above resistance at 48", "a clear indication of demand winning out over supply". It suggests ignoring closes only marginally past a level (an "eighth-point" example) but gives no formal % rule. Gaps beyond the level are treated as confirmation. — [StockCharts ChartSchool](https://chartschool.stockcharts.com/table-of-contents/chart-analysis/support-and-resistance.md)
- StockCharts gives an example of a fakeout: WorldCom briefly rose above 62 before a gap down nullified the move. It also warns that breaks can happen too fast to act on. — [StockCharts ChartSchool](https://chartschool.stockcharts.com/table-of-contents/chart-analysis/support-and-resistance.md)
- Bulkowski defines a "busted" pattern as one where price moves less than 10% after the breakout and then reverses past the opposite side of the pattern. He warns that busted-pattern samples can be "tiny". — [Bulkowski, *Getting Started in Chart Patterns*, ch. 8 (O'Reilly)](https://www.oreilly.com/library/view/getting-started-in/9781118859209/15_chapter08.html)
- A commonly cited Bulkowski benchmark counts a breakout as failed if price reverses before moving 5% in the breakout direction. This is secondhand and not verified against his book. — [LuxAlgo, Pattern Failure Statistics](https://www.luxalgo.com/library/concept/pattern-failure-statistics/)
- Al Brooks' widely quoted heuristic is that about 80% of breakout attempts from a trading range fail, and about 80% of trend-reversal attempts fail. His reasoning is that markets have inertia and tend to keep doing what they have been doing. His course material reportedly also cites roughly 50% failure for the *first* breakout of a range, and forum users debate the tension between the two numbers. All of this is secondhand. — [MoneyShow, Al Brooks column](https://www.moneyshow.com/articles/tradingidea-48940); [Brooks Trading Course forum, "breakout fail"](https://www.brookstradingcourse.com/support-forum/12-market-cycle/breakout-fail/)
- Mechanism for why real breakouts run: Osler found that stop-loss orders clustered just beyond levels "tend to intensify" trends once crossed, so trends gain momentum after predictable S/R levels are crossed. — [NY Fed SR125](https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr125.html)

### Inferences
- Teaching for Part 3: "Wick beyond the level = possible fakeout. Close beyond the level = breakout candidate. Close beyond the level *and* the next candle holds = more confirmed." Note the trade-off. Every filter cuts fakeouts but gives a worse entry and misses some fast moves. No filter removes fakeouts.
- Context matters. Breakouts *in the direction of the larger trend* are generally taught as more reliable than breakouts against it, which is consistent with Brooks' inertia idea. Frame this as a heuristic.

### Gaps
- I could not get Bulkowski's primary failure-rate tables (thepatternsite.com returned 403). No verified single "X% of breakouts fail" number exists. **Do not quote a specific fakeout percentage in the Reels** unless it is attributed as "one trader's estimate" (Brooks).
- I found no Indian-market (Nifty/Bank Nifty) study of breakout failure rates.

## 4. Volume confirmation, and the Indian index-volume caveat

### Takeaway
Classic TA teaches that a genuine breakout should come with above-average volume. However, the evidence is mixed: Bulkowski-cited data reportedly shows high-volume breakouts *more* often throw back to the level. For Indian beginners, the key practical point is that the Nifty 50 and Bank Nifty *spot indices have no traded volume*. Traders use index futures volume (or constituent/ETF volume) as a proxy.

### Cited Findings
- The Nifty 50 index itself shows volume as "-" on quote pages, because an index is not a traded instrument. — [NSE, Nifty 50 underlying information](https://www.nseindia.com/static/products-services/equity-derivatives-underlying-information-nifty-50)
- Traders commonly use the futures chart for index volume. One TradingView indicator notes that "to see the volume of Nifty and Banknifty indices we often refer to their Futures chart." — [TradingView, Nifty volume scripts](https://in.tradingview.com/scripts/niftyvolume/)
- Nifty 50 is the most actively traded index on NSE's F&O segment, so its futures volume is a liquid proxy. — [NSE Indices, Nifty Futures factsheet](https://www.niftyindices.com/Factsheet/Factsheet_Nifty_Futures.pdf)
- Volume and retests, as cited secondhand from Bulkowski: since 2000, 58% of 10,305 upward-breakout chart patterns had throwbacks, and a high-volume breakout (above the 30-day average) threw back 70% of the time. — [TradingView post citing Bulkowski throwback stats](https://in.tradingview.com/chart/SPX500/QitTP6fy-Probabilities-of-Retest-Bulkowski-Throwback-Theory) (secondary; not verified against Bulkowski's site)
- StockCharts' S/R page does not discuss volume at all, and Varsity's S&R chapter defers volume to a later chapter. — [StockCharts](https://chartschool.stockcharts.com/table-of-contents/chart-analysis/support-and-resistance.md); [Zerodha Varsity](https://zerodha.com/varsity/chapter/support-resistance)

### Inferences
- Teaching for Part 4: "Volume is supporting evidence, not proof." For stocks, compare breakout-day volume with the recent average (for example 20 days). For Nifty/Bank Nifty, check *near-month futures* volume. Futures volume is per contract and shifts at rollover or expiry, so compare like with like.
- Futures volume around monthly expiry/rollover can spike for mechanical reasons, not conviction. Warn beginners not to read rollover volume as "breakout confirmation". This is an inference from how contracts work, not a sourced study.

### Gaps
- I did not fetch Varsity's volume chapter, so its exact volume-confirmation rule is not quoted here.
- I found no source evaluating Nifty BeES ETF volume as an index-volume proxy.
- I found no rigorous study showing that volume-confirmed breakouts outperform unconfirmed ones. The Bulkowski throwback figure above suggests the relationship is not simple.

## 5. Breakout-retest (polarity / role reversal) entries

### Takeaway
Role reversal is a core, mainstream TA idea (broken resistance tends to become support and vice versa). Retests happen often but not always. Secondhand Bulkowski data suggests a little over half of upward breakouts throw back. Waiting for a retest gives a tighter stop and better reward:risk, at the cost of missing the move when no retest comes.

### Cited Findings
- StockCharts: "Once the price breaks below a support level, the broken support level can turn into resistance." The rationale is that earlier buyers sell at breakeven when price returns. Its examples show a retest confirming the flipped level. — [StockCharts ChartSchool](https://chartschool.stockcharts.com/table-of-contents/chart-analysis/support-and-resistance.md)
- Varsity: broken support can act as resistance and vice versa. Use stop-losses because a flip is not guaranteed. — [Zerodha Varsity](https://zerodha.com/varsity/chapter/support-resistance)
- LuxAlgo: "A clean break with acceptance beyond it flips the level's role ... the first retest from the far side is a classic setup in its own right." — [LuxAlgo, Level Freshness & Decay](https://www.luxalgo.com/library/concept/level-freshness-and-decay.md)
- Retest frequency, cited secondhand from Bulkowski: about 58% of upward breakouts throw back. By implication, about 42% do *not* retest, which is the "missed move" risk. — [TradingView post citing Bulkowski](https://in.tradingview.com/chart/SPX500/QitTP6fy-Probabilities-of-Retest-Bulkowski-Throwback-Theory)

### Inferences
- Teaching for Part 5 covers three entry styles:
  - Aggressive: enter on the breakout close. This catches every runner but takes more fakeouts.
  - Conservative: wait for the retest of the flipped zone plus a rejection candle. This gives a tighter stop and better R:R, but misses the roughly 40% of moves that never come back (secondhand figure).
  - Hybrid: take a partial position at the breakout and add on the retest.
- A retest that closes back deep inside the old range is the fakeout signal, which ties Part 5 back to Part 3.

### Gaps
- I could not verify the primary Bulkowski throwback tables, such as time-to-throwback and the performance difference with and without a throwback.
- I found no India-specific retest statistics.

## 6. Stop-loss placement at levels, risk:reward and position sizing

### Takeaway
Mainstream practice is to put the stop *beyond the zone* (beyond the structure that proves the trade wrong), often plus a volatility buffer (a fraction of ATR). Position size then comes from the rupees you are willing to lose divided by the stop distance. "Risk 1% per trade" is a common guideline, not a law. No stop guarantees its price, especially through gaps.

### Cited Findings
- Varsity: for a long trade, put the stop at the low of the pattern near support and target the nearest resistance. For a short trade, put the stop at the pattern high near resistance and target the nearest support. Example: short at 442, stop 446, target 435. Risk is 4 and reward is 7, about 1:1.75. — [Zerodha Varsity](https://zerodha.com/varsity/chapter/support-resistance)
- Structural stop plus ATR buffer: anchor the stop beyond a swing low or high, then add an ATR fraction. Under fixed-fractional risk, size = account risk budget ÷ stop distance, "so wider stops automatically mean smaller positions". — [LuxAlgo, ATR-based Stop Distance](https://www.luxalgo.com/library/concept/atr-based-stop-distance.md)
- Many traders place stops "immediately below the same support or above the same resistance". Obvious structural levels can attract liquidity, which is why a buffer is used. — [hw.online, ATR vs structural stops](https://hw.online/education/stop-loss-strategies-atr-based-vs-structural-stops/)
- Position Size = Account Risk ÷ (Entry − Stop). Worked example: a $50,000 account at 1% risk allows a $500 maximum loss, and a $2.50 stop gives 200 shares. The 1% figure is "a guideline, not a hard-and-fast rule" and depends on win rate, R:R and losing streaks. — [TradeStation Insights, Stop losses and trade sizing](https://www.tradestation.com/insights/2025/05/04/stop-losses-trade-sizes-manage-risk-2/); [TradingView ideas, position sizing](https://www.tradingview.com/ideas/positionsizing/)
- No stop method can guarantee execution at the requested price, especially during gaps or major news. — [TradeStation Insights](https://www.tradestation.com/insights/2025/05/04/stop-losses-trade-sizes-manage-risk-2/)
- StockCharts warns that breaks can happen so fast there is "little or no time to exit". — [StockCharts](https://chartschool.stockcharts.com/table-of-contents/chart-analysis/support-and-resistance.md)

### Inferences
- Teaching for Part 6 (a rupee example works well for beginners). Capital ₹1,00,000 at 1% risk allows a ₹1,000 maximum loss. If the stop sits ₹20 below entry, buy 50 shares. Present this as *illustrative arithmetic*, not a recommendation of any risk %.
- R:R framing: at 1:2 R:R, a trader breaks even with roughly a 33% win rate before costs. This is arithmetic, not a sourced claim. Costs, taxes and slippage in Indian F&O raise the real break-even.
- Indian gap openings: overnight news (global cues, results) can gap a stock or index straight past a stop. Swing traders should know their realised loss can exceed the planned loss. This is inferred from the gap caveat above.

### Gaps
- I did not find Investopedia or Varsity text on ATR multiples. Common practitioner values (for example 0.5–1× ATR buffer, 1.5–3× ATR stop) are folklore here, with no verified source.
- NSE price-band and circuit-breaker rules (index-wide 10/15/20% market-wide circuit breakers; stock-specific price bands) were not verified in this session. Confirm them on nseindia.com before scripting.

## 7. Stop hunts, liquidity sweeps, Wyckoff spring, Turtle Soup: substantiated vs hype

### Takeaway
The *mechanism* is well documented: stop orders cluster just beyond obvious levels and round numbers, and triggering them can briefly accelerate price (Osler). Wyckoff's "spring" and Raschke's "Turtle Soup" are long-established names for a false break that reverses. The ICT/SMC claim that "smart money deliberately hunts your stops, then price reverses" is *not* supported by peer-reviewed evidence. The limited testing available (one unreviewed preprint) suggests swept levels more often lead to *continuation* than reversal. Teach the mechanism and the defence (buffer, smaller size, wait for a close), not a conspiracy story or a reversal "edge".

### Cited Findings
- Stop clustering is real. In Osler's data, stop-loss orders cluster just beyond round numbers, and executed stop-loss *sell* orders cluster just below them while *buy* stops cluster just above. — [Osler 2003 via RePEc](https://econpapers.repec.org/RePEc:bla:jfinan:v:58:y:2003:i:5:p:1791-1819); [Osler, "Stop-loss orders and price cascades"](https://icmaif.soc.uoc.gr/Year/8conf/docs/Osler-Price%20Cascades-03-03.doc)
- Triggered stops tend to *intensify* trends, while take-profit orders tend to reverse them. — [NY Fed SR125](https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr125.html)
- Osler (2000) tested S/R levels published by six FX firms (1996–98) against 10,000 sets of random levels. The levels helped predict intraday trend interruptions, and predictive power lasted "at least five business days". Power varied across firms and currencies. Secondhand detail: price bounced at published levels 60.8% of the time versus 56.2% at arbitrary levels. The edge is real but modest. — [Osler, "Support for Resistance", FRBNY Economic Policy Review 2000](https://www.newyorkfed.org/research/epr/00v06n2/0007osle); bounce figures via [Phoenix Technologies blog](https://thortradecopier.com/blog/does-ict-smart-money-concepts-work) (secondary)
- Wyckoff spring: a false breakdown below a trading-range low that absorbs pending orders before the markup. It is classically followed by a lower-volume "test". A high-volume, more violent version is called a "shakeout". — [Trading Wyckoff, Spring/Shakeout](https://tradingwyckoff.com/en/spring-shakeout/); [LuxAlgo, Spring](https://www.luxalgo.com/library/concept/spring/)
- One blogger's backtest found that low-volume springs did slightly *worse* than taking every spring, and that a Turtle Soup test was profitable in only 3 of 17 years. This is a single unreviewed blog test. — [MQL5 blog](https://www.mql5.com/en/blogs/post/782618)
- No peer-reviewed article tests ICT/SMC concepts (per a Crossref search reported by a vendor blog). An unreviewed 2026 SSRN preprint (Mahadzva) coded six ICT/SMC rules on intraday FX and concluded "no evidence that ICT/SMC concepts work as literally taught". Three liquidity-sweep rule variants agreed in 65 of 66 fold selections that a swept level predicts *continuation*. — [Phoenix Technologies (Thor copier) blog](https://thortradecopier.com/blog/does-ict-smart-money-concepts-work) (vendor blog summarizing a preprint; treat as suggestive)
- Positive ICT/sweep backtests (for example a 53.2% win rate and 1.68 profit factor over 1,247 trades) come from vendors selling backtesting tools. They show no out-of-sample or cost-adjusted testing. — [Backtrex, Liquidity sweep backtest](https://backtrex.com/en/blog/liquidity-sweep-strategy-backtest-results)

### Inferences
- Responsible framing for Part 7:
  1. "Stops pile up just beyond obvious levels and round numbers. That is documented research (NY Fed / Journal of Finance)."
  2. "When price reaches them, the triggered orders can cause a quick spike. Sometimes it reverses (a fakeout or 'spring'), and often it continues (a real breakout)."
  3. "There is no good evidence that you can reliably predict which, or that a 'big player' is targeting *you*."
  4. Defence: don't put the stop exactly at the obvious line or round number; add a buffer; size smaller so the wider stop costs the same rupees; wait for a candle close back inside before calling it a sweep.
- Avoid ICT/SMC jargon claims ("institutions always sweep before reversing"). They are marketing, not established findings.

### Gaps
- I could not confirm Linda Raschke's original Turtle Soup rules (the 20-day low/high false-break setup from *Street Smarts*) from a primary source in this session.
- The Mahadzva preprint was not read directly. It is not peer-reviewed and covers FX, not Indian markets.
- No India-specific evidence on stop hunts was found.

## 8. Indian-market specifics and regulatory/compliance framing

### Takeaway
For Indian beginners, the important context is regulatory and statistical. SEBI found about 91% of individual F&O traders lost money in FY25. SEBI's finfluencer rules restrict unregistered "education" content from giving advice or using recent/live market data. The Reels must stay educational, use historical charts (at least 3 months old), and avoid buy/sell calls, targets and performance claims.

### Cited Findings
- About 91% of individual traders in equity derivatives had net losses in FY25, similar to FY24. Aggregate net losses were about ₹1,05,603 crore, up about 41% from ₹74,812 crore. The study covered the top 13 brokers and about 96 lakh traders. — [SEBI study, July 2025 (PDF)](https://www.sebi.gov.in/sebi_data/attachdocs/jul-2025/1751900271726.pdf); [Business Standard](https://www.business-standard.com/markets/news/net-losses-of-traders-in-fo-widens-in-fy25-sebi-study-125070701221_1.html)
- SEBI's January 2025 circular says educators may reference prices only with a lag of at least three months. Unregistered persons cannot give investment advice, make performance claims or indirectly suggest future prices. Registered entities may not associate with unregistered advice-givers. Sources differ on the effective date (29 Aug 2024 vs the 29 Jan 2025 circular). — [Business Standard, finfluencer circular](https://www.business-standard.com/markets/news/sebi-finfluencer-circular-live-stock-data-market-education-rules-125013000571_1.html); [Business Today](https://www.businesstoday.in/markets/stocks/story/sebis-clampdown-on-finfluencers-cannot-use-live-stock-market-data-in-educational-content-462704-2025-01-31)
- In December 2025 the SEBI Chairman said rules would be amended to prohibit live market data in investor-education material, allowing only past data. — [Business Standard, Dec 2025](https://www.business-standard.com/markets/capital-market-news/sebi-to-bar-use-of-live-market-data-in-investor-education-125120900643_1.html)
- Nifty/Bank Nifty spot indices have no volume (see section 4). — [NSE](https://www.nseindia.com/static/products-services/equity-derivatives-underlying-information-nifty-50)

### Inferences
- Round numbers on Nifty (e.g., 24,000/24,500/25,000) and Bank Nifty (e.g., 50,000/52,000) are natural teaching examples, because option strikes and retail attention cluster there. This is consistent with Osler's FX findings but is *not* proven for Indian indices.
- Gap openings: Indian stocks and indices often open with gaps after global cues or overnight news. A gap beyond a level is ambiguous. StockCharts treats a gap beyond the level as confirmation, yet the WorldCom fakeout was undone by a gap. Teach beginners to wait for the first 15–30 minutes or a candle close (a heuristic).
- Expiry days: heavy option activity near round-number strikes can produce whipsaws around those levels. This is plausible and widely discussed by practitioners, but no study was found in this session. Present it as an observation, not a rule.
- Compliance checklist for scripts: use charts at least 3 months old, add an "educational only, not investment advice, not SEBI-registered" disclaimer (if applicable), avoid "this will go to X" targets and win-rate or income claims, and include the SEBI 91% loss statistic in the F&O-related parts.

### Gaps
- NSE market-wide circuit-breaker thresholds and stock price-band rules were not verified this session. Confirm them on nseindia.com.
- I found no data-backed study on expiry-day fakeouts at Nifty/Bank Nifty round strikes. Note also that SEBI's 2024–25 F&O changes cut weekly expiries to one benchmark index per exchange, so Bank Nifty weekly expiry no longer exists on NSE. This was not verified this session; confirm it before referencing expiry behaviour.
- I found no FY26 update to the SEBI loss study.
