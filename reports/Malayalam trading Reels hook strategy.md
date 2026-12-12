# Turn the lesson into a Malayali story

@thepremium_chaser's weak hooks are a verified problem, and they cost views. Switching to Malayalam raised median views about **5–8x**, from 119 to 620–1,001 per Reel. It did not fix the opening. Median skip rate moved only from **77.5% to about 71%**, and viewers still leave after **7–12 seconds** of Reels that run 29–46 seconds. The answer to each Reel's question arrives at about 30 seconds. All 33 Malayalam and Hindi scripts open the same way: a classroom quiz over a chart, read by one synthetic narrator. Twenty-five of them say "keep the answer in your mind". On YouTube, which we used because Instagram metrics could not be verified, the Malayalam finance Shorts that travel are a different kind of video. They open on a relatable money moment, carry a specific rupee number, and speak to "you" in Malayalam. Within trading channels, comedy beats news and lessons by 2–20x. No Malayalam finance account was found using AI characters, and the strongest regional growth pattern is a numbered, recurring-character skit series. Neither point proves that AI characters will work for this account. Together they point to a specific open lane: an original cast of Malayali characters, one trading mistake per episode, a hook spoken within half a second, the lesson delivered by second 8–10, and our existing chart renderer kept as the insert layer. The plan comes with mandatory AI labelling, SEBI-safe illustrative charts and a measurement plan built on what the Graph API returns and what it does not. Every number is labelled VERIFIED, HYPOTHESIS or CREATIVE RECOMMENDATION. None was invented.

## Executive summary: seven conclusions that should change the next 30 days

| # | Conclusion | Status |
|---|---|---|
| 1 | Retention is the binding constraint. Malayalam Reels average 7–12 s of watch time (17–28% of length) and the payoff lands at about 30 s, so most viewers never reach it. Across 21 Malayalam Reels, views track average watch time (r = +0.65) more closely than skip rate (r = −0.47). | VERIFIED (own Graph API pull, 12 Dec 2026) |
| 2 | The hook problem is structural, not cosmetic. Every script opens with a quiz. None has a person, a story, humour or the viewer's own money at stake. The two pain-led Reels drew **14.6–31 shares per 1,000 reach**, against **4.3–6.2** for Malayalam lessons. | VERIFIED (own data; small n) |
| 3 | On YouTube, Malayalam finance Shorts that over-perform for their channel size use relatable money situations with a ₹ figure: "₹50,000 Salary-ക്ക് Thar വാങ്ങാം?" got 1.28x subscribers, and an F&O-loss "why" question got 0.83x. Within trading channels, comedy beats news. Pure trading-education Shorts reach only 0.1–0.4x subscribers. Instagram Reel metrics could not be verified at all. | VERIFIED for YouTube; Instagram unverified |
| 4 | The open lane is a recurring original Malayali character in a numbered "one trader sin per episode" series. A Tamil educator's skit series reached 22K–103K views per episode. AI-character Malayalam memes reached about 830K on 12K-subscriber channels. Generic AI trading cartoons sit at 0.5K–17K, so the idea has to carry the Reel, not the AI. | HYPOTHESIS |
| 5 | SEBI's own loss studies are the safest strong hook material. FY26 press coverage reports **87.7% of individual F&O traders lost money**, an average loss of about **₹1.17 lakh**, **92% of losses from options** and **59% of index-option turnover on expiry day**. | VERIFIED (press coverage of SEBI's 20 Aug 2026 study; check the PDF before putting numbers on screen) |
| 6 | Build voice-first. Generate Malayalam speech with a TTS that documents Malayalam, then lip-sync it, because no video model documents Malayalam speech. Label every Reel as AI: since 2 Dec 2026, unlabelled realistic AI content is excluded from recommendations to new audiences. Keep the canvas renderer for charts, phone screens and end cards. | VERIFIED rules; CREATIVE RECOMMENDATION pipeline |
| 7 | Test hooks in families, not single Reels. The API returns skip rate and average watch time, but not follows, replays or retention curves for Reels. Detecting a 10-point skip-rate difference needs about 380 initial views per variant, and a 5-point difference about 1,500. Trial Reels eligibility at 169 followers is unconfirmed. Post at most two Reels a day, spaced apart. | VERIFIED API limits; HYPOTHESIS thresholds |

## How the evidence was gathered and what it cannot show

This report draws on five new research notes compiled on 12 December 2026. It also builds on the account's earlier view-drivers report, growth audit and settings report. Three limits shape everything that follows.

First, **Instagram metrics for competitor Reels could not be verified.** Fetching an Instagram profile without logging in returned only the word "Instagram", with no follower count, posts or captions. Every Instagram follower figure for a competitor below comes from a third-party list or a search snippet and is labelled that way. **YouTube Shorts were used as the verifiable proxy.** View counts, likes, publication dates, durations and subscriber counts were read from public YouTube page data on 12 December 2026. YouTube began rate-limiting after about 60 requests, so a few items have only rounded search-label figures.

Second, **no competitor video was watched**, and no transcripts were retrievable. Competitor hooks are therefore quoted from titles and descriptions, not from first frames or first spoken lines. Our own Reels were inspected directly: frames were extracted at 0.2, 1.5 and 2.5 s and word timings were read from the render files.

Third, **views are not retention.** YouTube shows no retention, share or save data publicly. A Short with 300K views may have been abandoned in two seconds by most of its viewers. Where this report explains why a competitor video "worked", the explanation is a HYPOTHESIS about its title, topic and format, not a measured retention effect. Our own analytics (skip rate, average watch time, shares, saves) are the only retention data in the report, and they cover 54 Reels from a 169-follower account, so effects are directional.

Labels used throughout: **VERIFIED** means seen in a cited source or in our own API pull; **HYPOTHESIS** means an inference to be tested; **CREATIVE RECOMMENDATION** means an original proposal, not evidence.

## 1. Malayalam finance video is led by money explainers, and trading comedy is an empty lane

