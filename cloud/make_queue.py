"""Upload videos + captions to gs://BUCKET/queue/ and ADD them to queue.json, PER_DAY posts per day from START.

Usage: .venv/bin/python cloud/make_queue.py premium-chaser-reels 2026-12-04
Edit ITEMS first: (phase, episode, audio_id, track name). Already-queued labels are skipped; posted history is kept.
Music comes from Instagram's licensed library (`ig.py audio --q ...`); pick tracks longer than the Reel.
"""
import json, sys
from datetime import date, timedelta
from pathlib import Path
from google.cloud import storage

ROOT = Path(__file__).resolve().parent.parent
BUCKET, START = sys.argv[1], date.fromisoformat(sys.argv[2])
PER_DAY, AUDIO_VOLUME = 10, 20
ITEMS = [
    ("phase2", 4, "1834841137494500", "Cool - LAVLO"),
    ("indicators", 2, "1033616122917539", "Seasons - LAVLO"),
    ("phase2", 5, "4156242777853896", "Coastline - LAVLO"),
    ("phase2", 6, "1577747737223798", "On It - LAVLO"),
    ("indicators", 3, "1004757262558654", "Highlight Reel - ill Think in ink"),
    ("phase2", 7, "1072053992004473", "Real Paper - Auralux"),
    ("phase2", 8, "1630781615053018", "Fly By - NINI"),
    ("phase2", 9, "2138794583345480", "Phases - LAVLO"),
    ("phase2", 10, "1804932633795858", "Traka - Tony Dark Eyes"),
    ("phase2", 11, "544503517203973", "MVP - Mike Floss"),
]

b = storage.Client.from_service_account_json(str(ROOT / "gcp-key.json")).bucket(BUCKET)
qblob = b.blob("queue/queue.json")
qblob.reload()
queue = json.loads(qblob.download_as_text())
known = {i["label"] for i in queue}
added = 0
for k, (phase, n, audio_id, track) in enumerate(ITEMS):
    key = f"{phase}-ep{n:02d}"
    if key in known:
        print("skip (already queued)", key); continue
    vid, cap = ROOT / f"series/{phase}/out/ep{n:02d}.mp4", ROOT / f"series/{phase}/captions/ep{n:02d}.txt"
    b.blob(f"queue/{key}.mp4").upload_from_filename(str(vid), content_type="video/mp4")
    b.blob(f"queue/{key}.txt").upload_from_filename(str(cap), content_type="text/plain; charset=utf-8")
    queue.append({"date": (START + timedelta(days=k // PER_DAY)).isoformat(), "video": f"queue/{key}.mp4",
                  "caption": f"queue/{key}.txt", "label": key, "status": "pending",
                  "audio_id": audio_id, "audio": track, "audio_volume": AUDIO_VOLUME})
    added += 1
    print(queue[-1]["date"], key, "|", track)
qblob.upload_from_string(json.dumps(queue, indent=2), content_type="application/json",
                         if_generation_match=qblob.generation)
print(f"queue.json updated: {added} added, {len(queue)} items total")
