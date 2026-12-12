# instagram-api

Small helper for the **my-automation** Meta app, using the Instagram API with Instagram (Unified) login and the Creator account `thepremium_chaser`.

Permissions on the app: `instagram_business_basic`, `instagram_business_content_publish`, `instagram_business_manage_insights`.

## Setup (one time)

1. Open `.env` and paste your token after `IG_ACCESS_TOKEN=` (no quotes, no spaces).
2. Check it works:

```bash
python3 ig.py check
```

Only Python 3's standard library is needed; there's nothing to install.

## Commands

| Command | What it does |
|---|---|
| `python3 ig.py check` | Shows your username and account type, plus how long the token has left |
| `python3 ig.py refresh` | Extends the token by about 60 days and saves the new one to `.env` |
| `python3 ig.py media --limit 10` | Lists recent posts |
| `python3 ig.py insights` | Account insights for the last day |
| `python3 ig.py media-insights <MEDIA_ID>` | Insights for one post |
| `python3 ig.py publish <IMAGE_URL> --caption "text"` | Publishes a photo. The image must be a public JPEG URL. |
| `python3 ig.py publish-reel <VIDEO_URL> --caption "text"` | Publishes a Reel (also shown on your feed). The video must be a public MP4 URL, 9:16, between 3 seconds and 15 minutes long. |

## Posting a local video as a Reel

```bash
.venv/bin/python ig.py publish-reel series/phase1/out/ep01.mp4 --caption-file series/phase1/captions/ep01.txt
```

With `GCS_BUCKET` set in `.env` and the service-account key at `gcp-key.json`, the video is uploaded to the private bucket. Instagram gets a signed link that expires after 1 hour, and the bucket copy is deleted after publishing. Use `.venv/bin/python` here, because the Google Cloud library is installed in the venv.

## Sound effects and sound check

`series/render.py` mixes four sound effects from `series/sfx/` under the voice: whoosh, pop, ding and tick. They are synthesized with ffmpeg, so there is no licence to credit. Each one is timed to the frame its animation starts. Every scene's audio is built as sample-exact WAV and encoded once, and the whole Reel is set to -14 LUFS.

```bash
.venv/bin/python series/soundcheck.py series/phase1/out/ep10.mp4
```

This checks loudness, true peak/clipping, dead air, audio/video length, and that each effect is audible within 2 frames (judged at the effect's own pitch). It also writes `epXX.spectrogram.png` next to the video.

## Automatic posting (Google Cloud): 10 Reels a day

Two Cloud Scheduler jobs run the Cloud Run job `ig-publisher` (project `optionx-512609`, region `asia-south1`) at 10 slots a day, 90 minutes apart: `ig-slots-on-the-hour` (9:00, 12:00, 15:00, 18:00, 21:00 IST) and `ig-slots-half-past` (10:30, 13:30, 16:30, 19:30, 22:30 IST). Each run posts **one** Reel: the earliest pending item in `gs://premium-chaser-reels/queue/queue.json` dated today or earlier, up to `MAX_PER_DAY` (10). Your laptop can be off. The old `ig-daily-7pm-ist` job is paused.

- **Code:** [cloud/publisher.py](cloud/publisher.py), [cloud/Dockerfile](cloud/Dockerfile).
- **Music:** each queue item carries `audio_id`, `audio` and `audio_volume` (20). The track is attached from Instagram's licensed library, so the Reel shows the song name. Rendered videos stay music-free.
- **Load a batch:** edit `ITEMS` (phase, episode, audio_id, track) in [cloud/make_queue.py](cloud/make_queue.py), then `.venv/bin/python cloud/make_queue.py premium-chaser-reels 2026-12-04`. It adds to the queue (10 per day from that date) and keeps posted history.
- **Post everything pending right now:** `.venv/bin/python cloud/post_queue_now.py`.
- **Token:** stored in Secret Manager as `ig-access-token`. If you generate a new token, add it as a new version of that secret.
- **Failures:** a failed post is retried at the next slot, up to 3 attempts. The error is saved in queue.json.

```bash
gcloud logging read 'resource.type="cloud_run_job" AND resource.labels.job_name="ig-publisher"' --project optionx-512609 --freshness 2d --limit 20 --format="value(textPayload)"
```

```bash
gcloud scheduler jobs pause ig-slots-on-the-hour --project optionx-512609 --location asia-south1 && gcloud scheduler jobs pause ig-slots-half-past --project optionx-512609 --location asia-south1
```

```bash
gcloud scheduler jobs resume ig-slots-on-the-hour --project optionx-512609 --location asia-south1 && gcloud scheduler jobs resume ig-slots-half-past --project optionx-512609 --location asia-south1
```

```bash
gcloud run jobs execute ig-publisher --project optionx-512609 --region asia-south1 --update-env-vars DRY_RUN=1 --wait
```

The first command shows recent runs, the next two pause and resume the schedule, and the last does a dry run (checks the token, queue and video link without posting).

## Token notes

- The token from **API setup with Unified login** is Facebook-style (starts with `EAA`). `ig.py` detects this and uses `graph.facebook.com` with the Instagram account ID `17841443673054339`. `refresh` doesn't apply to this kind of token.
- The token's permissions come from the login configuration "Instagram API (Unified Login)" (ID 1026368513158657). It was edited to include `instagram_manage_insights`, alongside `instagram_basic`, `instagram_content_publish`, comments, messages and ads. If you change that configuration, generate a new token so the change takes effect.
- Instagram-login tokens (starting `IG`) still work and use `graph.instagram.com`.

- Long-lived tokens last about **60 days**. Run `refresh` any time after the token is 24 hours old and before it expires.
- If the token expires, generate a new one at developers.facebook.com → my-automation → Use cases → Instagram API → Customize → **API setup with Unified login** → **2. Generate access tokens** → Generate token.
- `.env` is git-ignored and only readable by you (permission 600). Never commit it or share the token.
- The app is in development mode, so it only works for accounts with the Instagram Tester role.
