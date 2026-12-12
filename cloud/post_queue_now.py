#!/usr/bin/env python3
"""Post every pending item in the cloud queue right now, each with a library music track, and mark it posted.

Usage: .venv/bin/python cloud/post_queue_now.py
Videos are taken from the local renders (same files as in the queue). Captions come from the queue in GCS.
"""
import json
import re
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

from google.cloud import storage

ROOT = Path(__file__).resolve().parent.parent
BUCKET = "premium-chaser-reels"
AUDIO_VOLUME = "20"  # same level as the tier-list Reel
# label -> (audio_id, track) from Instagram's licensed library (`ig.py audio`); each track is longer than its Reel
MUSIC = {
    "phase1-ep11": ("1744948239772680", "Greatness - Jordan Olmos"),
    "phase1-ep12": ("1377485917727304", "Fighter - LAVLO"),
    "phase1-ep13": ("972863075741431", "Majestic - Jordan Olmos"),
    "phase1-ep14": ("606045818864397", "Come At Me - Indigoe"),
    "phase1-ep15": ("1410773440090812", "Unleashed (Instrumental) - Indigoe"),
    "phase1-ep16": ("1398708005534148", "Walk - LAVLO"),
    "phase2-ep01": ("1108285910189784", "Knockout - Adam Griffith"),
    "phase2-ep02": ("28304113442557164", "Dedication - LAVLO"),
    "phase2-ep03": ("751416240876817", "Next Level - stereogully"),
}


def main():
    client = storage.Client.from_service_account_json(str(ROOT / "gcp-key.json"))
    bucket = client.bucket(BUCKET)
    qblob = bucket.blob("queue/queue.json")
    queue = json.loads(qblob.download_as_text())
    for item in queue:
        if item["status"] == "posted":
            continue
        label = item["label"]
        phase, ep = label.split("-")
        video = ROOT / "series" / phase / "out" / f"{ep}.mp4"
        audio_id, track = MUSIC[label]
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as f:
            f.write(bucket.blob(item["caption"]).download_as_text())
        print(f"== {label}  ({track})", flush=True)
        r = subprocess.run([sys.executable, str(ROOT / "ig.py"), "publish-reel", str(video), "--caption-file", f.name,
                            "--audio-id", audio_id, "--audio-volume", AUDIO_VOLUME],
                           capture_output=True, text=True, cwd=ROOT)
        out = r.stdout + r.stderr
        print(out.strip(), flush=True)
        mid = re.search(r"Media ID: (\d+)", out)
        link = re.search(r"(https://www\.instagram\.com/reel/\S+)", out)
        if not mid:
            print(f"!! {label} failed, stopping so nothing is skipped", flush=True)
            break
        # re-read and write back with a generation match so a concurrent cloud run can't clobber it
        qblob.reload()
        fresh = json.loads(qblob.download_as_text())
        for it in fresh:
            if it["label"] == label:
                it.update(status="posted", media_id=mid.group(1), permalink=link.group(1) if link else None,
                          posted_on=datetime.now(timezone(timedelta(hours=5, minutes=30))).date().isoformat(), posted_by="post_queue_now", audio=track)
        qblob.upload_from_string(json.dumps(fresh, indent=1), content_type="application/json",
                                 if_generation_match=qblob.generation)
        print(f"   marked posted in queue", flush=True)


if __name__ == "__main__":
    main()
