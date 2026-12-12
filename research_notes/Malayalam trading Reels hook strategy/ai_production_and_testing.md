# AI production toolchain for Malayalam talking-character Reels, and hook A/B testing on Instagram (as of 2026-12-12)

Labels: **VERIFIED** means confirmed on an official or primary page, or by multiple credible outlets. **REPORTED** means a single secondary or vendor source. **HYPOTHESIS** means my inference.

**What the existing notes already establish (not repeated below):**
- Ranking signals per Mosseri, Jan 2025: watch time, likes per reach and sends per reach. Mosseri calls the first 3 s "the hook" and says ranking counts both percent watched and absolute seconds.
- Since Aug 2025 Instagram shows a Skip Rate (swipes within 3 s) and a per-Reel retention chart.
- Socialinsider 2026 skip-rate benchmark is about 63–66% for small accounts, and 30–60 s Reels have the best reach rate.
- Emplifi: speech in the first 3 s is the strongest opening lever, and seamless loops on clips of 7 s or less add +18.7% replays and +23.6% reach.
- OpusClip hook-type ranking: outcome-first hooks lead.
- Originality rules (Apr 2024, extended Apr 30 2026) and no watermarks.
- The Aug 31 2026 "AI-generated profile" label.
- Trial Reels basics (Dec 2024), plus `trial_params` in the publishing API.
- No evidence of a reach penalty for AI voice.

Sources: `research_notes/Indian trading Reels view drivers/shortform_retention_evidence.md` and `research_notes/Instagram settings for Reels reach/*.md`. This file adds only new or updated material.

## 1. Video models with native dialogue audio and lip-sync: what exists in Dec 2026, and how they handle Malayalam

### Takeaway
The landscape changed sharply in 2026:
- **Sora is gone.** OpenAI discontinued the app in March 2026.
- **Veo 3.1 preview endpoints were shut down on 22 Oct 2026** in the Gemini API. Google's consumer and API video model is now **Gemini Omni (Flash)**, which makes 10 s clips with native audio and accepts up to 5 reference photos.
- **Kling 4.0 launched on 15 Oct 2026.** Kling 3.0 and Seedance 2.0 are still the most-reviewed models with native audio.

**No vendor documents Malayalam speech or lip-sync for native-audio generation, and I found no published Malayalam test of any model.** The evidence therefore favours a **voice-first pipeline**: generate the Malayalam audio with a TTS that documents Malayalam support, then use a language-agnostic lip-sync model on the video. Native-audio Malayalam should be treated as experimental.

