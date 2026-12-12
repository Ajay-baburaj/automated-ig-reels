# Shibu's Trade Diary, Ep 1: "Operator എന്നെ നോക്കി വെച്ചിരിക്കുവാ"

Stop-loss hunting · 32.7 s (re-timed to the real voice; screenplay planned 28 s) · 9:16 · Format F1 (character story + canvas chart inserts).

**Timing note:** the slot times in the tables below are the screenplay's 28 s plan. The film now runs on the recorded voice: every shot, insert and overlay is timed from `words.json` / `vo_lines.json` (see `T` in `film.js`). Current slots: SH-01 0–1.75 · INS-A 1.75–3.64 · SH-02 3.64–7.04 · SH-03 7.04–10.00 · INS-B 10.00–18.47 · SH-04 18.47–23.83 · INS-C 23.83–27.33 · SH-05 27.33–30.50 · SH-06 30.50–32.70. Generate AI shots to these lengths (+0.3 s handles).

**Voice (done):** ElevenLabs `eleven_v4`, language `ml`, premade voices (free plan): Shibu = Liam (stability 0.4), Mash = Bill (stability 0.55). Takes in `audio/vo/` (`L0x_liam` / `L0x_bill`, each with `.fa.json` word alignment). `audio/build_vo.py` trims long pauses, lifts tempo (Shibu ×1.08, Mash ×1.04) and writes `audio/vo.wav`, `words.json`, `vo_lines.json`. Scribe check of the final mix matched the script; listen for "personal ആയിട്ട്" (heard as "personally"), "Operator-ന്", "Price ആ" and "കുറയ്ക്ക്". Re-recording a line: delete its take files, re-run the `tts` tool, then `build_vo.py` and the render/mix commands.
Source: Screenplay 1 in [reports/Malayalam trading Reels hook strategy.md](../../../reports/Malayalam%20trading%20Reels%20hook%20strategy.md).

## Status

| Piece | State | File |
|---|---|---|
| Voiced animatic (voice, karaoke subtitles, slates, hook text, end card, music + SFX, -14 LUFS) | Done | `motion/out/sd01/final.mp4` |
| Canvas insert A: phone screen, SL hit then price flies (1.75–3.64 s) | Done, final | `motion/out/sd01_inserts/INS-A_phone_1.503-3.886.mp4` |
| Canvas insert B: everyone's SL under the low, the hunt, the rally (10.00–18.47 s) | Done, final | `motion/out/sd01_inserts/INS-B_crowd-SL_9.752-18.717.mp4` |
| Canvas insert C: SL where the idea breaks, smaller quantity (23.83–27.33 s) | Done, final | `motion/out/sd01_inserts/INS-C_far-SL_23.577-27.582.mp4` |
| Native-speaker review of the 9 lines | **To do** (listen to `out/sd01/final.mp4`) | `audio/lines/` |
| Voice: Shibu (Liam) + Mash (Bill), ElevenLabs v4 Malayalam | Done | `audio/vo.wav`, `audio/vo/` |
| Character sheets: Shibu, Mash | To do | prompts below |
| AI shots SH-01 … SH-06 | To do | prompts below |
| Lip-sync SH-02, SH-03, SH-04, SH-05 | To do | sync.so sync-3 or lipsync-2-pro |
| Final assembly (footage + inserts + overlays + VO) | To do | see "Assembly" |

The insert clips carry 0.25 s handles at both ends: trim 0.25 s off each end to land exactly on the slot times.
They have no audio; the SFX for them are in `audio/sfx.wav` on the master timeline.

Rebuild anything with (from `motion/`, `S=~/.claude/plugins/cache/aries-spring/motion-reel/1.3.0/skills/motion-reel/scripts`):

```bash
node $S/render.mjs --film sd01 --format 9x16 --video-only && node $S/sfx.mjs sd01 && node $S/mix.mjs sd01   # animatic
node $S/render.mjs --film sd01_inserts --format 9x16 --range 7.75:15.25                                 # one insert
```