**VERIFIED (YouTube channel headers, 12 Dec 2026).** Malayalam finance on YouTube is led by personal-finance and money-explainer creators, not trading educators. Sharique Samsudheen has **1.73M subscribers** ([YouTube](https://www.youtube.com/@ShariqueSamsudheen)). Aswin Madappally, a general Kerala explainer who also covers finance, has 1.41M ([YouTube](https://www.youtube.com/@AswinMadappally)). Next come Money Talks With Nikhil (543K), Groww Malayalam (350K), Trade Max Academy (188K), Geojit Spotlight (172K), Finance with Alex & Allen (159K), Trade Talks by Sunil Mathai (128K) and Share Market Malayalam (124K). Dedicated trading channels are much smaller: FinTalks by Silby (95.1K), Siyad Ellickal (80K), MTJ (46.8K), Mallustocktrader (46.6K) and Study Nifty Malayalam (29.3K) ([Trade Talks](https://www.youtube.com/@tradetalkssunil); [Siyad Ellickal](https://www.youtube.com/@SiyadEllickal)). Recent shorts tabs show typical baselines of **5K–27K views per Short** for Siyad, Trade Talks, Groww Malayalam and Share Market Malayalam. That is roughly 0.1–0.4x of subscribers.

**UNVERIFIED (third-party lists only).** On Instagram, Grynow's November 2026 list of Kerala finance influencers gives @junaid_busthan about 159K followers, @vyshakhvijay about 121.5K, @finance_doctor_ about 94.5K and @rulshid_bexfolio about 66K ([Grynow](https://www.grynow.in/blog/top-finance-influencers-in-kerala-on-instagram.html)). Search snippets put @stock.market.malayalam at about 54K followers ([Instagram](https://www.instagram.com/stock.market.malayalam/)) and the Malayalam trading-troll page @mallutrollmarket at about 16K ([Instagram](https://www.instagram.com/mallutrollmarket/)). None of these could be checked, and no Instagram Reel view, like or date was verified for any competitor.

Three findings stand out in the six-month window (June–December 2026).

**VERIFIED.** The largest raw view counts belong to topical money-anxiety explainers. Sharique's "സ്വർണം 30% വീണു, ഇനി വാങ്ങാമോ?" ("Gold fell 30%, can you buy now?") reached about 745K ([YouTube](https://www.youtube.com/shorts/UKp_bgYEgGE)). His rupee/RBI explainer reached 249,743 ([YouTube](https://www.youtube.com/shorts/NbZ0gSsNp-I)). Relative to channel size, though, the best performer is relatable aspiration maths: Finance with Alex & Allen's "₹50,000 Salary-ക്ക് Thar വാങ്ങാം?" got about **204K views on 159K subscribers (1.28x)** ([YouTube](https://www.youtube.com/shorts/0PetxM_co6Q)). The closest F&O match is DhanamOnline's loss-shock question "ഒടുക്കത്തെ നഷ്ടം! എന്നിട്ടും വിടാതെ F&O ട്രേഡ് എന്താണ് കാരണം?" ("Huge losses! So why do people keep trading F&O?"), at **97,425 views on 117K subscribers (0.83x)** ([YouTube](https://www.youtube.com/shorts/qsCQZmIFF_s)).

**VERIFIED.** Comedy over-performs inside trading channels, but nobody produces it consistently in Malayalam. Trade Talks' "15,000 രൂപയുടെ indicator😂" ("A ₹15,000 indicator") reached **335,905 views, 2.6x the channel's subscribers** and its best Short by far (May 2025, outside the window) ([YouTube](https://www.youtube.com/shorts/2c3ssnEh5AM)). Its "wife asset ആണോ liability ആണോ?" ("Is a wife an asset or a liability?") reached 55,680, roughly double its typical news Short ([YouTube](https://www.youtube.com/shorts/w5KHwgVuZxs)). The Malayalam trading-comedy Shorts we could verify are small: Entri's troll clips peaked at 18,139 views ([YouTube](https://www.youtube.com/watch?v=Hh2qnO5V7FU)), and a recent two-character explainer skit had 1,122 ([YouTube](https://www.youtube.com/watch?v=wnn3lN-HT9Q)). **No Malayalam trading-comedy breakout was found in June–December 2026.**

**VERIFIED.** No Malayalam finance or trading account was found using AI-generated characters. The AI-character phenomenon in Malayalam Shorts right now is "Sheru Bhai", a fictional lion-headed character, carried by small meme channels to **837,474 views on 11.8K subscribers** ([YouTube](https://www.youtube.com/shorts/xgDEIUClttU)) and **830,429 on 12.6K** ([YouTube](https://www.youtube.com/shorts/znh_vw7CW-U)). Any link between Sheru Bhai and finance is unconfirmed. Malayalam trading creators currently treat AI only as a topic, for example "30 മിനിറ്റിൽ ഒരു complete AI trading system", at about 8.6K views, near the channel baseline ([YouTube](https://www.youtube.com/shorts/lHLj-HK1vqc)).

The strongest regional growth pattern comes from Tamil, not Malayalam. Damodaran_StockAnalyst's "Market Magan" skit series names each episode after one trader sin: revenge trade, stop-loss, daily target, expiry day. Between 16 November and 10 December 2026 its episodes drew **22K–103K views on a 95.1K-subscriber channel** ([#1 Revenge Trade](https://www.youtube.com/watch?v=kUZShFAOrvQ); [#3 StopLoss](https://www.youtube.com/watch?v=ZDp2apA2UnI); [#9](https://www.youtube.com/watch?v=HTnwb40vfxw)). The episodic format also shows how series decay. A Hindi "Trading with stranger" series fell from 538K–601K views per episode in June to 5–10K by October ([E12](https://www.youtube.com/watch?v=aHu4Fzg-Xbw); [Ep25](https://www.youtube.com/watch?v=gcuaFjysROY)).

**HYPOTHESIS: what this means for us.** The account competes in a niche where the pure-trading education accounts are small and slow-growing, and the relatable-comedy lane in Malayalam is effectively empty. A recurring cast of characters is not copied from anyone. It is the general pattern that the Tamil and Hindi series show working. The risk is that AI trading content does not automatically perform: every AI trading Short we found sits in the low thousands (see section 3).

## 2. Twenty reference Shorts show the pattern: a felt money moment with a number

The table compares the highest-signal items. Views and likes were read from the public page on 12 December 2026. **Comments were not captured** for any item, and Instagram equivalents could not be verified. "Views/subs" uses today's subscriber count, so it is approximate. "Why it may have worked" is a HYPOTHESIS drawn from the title, topic and format only. None of these videos was watched, so no retention claim is made.

| Creator (subs) | Link | Date | Views / likes | Dur. | Category | Opening hook (title, verbatim) | Format | AI vs filmed | Why it may have worked (HYPOTHESIS) |
|---|---|---|---|---|---|---|---|---|---|
| Finance with Alex & Allen (159K) | [Short](https://www.youtube.com/shorts/0PetxM_co6Q) | 2026-12-03 | ~204K (rounded label) / n/a; **1.28x** | 86 s | Relatable money maths | "₹50,000 Salary-ക്ക് Thar വാങ്ങാം? 🚙😱" | Aspiration vs salary | Not determinable | A purchase every young Malayali has thought about, plus a shock % ("72% salary") |
| Sharique Samsudheen (1.73M) | [Short](https://www.youtube.com/shorts/UKp_bgYEgGE) | 2026-11-28 | ~745K / n/a; 0.43x | 122 s | Topical myth-bust | "സ്വർണം 30% വീണു, ഇനി വാങ്ങാമോ?" | Question → myth-bust | Not determinable | Gold is Kerala's default safe asset; a specific % and a "should I act?" question |
| Sharique Samsudheen | [Short](https://www.youtube.com/shorts/S_V6kjkqLIA) | 2026-11-25 | 306,619 / 5,131 | 37 s | Psychology | "ഇത്തവണയെങ്കിലും കിട്ടുമെന്ന് തോന്നാറുണ്ടോ?" ("Do you feel you'll get it at least this time?") | Guest-expert clip | Filmed | Names a feeling, not a term (gambler's fallacy); transfers directly to revenge trading |
| Sharique Samsudheen | [Short](https://www.youtube.com/shorts/MmsxdX93qFc) | 2026-11-10 | 218,984 / 6,242 | 63 s | Cinematic business story | "ഒരു Spoon-ൽ നിന്ന് ₹3 കോടി" ("₹3 crore from a spoon") | Story with ₹ number | Not determinable | An everyday object plus an absurd rupee figure opens a curiosity gap |
| Sharique Samsudheen | [Short](https://www.youtube.com/shorts/FebFH4cwfiw) | 2026-11-25 | 149,609 / 2,677 | 34 s | Psychology | "UPI-യിൽ പൈസ പോകുന്നത് അറിയാത്തത് എന്തുകൊണ്ട്?" | Guest-expert clip | Filmed | A habit everyone has; self-recognition |
| Geojit Spotlight (172K) | [Short](https://www.youtube.com/shorts/50fwnXeiLjc) | 2026-07-14 | 145,953 / 1,994; **0.85x** | 178 s | Market view | "ഈ ഓഹരികള്‍ ഇനി കുതിക്കുമോ?" | Expert talking head | Filmed | A trusted expert face; note that this is a market view, which we must not imitate |
| Money Talks With Nikhil (543K) | [Short](https://www.youtube.com/shorts/bVOccnRHz1E) | 2026-11-13 | 126,079 / 926 | 133 s | Personal finance | "ആദ്യത്തെ 10 ലക്ഷം എന്തുകൊണ്ട് ഇത്ര പ്രധാനം?" | Number question | Not determinable | A milestone number with personal stakes |
| Sharique Samsudheen | [Short](https://www.youtube.com/shorts/kvAgWfG-NnE) | 2026-11-16 | 113,593 / 1,329 | 69 s | Regret / FOMO | "ആലോചിച്ചിരുന്നവർക്ക് നഷ്ടമായത് ഒരു ആഴ്ചത്തെ Rally" | Regret framing | Not determinable | "Missing the move" pain, phrased as a loss |
| DhanamOnline (117K) | [Short](https://www.youtube.com/shorts/qsCQZmIFF_s) | 2026-08-19 | 97,425 / 831; **0.83x** | 89 s | F&O psychology | "ഒടുക്കത്തെ നഷ്ടം! എന്നിട്ടും വിടാതെ F&O ട്രേഡ് എന്താണ് കാരണം?" | Loss-shock + "why" | Not determinable | The closest topic match to our account; collective loss pain plus a "why" |
| Siyad Ellickal (80K) | [Short](https://www.youtube.com/shorts/yRCfxR-SuAw) | 2026-12-11 | 6,466 (1 day old) / 140 | 112 s | Relatable trade situation | "നിഫ്റ്റി ഇന്ന് Short ചെയ്തിട്ട് Trap ആയോ? 😰" | Same-day "you" question | Not determinable | Direct address on the day of the pain; too new to judge |
| Trade Max Academy (188K) | [Short](https://www.youtube.com/shorts/y9ZLxZmA2H8) | 2026-11-19 | 26,779 / 255; 0.14x | 60 s | P&L flex | "10 ദിവസം കൊണ്ട് 1.57 Crore Profit!" | P&L number | Not determinable | A big number, but low ratio; also a compliance risk, so do not emulate |
| Trade Talks (128K) | [Short](https://www.youtube.com/shorts/2c3ssnEh5AM) | 2025-05-07 (older) | 335,905 / 3,960; **2.6x** | 39 s | Comedy | "15,000 രൂപയുടെ indicator😂" | Satire of paid indicators | Not determinable | Mocks a shared enemy (expensive "magic" tools); people send it to friends |
| Trade Talks | [Short](https://www.youtube.com/shorts/w5KHwgVuZxs) | 2026-01-21 (older) | 55,680 / 626; 0.43x | 51 s | Family comedy | "wife asset ആണോ liability ആണോ ?" | Jargon joke | Not determinable | Finance jargon applied to family; about 2x the channel norm |
| Damodaran_StockAnalyst (95.1K, Tamil) | [#2](https://www.youtube.com/watch?v=tb1ZvsmagX4) | 2026-11-17 | 82,960 / 1,591 | 43 s | Recurring-character skit | "Market Magan #2 Only Learning" | Numbered "sin" series | Filmed | A known character and one named mistake lower the cost of deciding to watch |
| Damodaran_StockAnalyst | [#9](https://www.youtube.com/watch?v=HTnwb40vfxw) | 2026-12-04 | 103,470 / 2,906 | 110 s | Skit | "Market Magan #9 Ashok Mindset in Trading" | Series | Filmed | Series momentum; longer episode still reached scale |
| The FinLabX (Hindi) | [E12](https://www.youtube.com/watch?v=aHu4Fzg-Xbw) | 2026-06-01 | 538,221 / 9,905 | 42 s | Real-reaction story | "Trading with stranger E12" | Street episodic | Filmed | Novel premise with real reactions; it decayed to 5–10K by Ep25 |
| Thunder Trading (208K, Hindi) | [Short](https://www.youtube.com/shorts/pxK9_NoMt08) | 2026-11-29 | 336,663 / 8,524; 1.6x | 49 s | Meme | "Trading Expectations VS Reality😂🤣" | Expectation vs reality | Not determinable | Identity sorting: "this is me" |
| BIG BULL YT (181K, language unconfirmed) | [Short](https://www.youtube.com/shorts/nEJDbgUQ4A0) | 2026-11-16 | 966,484 / 10,066; 5.3x | 51 s | Meme | "Trader vs Market🔥😂" | Market personified | Not determinable | The market as a villain; universal |
| ashiqarp (11.8K) | [Short](https://www.youtube.com/shorts/xgDEIUClttU) | 2026-11-11 | 837,474 / 27,815; ~71x | 83 s | AI-character meme | "Sheru bhai #malayalam #funny" | AI character | AI (per third parties: [Hans India](https://www.thehansindia.com/tech/sheru-bhai-the-ai-star-1149176)) | An odd, recognisable character; finance link unconfirmed |
| Ai Ki Duniya (Hindi) | [Short](https://www.youtube.com/shorts/Bos2-SPoF58) | 2026-06-10 | 16,948 / n/a | 16 s | AI trading story | "10 RUPEY OUR, 100 KI BAT CHIT #AI #story #trading" | AI short | AI (self-tagged) | The best AI trading Short found, and still about 10–100x below filmed skits |

**VERIFIED (older benchmarks, outside the window).** The very largest trading-comedy numbers come from 11–12 s visual-metaphor memes. Trade with Purab's "Trader Vs Market" got 2,887,246 views at 11 s (November 2024) ([YouTube](https://www.youtube.com/watch?v=QL3RuXqOghQ)). Skyalone's "Story of stock market trader" got 2,493,171 views at 82 s (4 January 2026) ([YouTube](https://www.youtube.com/watch?v=2nSXLhmOclU)). Both reached audiences broader than traders.

## 3. Hooks, story and craft: what stops a Malayali thumb

### What the hook evidence can and cannot say

**VERIFIED (platform and measured data).** Instagram ranks Reels mainly on **watch time, likes and sends**. Adam Mosseri calls the first three seconds "the hook" and says ranking counts both the percentage watched and the absolute seconds ([Social Media Today](https://www.socialmediatoday.com/news/instagram-shares-algorithm-2025/738034/)). Small accounts lose about **65.5%** of viewers within three seconds on average ([Socialinsider](https://socialinsider.io/blog/instagram-reels-statistics/)). Emplifi's Reels data found that **speech in the first three seconds** lifted 3-second retention by 11.7% and 10-second retention by 24.7% against music-only openings. A person on screen in the first three seconds added only 3.6% at 3 s and cost 2.4% at 30 s. Seamless loops on clips of 7 s or less added 18.7% to replays and 23.6% to reach ([Emplifi](https://emplifi.io/resources/facebook-reels-data/)). These are cross-industry figures, not Malayalam or finance-specific ones.

**VERIFIED (our own frames and timings).** Our narrator starts at 0.35–0.43 s in every film, which is good. But the hook question finishes only at 2.2–6.2 s, and the slowest openers (lm11 at 6.2 s, in03 at 6.0 s) spend the whole hook window setting up. The best Reel, Support & Resistance (snr: 2,238 views, 48 saves, 20 shares), was the only one that opened on **motion with no headline**: candles already climbing at 0.2 s and two big BOUNCE?/BREAK? buttons by about 2 s. The only first frame with an escalating pain visual was mt01, where a red "SL HIT × 3" counter ticks to "× 6" by 2.5 s. mt01 drew the most comments of any Malayalam Reel (4).

**HYPOTHESIS: which hook formats work best for Malayalam audiences.** Competitor titles and our own split point to four Malayalam-specific patterns:

- **A felt experience phrased as a question.** Examples: "...തോന്നാറുണ്ടോ?" ("do you ever feel...?") and "...Trap ആയോ?" ("did you get trapped?"). This form outperforms term-led questions such as "valid or forced?". Our jargon-classification hook lm08 had the worst skip rate, 78.5%.
- **A specific rupee number in the first line.**
- **A cultural anchor** such as gold, salary, Amma or the Gulf.
- **A money decision the viewer can answer on sight**, for example our in06 "RSI 75. Sell now?" (11 shares) and in03 "crossover, buy here?" (8 shares).

What does not work in our own data are recall-dependent openers ("Part 2-ലെ ആ zone…", lm03, 435 views) and "Final exam" framing (lm12, 190 views). The n is small, and slot and series position confound it.

**HYPOTHESIS: what stops the scroll, in order.**

1. A spoken line that lands within about 1.5 s.
2. A frame that is already mid-emotion or mid-motion: a face reacting, a price moving, a counter rising.
3. A rupee figure or a named moment ("expiry", "SL").
4. A setting the viewer recognises as Kerala.

A static black frame with a headline, which is our current template on every Reel, offers none of these. Because the template never changes, a viewer who skipped one Reel probably recognises the next one within a frame and skips it too.

### Storytelling and production patterns in the competitor set

**VERIFIED (titles and descriptions only).** The winners use a small set of repeatable structures:

- **The "...right?" false-belief opener.** Sharique's descriptions start this way: "So it has to bounce back now, right?" ([YouTube](https://www.youtube.com/shorts/UKp_bgYEgGE)) and "The fifth toss has to be a tail, right?" ([YouTube](https://www.youtube.com/shorts/S_V6kjkqLIA)).
- **The numbered episode with one sin per title** ([Market Magan](https://www.youtube.com/watch?v=kUZShFAOrvQ)).
- **The "dead-serious face, then the punchline" beat.** One Malayalam AI-style comedy creator describes it explicitly ([YouTube](https://www.youtube.com/watch?v=AEhMBGALKQc)).
- **The friend-calls-friend expiry story** ([YouTube](https://www.youtube.com/watch?v=rV2ri0iLy9U)).
- **The reaction scene with pain-state top text**, for example "Trade lene ke bad kya hota hai" ([YouTube](https://www.youtube.com/watch?v=0td9zlHpPj0)).

Malayalam trading trolls lean almost entirely on cinema-dialogue templates such as "Pavanayi shavamayi" ([YouTube](https://www.youtube.com/watch?v=oV2vG0IfIB4)). Ripped film-clip memes are saturated, and most sit under 5K views.

**HYPOTHESIS.** Durations split into two lanes. Single-joke memes run 6–16 s (the 2.9M and 7.4M examples are 11–12 s). Story episodes run 25–110 s and still reach scale. Malayalam money explainers mostly run 34–90 s. Length is not the lever. Where the payoff sits relative to when people leave is the lever.

### Likely AI tools behind AI content (estimates)

**VERIFIED.** No creator in the sample named a tool. Sheru Bhai's tool and creator are unverified. The Kerala Chief Minister AI dance reel, which reportedly passed 10 million views, does not name its tool either ([Open](https://openthemagazine.com/politics/keralam-chief-minister-vd-satheesan-never-danced-can-indias-deepfake-laws-catch-up-with-ai)).

**ESTIMATE, labelled as such.** In December 2026, realistic character clips of this kind most plausibly come from:

- **image-to-video models:** Kling 3.0/4.0 (4.0 launched 15 October 2026), Seedance 2.x, or Google's Gemini Omni, which replaced Veo in the Gemini app and accepts up to five reference photos ([Gemini](https://gemini.google/overview/video-generation/); [Atlas Cloud](https://www.atlascloud.ai/hi/blog/tips/kling-4-dialogue-lip-sync-test));
- **reference-image models for consistent faces:** Seedream, Midjourney Omni Reference or Nano Banana;
- **a separate step for speech:** Malayalam TTS plus a lip-sync model, because no native-audio video model documents Malayalam ([Google AI Studio docs](https://aistudio.google.com/docs/video); [sync.so](https://sync.so/docs/models/sync-3)).

Sora is not a candidate, because OpenAI discontinued the app in March 2026 ([Axios](https://www.axios.com/2026/03/24/openai-discontinue-sora-video-app)).

**HYPOTHESIS: AI only works when the idea carries it.** AI-made Malayalam entertainment goes viral when the premise is the joke, as with the topical political parody. The AI micro-drama series we found draw about 1.2K views per episode ([YouTube](https://www.youtube.com/watch?v=nLD48pxXL2M)). AI trading shorts draw 0.5K–17K, while human-led trading skits draw 50K–600K. For us, the AI is a production method, not the hook.

### Looping and endings

**VERIFIED.** Series numbering is the most visible continuation device ("Market Magan #1–#11", "Ep25", "ഭാഗം 3"). Malayalam troll Shorts end with participation prompts such as "എക്സ്പീരിയൻസ് കമന്റ് ചെയ്യൂ" ("comment your experience") and "Mention that chunk" ([YouTube](https://www.youtube.com/watch?v=Hh2qnO5V7FU); [YouTube](https://www.youtube.com/watch?v=UIK4B8-XLE4)).

**VERIFIED (own data).** Thirty of our 33 scripts end by stacking three asks: "കമന്റിൽ പറയൂ" ("tell us in the comments"), a next-part teaser, and sometimes save + follow. The result was **8 comments across 20 Malayalam lesson Reels**. mt01's single, specific ask, to mention the friend who keeps hitting SL, drew 4 comments on 478 reach.

**HYPOTHESIS: endings that work.** End on one line that calls back to the opening and cuts straight into frame 0 so the Reel loops. Put the series number on the end card, not the first frame. Make one concrete follow promise, not a stack of asks.

## 4. Our own Reels: the payoff arrives about 20 seconds after viewers leave

**VERIFIED (Graph API v27.0, pulled read-only 12 Dec 2026; 54 Reels).** Per-format medians:

| Format | n | Median views | Median avg watch | Median watch % | Median skip rate | Shares /1k reach | Saves /1k reach | Likes /1k reach | Comments (total) |
|---|---|---|---|---|---|---|---|---|---|
| Hinglish Pillow lessons | 29 | 119 | 5.4 s | 15% | 77.5% | 3.7 | 10.6 | 53.8 | 8 |
| Hinglish motivation m01 (9.5 s) | 1 | 176 | 5.3 s | **55%** | **56.3%** | **31.0** | 7.8 | 31.0 | 0 |
| Malayalam motion: S&R, trendline, Levels 1–12 | 14 | 620 | 8.5 s | 24% | 70.6% | 4.3 | 15.7 | 22.7 | 6 |
| Malayalam motion: Indicators 1–6 | 6 | **1,001** | 7.5 s | 20% | 71.3% | 6.2 | **18.1** | 18.7 | 2 |
| Malayalam motivation mt01 | 1 | 604 | 7.0 s | 24% | 69.5% | 14.6 | 10.5 | 31.4 | **4** |

**VERIFIED. Best Malayalam Reels:**

| Reel | Views | Saves | Shares | Avg watch | Skip rate | Opening |
|---|---|---|---|---|---|---|
| snr (Support & Resistance) | 2,238 | 48 | 20 | 11.0 s | 65.3% | Motion first, two choice buttons |
| lm01 | 1,429 | 25 | n/a | 12.3 s (longest) | n/a | n/a |
| lm04 | 1,344 | n/a | n/a | n/a | n/a | n/a |
| in06 ("RSI 75. Sell now?") | 1,311 | n/a | 11 | n/a | n/a | Money decision |
| in05 | 1,274 | 24 | n/a | n/a | n/a | n/a |
| in03 | 1,260 | n/a | 8 | n/a | n/a | n/a |

n/a means the figure is in the full per-Reel data but not restated here.

**Worst Malayalam Reels:**

| Reel | Views | Note |
|---|---|---|
| lm12 ("Final exam answers") | 190 | n/a |
| lm10 | 314 | Had the lowest skip of all, 64.3%, so this was a distribution problem, not a hook problem |
| in01 | 367 | n/a |
| lm08 | 369 | Worst skip rate, 78.5% |
| lm03 | 435 | n/a |
| lm11 | 442 | n/a |

Worst overall are the Hinglish Tweezer and Doji episodes: 31–46 views, with a skip rate of up to 92.1%.

**VERIFIED. Follower conversion is account-level only.** The API returns "(#100) … does not support the follows metric" for Reels. Daily follows were:

| Date | Follows | Context |
|---|---|---|
| 4 Dec | **43** | snr posted |
| 5 Dec | **59** | First Levels burst |
| 6 Dec | 15 | n/a |
| 7–10 Dec | 6–8 a day | Similar reach on 10–11 Dec (1,362–2,049) |

Followers reached 169 on 12 December, up from 12 on 4 December. Follows per 1,000 account reach fell from 16–18 to 6–12.

**VERIFIED: where viewers leave.** In snr the reveal sits at 33.6–38.4 s. With an average watch of 11.0 s, the median viewer leaves during the "support" definition, about 22 s before the answer. Average watch is 17–28% of length on every Malayalam Reel. No Malayalam lesson has a skip rate below 64%, which is only at the small-account baseline.

**HYPOTHESIS.**

- Most of the Malayalam lift is **language fit and low competition, not better hooks**. Skip rate improved by only about 7 points while views rose 5–8x.
- The Levels series decayed from 1,429 to 314 views for two reasons. Each part depended on the previous one. And we posted **four or five Reels a day**, including three within one minute on 8 December (lm10/11/12 = 314/442/190), which split each day's reach.
- The follow spike tracked novelty, not any CTA. Once the format repeated, the account gave no reason to follow beyond "next part".

### Stop, improve, continue

| | Action | Evidence |
|---|---|---|
| **STOP** | Opening with a classroom quiz plus "മനസ്സിൽ ഉത്തരം വെക്കൂ / ഉത്തരം അവസാനം" ("keep the answer in mind / the answer is at the end") | 25 of 33 scripts; it promises a 30 s wait to viewers who leave at 7–12 s (VERIFIED) |
| **STOP** | Series-dependent and jargon hooks ("Part 2-ലെ ആ zone…", "Final exam", "valid or forced?") | lm03 435, lm08 369 at 78.5% skip, lm12 190 (VERIFIED) |
| **STOP** | Posting 3–5 Reels a day or several in the same minute | Reach split; Indicators at 2/day recovered to 1,260–1,311 (VERIFIED pattern; causation HYPOTHESIS) |
| **STOP** | Stacked endings ("comment" + next part + save + follow) and "Comment 1, 2 or 3" wording | 8 comments on 20 Reels; engagement-bait exclusion risk ([Instagram](https://creators.instagram.com/blog/recommendations-and-originality)) |
| **STOP** | One identical black first-frame template for every Reel | Stable ~70% skip across 20 Reels (HYPOTHESIS) |
| **IMPROVE** | Hook = the viewer's money pain or decision, spoken in ≤1.5 s, shown in frame 0, with a ₹ figure or "your SL" | in06, in03, snr, mt01 share split (VERIFIED); competitor titles (VERIFIED) |
| **IMPROVE** | Move the payoff to second 8–10 and cut lessons to 20–30 s | Avg watch 7–12 s (VERIFIED) |
| **IMPROVE** | Give the voice a character: first person, colloquial register, recurring cast, one human beat | 0 of 33 scripts have a first-person narrator, slang, anecdote or joke (VERIFIED) |
| **IMPROVE** | Vary first frames: face mid-reaction, phone close-up, a counter rising, different colour mood per series | snr and mt01 openers (VERIFIED) |
| **IMPROVE** | One ending: callback punchline + loop + single follow promise | mt01's single ask (VERIFIED, n=1) |
| **IMPROVE** | Log the in-app retention graph and per-Reel follows by hand for the next 20 posts | Not available via API (VERIFIED) |
| **CONTINUE** | Malayalam voice with English trading terms in yellow karaoke subtitles | 5–8x views and higher saves vs Hinglish (VERIFIED) |
| **CONTINUE** | Voice from about 0.4 s, a visual change every 2–4 s, clean illustrative charts, on-screen disclaimer | Craft is sound (VERIFIED) |
| **CONTINUE** | Decision-style topics (breakouts, RSI, crossovers, who's in control) and the pain format | Most saves and shares (VERIFIED) |
| **CONTINUE** | At most 2 posts a day, spaced (18:00 and 21:00 IST performed comparably on 2-post days) | VERIFIED pattern |
| **CONTINUE** | Save magnets (cheat-sheet frames, carousels) | Saves are the strongest Malayalam signal (VERIFIED) |

The unposted queue (lb01–lb06, in07–in10) should get new first three seconds before posting (CREATIVE RECOMMENDATION). bk01, which opens "SL hit ആയി… പിന്നെ price പറന്നു!" ("SL got hit… then price flew!"), already has a pain hook and can go out as is.

## 5. Malayali traders share their losses as comedy, not their lessons

### Who the audience is

**VERIFIED.** Kerala had **31.8 lakh NSE-registered investors at 30 December 2025**, up 17.3% year on year from 27.1 lakh ([NSE press release](https://nsearchives.nseindia.com/web/pressrelease/2026-01/PR_cc_01012026_20260101194417.pdf), seen via search snippet). That is roughly 2.5% of India's base, about in line with Kerala's share of population. Non-resident Malayalis remit **more than ₹2 lakh crore a year**, and NRI deposits in Kerala banks exceed ₹3 lakh crore ([OnManorama, May 2025](https://www.onmanorama.com/news/business/2025/05/29/nri-remittance-record-kerala-deposits.html)). An April 2026 survey of 8,300 GCC NRI clients of one wealth manager found 73% increasing exposure to Indian equities and mutual funds ([Khaleej Times](https://www.khaleejtimes.com/business/gulf-nris-shift-from-remitters-to-global-wealth-creators?amp=1)). That is directional evidence from a single firm's clients.

No source gives a Kerala-specific F&O, age or loss breakdown. The UAE is 1 hour 30 minutes behind IST, so the Indian market opens at **7:45 am UAE time**, during the commute or the start of the office day (our arithmetic). That timing is the basis of the "Gulf phone trader" angle. Kerala police are warning about Facebook and Instagram "trading training" ads that funnel people into WhatsApp and Telegram groups ([ThePrint](https://theprint.in/india/keralam-police-warn-against-fake-stock-investment-scams/3049794/)). A Kochi man lost ₹10.27 lakh to a fake trading app after a tip from a Facebook "friend" ([OnManorama, 10 Dec 2026](https://onmanorama.com/news/kerala/2026/12/10/kochi-man-follows-facebook-friend-investment-tip-loses-money-to-fake-trading-app.amp.html)).

### SEBI loss data, with dates

All figures below are from press coverage of SEBI studies. Check each one against the SEBI PDF before it appears on screen ([SEBI PDF 1](https://www.sebi.gov.in/sebi_data/attachdocs/aug-2026/1787233601328.pdf); [SEBI PDF 2](https://www.sebi.gov.in/sebi_data/attachdocs/aug-2026/1787233506209.pdf)).

| Study (release date) | Period | Key figures | Source |
|---|---|---|---|
| SEBI study (Sep 2024) | FY22–FY24 | **93%** of individual F&O traders lost money; under-30 share rose from 31% to 43% | [Tribune](https://tribuneindia.com/news/93-retail-traders-lost-money-in-fo-in-3-years-sebi-study); [Free Press Journal](https://www.freepressjournal.in/business/89-of-young-fo-traders-lose-money-finds-sebi-study) |
| SEBI study (Jul 2025) | FY25 | **Over 91%** lost; net losses ₹1,05,603 crore (later revised to ₹1,11,788 crore) | [Business Standard](https://www.business-standard.com/amp/markets/news/net-losses-of-traders-in-fo-widens-in-fy25-sebi-study-125070701221_1.html) |
| SEBI studies (released 20 Aug 2026) | FY26 | **87.7%** lost; aggregate losses **₹91,685 crore**, the first annual fall; average loss about **₹1.17 lakh** per trader; options **92%** of losses; under-30s **43%** of traders, 89% of whom lost; traders with portfolios under ₹1 lakh were 70% of losses; transaction costs equal to **35% of loss-makers' gross losses** | [Business Today, 21 Aug 2026](https://www.businesstoday.in/markets/story/rs91685-cr-lost-88-of-individual-traders-lost-money-in-fy26-options-drove-92-of-losses-550474-2026-08-21); [Outlook Money](https://www.outlookmoney.com/invest/nearly-88-of-retail-derivatives-traders-incur-losses-even-as-participation-cools-says-sebi-study) |
| Same (expiry behaviour) | FY25 → FY26 | Share of index-option turnover on expiry day: **70% → 59%**; within one week of expiry: 98% → 97% | [Business Today](https://www.businesstoday.in/markets/story/rs91685-cr-lost-88-of-individual-traders-lost-money-in-fy26-options-drove-92-of-losses-550474-2026-08-21) |
| Same (press analysis) | FY22–FY26 | Only about **0.5%** of traders active throughout were profitable every year; loss rates over 95% among traders active four or more years | [Business Today, 14 Nov 2026](https://www.businesstoday.in/personal-finance/story/87-7-of-fo-traders-lost-money-in-fy26-despite-sebi-curbs-why-retail-investors-keep-losing-567419-2026-11-14) |

Sources conflict on trader counts. Business Today and Angel One give 87.5 lakh active traders in FY26, while a broker blog gives 78.6 lakh. Use the PDF. The safe on-screen wording is **"SEBI: F&O-ൽ ഏകദേശം 10-ൽ 9 പേർക്കും നഷ്ടം (FY22–FY26)"** ("SEBI: about 9 in 10 lose in F&O, FY22–FY26"), with the study year in small text.

### Pain themes and why people share them

**VERIFIED (behavioural research).** An ISB study of NSE data on 2.5 million retail investors linked recurring losses to two biases. The first is the **disposition effect**: selling winners early and holding losers. The second is **overconfidence after gains**. The study reported the Indian disposition effect as larger than in the US, Japan, China or Finland ([Business Standard](https://www.business-standard.com/article/pf/study-your-errors-112120200048_1.html)). Research on memes finds that people share content high in **humour, relatability and emotional valence** as a way to cope with anxiety. People living a pain rate memes about that pain as more shareable than others do ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6972852); [Technology Networks](https://www.technologynetworks.com/neuroscience/articles/depression-memes-may-be-a-coping-mechanism-for-people-with-mental-illness-330618)). Big-loss confessions go viral and draw moralising comments ([Business Today](https://www.businesstoday.in/amp/markets/top-story/story/one-should-stop-being-greedy-with-options-trading-say-netizens-after-man-claims-his-colleague-lost-rs-95-lakh-in-1-day-411939-2024-01-04)).

**HYPOTHESIS: theme map.** No public dataset ranks trading-meme themes by engagement, so the "share mechanism" column is a prediction to test.

| Theme | The felt moment | Data anchor | Why people send it |
|---|---|---|---|
| Profit → loss | "Was green, didn't book, now red" | Disposition effect (ISB) | Self-deprecating coping: "this is literally me" |
| SL hunting | "SL hit, then price flew" | None | A villain ("operator") makes it funny; tag the friend who blames the operator |
| Option buying losses | Premium melting to near zero | Options = 92% of losses (FY26) | Shared misery; a warning to a friend |
| Expiry day | Cheap option at 9:20, ₹0.05 at 3:15 | 59% of index-option turnover on expiry day | A weekly recurring ritual; "every Tuesday" identity (expiry day: verify current schedule) |
| Revenge trading | "One more trade to recover" | Costs = 35% of loss-makers' gross losses | A warning out of care: "stop this, da" |
| Overtrading | 14 trades, broker wins | Same | Comedy with a number |
| Fake breakout | Jumped in, price fell back inside | None | Teaching moment people forward to beginners |
| Missing a move | Watched, didn't enter, chased at the top | Sharique's "missed rally" title reached 113K | FOMO is relatable but less taggable, because there is no clear villain |
| Expectation vs reality | Lamborghini vs one fewer porotta at lunch | Under-30 = 43% of traders | Identity sorting |
| Beginner vs experienced | "Beginner skips the SL; the 'experienced' one sets it and moves it" | Losses do not fall with experience (press analysis) | "Which one are you?" debate |
| Hiding losses at home / Gulf salary | "Long-term ആണമ്മേ" / a month's Sharjah salary gone in 20 minutes | Remittance scale | Culturally specific, so "this is so you"; treat Gulf pain with empathy, not mockery |
| Tips and scams | "Sure shot" Telegram call | Kerala police warnings | Protective sharing to family groups; also compliance-safe |

## 6. A research-backed content strategy built on a recurring cast

### Top 10 hook formats, ranked

| Rank | Hook format | Example shape | Evidence | Status |
|---|---|---|---|---|
| 1 | **Pain-in-progress cold open**: the character is already inside the moment (SL hit, premium melting) | Face reacting + "SL അടിച്ചു…" at 0.4 s | mt01/m01 share rates; Emplifi speech lever | VERIFIED inputs; ranking HYPOTHESIS |
| 2 | **Specific ₹ swing** | "₹3,200 profit → ₹4,100 loss" | Thar maths 1.28x; "₹100 → ₹150 → ₹70" titles | HYPOTHESIS |
| 3 | **Felt-experience "you" question in Malayalam** | "...തോന്നാറുണ്ടോ?" | Sharique 306K; Siyad "Trap ആയോ?" | HYPOTHESIS |
| 4 | **Money decision the viewer can answer on sight** | "RSI 75. ഇപ്പൊ sell ചെയ്യണോ?" ("RSI 75. Should you sell now?") | in06 (11 shares), in03, snr | VERIFIED (own, small n) |
| 5 | **Expectation vs reality / trader vs market** | Split frame, one line | 337K–966K (Hindi); 2.9M older | HYPOTHESIS for Malayalam |
| 6 | **Family/cultural setup** (Amma, wife, chitty, gold, Gulf) | "അമ്മ ചോദിച്ചു…" ("Amma asked…") | Trade Talks wife joke at 2x channel norm | HYPOTHESIS |
| 7 | **False-belief "...right?" myth-bust** | "Cheap option അല്ലേ? സേഫ് അല്ലേ?" ("It's a cheap option, right? Safe, right?") | Sharique gold myth 203K | HYPOTHESIS |
| 8 | **SEBI-stat confrontation** | "10-ൽ 9 പേരും loss-ൽ. നീ ആ ഒരാളാണോ?" ("9 in 10 lose. Are you the one?") | Compliant and specific | HYPOTHESIS |
| 9 | **Series label + named sin** | "Ep 3 · Expiry Day" on the end card, sin named in line 1 | Market Magan 22K–103K | HYPOTHESIS |
| 10 | **Fake-guru/tip/scam satire** | "'Sure shot call' വന്നു…" ("A 'sure shot call' came…") | "15,000 രൂപയുടെ indicator" 2.6x | HYPOTHESIS |

Avoid three shapes: "A, B or C? Comment", "answer at the end", and P&L-flex hooks. The first is engagement-bait risk, the second is a verified retention killer, and the third is a SEBI risk.

### Malayalam hook library: 30 original hook lines (CREATIVE RECOMMENDATION)

All lines are original. English trading terms stay in English. **Every line needs review by a native Malayalam speaker** for register, regional fit (central Kerala vs Malabar) and whether the slang ("മോനേ", "അളിയാ", "പണി കിട്ടി") lands as friendly rather than mocking. Rupee figures are fictional and illustrative.

| # | Theme | Hook (Malayalam) | English gloss |
|---|---|---|---|
| 1 | Profit → loss | ₹4,000 profit ആയിരുന്നു. Exit അടിച്ചില്ല. ഇപ്പൊ ₹1,200 loss. | I was ₹4,000 up. Didn't exit. Now I'm ₹1,200 down. |
| 2 | SL hunting | SL അടിച്ചു. തൊട്ടടുത്ത candle-ൽ price പറന്നു. എനിക്ക് മാത്രമാണോ ഇങ്ങനെ? | SL hit. Next candle, price flew. Is it only me? |
| 3 | Fake breakout | Breakout കണ്ട് ചാടിക്കേറി. രണ്ട് മിനിറ്റ്… ദാ, തിരിച്ച് അകത്ത്. | Saw the breakout, jumped in. Two minutes… and it's back inside. |
| 4 | Revenge | ഒരു trade കൂടി. Loss തിരിച്ചു പിടിച്ചിട്ട് നിർത്താം. | One more trade. I'll stop once I win the loss back. |
| 5 | Overtrading | ഇന്ന് 14 trades. ലാഭം കിട്ടിയത് broker-ന് മാത്രം. | 14 trades today. Only the broker made money. |
| 6 | Expiry | രാവിലെ ₹20-ന്റെ option. വൈകുന്നേരം ₹0.05. ഒറ്റ ദിവസം. | ₹20 option in the morning. ₹0.05 by evening. One day. |
| 7 | Missing the move | Entry എടുക്കാതെ നോക്കി നിന്നു. അത് പറന്നു. ഇപ്പൊ ഞാൻ ചാടുന്നു… top-ൽ. | I watched without entering. It flew. Now I'm jumping in… at the top. |
| 8 | Expectation vs reality | Expectation: Lamborghini. Reality: ഉച്ചയ്ക്ക് ഒരു പൊറോട്ട കുറച്ചു. | Expectation: Lamborghini. Reality: one fewer porotta at lunch. |
| 9 | Beginner vs experienced | Beginner SL വെക്കില്ല. "Experienced" SL വെക്കും… എന്നിട്ട് മാറ്റും. | Beginners don't set an SL. The "experienced" set it… then move it. |
| 10 | Family | അമ്മ: "ഇന്ന് share-ൽ എന്തായി?" ഞാൻ: "അത് long-term ആണമ്മേ." | Amma: "What happened in shares today?" Me: "It's long-term, Amma." |
| 11 | Gulf | Sharjah-യിൽ ഒരു മാസം പണിയെടുത്തത്. Option-ൽ 20 മിനിറ്റ്. | A month's work in Sharjah. Twenty minutes in options. |
| 12 | SEBI stat | SEBI പറയുന്നു: F&O-ൽ 10-ൽ 9 പേർക്കും നഷ്ടം. നീ ആ ഒരാളാണെന്ന് എങ്ങനെ ഉറപ്പിച്ചു? | SEBI says 9 in 10 lose in F&O. How are you sure you're the one? |
| 13 | Tips/scam | Telegram-ൽ "sure shot call" വന്നു. Sure ആയത് ഒന്ന് മാത്രം. എന്റെ loss. | A "sure shot call" came on Telegram. Only one thing was sure: my loss. |
| 14 | Support pun | Chart-ൽ ഞാൻ support തപ്പുന്നു. എന്റെ account-ന് ഇപ്പൊ support വേണം. | I'm hunting for support on the chart. My account needs support now. |
| 15 | Option decay | Option buyer-ന്റെ ഏറ്റവും വലിയ ശത്രു market അല്ല. Clock ആണ്. | The option buyer's biggest enemy isn't the market. It's the clock. |
| 16 | Averaging down | ₹40,000 പോയത് ഒറ്റ button കൊണ്ടാ. "Average ചെയ്യാം." | ₹40,000 went because of one button: "Let's average." |
| 17 | SL fear | നീ SL വെക്കാത്തത് confidence കൊണ്ടല്ല. Loss സമ്മതിക്കാനുള്ള പേടി കൊണ്ടാ. | You skip the SL not from confidence, but from fear of admitting a loss. |
| 18 | Office trader | Meeting-ൽ camera off. Phone-ൽ chart on. | Camera off in the meeting. Chart on in my phone. |
| 19 | Green/red panic | Green candle കണ്ടാൽ buy. Red കണ്ടാൽ panic. ഇതാണോ നിന്റെ strategy? | Green candle: buy. Red candle: panic. Is that your strategy? |
| 20 | Overconfidence | ഇന്നലെ profit-ൽ ഞാൻ genius ആയിരുന്നു. ഇന്ന്… ഞാൻ ആരാ? | Yesterday in profit I was a genius. Today… who am I? |
| 21 | Loss aversion | ₹500 profit-ന് ഒരു ചിരി. ₹500 loss-ന് ഉറക്കമില്ല. എന്താ ഇങ്ങനെ? | ₹500 profit gets a smile. ₹500 loss, no sleep. Why is that? |
| 22 | Trap | Breakout ആണെന്ന് ഞാൻ. Market: "Trap ആണ് മോനേ." | Me: it's a breakout. Market: "It's a trap, son." |
| 23 | Hoping | "ഇപ്പൊ തിരിച്ചു വരും." മൂന്ന് മണിക്കൂർ മുമ്പത്തെ ഞാൻ. | "It'll come back now." Me, three hours ago. |
| 24 | Chitty vs option | Chitty: അഞ്ച് വർഷം, പതുക്കെ. Option: അഞ്ച് മിനിറ്റ്, ഒട്ടും പതുക്കെ അല്ല. | Chitty: five years, slow. Option: five minutes, not slow at all. |
| 25 | Opening bell | 9:15-ന് market തുറന്നു. 9:20-ന് എന്റെ capital അടച്ചു. | Market opened at 9:15. My capital closed at 9:20. |
| 26 | SL reframe | SL അടിച്ചതിൽ വിഷമിക്കണ്ട. അത് നിന്നെ രക്ഷിച്ചതാ. | Don't be sad the SL hit. It just saved you. |
| 27 | Paper vs real | Paper trading-ൽ ഞാൻ രാജാവ്. Real money വന്നാൽ കൈ വിറയ്ക്കും. | On paper trading I'm a king. With real money my hands shake. |
| 28 | Guru reality | Profit screenshot ഇടുന്നവരുടെ loss screenshot എപ്പോഴെങ്കിലും കണ്ടിട്ടുണ്ടോ? | Ever seen a loss screenshot from the people who post profit screenshots? |
| 29 | Expiry lottery | Expiry day-യിലെ cheap option lottery അല്ല. Lottery-ക്ക് ഇത്ര വേഗം result വരില്ല. | An expiry-day cheap option isn't a lottery. A lottery doesn't give results this fast. |
| 30 | Weekend investor | Saturday ഞാൻ long-term investor. Monday 9:15-ന് scalper. | Saturday I'm a long-term investor. Monday at 9:15, a scalper. |

### Twenty high-potential reel concepts (CREATIVE RECOMMENDATION)

| # | Concept | Theme | Format (see below) | Hook # | Target length | Primary goal |
|---|---|---|---|---|---|---|
| 1 | **Shibu Ep 1: "Operator എന്നെ നോക്കി വെച്ചിരിക്കുവാ"** ("The operator has it in for me") | SL hunting | F1 Trade Diary | 2 | 28 s | Shares |
| 2 | **Shibu Ep 2: "Long-term ആണമ്മേ"** | Profit → loss | F4 Amma Asks | 10 | 26 s | Shares + follows |
| 3 | **Shibu Ep 3: "Clock ആണ് വില്ലൻ"** ("The clock is the villain") | Expiry, theta | F1 | 6/15 | 30 s | Saves + shares |
| 4 | **Shibu Ep 4: "ഒരു trade കൂടി"** ("One more trade") | Revenge | F1 | 4 | 32 s | Shares |
| 5 | **Faisal Ep 1: "Sure Shot"** | Gulf + tips + fake breakout | F1 | 13 | 38 s | Shares (family groups) |
| 6 | Trader vs Market: the chart dodges Shibu's SL like a footballer | SL hunting | F3 loop (canvas only) | — | 10 s | Reach, replays |
| 7 | Beginner vs "experienced" SL | Beginner/experienced | F5 split | 9 | 14 s | Shares |
| 8 | Paper-trading king, shaking hands with real money | Psychology | F1 short | 27 | 18 s | Shares |
| 9 | "Average ചെയ്യാം" ("Let's average down"): three taps to a ₹40,000 hole | Averaging down | F1 | 16 | 24 s | Saves |
| 10 | Chitty vs option: Amma explains her chitty to Shibu | Culture, risk | F4 | 24 | 20 s | Shares to family |
| 11 | Camera off in the meeting, chart on in the phone (Faisal in Sharjah) | Office/Gulf trading | F3 loop | 18 | 10 s | Reach |
| 12 | Wait for the close: Mash's Board on a fake breakout | Fake breakout | F2 hybrid | 3/22 | 24 s | Saves |
| 13 | Chasing the top | Missing a move / FOMO | F1 | 7 | 20 s | Shares |
| 14 | 14 trades a day: the broker wins (SEBI costs stat) | Overtrading | F2 hybrid | 5 | 18 s | Saves |
| 15 | "Guru" with profit screenshots, hidden loss folder (fictional, no real person) | Finfluencer reality | F1 | 28 | 22 s | Shares |
| 16 | Expectation vs reality: Lamborghini vs porotta | Expectation/reality | F3 loop | 8 | 9 s | Reach, replays |
| 17 | "10-ൽ 9" ("9 in 10"): Mash's Board walks through the SEBI numbers | SEBI data | F2 hybrid | 12 | 20 s | Saves + follows |
| 18 | Faisal's wife on a video call: "Salary വന്നോ?" ("Has the salary come?") | Gulf + hiding losses | F4 variant | 11 | 22 s | Shares |
| 19 | Shibu's Sunday journal: reading his own week back | Process | F2 hybrid | 20 | 28 s | Saves + follows |
| 20 | 1 Jan: "2027 resolution: SL വെക്കും" ("I'll set an SL") | Topical | F3 loop | 30 | 10 s | Reach |

### Five repeatable storytelling formats

**F1 Trade Diary (25–35 s).** Cold open on the pain at frame 0. Rewind with a time stamp ("രാവിലെ 9:40", "9:40 in the morning"). Show the mistake in 2–3 quick beats. Mash enters with one line that names the cause. Insert the chart showing the mechanism. Give one rule. End on Shibu's callback punchline, which cuts back to frame 0. The episode number appears on the end card only. **HYPOTHESIS:** the structure combines the pain cold-open, the numbered-sin series and a payoff by 10 s.

**F2 Mash's Board (20–30 s; the hybrid that reuses today's pipeline).** At 0–2 s, Shibu or Faisal asks the money-decision question to camera (AI character, lip-synced). The answer is visible on a canvas chart by second 6–8. Mash's voice delivers one rule, then a saveable summary frame. **HYPOTHESIS:** this keeps the format that earns saves, Malayalam motion lessons at 15.7–18.1 saves per 1,000 reach, while fixing the opening.

**F3 Loop meme (8–15 s).** One joke, one line or none, a split frame or chart-as-character, and a last frame that matches the first. **VERIFIED basis:** loops of 7 s or less lifted replays 18.7% and reach 23.6% in Emplifi's data, and the biggest trading memes are 11–12 s.

**F4 Amma Asks (15–26 s).** A family member asks an innocent question. The trader's evasive answer exposes a bias. Mash names it in one sentence with one fix. **HYPOTHESIS:** the family-jargon joke ran at about 2x its channel's norm, and the theme is culturally specific to Kerala.

**F5 Same Chart, Two Traders (14–25 s).** Split screen: impulsive Shibu on the left, patient Mash on the right, the same illustrative chart, two decisions, two outcomes. **HYPOTHESIS:** "which one are you?" drives identity-based sends without a comment-bait ask.

### Duration and pacing

**Recommended duration by category (CREATIVE RECOMMENDATION, anchored on VERIFIED average watch of 7–12 s):**

| Category | Length | Payoff lands by |
|---|---|---|
| Loop memes | 8–15 s | 3–6 s |
| Pain/psychology skits | 18–30 s | 8–10 s |
| Story episodes (F1) | 25–38 s | 10 s; the full arc can run longer because the cold open already delivered the pain |
| Hybrid lessons (F2) | 20–30 s | 6–8 s |

The 30–60 s reach advantage in Socialinsider's data is small (5.6% vs 5.2% reach rate) ([Socialinsider](https://socialinsider.io/blog/instagram-reels-statistics/)). Payoff timing matters more than total length.

**Scene-by-scene pacing guideline (CREATIVE RECOMMENDATION):**

| Window | What must happen |
|---|---|
| 0.0–0.5 s | Frame 0 is already mid-emotion or mid-motion: a face reacting, price moving, a counter rising. The AI label tag is small in a corner. No title card, no episode number. |
| 0.3–1.8 s | First spoken words (≤7 words) carry the pain or the ₹ number. The same words appear as large on-screen text in the top third. |
| 1.8–5 s | Escalate. Show the stake: a second number, a reaction cut, or a time stamp. Change the shot every 1.5–3 s. |
| 5–10 s | The turn. Mash enters, or the chart insert shows why it happened. This is the payoff most viewers must see. |
| 10–22 s | One rule, shown visually on the canvas chart (a ring, a label, a stamp). One idea only. |
| Last 2–3 s | A callback punchline from the opening character plus a single follow promise on the end card. The final frame matches frame 0 so the loop is seamless. |

### Visual and cinematic style (CREATIVE RECOMMENDATION)

Aim for "phone-shot realism". Use handheld medium close-ups, natural window light or tubelight, muted saturation, light film grain and real clutter. A Kochi apartment has a red-oxide or tiled floor, a ceiling fan, mosquito-mesh grilles and a steel tumbler of chaya. A Sharjah shared flat has bunk beds and an AC unit. A chayakkada has glass snack jars and a wooden bench.

**HYPOTHESIS:** without these cues, models default to generic North-Indian imagery, and an over-polished look reads as AI ([Kapwing](https://kapwing.com/resources/best-ai-video-models-for-realistic-humans)).

All phone and trading screens are **our own generic dark UI rendered by the canvas pipeline** and composited in the edit. No broker UI or logo appears, no ticker, no price axis values. Give each series one colour mood: warm tungsten for Shibu at home, cool fluorescent for Faisal in the Gulf, and our existing #0D1117 dark board for Mash.

### Subtitles and typography

Keep the current approach that works:

- Malayalam-script karaoke subtitles, with English trading terms in yellow Latin script.
- Text placed in the safe zone above Instagram's bottom UI.

**VERIFIED basis:** older studies found captions add about 12% view time on Facebook and 7.3% views on YouTube ([3Play Media](https://www.3playmedia.com/blog/studies-find-captions-improve-engagement)).

Add a separate hook-text layer:

- One line of up to 7 words, about 2x subtitle size, for the first 2–3 s, then removed.
- Character name tags on first appearance in an episode ("ഷിബു · 27 · Kakkanad").

Test full subtitles against keyword-only labels as their own A/B variable later. Emplifi found text over speech cost 6% at 10 s ([Emplifi](https://emplifi.io/resources/facebook-reels-data/)).

### Music and sound design (CREATIVE RECOMMENDATION)

No measured reach lift from trending audio was found, so sound should serve the joke:

- room tone under every line (fan hum, traffic, pressure-cooker whistle, Gulf AC drone);
- a dry "thud" on SL hit;
- a ticking clock for expiry;
- a rising heartbeat for revenge trades;
- a short percussive sting on the punchline. A chenda or thavil-style hit gives Kerala flavour if it is licensed or original.

Keep the existing synthesized lo-fi bed for Mash's Board, ducked under speech. Never use film BGMs or ripped film dialogue. Recreate rhythms with original lines. If you use Instagram library audio via `audio_id`, keep it at low volume.

### Natural Malayalam dialogue guidelines

**VERIFIED gap:** our scripts use formal imperatives ("വെക്കൂ", "ചെയ്യൂ", "പറയൂ"), have zero first-person lines and zero colloquial address terms.

**CREATIVE RECOMMENDATION:**

- Write spoken central-Kerala Malayalam, understood statewide: "ആണ്" becomes "ആ", "ഇരിക്കുകയാണ്" becomes "ഇരിക്കുവാ", "ചെയ്യൂ" becomes "ചെയ്യ്/ചെയ്തോ".
- Keep sentences to 8 words or fewer, one idea per line, about 2 words per second.
- Use English for trading nouns and verbs exactly as traders say them: SL, breakout, entry, exit, premium, expiry, average, quantity.
- Give each character a verbal fingerprint. Shibu: "ഉറപ്പാ" ("sure thing"), "personal ആയിട്ട്" ("personally"). Mash: "മോനേ" ("son"), with dry understatement. Amma: innocent literal questions. Faisal: light Malabar touches such as "ഇക്കാക്ക്" (have a Kozhikode speaker check these).
- Use humour only at the character's own expense, never at the viewer's or a religion's. Treat Gulf workers with empathy.

Sarvam's documentation warns that romanised Malayalam degrades TTS quality, so **always write in Malayalam script** ([Sarvam](https://docs.sarvam.ai/api/api-guides-tutorials/models/bulbul)). Every script needs a native-speaker read-through before voicing.

### Caption, CTA and hashtag strategy

**VERIFIED:** Instagram caps posts at **5 hashtags** ([Social Media Today](https://www.socialmediatoday.com/news/instagram-implements-new-limits-on-hashtag-use/808309/)), and lists engagement bait as non-recommendable ([Instagram](https://creators.instagram.com/blog/recommendations-and-originality)).

**CREATIVE RECOMMENDATION.** Structure every caption the same way:

1. The Malayalam hook line.
2. One searchable English keyword line (for example "Stop loss hunting explained in Malayalam | trading psychology").
3. A two-line lesson summary.
4. One CTA.
5. The disclaimer.
6. Five hashtags.

Rotate CTAs by goal:

- **Follow promise:** "ഓരോ ആഴ്ചയും Shibu-വിന്റെ ഒരു trading mistake. Follow ചെയ്തോ." ("One of Shibu's trading mistakes every week. Follow along.")
- **Contextual send:** "ആ 'ഒരു trade കൂടി' friend-ന് അയച്ചു കൊടുക്ക്." ("Send this to your 'one more trade' friend.")
- **Save:** "അടുത്ത expiry-ക്ക് മുമ്പ് save ചെയ്ത് വെക്ക്." ("Save this before the next expiry.")

Use one CTA only, never "tag 3 friends" or "comment X". Suggested hashtag set, which needs search-volume checks: #stockmarketmalayalam #tradingmalayalam #tradingpsychology #optiontrading #malayalamreels.

**Standard disclaimer (caption):** "AI-generated fictional characters. Educational and entertainment only. Not investment advice, no tips. Not SEBI-registered. Charts are illustrative. SEBI study (FY26): about 88% of individual F&O traders made net losses."

Also set Instagram's "AI info" label on every Reel and the AI profile label, and state in the bio that the characters are AI ([TechCrunch](https://techcrunch.com/2026/12/02/instagram-cracks-down-on-undisclosed-realistic-ai-generated-content/)). India's February 2026 IT Rules amendment requires a "prominent visual or audio disclosure" on synthetic content ([Open](https://openthemagazine.com/politics/keralam-chief-minister-vd-satheesan-never-danced-can-indias-deepfake-laws-catch-up-with-ai)). Keep a small persistent "AI · fictional story" tag in frame.

## 7. Five production-ready screenplays for an original Malayali cast

### The production stack: voice first, picture second, chart from our own renderer

**VERIFIED constraints:**

- **No video model documents Malayalam speech or lip-sync.** Kling 3.0's native-audio languages are reported as English, Chinese, Japanese, Korean and Spanish. Seedance 2.0 lists Hindi but not Malayalam. Google's Gemini Omni Flash, which replaced the Veo 3.1 previews shut down on 22 October 2026, publishes no dialogue language list ([Google AI Studio docs](https://aistudio.google.com/docs/video); [ModelsLab](https://modelslab.com/blog/video-generation/kling-3-vs-seedance-2-sora-2-ai-video-api-comparison-2026)).
- **Three TTS vendors document Malayalam:**
  - ElevenLabs Eleven v3, v4 and v4 Turbo. Multilingual v2 and Flash v2.5 do *not* include Malayalam, so confirm which model the current "Alice" narrator runs on ([ElevenLabs](https://elevenlabs.io/docs/overview/models)).
  - Google Chirp 3 HD `ml-IN`, with 30 voices and IPA pronunciation overrides ([Google Cloud](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd)).
  - Sarvam Bulbul v3 and v4 Flash, which handle code-mixed text ([Sarvam](https://docs.sarvam.ai/api/api-guides-tutorials/models/bulbul)).
- **Lip-sync:** sync.so's sync-3 supports "95+ languages" at $0.13325/s, and lipsync-2-pro costs $0.08325/s ([sync.so pricing](https://sync.so/pricing)). Malayalam is not named, so its quality is a HYPOTHESIS to test.

**CREATIVE RECOMMENDATION: pipeline.**

1. **Native-speaker script review.**
2. **Voice blind test.** Run three engines (ElevenLabs v3/v4, Sarvam Bulbul v3, Chirp 3 HD) on three lines each, with at least 10 Malayali listeners. Pick one distinct voice per character. The most natural option is a consenting Malayali voice actor cloned in ElevenLabs v4.
3. **Voice generation.** Generate each line separately, with pause tags where a Kochi speaker would breathe.
4. **Character stills.** Generate from a locked character sheet. Seedream 5.0 Pro led one 26-model consistency test at 4.86/5 with up to 10 reference images ([tech-insider](https://tech-insider.org/consistent-ai-character-generator-test-2026/)). Midjourney Omni Reference and Nano Banana are alternatives.
5. **Silent image-to-video shots, 5 s or less.** Use Kling 3.0/4.0, Gemini Omni or Seedance, with ambient sound only.
6. **Lip-sync.** Apply it only to talking shots, with sync-3 or lipsync-2-pro.
7. **Chart and phone inserts from our canvas renderer.**
8. **Assembly.** Add subtitles, the hook-text layer, room tone and the AI tag.

**HYPOTHESIS: hide lip-sync drift.** Keep talking shots to 4 s or less and cover longer lines with reaction shots, over-the-shoulder phone inserts or canvas charts.

**Cost (HYPOTHESIS from the cited rates):** about $2.50–4 of lip-sync plus $1–3 of base clips per 30 s Reel, and 2–3x that with rerolls.

### How the existing motion-graphics pipeline keeps working (hybrid)

**CREATIVE RECOMMENDATION.** The canvas renderer does four jobs in the new format.

1. **Chart and phone-screen inserts inside every story episode.** It already draws sync-checked, ticker-free illustrative candles. Rendered at 1080×1920 and corner-pinned onto the AI phone, it replaces model-rendered screens, which come out garbled.
2. **Mash's Board (F2).** The current lesson films keep their body. Only the first 2 s are replaced with an AI character asking the question, and the reveal moves to second 6–8.
3. **Canvas-only loop memes (F3),** such as Trader vs Market with the chart as a character. These need no AI people and no AI label, because stylised graphics are exempt ([TechCrunch](https://techcrunch.com/2026/12/02/instagram-cracks-down-on-undisclosed-realistic-ai-generated-content/)).
4. **End cards, SEBI stat chips and carousels.**

The existing "Alice" narrator can become Mash's voice if listeners rate it as natural. That would keep continuity for current followers.

### Character bible

| Character | Role | Appearance and costume | Voice and verbal fingerprint |
|---|---|---|---|
| **ഷിബു (Shibu)**, 27 | Protagonist. Kakkanad IT-park support engineer who has bought options for a year. Commits one "sin" per episode. | Lean; wheatish-brown skin; short wavy black hair; thin moustache and light stubble. Faded maroon checked half-sleeve cotton shirt with a blank office ID lanyard (work). Grey T-shirt and lungi (home). Phone with a cracked screen guard. | Young male, quick, central-Kerala colloquial. Says "ഉറപ്പാ" ("sure thing") and "personal ആയിട്ട്" ("personally"). Optimistic, self-deprecating. |
| **മാഷ് (Mash)**, 62 | Mentor. Retired maths teacher and Shibu's neighbour. Disciplined, never boasts about profits. | Salt-and-pepper hair, neatly combed; thick black-frame spectacles; off-white mundu; light-blue half-sleeve shirt; steel tumbler of chaya. | Deep, slow, warm; dry understatement; calls Shibu "മോനേ" ("son"). Possibly the current narrator voice. |
| **അമ്മ (Amma)**, 55 | Shibu's mother. Trusts FD, gold and KSFE chitty. Asks innocent questions that expose him. | Cotton printed nightie with a thin towel over the shoulder at home; small gold chain and studs; hair in a low bun. | Gentle, literal, unknowingly lethal questions. |
| **ഫൈസൽ (Faisal)**, 34 | Gulf arc. Accounts assistant in Sharjah and Shibu's college friend. Trades on his phone before and at work. | Neat short beard; short hair; white formal shirt with a blank blue company tag; shared flat with bunk beds; company minibus. | Light Malabar touch (Kozhikode speaker to review); calls Shibu "അളിയാ" ("bro"). Earnest; treated with empathy. |

**Canonical character-sheet prompt (adapt per character):**

> "Photorealistic character reference sheet, three views (front, three-quarter, profile), same soft window light, neutral grey wall. [Character description from the table]. Natural skin texture with pores, slight asymmetry, no makeup look, no beautification. Original fictional character, must not resemble any real actor, politician or public figure. No text, no logos. 35mm lens look."

Feed the same 3–5 approved stills into every image and video call, and keep the description text identical across prompts.

**Compliance rules for every screenplay:**

- illustrative charts with no ticker, no price-axis values and no strikes;
- no named stocks or indices with levels;
- fictional rupee figures, shown mostly as losses;
- no profit promises;
- no broker UI or logo, and no real Telegram branding;
- persistent "AI · fictional story" tag;
- Instagram "AI info" label switched on;
- SEBI stat chips verified against the PDF.

### Screenplay 1: "Operator എന്നെ നോക്കി വെച്ചിരിക്കുവാ" (Shibu's Trade Diary, Ep 1)

**Concept:** Shibu blames the "operator" for hunting his stop-loss. Mash shows him that his SL sat exactly where everyone's SL sits, just under the obvious low. **Lesson:** put the SL where the trade idea is proven wrong, and cut quantity if it is far away. **Audience:** beginner to one-year option and intraday traders, aged 20–35, in Kerala and the Gulf. **Hook:** pain-in-progress plus a villain. **Length:** 28 s. **Format:** F1.

| Time | Shot and camera | Action and expression | Dialogue (Malayalam) | English gloss | On-screen text / SFX |
|---|---|---|---|---|---|
| 0.0–1.2 | ECU of Shibu's face lit by his phone at night; handheld; slow push-in | Eyes widen, jaw drops | ഷിബു: "ദാ… SL അടിച്ചു." | "There… SL hit." | Top text: "SL അടിച്ചു…"; dull thud at 0.6 s |
| 1.2–2.6 | Insert: phone screen (canvas composite). Price slices the red "YOUR SL" line, then rockets green. | — | ഷിബു (VO): "…എന്നിട്ട് ഇപ്പൊ പറക്കുന്നു!" | "…and now it's flying!" | Text: "…പിന്നെ price പറന്നു"; whoosh |
| 2.6–5.5 | MCU, Shibu to camera; slow dolly-in | Dead-serious face | "Operator എന്നെ personal ആയിട്ട് നോക്കി വെച്ചിരിക്കുവാ. ഉറപ്പാ." | "The operator has marked me personally. I'm sure." | — |
| 5.5–8.0 | Wide two-shot; Mash in the doorway with a steel tumbler | Amused, one eyebrow raised | മാഷ്: "Operator-ന് നിന്റെ പേര് പോലും അറിയില്ല, മോനേ." | "The operator doesn't even know your name, son." | Name tag: "മാഷ് · 62 · retired maths teacher" |
| 8.0–11.5 | Over-the-shoulder on Mash holding the phone; cut to canvas chart. Recent swing low ringed; a stack of SL markers just below it; Shibu's highlighted. | Calm | മാഷ് (VO): "നോക്ക്. നിന്റെ SL എവിടെയാ? Low-ന്റെ തൊട്ടു താഴെ. എല്ലാരും വെക്കുന്ന അതേ സ്ഥലം." | "Look. Where's your SL? Just under the low. The same spot everyone uses." | Label: "എല്ലാരുടെയും SL" ("everyone's SL"); corner: "Illustrative chart" |
| 11.5–15.0 | Canvas: a wick dips into the cluster, markers flip to "HIT", price reverses | — | മാഷ് (VO): "Price ആ കൂട്ടത്തിൽ ഒന്ന് തൊട്ടിട്ട് തിരിച്ചു പോകും." | "Price just touches that crowd and goes back." | Pop-pop-pop as markers fire |
| 15.0–19.0 | MCU Mash; slight handheld | Serious, warm | "SL വെക്കുന്നത് സൗകര്യം നോക്കിയല്ല. നിന്റെ idea തെറ്റിയെന്ന് chart പറയുന്നിടത്താ." | "You don't place an SL where it's convenient. You place it where the chart says your idea is wrong." | Text: "SL = idea തെറ്റുന്ന സ്ഥലം" ("SL = where the idea breaks") |
| 19.0–22.5 | Canvas: SL moves below the structure; the position-size bar shrinks | — | മാഷ് (VO): "SL ദൂരെയാണെങ്കിൽ, quantity കുറയ്ക്ക്." | "If the SL is far, cut the quantity." | Text: "Far SL → small quantity" |
| 22.5–26.0 | CU Shibu; one-beat pause, then a guilty grin to camera | Realisation, then sheepish | ഷിബു: "അപ്പൊ… operator അല്ല. ഞാനാ." | "So… it's not the operator. It's me." | Punchline sting |
| 26.0–28.0 | Freeze; Shibu's phone buzzes again; composition matches frame 0 | — | — | — | End card: "Ep 1 · Shibu's Trade Diary" / "ഓരോ ആഴ്ചയും Shibu-വിന്റെ ഒരു mistake → Follow" ("One Shibu mistake every week → Follow"); loop cut |

**Image prompts:**

- **IMG-1:** "Photorealistic vertical 9:16, phone-camera look. [Shibu sheet]. Night, small Kochi apartment, red-oxide floor, ceiling fan, mosquito-mesh window grille, tubelight off, face lit only by phone glow, eyes wide, mouth open in disbelief. Muted colours, fine grain, natural skin, no text, no logos."
- **IMG-2:** "[Mash sheet] standing in a wooden doorway of a Kerala house, holding a steel tumbler of tea, warm tungsten light behind, faint smile, one eyebrow raised. Same apartment as IMG-1."
- **IMG-3:** "Two-shot: Mash seated on a cane sofa holding a phone toward Shibu, who leans in; living room with ceiling fan; evening."

**Video prompts (image-to-video, silent, ambient only):**

- **VID-1 from IMG-1:** "Handheld extreme close-up, slow push-in over 1.2 s, his eyes widen and jaw drops, phone light flickers on his face, ceiling-fan shadow sweeps across the wall, no speech, no text."
- **VID-2:** "Medium close-up, Shibu speaks to camera with a dead-serious expression, natural blinks, slight head tilt, 3 s, mouth moving naturally" (for lip-sync).
- **VID-3 from IMG-2:** "Mash steps into the doorway and pauses, sips tea, amused look, 2.5 s."
- **VID-4:** "Mash talking to camera, calm, small hand gesture, 4 s" (lip-sync).
- **VID-5:** "Shibu close-up, blank stare turning into a sheepish grin toward camera, 3.5 s" (lip-sync).

**Voice and lip-sync:** Shibu is a young male voice and Mash a deep, older male voice. Generate the six lines separately. Lip-sync VID-2, VID-4 and VID-5 only. The 1.2–2.6 and 8–22.5 s segments run as VO over inserts, so no lip-sync is needed there.

**Music and SFX:** no music for 0–8 s, only room tone and the fan. The thud and whoosh land the hook. A soft lo-fi bed enters under Mash at 8 s. Marker pops at 11.5 s. A short percussive sting on "ഞാനാ" ("It's me").

**Editing:**

- First word at 0.3 s.
- Shots of 1.2–3.5 s.
- Hook text removed at 2.6 s.
- Karaoke subtitles throughout, with SL, operator and quantity in yellow.
- Persistent "AI · fictional story" corner tag.
- The final frame matches frame 0 so the cut back is seamless.

**Caption:**

> "SL അടിച്ചു, പിന്നെ price പറന്നു. Operator ആണോ? 🤔
> Stop loss hunting explained in Malayalam | trading psychology
> SL വെക്കേണ്ടത് idea തെറ്റുന്നിടത്ത്. ദൂരെയാണെങ്കിൽ quantity കുറയ്ക്ക്.
> ഓരോ ആഴ്ചയും Shibu-വിന്റെ ഒരു trading mistake. Follow ചെയ്തോ.
> [standard disclaimer]
> #stockmarketmalayalam #tradingmalayalam #tradingpsychology #optiontrading #malayalamreels"

Gloss: "SL hit, then price flew. Is it the operator? … Put the SL where the idea breaks; if it's far, cut quantity. One Shibu mistake every week. Follow along."

**Why it could perform (HYPOTHESIS):**

- It opens on our own best-sharing theme: the "SL hit, then flew" pain behind mt01 and bk01.
- The villain makes it comic, and the self-own punchline makes it sendable to "that friend".
- The lesson lands by 15 s, while the cold open delivers the stakes in 2.6 s.

### Screenplay 2: "Long-term ആണമ്മേ" (Shibu's Trade Diary, Ep 2)

**Concept:** Amma asks how the shares did today. Shibu's "it's long-term" hides an intraday profit that turned into a loss and then got converted into an "investment". **Lesson:** plan the exit before entry, for profit and for loss. Holding losers is a documented retail bias. **Audience:** all retail traders, plus family members (shareable to parents). **Hook:** family humour. **Length:** 26 s. **Format:** F4.

| Time | Shot and camera | Action and expression | Dialogue (Malayalam) | English gloss | On-screen text / SFX |
|---|---|---|---|---|---|
| 0.0–1.6 | MCU Amma in the kitchen doorway, ladle in hand, steam behind | Curious, eyebrows up | അമ്മ: "ഇന്ന് share-ൽ എന്തായി?" | "What happened in shares today?" | Top text: "അമ്മ: ഇന്ന് share-ൽ എന്തായി?" |
| 1.6–3.4 | MCU Shibu on the sofa, eyes on his phone, not looking up | Fake-casual | ഷിബു: "അത്… long-term ആണമ്മേ." | "It's… long-term, Amma." | Text: "Long-term ആണമ്മേ" |
| 3.4–4.4 | CU Amma; the ladle stops mid-air | Narrowed eyes | — | — | One ladle clink, then silence |
| 4.4–7.5 | Flashback, desaturated: office desk, lanyard; phone insert shows a canvas P&L chip at "+₹3,200" | Grinning | ഷിബു (whisper): "ഇത്തിരി കൂടി പോട്ടെ. Target അടുത്താ." | "Let it run a bit. Target's close." | Stamp: "രാവിലെ 9:40" ("9:40 am") |
| 7.5–10.5 | Same desk; the chip flips to "−₹1,800" | Smile fades | "സാരമില്ല. ഇപ്പൊ തിരിച്ചു വരും." | "No problem. It'll come back now." | Stamp: "11:30"; low heartbeat |
| 10.5–13.5 | Insert: thumb taps "Convert to delivery" on our generic UI; chip at "−₹4,100" | Jaw tight | "Intraday ആയിരുന്നു… ഇനി ഇത് investment ആണ്." | "It was intraday… now it's an investment." | Stamp: "3:20" |
| 13.5–16.5 | Back to the living room; Amma sits beside him | Deadpan innocent | അമ്മ: "Long-term എന്ന് പറഞ്ഞാൽ എത്ര കാലം?" | "How long is long-term?" | — |
| 16.5–18.5 | CU Shibu | Caught | ഷിബു: "അത്… തിരിച്ചു വരുന്നത് വരെ." | "Till… it comes back." | Punchline sting |
| 18.5–23.5 | Mash at the window grill outside, tea in hand; cut to canvas card | Dry | മാഷ്: "Profit-ൽ plan ഇല്ല. Loss-ൽ hope മാത്രം. നഷ്ടം കെട്ടിപ്പിടിച്ചിരിക്കുന്നതിന് research-ൽ ഒരു പേരുണ്ട്: disposition effect." | "In profit, no plan. In loss, only hope. Research has a name for hugging losses: the disposition effect." | Text: "Disposition effect" |
| 23.5–26.0 | Canvas end card | — | മാഷ് (VO): "Entry-ക്ക് മുമ്പേ exit തീരുമാനിക്ക്." | "Decide the exit before the entry." | "Exit plan: profit-നും loss-നും" ("for profit and for loss") / "Ep 2"; cut back to Amma's question |

**Costume and setting:** Amma in a printed nightie with a towel over her shoulder. Shibu in a grey T-shirt and lungi at home and the maroon checked shirt in the flashback. Kerala kitchen with a steel vessel rack. Desaturated cool office for the flashback.

**Image prompts:**

- "[Amma sheet] in a Kerala kitchen doorway holding a steel ladle, steam from a pot behind, afternoon window light, curious raised eyebrows, 9:16 photoreal, muted, grain, no text."
- "[Shibu sheet] slouched on a cane sofa in a lungi and grey T-shirt, eyes fixed on phone, avoiding eye contact."
- "[Shibu sheet] at an open-plan IT office desk, blue-white fluorescent light, lanyard, grinning at phone, desaturated."

**Video prompts:**

- "Amma speaks a short question toward off-screen right, ladle raised, 1.6 s" (lip-sync).
- "Shibu answers without looking up, small shrug, 1.8 s" (lip-sync).
- "Amma's eyes narrow slowly, ladle freezes, 1 s, silent."
- "Office: Shibu's grin fades into worry while staring at phone, 3 s, ambient office hum."
- "Amma sits down beside Shibu and asks calmly, 3 s" (lip-sync).
- "Mash at an outdoor window grill sipping tea, speaks dryly toward the window, 4 s" (lip-sync).

**Voice and lip-sync:** Amma needs an older female voice; test whether ElevenLabs voice design or Sarvam gives a natural mother's register. Five talking shots are lip-synced. The flashback whispers can be VO over the phone inserts.

**Music and SFX:** silence and a single ladle clink for the comic beat. A muted office hum in the flashback. A heartbeat under "11:30". A light sting on "തിരിച്ചു വരുന്നത് വരെ" ("till it comes back").

**Editing:**

- Time stamps as large serif chips.
- Flashback in a cooler, desaturated grade.
- Hard cut back to the warm living room.
- P&L chips are canvas-rendered, fictional and labelled "illustrative".

**Caption:**

> "'ഇന്ന് share-ൽ എന്തായി?' 'Long-term ആണമ്മേ.' 😅
> Why traders hold losing trades | disposition effect in Malayalam
> Exit plan entry-ക്ക് മുമ്പേ: profit-നും loss-നും.
> വീട്ടിൽ ആരോടെങ്കിലും ഇങ്ങനെ പറഞ്ഞിട്ടുണ്ടോ? ഈ video അവർക്ക് അയച്ചോ.
> [disclaimer] [5 hashtags]"

Gloss of the CTA: "Ever said this to someone at home? Send them this."

**Why it could perform (HYPOTHESIS):**

- The disposition effect is the most documented Indian retail bias (ISB).
- The family-jargon joke format ran at about 2x its channel's norm.
- "Hiding losses at home" is culturally specific and taggable. The first line works even for non-traders.

### Screenplay 3: "Clock ആണ് വില്ലൻ" (Shibu's Trade Diary, Ep 3, expiry day)

**Concept:** On expiry morning Shibu buys a "cheap" ₹20 option. A ticking wall clock follows it to ₹0.05. Mash reframes the villain as time, not the market. **Lesson:** an option buyer needs a move *within* the time left, and on expiry day that is hours. **Audience:** option buyers, especially under-30s. **Hook:** a ₹ swing plus a clock. **Length:** 30 s. **Format:** F1 thriller grade.

| Time | Shot and camera | Action and expression | Dialogue (Malayalam) | English gloss | On-screen text / SFX |
|---|---|---|---|---|---|
| 0.0–1.5 | ECU of a wall clock at 9:20, second hand ticking; rack focus to Shibu behind it with his phone | — | ഷിബു (VO): "₹20-ന്റെ option. Cheap അല്ലേ?" | "A ₹20 option. Cheap, right?" | Top text: "Expiry day · 9:20"; loud tick |
| 1.5–3.5 | MCU Shibu taps BUY on the generic UI insert | Excited grin | "ചെറിയൊരു move മതി. Double." | "Just a small move. Double." | Tap click |
| 3.5–6.5 | Match cut to the clock at 10:45; phone chip "₹14" | Slight frown | "സാരമില്ല. ഉച്ചയ്ക്ക് move വരും." | "Fine. The move comes after lunch." | Tick |
| 6.5–9.0 | Clock 1:50. Shibu at lunch, rice on a steel plate untouched, phone propped against the tumbler showing "₹3.10" | Not eating, staring | — | — | Heartbeat begins |
| 9.0–11.0 | Clock 3:15; phone "₹0.05"; extreme CU of his eye | Blank | ഷിബു (whisper): "അഞ്ച് പൈസ." | "Five paise." | Text: "₹20 → ₹0.05"; ticking stops, silence |
| 11.0–15.0 | Porch at dusk; Mash on a plastic chair with a small radio; Shibu slumped on the step | Mash calm | മാഷ്: "Market നിന്നെ തോൽപ്പിച്ചില്ല. Clock ആണ് തോൽപ്പിച്ചത്." | "The market didn't beat you. The clock did." | — |
| 15.0–21.0 | Canvas: premium drawn as an ice block melting while a clock hand sweeps; "time value" label | — | മാഷ് (VO): "Option buyer-ന് move മാത്രം പോരാ. സമയത്തിനുള്ളിൽ move വേണം. Expiry day-യിൽ ആ സമയം കുറച്ച് മണിക്കൂർ മാത്രം." | "An option buyer needs a move inside the time. On expiry day that time is a few hours." | Text: "Time decay (theta)"; chip: "SEBI FY26: options = 92% of F&O losses" (verify PDF) |
| 21.0–24.5 | Two-shot | Shibu puzzled; Mash wry | ഷിബു: "അപ്പൊ cheap option…?" / മാഷ്: "Cheap അല്ല. Show തീരാറായ സിനിമയുടെ discount ticket ആണ്." | "So the cheap option…?" / "It's not cheap. It's a discount ticket to a film that's nearly over." | — |
| 24.5–27.5 | CU Mash | Steady | "വാങ്ങുന്നതിന് മുമ്പ് ചോദിക്ക്: എത്ര സമയം ബാക്കിയുണ്ട്?" | "Before you buy, ask: how much time is left?" | Text: "Ask: എത്ര സമയം ബാക്കി?" |
| 27.5–30.0 | Clock snaps back to 9:20; Shibu reaches for his phone, freezes, looks at camera | Caught | — | — | End card "Ep 3"; loop to frame 0 |

**Image prompts:**

- "Vintage round wall clock on a pale green Kerala wall, hands at 9:20, shallow depth of field, [Shibu sheet] out of focus behind with phone, morning light."
- "[Shibu sheet] at a small dining table, steel plate of rice and curry untouched, phone propped against a steel tumbler, afternoon heat haze, sweat on brow."
- "[Mash sheet] on a red plastic chair on a tiled Kerala porch at dusk, small transistor radio, [Shibu sheet] slumped on the step below, warm-cool dusk light."

**Video prompts:**

- "Macro of clock second hand ticking, rack focus to man behind, 1.5 s."
- "Shibu grins and taps phone screen, 2 s" (lip-sync).
- "Shibu stares at phone, food untouched, fan moving his hair slightly, 2.5 s, silent."
- "Extreme close-up of an eye, pupil reflects a phone glow, 2 s."
- "Mash speaks calmly, hand resting on radio, 4 s" (lip-sync).
- "Two-shot exchange, 3.5 s" (lip-sync on both).

**Voice and lip-sync:** as in Ep 1. "അഞ്ച് പൈസ" ("five paise") is a whisper laid over the eye ECU with no lip-sync.

**Music and SFX:** a ticking clock as the score. A heartbeat from 6.5 s. Hard silence at 11 s. A low warm pad under Mash. A sting on "discount ticket". Do not use film music.

**Editing:** match-cuts on the clock face carry the time jumps. The grade warms with each jump, then cools at dusk. Premium numbers are fictional and canvas-rendered, with no strike or underlying named. Show the SEBI chip only after the figure has been checked against the PDF.

**Caption:**

> "രാവിലെ ₹20. വൈകുന്നേരം ₹0.05. ⏰
> Option time decay (theta) explained in Malayalam | expiry day
> Option buyer-ന് move-നൊപ്പം സമയവും വേണം.
> അടുത്ത expiry-ക്ക് മുമ്പ് save ചെയ്ത് വെക്ക്.
> [disclaimer incl. SEBI stat] [5 hashtags]"

Gloss: "₹20 in the morning, ₹0.05 by evening… An option buyer needs time as well as a move. Save this before the next expiry."

**Why it could perform (HYPOTHESIS):**

- Expiry day carries 59% of index-option turnover (FY26), so the theme recurs every week.
- The rupee swing is the hook, and the "discount ticket" line is a quotable metaphor.
- The clock gives a strong visual loop.

Post on the weekly index-expiry day. That was reported as Tuesday after NSE's 2025 change; verify the current schedule.

### Screenplay 4: "ഒരു trade കൂടി" (Shibu's Trade Diary, Ep 4, revenge trading)

**Concept:** After one loss, Shibu doubles size four times to "win it back". Mash separates the loss the market gave from the losses Shibu took himself. **Lesson:** write a daily loss limit before the open, and close the app when it is hit. **Audience:** active intraday and option traders. **Hook:** emotional and relatable. **Length:** 32 s. **Format:** F1, escalating-tension grade.

| Time | Shot and camera | Action and expression | Dialogue (Malayalam) | English gloss | On-screen text / SFX |
|---|---|---|---|---|---|
| 0.0–1.8 | CU Shibu at his WFH desk, face lit by phone; slight Dutch tilt | Jaw set | "ഒരു trade കൂടി. Loss തിരിച്ചു പിടിച്ചിട്ട് നിർത്താം." | "One more trade. I'll stop once I win the loss back." | Top text: "ഒരു trade കൂടി."; low bass pulse |
| 1.8–4.5 | Insert canvas counter "Trade 2 · Qty ×2"; thumb tap | — | "ഇത്തവണ ഉറപ്പാ." | "This time for sure." | Click; red P&L chip grows |
| 4.5–7.0 | Faster cut: "Trade 3 · Qty ×4"; Shibu loosens his collar; fan; sweat | Anxious | "ഇത് last." | "This is the last." | Pulse speeds up |
| 7.0–9.5 | "Trade 4 · Qty ×8"; trembling hand; grade turns redder | Panic | — | — | Text: "Plan-ൽ ഉണ്ടായിരുന്നത്: 1 trade" ("The plan had: 1 trade") |
| 9.5–12.0 | Wide: phone face-down on the desk; only the fan moves | Hollow | ഷിബു (whisper): "ഒരു trade കൂടി…" | "One more trade…" | Music cuts to silence |
| 12.0–13.5 | A hand lands on his shoulder; tilt up to Mash | Firm | മാഷ്: "നിർത്ത്." | "Stop." | — |
| 13.5–19.5 | Canvas: four loss bars (1 small, 2–4 growing) with a grey "charges" slice on each | — | മാഷ് (VO): "ആദ്യത്തെ loss market തന്നതാ. ബാക്കി മൂന്നും നീ തന്നെ എടുത്തതാ." | "The first loss, the market gave you. The other three, you took yourself." | Text: "Loss 1: market · Loss 2–4: ഞാൻ" ("me"); chip: "SEBI FY26: costs = 35% of loss-makers' gross losses" (verify) |
| 19.5–25.0 | MCU Mash | Steady | "Market തുറക്കുന്നതിന് മുമ്പ് ഒരു daily loss limit എഴുതി വെക്ക്. അത് തൊട്ടാൽ, app close." | "Before the market opens, write a daily loss limit. Touch it, and close the app." | Text: "Daily loss limit → app close" |
| 25.0–29.0 | Insert: Shibu writes on a sticky note "ഇന്നത്തെ max loss: ₹____ → STOP" and sticks it on the back of his phone | Calm resolve | ഷിബു: "ശരി, മാഷേ." | "Okay, Mash." | Soft resolving chord |
| 29.0–32.0 | Return to the phone-lit face (matches frame 0) | — | — | — | End card "Ep 4" / "നിന്റെ limit എത്ര? Save ചെയ്ത് വെക്ക്." ("What's your limit? Save this."); loop |

**Image prompts:**

- "[Shibu sheet] at a cramped work-from-home desk in a Kochi flat, laptop closed, phone in hand, Dutch angle, daylight fading through curtains, sweat on temple, collar loosened."
- "[Mash sheet] standing behind Shibu with a hand on his shoulder, firm expression."
- "Close-up of a yellow sticky note with blank handwriting area on the back of a phone" (handwriting added in edit).

**Video prompts:**

- "Shibu mutters to himself while staring at phone, jaw tight, 1.8 s" (lip-sync).
- "Rapid thumb taps on a phone screen, macro, 1 s" (screen replaced with canvas).
- "Shibu pulls at his shirt collar, fan blowing, 2.5 s, silent."
- "Phone placed face-down on desk, camera static, fan shadow moves, 2.5 s."
- "Hand lands on his shoulder, camera tilts up to Mash, 1.5 s."
- "Mash speaks firmly but kindly, 5 s" (lip-sync; split into two shots of 2.5 s or less to limit drift).

**Voice and lip-sync:** Shibu's lines get faster with each trade. Generate them at increasing pace settings rather than editing speed. Mash's "നിർത്ത്" ("Stop") should be short and low.

**Music and SFX:** a bass pulse that accelerates with each trade, clicks, and the fan. A hard cut to silence at 9.5 s. A single resolving chord when the sticky note goes on.

**Editing:** shot length shrinks from 2.7 s to 2.5 s to 2.5 s to create urgency. The grade shifts toward red with each trade and returns to neutral at "നിർത്ത്". Every P&L figure is fictional.

**Caption:**

> "'ഒരു trade കൂടി.' എല്ലാ account-ഉം ഇങ്ങനെയാ കാലിയാകുന്നത്.
> Revenge trading explained in Malayalam | daily loss limit
> ആദ്യത്തെ loss market തരും. ബാക്കി നമ്മൾ എടുക്കുന്നതാ.
> ആ 'ഒരു trade കൂടി' friend-ന് അയച്ചു കൊടുക്ക്.
> [disclaimer] [5 hashtags]"

Gloss: "'One more trade.' This is how every account empties… The market gives the first loss; the rest we take. Send this to your 'one more trade' friend."

**Why it could perform (HYPOTHESIS):**

- Revenge trading is a warning people send out of care.
- The escalating counter is a visual hook that needs no jargon.
- The "market gave one, you took three" line is a shareable reframe.

### Screenplay 5: "Sure Shot" (Faisal · Sharjah, Ep 1, Gulf + tips + fake breakout)

**Concept:** In a Sharjah company minibus at 7:48 am, Faisal gets a "SURE SHOT BREAKOUT, 100% ACCURACY" message in a fictional tips group. He buys before the candle closes. The breakout fails, and the group then pitches a ₹4,999 "VIP". Mash, on a video call via Shibu, names both mistakes. **Lesson:** a breakout is a close, not a wick, and "sure" does not exist in markets. **Audience:** Gulf Malayalis and family members in Kerala. **Hook:** emotional (a month's salary) or scam curiosity. **Length:** 38 s. **Format:** F1, cool fluorescent grade.

| Time | Shot and camera | Action and expression | Dialogue (Malayalam) | English gloss | On-screen text / SFX |
|---|---|---|---|---|---|
| 0.0–1.5 | ECU of a phone lock screen with an unbranded group notification: "🔥 SURE SHOT BREAKOUT. 100% ACCURACY. BUY NOW" | — | ഫൈസൽ (VO): "'Sure shot' ആണെന്ന്." | "It says 'sure shot'." | Ping; text: "7:48 AM · Sharjah"; group name "Rocket Calls (fictional)" |
| 1.5–4.0 | MCU Faisal at the minibus window seat, morning sun, co-workers dozing | Hopeful | "ഈ മാസത്തെ salary-ടെ പകുതി ഇട്ടാലോ?" | "What if I put in half this month's salary?" | Bus engine hum |
| 4.0–6.5 | Insert canvas chart: price pokes above the range line; his thumb buys mid-candle | Eager | "Breakout ആയി! കേറി." | "It broke out! I'm in." | Small text: "Candle close ആയിട്ടില്ല" ("candle hasn't closed") |
| 6.5–9.5 | Canvas: the candle closes with a long upper wick back inside the range; the next candles fall | — | — | — | Deflating whoosh; text: "Fake breakout" |
| 9.5–12.5 | MCU Faisal at his office cubicle; a colleague passes; he hides the phone under the desk | Forced smile → dread | — | — | Text: "8:30 AM"; AC drone |
| 12.5–15.5 | Phone insert: new group message "Market manipulated 😡 Join VIP ₹4,999 for 100% accurate calls" | Flat | ഫൈസൽ: "VIP-ക്ക് ₹4,999." | "₹4,999 for VIP." | Sting |
| 15.5–18.5 | Split screen: Faisal whispering in the office pantry / Shibu in Kochi | Defeated | ഫൈസൽ: "അളിയാ, ഒരു മാസത്തെ പണി… 20 മിനിറ്റ്." | "Bro, a month's work… twenty minutes." | — |
| 18.5–21.0 | Shibu's side: Mash leans into frame | Concerned | മാഷ്: "Phone ഇങ്ങ് താ." | "Give me the phone." | — |
| 21.0–27.0 | Canvas: same chart with overlay "Wick മാത്രം = breakout അല്ല" ("only a wick ≠ breakout") and "Close മുകളിൽ" ("close above") | — | മാഷ് (VO): "ആദ്യത്തെ തെറ്റ്: candle close ആകുന്നതിന് മുമ്പ് ചാടി. Breakout എന്നാൽ ഒരു wick അല്ല, ഒരു close ആണ്." | "First mistake: you jumped before the candle closed. A breakout is a close, not a wick." | — |
| 27.0–32.0 | Mash MCU in the split screen | Gentle, firm | "രണ്ടാമത്തെ തെറ്റ്: '100% accuracy' എന്ന് പറഞ്ഞവനെ വിശ്വസിച്ചത്. Market-ൽ 'sure' എന്നൊരു വാക്കില്ല." | "Second mistake: trusting someone who said '100% accuracy'. The market has no word called 'sure'." | Text: "'Sure shot' = red flag 🚩" |
| 32.0–35.5 | CU Faisal taps "Leave group" | Small exhale, half-smile | ഫൈസൽ: "Group-ൽ നിന്ന് ഇറങ്ങി. ഇന്നത്തെ ആദ്യത്തെ നല്ല trade." | "Left the group. Today's first good trade." | Punchline sting |
| 35.5–38.0 | End card; loops to the notification ping | — | — | — | "Faisal · Sharjah · Ep 1" / "Family group-ൽ ഇത് ഒന്ന് അയച്ചേക്ക്." ("Send this to the family group.") |

**Costume and setting:** Faisal wears a white formal shirt with a blank blue company tag. The minibus has tinted windows and dozing co-workers in work uniforms. The office cubicle has cool fluorescent light. The pantry has a microwave and a water cooler. Keep all screens unbranded.

**Image prompts:**

- "[Faisal sheet] in the window seat of a white company minibus in Sharjah at early morning, sun through tinted glass, sleeping co-workers in work uniforms behind, holding phone, hopeful expression, 9:16, photoreal, muted, grain."
- "[Faisal sheet] in a grey office cubicle, fluorescent light, hiding phone under desk as a colleague walks past blurred."
- "[Faisal sheet] in a small office pantry, holding phone at face height for a video call, whispering, worried."

**Video prompts:**

- "Faisal looks at phone and murmurs, sun flicker through window, 2.5 s" (lip-sync).
- "Phone slides under desk, colleague passes in soft focus, 3 s, silent."
- "Pantry video call, Faisal whispers, glances at door, 3 s" (lip-sync).
- "Mash leans into frame from the right holding out his hand, 2.5 s" (lip-sync).
- "Faisal taps phone, exhales, half-smile, 3.5 s" (lip-sync).

**Voice and lip-sync:** Faisal's voice is a 30s male with a light Malabar touch. If no TTS voice sounds right, use a consenting Kozhikode voice actor as the cloning source. Video-call shots are framed small, which hides lip-sync imperfections.

**Music and SFX:** notification pings, the bus engine, office AC drone, and a deflating whoosh on the fake breakout. A warm acoustic pad under Mash. A sting on "ആദ്യത്തെ നല്ല trade" ("first good trade").

**Editing:** the split-screen video call runs as two 9:16 halves stacked vertically. Add a canvas "Fake breakout" stamp. The tips group is clearly fictional and generic, with no real Telegram, WhatsApp or broker UI.

**Caption:**

> "Sharjah-യിൽ ഒരു മാസം പണിയെടുത്തത്. 20 മിനിറ്റിൽ പോയി.
> Fake breakout and 'sure shot' tips explained in Malayalam
> Breakout = candle close. 'Sure shot / 100% accuracy' = red flag.
> Kerala Police-ഉം ഇത്തരം 'trading training' groups-നെ കുറിച്ച് മുന്നറിയിപ്പ് നൽകിയിട്ടുണ്ട്.
> Family group-ൽ ഇത് ഒന്ന് അയച്ചേക്ക്.
> [disclaimer] [5 hashtags]"

Gloss: "A month's work in Sharjah, gone in 20 minutes… Kerala Police have also warned about such 'trading training' groups. Send this to the family group."

**Why it could perform (HYPOTHESIS):**

- It joins three verified Kerala realities: remittance scale, live scam warnings and a ₹10.27 lakh fake-app loss this month.
- It invites protective sharing into family WhatsApp groups.
- It positions the account as the anti-tips voice in a niche full of tips.

## 8. Testing hooks in families, because single Reels are noise at 169 followers

### Three alternative hooks per screenplay (CREATIVE RECOMMENDATION)

Each variant replaces only the first 0–3 s: first line, first frame and hook text. The body stays identical. All lines need native review.

| Concept | Curiosity | Emotional / relatable | Humour / unexpected |
|---|---|---|---|
| 1 SL hunting | "എല്ലാരുടെയും SL ഒരേ സ്ഥലത്താ. എവിടെയാണെന്ന് അറിയാമോ?" ("Everyone's SL is in the same place. Know where?") | "SL അടിച്ചു. പിന്നെ price പറന്നു. നിനക്കും പറ്റിയിട്ടുണ്ടോ?" ("SL hit. Then price flew. Happened to you too?") | "Operator എന്നെ personal ആയിട്ട് target ചെയ്യുവാ." ("The operator is targeting me personally.") |
| 2 Profit → loss | "₹3,200 profit എങ്ങനെ ₹4,100 loss ആയി? മൂന്ന് തീരുമാനങ്ങൾ." ("How did ₹3,200 profit become a ₹4,100 loss? Three decisions.") | "Profit-ൽ ആയിരുന്നു. Exit അടിച്ചില്ല. ഇന്ന് ഉറക്കമില്ല." ("I was in profit. Didn't exit. No sleep tonight.") | "അമ്മ: 'ഇന്ന് share-ൽ എന്തായി?' ഞാൻ: 'Long-term ആണമ്മേ.'" ("Amma: 'How were shares today?' Me: 'It's long-term, Amma.'") |
| 3 Expiry | "Expiry day-യിൽ option-ന്റെ ഏറ്റവും വലിയ ശത്രു ആരാ? Market അല്ല." ("Who is an option's biggest enemy on expiry day? Not the market.") | "രാവിലെ ₹20. വൈകുന്നേരം ₹0.05. ഒറ്റ ദിവസം." ("₹20 in the morning. ₹0.05 by evening. One day.") | "Cheap option വാങ്ങി. Lottery-യെക്കാൾ വേഗം result വന്നു." ("Bought a cheap option. The result came faster than a lottery's.") |
| 4 Revenge | "Account കാലിയാക്കുന്നത് ആദ്യത്തെ loss അല്ല. പിന്നെ എന്താ?" ("It's not the first loss that empties the account. So what is?") | "ഒരു trade കൂടി. തിരിച്ചു പിടിച്ചിട്ട് നിർത്താം." ("One more trade. I'll stop once I win it back.") | "Trade 1: plan. Trade 2: hope. Trade 3: പ്രാർത്ഥന." ("Trade 1: plan. Trade 2: hope. Trade 3: prayer.") |
| 5 Sure shot | "'100% accuracy' groups പൈസ ഉണ്ടാക്കുന്നത് എങ്ങനെയാ? നിന്റെ trade-ൽ നിന്നല്ല." ("How do '100% accuracy' groups make money? Not from your trade.") | "Sharjah-യിൽ ഒരു മാസത്തെ പണി. 20 മിനിറ്റിൽ പോയി." ("A month's work in Sharjah. Gone in 20 minutes.") | "Telegram: 'Sure shot! 100%!' Market: 'എന്നോട് ആരും പറഞ്ഞില്ലല്ലോ.'" ("Telegram: 'Sure shot! 100%!' Market: 'Nobody told me.'") |

### What the API can and cannot measure

**VERIFIED** against Meta's Media Insights reference ([Meta](https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights)) and our own API errors:

| Metric | Available for Reels via API? | How to measure it |
|---|---|---|
| 3-second retention | Yes: `reels_skip_rate` ("estimated, in development") | 3 s hold = 100% − skip rate |
| Average watch time | Yes: `ig_reels_avg_watch_time`; also `ig_reels_video_view_total_time` | Compare in seconds and as % of length |
| Completion rate | **No** | Proxy: avg watch ÷ duration; the true end-point is only on the in-app retention graph (log it by hand) |
| Repeat views | **No** (`replays` was rejected by our API call) | Proxy (HYPOTHESIS): views ÷ reach. Our Malayalam Reels sit around 1.15–1.25 (snr 2,238/1,910 = 1.17), so watch whether loops push this up |
| Shares | Yes: `shares` | Shares per 1,000 reach (baseline 4.3–6.2 lessons; 14.6 mt01) |
| Saves | Yes: `saved` | Saves per 1,000 reach (baseline 15.7–18.1) |
| Engagement rate | Derived | (likes + comments + shares + saves) ÷ reach |
| Follower conversion | **No** (`follows` and `profile_visits` unsupported for Reels) | Account-level `follows_and_unfollows` per day, plus in-app per-Reel "Follows" logged by hand. Keep to 2 posts a day or fewer so daily follows can be attributed |
| Retention curve | **No** | In-app only |

### Trial Reels and sample size

**VERIFIED / CONFLICTING.** Trial Reels show a Reel to non-followers first and can be published through the API using `trial_params`, with `graduation_strategy` set to `MANUAL` or `SS_PERFORMANCE` ([Meta docs](https://developers.facebook.com/docs/instagram-platform/content-publishing/)). Eligibility is reported as **200 followers** ([superprofile](https://superprofile.bio/guides/instagram-trial-reels)) or **1,000+ followers** ([Social Samosa](https://www.socialsamosa.com/news-2/instagram-introduces-wider-access-trial-reels-9493132)). The account has 169, so make one test publish to find out.

**If Trial Reels work (HYPOTHESIS protocol):**

1. Publish the three hook variants of one concept as trials on the same day, spaced 2–3 hours apart in the evening daypart.
2. Pull skip rate, average watch, views, reach, shares and saves at 24 h and 72 h.
3. Pick the winner on lowest skip rate, with average watch as the tiebreak and shares per reach as the second tiebreak.
4. Graduate the winner and delete the losers.

**If they do not:** do **not** publicly repost the same body three times. Instagram detects duplicates by audio and visual matching, so this risks originality problems ([Instagram](https://creators.instagram.com/blog/recommendations-and-originality)). Run a **hook-family rotation** instead. Assign every new Reel one family (curiosity, emotional or humour) in strict rotation, then compare family medians over four weeks.

**Sample-size guidance (HYPOTHESIS, standard two-proportion formula, 80% power, α = 0.05, 65% baseline skip):**

| Skip-rate difference to detect | Initial views needed per variant | What that means here |
|---|---|---|
| 10 points | about **380** | Detectable in one test, since our Reels reach 300–2,200 |
| 5 points | about **1,500** | Needs 2–4 pooled tests per family |

Shares and follows are too rare for single-test conclusions; at about 5 shares per 1,000 reach, they need thousands of reach per family. Call a hook family the winner only if it wins at least 3 of 4 pairings **and** its pooled skip rate is at least 5 points lower. Log everything in a sheet: date, slot, family, duration, skip, average watch, average watch %, views ÷ reach, shares/1k, saves/1k, follows that day, and the in-app retention drop point.

**Success targets (CREATIVE RECOMMENDATION, measured against VERIFIED baselines):**

| Metric | Current median | Target after 30 days |
|---|---|---|
| Skip rate | about 71% | **60% or lower** |
| Average watch % | about 22% | **40% or higher** on story Reels |
| Shares per 1,000 reach | about 5 | **10 or more** |
| Saves per 1,000 reach | 15–18 | Hold at **15 or more** |
| Daily follows | 6–8 | **15 or more** a day, sustained |

### 30-day content and testing plan (14 Dec 2026 – 12 Jan 2027)

**Rules:**

- At most two posts a day, at 18:00 and 21:00 IST, and mostly one.
- Each AI episode is produced 3–5 days ahead.
- Re-hooked queue films fill the gaps.
- Every row's hook family is logged.
- Expiry-day posts assume a Tuesday expiry, which must be verified.
- 25 December is a market holiday in India.

| Date | 18:00 IST | 21:00 IST | Test / production note |
|---|---|---|---|
| Sat 12 – Sun 13 Dec | — | — | Pre-production: character sheets for 4 characters; voice blind test (3 engines × 3 lines, 10+ Malayali listeners); native script review of Eps 1–5 |
| Mon 14 | bk01 (existing pain hook) | — | Attempt one `trial_params` publish to check eligibility |
| Tue 15 | in07 re-hooked (decision family) | F3 #16 Expectation vs reality loop (canvas) | Start hook-family log |
| Wed 16 | lb01 re-hooked (emotional family) | — | — |
| Thu 17 | **Shibu Ep 1 "Operator"** | — | If trials work: run all three hooks as trials; otherwise post the emotional variant |
| Fri 18 | in08 re-hooked (curiosity family) | F3 #6 Trader vs Market loop | — |
| Sat 19 | F2 #17 "10-ൽ 9" ("9 in 10") Mash's Board | — | SEBI figures checked against the PDF |
| Sun 20 | **Shibu Ep 2 "Long-term ആണമ്മേ"** | — | Humour family; family-viewing day |
| Mon 21 | lb02 re-hooked | F5 #7 Beginner vs "experienced" | — |
| Tue 22 | **Shibu Ep 3 "Clock ആണ് വില്ലൻ"** (expiry day, verify) | — | Curiosity family |
| Wed 23 | in09 re-hooked | F3 #11 Camera off, chart on (Faisal) | — |
| Thu 24 | **Faisal Ep 1 "Sure Shot"** | — | Thursday evening suits the Gulf weekend; emotional family |
| Fri 25 | F4 #10 Chitty vs option (Amma) | — | Market holiday; family theme |
| Sat 26 | F2 #12 "Wait for the close" Mash's Board | — | — |
| Sun 27 | — | — | **Review 1:** family medians, in-app retention drop points, daily follows |
| Mon 28 | **Shibu Ep 4 "ഒരു trade കൂടി"** | lb03 re-hooked | — |
| Tue 29 | F2 #14 "14 trades a day" (expiry day, verify) | — | — |
| Wed 30 | #13 Chasing the top (F1 short) | in10 re-hooked | — |
| Thu 31 | #18 Faisal "Salary വന്നോ?" ("Has the salary come?") | — | — |
| Fri 1 Jan | F3 #20 "2027 resolution: SL വെക്കും" | — | Topical loop |
| Sat 2 | #19 Shibu's journal (save magnet) | — | — |
| Sun 3 | — | — | **Review 2:** keep the winning family as default; drop the weakest |
| Mon 4 | #9 "Average ചെയ്യാം" ("Let's average down") | lb04 re-hooked | — |
| Tue 5 | F3 expiry-lottery loop (hook 29) | — | Expiry day (verify) |
| Wed 6 | #8 Paper-trading king | — | — |
| Thu 7 | #15 "Guru" screenshots (fictional) | — | — |
| Fri 8 | **Shibu Ep 5**, topic chosen from comments and DMs | — | Use the winning hook family |
| Sat 9 | Cheat-sheet carousel from Eps 1–4 | — | Save magnet |
| Sun 10 | — | — | **30-day review** against the success targets above |
| Mon 11 | **Faisal Ep 2** (or a sequel to the best concept) | lb05 re-hooked | — |
| Tue 12 | Expiry Reel using the winning family | — | Plan the next 30 days |

## Conclusion

The research changes the diagnosis. Language was the first fix, and it worked; topic was never the main problem. The account now loses viewers because there is no one in its Reels: no face, no first-person voice, no Malayali moment the viewer recognises as their own. The YouTube evidence shows that Malayalam finance audiences reward felt money situations, rupee specificity and comedy. It also shows that this lane has no Malayalam owner, and that AI by itself is not a reach strategy, since AI trading Shorts sit in the low thousands. The bet worth making is a cast, not a technology. Shibu, Mash, Amma and Faisal give every Reel a person in frame 0, a mistake to laugh at, and a reason to follow: "one Shibu mistake a week". The chart renderer that already earns saves keeps doing that job.

Two quieter findings matter as much. First, compliance can be the brand. In a Kerala market full of "sure shot" groups and fake-app losses, an account that teaches with illustrative charts and openly labelled AI characters, and sends people *away* from tips, has a trust position competitors cannot easily copy. Second, the account is too small for single-Reel verdicts. The 30-day plan matters less for any one episode than for the hook-family evidence it builds. By mid-January the account's own skip rates, watch times and daily follows should decide which of curiosity, emotion and humour becomes its default opening. That answer will be more reliable than anything in this report.