### Cited Findings
- **VERIFIED: Sora discontinued.** OpenAI announced on 24 Mar 2026 that it is shutting down the Sora app. Its post was edited from "Sora" to "Sora app". WSJ, via PetaPixel, reported that Altman told staff OpenAI is winding down products using its video models. No final API date was confirmed in coverage. — [Axios](https://www.axios.com/2026/03/24/openai-discontinue-sora-video-app); [PetaPixel](https://petapixel.com/2026/03/24/openai-kills-sora-and-loses-disneys-1b-investment/); [Engadget](https://engadget.com/ai/openai-is-shutting-down-its-sora-video-generation-app-211023358.html)
- **VERIFIED (official docs): Veo 3.1 preview shutdown.** The Gemini API / AI Studio video docs list `veo-3.1-generate-preview`, `veo-3.1-fast-generate-preview` and `veo-3.1-lite-generate-preview` as **shut down on October 22, 2026**, with a recommendation to migrate.
  - The current models listed are **Gemini Omni Flash** (`gemini-omni-1.2-flash`, which generates **3–15 s videos with native audio** from text plus reference images, with multi-turn refine and extend via the Interactions API) and Genie 4 (interactive worlds, not relevant here).
  - The docs do not state the Omni aspect ratios or the number of reference images. — [Google AI Studio docs: video](https://aistudio.google.com/docs/video)
- **VERIFIED (official product page): Gemini Omni in the Gemini app.**
  - It "will replace Veo in the Gemini app."
  - It makes 10-second videos, with scene extension.
  - It accepts up to **5 reference photos**, and it supports an "AI Avatar" you add once "with your look and voice".
  - It offers native audio, but no dialogue language list is given.
  - Output carries a SynthID invisible watermark.
  - It needs a Google AI subscription, is 18+ only, and features vary by region and plan. The page gives no prices and does not mention vertical/9:16. — [gemini.google: Gemini Omni](https://gemini.google/overview/video-generation/)
- **REPORTED: Omni launch dates.** Omni was announced at Google I/O on 19 May 2026, and Omni 1.2 Flash has reportedly been GA since 5 Nov 2026. Secondary sources disagree on clip lengths (10 s vs 3–15 s vs 5/8/10 s) and on whether Veo continues as a separate line, for example on Vertex AI. — [geotoolbox](https://geotoolbox.ai/blog/gemini-omni); [scienceai.news](https://scienceai.news/article/google-launches-gemini-omni-unifying-video-ai-across-its-products/)
- **REPORTED: Veo 3.1 specs (historical, Jan 2026).** These matter if Veo 3.1 GA remains on Vertex or in third-party hosts:
  - clips of 4, 6 or 8 s;
  - 16:9 or 9:16 (native 9:16 added in the Jan 2026 update), at 720p, 1080p or 4K;
  - 3–4 reference images ("Ingredients to Video"), with reference-image mode locked to 8 s;
  - native dialogue, SFX and ambience on by default;
  - about $0.40/s with audio (Standard) and $0.10–0.12/s (Fast), with figures varying by reseller. — [Superprompt](https://superprompt.com/blog/google-veo-3-1-update-4k-vertical-video-ingredients); [Voyager](https://voyager.so/resources/models/veo-3-1); [Markletic](https://markletic.com/blog/veo-3-1-price-on-a-marketing-plan-standard-fast-and-lite/)
- **REPORTED: Kling 4.0 and Kling 3.0.**
  - Kling 4.0 launched 15 Oct 2026, but there are no independent Kling 4 lip-sync tests yet.
  - Kuaishou's Video 3.0 announcement cites clips up to 15 s, multi-character dialogue with controlled speaking order, and native-audio languages listed as English and Spanish in the summarised announcement.
  - Kling 3.0 costs about $0.071/s (Standard) and $0.095/s (Pro), checked Sep 2026.
  - The tester notes community reports of non-speaking characters' mouths moving. — [Atlas Cloud: Kling 4 dialogue lip-sync test](https://www.atlascloud.ai/hi/blog/tips/kling-4-dialogue-lip-sync-test)
  - Other blogs claim Kling 3.0 lip-sync covers 5 languages (EN, ZH, JA, KO, ES). — [ModelsLab](https://modelslab.com/blog/video-generation/kling-3-vs-seedance-2-sora-2-ai-video-api-comparison-2026); [Linkmodel](https://www.linkmodel.ai/blog/seedance-2-0-vs-kling-3-0)
- **REPORTED: Seedance 2.0 / 2.5.**
  - Multiple blogs credit Seedance 2.0 with lip-sync in 8 languages, including **Hindi** but not Malayalam.
  - Blogs conflict on whether Seedance needs an external audio file.
  - One unverified source says Seedance 2.5 (around July 2026) supports speech in 11 languages. — [ModelsLab](https://modelslab.com/blog/video-generation/kling-3-vs-seedance-2-sora-2-ai-video-api-comparison-2026); [Wikipedia: Seedance 2.0](https://en.wikipedia.org/wiki/Seedance_2.0)
- **REPORTED: Veo 3.1 dialogue quality.** One reviewer found Veo 3.1 strong on dialogue clarity and lip-sync but "too polished". The quality of AI-generated dialogue tends to fall in longer clips. — [Kapwing](https://kapwing.com/resources/best-ai-video-models-for-realistic-humans); [invideo FAQ](https://invideo.io/faq/why-does-ai-lip-sync-fail-or-drift-on-longer-video-clips/)
- **VERIFIED (vendor): dedicated lip-sync models.**
  - sync.so **sync-3** costs $0.13325/s at 25 fps, and **lipsync-2-pro** costs $0.08325/s. — [sync.so pricing](https://sync.so/pricing)
  - sync-3 supports "95+ languages", the same coverage as earlier models. — [sync.so docs: sync-3](https://sync.so/docs/models/sync-3)
  - Malayalam is not named in any list I could find. Because sync.so models map audio to visemes, they are plausibly language-agnostic, but that is a HYPOTHESIS.
- **Not found:** any published test of Veo, Omni, Kling, Seedance, Runway, Hailuo, Wan or HeyGen speaking Malayalam, and any standard benchmark of non-English lip-sync. One guide's practical advice is to A/B test models on your own dialogue clips. — [Atlas Cloud lip-sync guide](https://www.atlascloud.ai/blog/guides/video-lipsync-wan-kling-veo)

### Inferences
- **HYPOTHESIS: native-audio Malayalam is risky.** No native-audio model lists Malayalam, so prompting a video model to speak Malayalam will likely give mispronounced or Hindi/Tamil-accented speech, or gibberish that native viewers notice within a second. That would defeat the "speech in the first 3 s" lever.
- **HYPOTHESIS: recommended pipeline:**
  1. Write the script in Malayalam script, with English trading terms left in Latin script or transliterated.
  2. Generate the voice (section 2).
  3. Generate a silent or ambient-only 9:16 clip from a consistent character still, with image-to-video in Kling, Omni or Seedance.
  4. Lip-sync it to the TTS audio with sync-3 or lipsync-2-pro.
  5. Cut to 2–4 s shots and add burned-in Malayalam and English captions.
- **HYPOTHESIS: hide lip-sync where you can.** Keep talking shots short (8 s or less) and use B-roll (phone screen, chart, tea glass) for long lines. Shorter clips avoid the lip-sync drift reported on longer generations.
- **Cost estimate** from the cited rates: 30 s of lip-synced talking video costs about $2.50–4 for lip-sync (sync-3), plus about $1–3 for Kling base clips. Expect 2–3x that with rerolls.
- **HYPOTHESIS: Indian faces and settings.** I found no source on model weaknesses with Indian faces or Kerala settings. Expect generic "pan-Indian" looks (North Indian dress, Hindi signage) unless you specify Kerala cues.

### Gaps
- No Malayalam lip-sync or native-audio evaluation exists for any model. You must test yourself.
- Runway (Gen-4.5 or later), Hailuo/MiniMax, Wan 2.x, HeyGen, Hedra and Captions were not checked against primary docs in this pass. Their Dec 2026 versions and Malayalam support are unknown.
- Gemini Omni's 9:16 support, API price and dialogue languages are not stated on the official pages I read.
- Whether Veo 3.1 GA is still available on Vertex AI after the 22 Oct 2026 preview shutdown is unconfirmed.

## 2. Malayalam voice: which TTS and cloning options are documented, and which pipeline to use

### Takeaway
Three vendors officially support Malayalam:
- **ElevenLabs v3, v4 and v4 Turbo**, which include Malayalam and support voice cloning and design. Multilingual v2 and Flash v2.5 do not include Malayalam.
- **Google Chirp 3 HD**, with `ml-IN`, 30 voices, pace control, pause markup and custom IPA pronunciations.
- **Sarvam Bulbul v3 and v4 Flash**, built for Indian languages with code-mixing support. Its Malayalam has no dedicated v4 persona.

I found no independent naturalness test of colloquial Kerala Malayalam, so run a blind listening test with Malayali viewers.

### Cited Findings
- **VERIFIED (official docs): ElevenLabs.**
  - Malayalam (`ml`) is listed for **Eleven v4, Eleven v4 Turbo, Eleven v3 and Eleven v3 Conversational**.
  - v4 offers "high-fidelity voice cloning with reliable speaker preservation across long text generations".
  - The voice-design model **TTV v3** covers the v3 language list, which includes Malayalam.
  - **Multilingual v2, Flash v2.5 and Flash v2 do not include Malayalam.**
  - v3 has a 5,000-character limit. — [ElevenLabs models docs](https://elevenlabs.io/docs/overview/models)
- **VERIFIED (official docs): Google Chirp 3 HD.**
  - Malayalam (`ml-IN`) is supported with 30 voices (for example `ml-IN-Chirp3-HD-Kore`), with pace 0.25–4.0.
  - `[pause short]`/`[pause long]` tags work in the markup field.
  - Custom pronunciations use IPA or X-SAMPA.
  - Language support for Instant Custom Voice (cloning) is not stated on the page. — [Google Cloud Chirp 3 HD docs](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd)
- **VERIFIED (official docs): Sarvam Bulbul.**
  - **v4 Flash** is the newest model and **v3** is the API default. Both support 11 languages, including Malayalam.
  - Malayalam has **no dedicated v4 persona** and uses any v4 persona. v3 has 37 named speakers, and v4 has 200+ personas.
  - It "handles code-mixed text", but Indic words must be written in **native script**, because "romanized input significantly reduces output quality".
  - Controls: pace 0.5–2.0, pitch, temperature and loudness.
  - Voice cloning is not covered on the page. — [Sarvam Bulbul docs](https://docs.sarvam.ai/api/api-guides-tutorials/models/bulbul)
- **REPORTED: Sarvam pricing** is about ₹2 (v4 Flash) and ₹3 (v3) per 1,000 characters, excluding GST. Bolna's docs route Malayalam to bulbul:v3. — [invideo blog](https://invideo.io/blog/sarvam-bulbul-indian-tts/); [Bolna docs](https://www.bolna.ai/docs/customizations/multilingual-languages-support)
- **REPORTED: pronunciation challenge.** Long agglutinative words and English borrowings are a known pronunciation challenge for Malayalam TTS. — [vexyl.ai](https://vexyl.ai/text-to-speech-indian-languages/)

### Inferences
- **HYPOTHESIS: voice choice by use case.**
  - For **colloquial Kerala speech with English trading terms** ("stop loss", "breakout", "Nifty", "option premium"), the candidates are Sarvam Bulbul, which is trained on Indian code-mixing, and ElevenLabs v3/v4, which is the most expressive and has emotion tags and cloning.
  - Chirp 3 HD is the most controllable through IPA pronunciation fixes, but it may sound more formal or newsreader-like.
  - A blind test of 3 scripts × 3 engines with 10 or more Malayali listeners is cheap and decisive.
- **HYPOTHESIS: script hygiene.**
  - Write Malayalam in Malayalam script and leave English jargon in English. Never romanise the Malayalam, which Sarvam explicitly warns against.
  - Add commas or pause tags where a Kochi speaker would breathe.
  - Use spoken forms ("ആണ്" → "ആ", "ചെയ്യുന്നു" → "ചെയ്യുന്നേ") for a colloquial feel, and verify that they don't break pronunciation.
- **HYPOTHESIS: best cloning path.** Cloning a real Malayali speaker's voice with consent, in ElevenLabs v4, probably gives the most natural Kerala prosody. Then use Voice Changer (speech-to-speech) on your own recorded read to keep human timing.
- **HYPOTHESIS: voice-first pipeline.** The voice-first then lip-sync pipeline is preferred over native-audio video. You control pronunciation, can reuse one consistent character voice across every Reel (a branding asset), and can edit audio timing for the hook.

### Gaps
- Malayalam support for AI4Bharat IndicF5 and other open models was not verified in this pass.
- No independent MOS or naturalness benchmark for Malayalam across these vendors was found.
- Sarvam voice-cloning availability for Malayalam is not documented on the page read.
- ElevenLabs per-character pricing for v4 was not checked.

## 3. Consistent AI characters and realistic Kerala scenes (image generation)

### Takeaway
2026 third-party benchmarks put **Seedream 5.0 Pro** at the top for identity consistency across scenes (4.86/5 in one 26-model test, up to 10 reference images). Nano Banana 2 scores middling (3.75/5) in a different benchmark. Midjourney's Omni Reference is described as locking identity well. Every model still drifts a little.

The practical recipe is a locked "character sheet" of reference images, plus an image-to-video step that reuses the same stills. Gemini Omni also takes up to 5 reference photos.

### Cited Findings
- **REPORTED (third-party benchmark):** Seedream 5.0 Pro ranked #1 of 26 on a 3-scene character-consistency test, scoring 4.86/5, though "even the leader's character subtly drifts". It reportedly shipped 8 Jul 2026 with up to 10 reference images per call. — [tech-insider.org](https://tech-insider.org/consistent-ai-character-generator-test-2026/)
- **REPORTED:** In img.ly's 15-model benchmark, Nano Banana 2 scored 3.75/5, and the best model averaged 3.89/5. The scales differ from the benchmark above, so the two are not comparable. — [img.ly GenAI benchmarks: consistency](https://img.ly/ai-benchmarks/findings/consistency/)
- **REPORTED:** Midjourney Omni Reference "locks identity" ($10/mo+). — [fast.io roundup](https://fast.io/resources/best-ai-character-generators-2026.md)
- **VERIFIED:** Gemini Omni accepts up to 5 reference photos, and its "AI Avatar" keeps your look and voice. — [gemini.google](https://gemini.google/overview/video-generation/)

### Inferences
- **HYPOTHESIS: character bible.** Generate one canonical front, three-quarter and profile set of the character, with the same lighting, plus 2–3 outfit variants (a checked mundu/lungi with a half-sleeve shirt, or a casual tee for an office-going trader). Feed the same 3–5 refs into every image and video call. Keep the face description text identical across prompts.
- **HYPOTHESIS: Kerala realism cues to put in prompts.**
  - Settings: a Kochi apartment with laterite or tiled flooring, a ceiling fan, mosquito-net window grilles, a steel tumbler of chaya, a banana-leaf or steel plate.
  - A tea shop (chayakkada) with glass jars of snacks, a wooden bench and Malayalam signboard text. Generated text often comes out garbled, so blur it or keep it out of frame.
  - Monsoon light, and Kerala skin tones and hair, with a moustache common for men.
  - Without these cues, models default to generic North-Indian imagery.
- **HYPOTHESIS: phone and trading-terminal screens.** Design your own generic trading UI, a dark theme with an unbranded candlestick chart, and composite it onto the phone in editing rather than having the model render it.
  - Do **not** reproduce Zerodha Kite or any broker's UI or logo. Doing so risks trademark and impersonation problems, and broker watermarks also trip the originality and no-watermark rules in the existing notes.
  - Screen text rendered by the model is usually wrong.
- **HYPOTHESIS: "don't look AI" checklist.**
  - Use handheld camera language ("phone-shot, slight handheld shake, natural window light").
  - Avoid over-smooth skin. Add imperfections and real background clutter.
  - Grade down saturation, and add film grain and ambient room tone (fan hum, traffic, pressure-cooker whistle) under the TTS.
  - Use short cuts. The "too polished" critique of Veo applies here.

### Gaps
- Primary docs for Nano Banana (newest version), Midjourney v7/v8, Flux Kontext successors and GPT-image were not checked in this pass. Version numbers beyond those cited are unverified.
- No source tested Indian or Kerala faces specifically.

## 4. Instagram rules for AI content, the measurement surface, and A/B testing (new since the existing notes)

### Takeaway
**Major new rule (2 Dec 2026):**
- Realistic AI-generated content that could be mistaken for authentic must carry an AI disclosure.
- **Unlabelled realistic AI content is excluded from recommendations to new audiences, and repeat offenders lose account-level recommendation eligibility.**
- Labelled content is said not to lose distribution.
- A photorealistic AI Malayali trader character therefore **must be labelled on every Reel**, and the profile likely needs the "AI-generated profile" label from Aug 2026.

The Graph API now exposes `reels_skip_rate` alongside `ig_reels_avg_watch_time`, so hook A/B tests can be scored automatically. The retention graph is app-only.

### Cited Findings
- **VERIFIED (TechCrunch, 2 Dec 2026):**
  - "AI-generated content that could be mistaken for an authentic photo needs to have an AI disclosure". Stylised or cartoon content and minor AI edits are exempt.
  - Unlabelled realistic AI content is excluded from recommendations to new audiences, and profiles that repeatedly post it lose recommendation eligibility.
  - Labels are informational and do not affect distribution.
  - Creators are warned before publishing if their files contain "industry-standard AI signals", and are notified post-hoc, with a remedy (add the label or request review).
  - A new "Captured with a camera" label was also added. — [TechCrunch](https://techcrunch.com/2026/12/02/instagram-cracks-down-on-undisclosed-realistic-ai-generated-content/)
- **REPORTED:** Detection relies on C2PA/IPTC metadata plus creator self-disclosure. — [The Next Web](https://thenextweb.com/news/instagram-ai-label-realistic-images-recommendations)
- **REPORTED:** Meta acknowledges its detection misses some AI posts and makes mistakes. — [Digital Trends](https://www.digitaltrends.com/social-media/instagram-unlabeled-ai-posts-recommendations/)
- **REPORTED:** A voluntary account-level "AI creator" label was tested from May 2026, before the Aug 2026 rename. — [YourStory](https://yourstory.com/ai-story/instagram-ai-creator-label-test); [Engadget](https://engadget.com/2162426/instagram-is-testing-optional-ai-creator-labels)
- **VERIFIED:** Gemini Omni output carries SynthID. — [gemini.google](https://gemini.google/overview/video-generation/) It is unknown whether Instagram reads SynthID. C2PA/IPTC are the named signals.
- **VERIFIED (Meta Graph API docs): REELS insights metrics.**
  - Available: `views`, `reach`, `ig_reels_avg_watch_time`, `ig_reels_video_view_total_time`, `likes`, `comments`, `saved`, `shares`, `reposts`, `total_interactions`, `facebook_views` and `crossposted_views`.
  - **`reels_skip_rate`** is defined as "views that skipped the reel during the first 3 seconds ÷ initial views" and is marked estimated and in development.
  - **Not available for REELS:** `follows` and `profile_visits`.
  - No retention-curve metric is available. — [Meta Instagram Media Insights reference](https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights)
- **REPORTED: Trial Reels.** Trial Reels now support scheduling (date not confirmed). — [eMarketer](https://www.emarketer.com/content/instagram-brings-scheduling-trial-reels-boost-campaign-performance)
  - Common practitioner method: post the same body with different hooks as separate Trial Reels, then compare watch time, engagement and shares at about 24 h. — [Later](https://later.com/blog/instagram-trial-reels-strategy-how-to-use/); [Metricool](https://metricool.com/instagram-trial-reels/)
  - I found no official 2026 multi-variant A/B feature.

### Inferences
- **HYPOTHESIS: labelling plan.**
  - Turn on "AI info" for every Reel featuring the AI character and keep C2PA metadata intact. Labelling is reach-neutral per Instagram, and not labelling risks account-wide recommendation loss.
  - Also apply the "AI-generated profile" label.
  - Say in the bio that the character is an AI presenter. This also limits deception concerns in finance content.
- **HYPOTHESIS: hook A/B protocol using the API.**
  1. Make 2–3 variants that differ **only in the first 0–3 s** (first line, first frame, on-screen text) and share the identical body.
  2. Publish each as a Trial Reel via `trial_params` with `graduation_strategy=MANUAL`, spaced hours apart in the same daypart.
  3. At 24 h and 72 h, pull `reels_skip_rate`, `ig_reels_avg_watch_time`, `views`, `reach`, `shares` and `saved`.
  4. Pick the winner on the lowest skip rate, with avg watch time as the tiebreak.
  5. Graduate the winner, delete the losers, and keep a log.
  - Trial audiences are small and noisy, so treat a single test as directional. Look for consistent wins over 3–5 repeated tests of the same hook *type* (for example "loss-number hook" vs "question hook") before concluding.
  - Quick significance check for skip rate: a two-proportion z-test on skipped/initial views. A 5-point difference needs roughly 1,500 initial views per arm for about 80% power at a 65% baseline (standard formula; HYPOTHESIS calculation).
- **HYPOTHESIS: follower metrics.** `follows` is not available for Reels via the API, so judge follower conversion in-app or from daily account-level follower deltas.

### Gaps
- The current (Dec 2026) Trial Reels eligibility thresholds and whether Trial Reels are allowed for AI-labelled content are unverified.
- There is no official statement on AI *voice* only (with a real human or stock visuals). The 2 Dec rule speaks of content "mistaken for authentic"; how it treats synthetic voice is unclear.
- No Mosseri primary quote on the Dec 2026 policy was found.

## 5. Hook length, retention benchmarks, length, looping and captions: new evidence only

### Takeaway
Nothing new or stronger than the existing notes was found on hook length, 3 s benchmarks, optimal length or looping. Those notes remain current (Socialinsider H1 2026 and Emplifi).

On **captions**, the best evidence is old and modest: Facebook's internal study found about +12% view time, and a controlled YouTube study found +7.3% views. Claims of 18–40% from 2025–26 vendor blogs are unsupported. For Malayalam audio, captions mainly serve muted viewers and help the code-mixed jargon land.

### Cited Findings
- **PRE-2024, credible:** Facebook's internal study found captions raise video view time by about 12% on average. A Discovery Digital Networks controlled YouTube test found +7.32% views for captioned videos. — [3Play Media summary](https://www.3playmedia.com/blog/studies-find-captions-improve-engagement)
- **PRE-2024, secondary:** Verizon/Publicis reportedly found no notable difference in average watch time from subtitles, but higher interactions (reactions, shares, CTA clicks). — [3Play Media](https://www.3playmedia.com/blog/studies-find-captions-improve-engagement); [Vimeo](https://vimeo.com/blog/post/video-caption-benefits)
- **REPORTED (vendor, unsupported):** Word-by-word animated captions add 18–23% watch time over static captions. No independent study backs this. — [dev.to / Clamper](https://dev.to/clamper_ai/how-ai-caption-styles-affect-watch-time-and-engagement-409i)

### Inferences
- **HYPOTHESIS: captions.** Use burned-in, large, high-contrast captions in the safe zone, with Malayalam script plus English for the trading terms. Test caption style (word-by-word vs line) as its own A/B variable, after hook tests.
- **HYPOTHESIS: hooks for this format.** The character should speak a concrete, outcome-first Malayalam line within 0.5 s, for example a loss or profit number, or "ഈ ഒരു mistake കാരണം ₹40,000 പോയി". Show the chart or phone screen in frame 1. This combines the "speech in first 3 s" and "outcome-first" findings from the existing notes.

### Gaps
- There is no 2025–26 peer-reviewed or platform-published study isolating captions' effect on Reels retention.
- There are no Malayalam- or India-specific retention benchmarks.