`audio/music.wav` is the lofi bed with 0–7.6 s muted and a fade-in to 8.4 s (screenplay: no music until Mash's lesson).
The unmuted bed is `audio/music_full.wav`.

## Timeline and shot list

| Time (s) | Slot | Source | Speaker / line | On-screen overlay |
|---|---|---|---|---|
| 0.0–1.2 | SH-01 | AI, silent | Shibu VO L01 "ദാ… SL അടിച്ചു." | Hook text "SL അടിച്ചു…" |
| 1.2–2.6 | INS-A | Canvas | Shibu VO L02 "…എന്നിട്ട് ഇപ്പൊ പറക്കുന്നു!" | Hook text "…പിന്നെ price പറന്നു" |
| 2.6–5.5 | SH-02 | AI, **lip-sync** | Shibu L03 | — |
| 5.5–8.0 | SH-03 | AI, lip-sync (or VO over the reaction) | Mash L04 | Name tag "മാഷ് · 62 · retired maths teacher" |
| 8.0–15.0 | INS-B | Canvas | Mash VO L05 (8.2), L06 (11.6) | — |
| 15.0–19.0 | SH-04 | AI, **lip-sync** | Mash L07 | "SL = / idea തെറ്റുന്ന സ്ഥലം" |
| 19.0–22.5 | INS-C | Canvas | Mash VO L08 | "SL ദൂരെയാണോ? / Quantity കുറയ്ക്ക്" |
| 22.5–26.0 | SH-05 | AI, **lip-sync** | Shibu L09 (23.0) | Sting on "ഞാനാ" at 24.6 |
| 26.0–28.0 | SH-06 | AI, silent; framing matches SH-01 | — | End card + Follow; loops to 0.0 |

Persistent through the whole Reel: "AI · fictional story" tag, top right. Subtitles at y≈1450 with English trading terms in yellow.

## Voice

Lines are in `audio/lines/` (file name = line, speaker, planned start). Generate each line separately.

- **Shibu (27):** young male, quick, central-Kerala colloquial, optimistic and self-deprecating.
- **Mash (62):** deep, slow, warm; dry understatement. Option: the current "Alice"-era narrator is female, so Mash needs a new voice.
- Engine: ElevenLabs `eleven_v4` with `language_code: ml` (the account already uses it for Alice); v3/v4/v4 Turbo support Malayalam, Multilingual v2 and Flash v2.5 do not. Alternatives: Sarvam Bulbul v3, Google Chirp 3 HD `ml-IN`. Write lines in Malayalam script; keep the English terms (SL, operator, personal, Low, Price, idea, chart, quantity) in Latin, as in the files.
- Before committing to a voice: blind-test 2–3 engines on L03 and L07 with at least 10 Malayali listeners.
- After the voice is final, re-time `SUBS` in `film.js` to the real line starts (or build a `words.json` karaoke like the Levels films).

## Character sheets (generate first, approve, then reuse the same 3–5 stills in every call)

Base prompt:

> Photorealistic character reference sheet, three views (front, three-quarter, profile), same soft window light, neutral grey wall. [CHARACTER]. Natural skin texture with pores, slight asymmetry, no makeup look, no beautification. Original fictional character, must not resemble any real actor, politician or public figure. No text, no logos. 35mm lens look.

- **Shibu:** 27-year-old Malayali man, lean, wheatish-brown skin, short wavy black hair, thin moustache and light stubble. Home look: plain grey T-shirt and a white-and-blue checked lungi. Phone with a cracked screen guard.
- **Mash:** 62-year-old Malayali man, salt-and-pepper hair neatly combed, thick black-frame spectacles, off-white mundu, light-blue half-sleeve cotton shirt, holding a steel tumbler of tea.

Model suggestions: Seedream 5.0 Pro (led one 26-model identity-consistency test), Nano Banana 2 or Midjourney Omni Reference as fallbacks.

## Image prompts (start frames)

- **IMG-1 → SH-01, SH-06:** Photorealistic vertical 9:16, phone-camera look. [Shibu sheet]. Night, small Kochi apartment, red-oxide floor, ceiling fan, mosquito-mesh window grille, tubelight off, face lit only by phone glow, eyes wide, mouth open in disbelief. Muted colours, fine grain, natural skin, no text, no logos.
- **IMG-1b → SH-02, SH-05:** Same room and light as IMG-1. [Shibu sheet]. Medium close-up, sitting on the edge of a bed, phone in one hand lowered, looking straight into the lens, serious expression. No text.
- **IMG-2 → SH-03:** [Mash sheet] standing in a wooden doorway of the same Kerala house, holding a steel tumbler of tea, warm tungsten light behind, faint smile, one eyebrow raised. Shibu soft in the foreground left, back to camera. Same apartment as IMG-1.
- **IMG-3 → SH-04:** [Mash sheet] seated on a cane sofa, medium close-up, evening tungsten light, ceiling fan, holding Shibu's phone loosely in his lap, calm teacher expression, looking into the lens.

## Video prompts (image-to-video, silent, ambient sound only, ≤5 s each)

Tools: Kling 3.0/4.0, Gemini Omni Flash, or Seedance 2.0. None documents Malayalam speech, so generate **silent** and lip-sync afterwards.

- **SH-01 (1.2 s, from IMG-1):** Handheld extreme close-up, slow push-in, his eyes widen and jaw drops, phone light flickers on his face, ceiling-fan shadow sweeps across the wall. No speech, no text.
- **SH-02 (2.9 s, from IMG-1b):** Medium close-up, Shibu speaks to camera with a dead-serious expression, natural blinks, slight head tilt, slow dolly-in, mouth moving naturally.
- **SH-03 (2.5 s, from IMG-2):** Mash steps into the doorway and pauses, sips tea, amused look, then speaks a short line with a small head shake.
- **SH-04 (4.0 s, from IMG-3):** Mash talking to camera, calm, small open-hand gesture, slight handheld, natural blinks.
- **SH-05 (3.5 s, from IMG-1b):** Close-up, Shibu's blank stare holds one beat, then turns into a sheepish grin toward camera; he speaks a short line.
- **SH-06 (2.0 s, from IMG-1):** Exactly the SH-01 framing; the phone buzzes in his hand, light flickers, he flinches. Hold. (This is the loop shot: its last frame must match SH-01's first frame.)

## Lip-sync

Only SH-02 (L03), SH-03 (L04), SH-04 (L07), SH-05 (L09). sync.so `sync-3` ($0.133/s) or `lipsync-2-pro` ($0.083/s); about 13 s of lip-sync ≈ $1–2 per take. Malayalam isn't named in sync.so's language list, so judge the first take before buying more.
Keep talking shots ≤4 s. If a take drifts, cut to the reaction or keep the line as VO over the insert.

## Assembly

1. Lay the AI shots and the three inserts on a 28.0 s, 60 fps, 1080×1920 timeline at the slot times above (trim the insert handles).
2. Place VO lines at their planned starts; nudge shots, not lines, so the subtitles stay true.
3. Audio: VO + `audio/music.wav` (bed enters at 8 s) + `audio/sfx.wav`; master to -14 LUFS / -1 dBTP. `mix.mjs` will do this if you drop the final VO in as `audio/vo.wav` (it ducks the music under it).
4. Overlays: hook text, subtitles, name tag, on-screen lines, AI tag and end card exactly as in the animatic. These can be rebuilt in the editor from `out/sd01/stills/`, or `film.js` can be extended to draw the finished footage underneath its own overlays, so the final comes out of the same renderer.
5. Loop check: the last frame of SH-06 must cut cleanly into frame 0.

## Hook A/B variants (first 0–3 s only; body identical)

| Variant | First line | Notes |
|---|---|---|
| A · Humour (as built) | "Operator എന്നെ personal ആയിട്ട് target ചെയ്യുവാ." | Swap L03 forward; cold-open on SH-02 |
| B · Relatable | "SL അടിച്ചു. പിന്നെ price പറന്നു. നിനക്കും പറ്റിയിട്ടുണ്ടോ?" | Current opening + direct "you" question |
| C · Curiosity | "എല്ലാരുടെയും SL ഒരേ സ്ഥലത്താ. എവിടെയാണെന്ന് അറിയാമോ?" | Open on INS-B's cluster frame instead of SH-01 |

Judge on skip rate first, then average watch time, at 24 h and 72 h (about 380 views per variant to detect a 10-point skip-rate gap). Use Trial Reels if the account is eligible; otherwise rotate hook types across episodes rather than reposting.

## Before posting

- [ ] Native Malayalam speaker has reviewed all 9 lines and the on-screen text.
- [ ] Instagram "AI info" label switched on at upload (required since 2 Dec 2026 for realistic AI people).
- [ ] No ticker, prices, strikes, broker UI or logos anywhere (inserts are clean; check the AI phone screens).
- [ ] Characters don't resemble any real person.
- [ ] Caption from `docs/caption.txt`; one CTA (Follow); disclaimer included.
- [ ] Post alone, at most 2 Reels that day.
