"""Cloud Run job: post the next queued Reel to Instagram (Cloud Scheduler runs it at each posting slot).

Queue = gs://$BUCKET/queue/queue.json : [{"date": "YYYY-MM-DD", "video": "queue/x.mp4", "caption": "queue/x.txt",
                                        "status": "pending|posted|failed", ...}]
Posts at most ONE item per run: the earliest pending item whose date <= today (IST) and whose optional
not_before ("YYYY-MM-DDTHH:MM" IST) has passed, and at most MAX_PER_DAY a day.
An item may carry "audio_id" (+ "audio_volume") to attach a track from Instagram's licensed music library.
Token comes from Secret Manager (env IG_ACCESS_TOKEN); it is never logged.
"""
import json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

import google.auth
from google.auth.transport.requests import Request
from google.cloud import storage

BUCKET = os.environ["BUCKET"]
IG_USER_ID = os.environ["IG_USER_ID"]
API = os.environ.get("API_VERSION", "v27.0")
TOKEN = os.environ["IG_ACCESS_TOKEN"].strip()
BASE = f"https://graph.facebook.com/{API}"
IST = timezone(timedelta(hours=5, minutes=30))
MAX_PER_DAY = int(os.environ.get("MAX_PER_DAY", "10"))


def log(msg):
    print(msg.replace(TOKEN, "<TOKEN>"), flush=True)


def call(path, params, method="GET"):
    params = dict(params, access_token=TOKEN)
    url, data = f"{BASE}/{path}", None
    if method == "GET":
        url += "?" + urllib.parse.urlencode(params)
    else:
        data = urllib.parse.urlencode(params).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, method=method), timeout=60) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"API {e.code}: {e.read().decode(errors='replace')[:400]}".replace(TOKEN, "<TOKEN>"))


def signed_url(blob):
    creds, _ = google.auth.default(scopes=["https://www.googleapis.com/auth/cloud-platform"])
    creds.refresh(Request())
    return blob.generate_signed_url(version="v4", expiration=timedelta(hours=1), method="GET",
                                    service_account_email=creds.service_account_email, access_token=creds.token)


def publish(video_url, caption, audio_id=None, audio_volume=20):
    params = {"media_type": "REELS", "video_url": video_url, "caption": caption, "share_to_feed": "true"}
    if audio_id:
        params["audio_configuration"] = json.dumps({"audio_id": str(audio_id), "audio_volume": int(audio_volume),
                                                    "video_volume": 100})
    c = call(f"{IG_USER_ID}/media", params, "POST")
    cid = c["id"]
    log(f"container {cid} created; waiting for processing")
    for _ in range(60):
        st = call(cid, {"fields": "status_code,status"})
        if st.get("status_code") == "FINISHED":
            break
        if st.get("status_code") in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"processing failed: {st}")
        time.sleep(10)
    else:
        raise RuntimeError("still processing after 10 minutes")
    mid = call(f"{IG_USER_ID}/media_publish", {"creation_id": cid}, "POST")["id"]
    return mid, call(mid, {"fields": "permalink"}).get("permalink")


def dry_run(bucket, queue):
    """Check every moving part without posting: token, queue, caption, signed video link."""
    me = call(IG_USER_ID, {"fields": "username"})
    log(f"DRY RUN: token OK for @{me.get('username')}")
    pend = sorted((i for i in queue if i["status"] != "posted"), key=lambda i: i["date"])
    log(f"DRY RUN: {len(pend)} pending; next = {pend[0]['label'] if pend else None} on {pend[0]['date'] if pend else '-'}")
    if pend:
        cap = bucket.blob(pend[0]["caption"]).download_as_text()
        tags = len(re.findall(r"#\w+", cap))
        log(f"DRY RUN: caption OK ({len(cap)} chars, {tags} hashtags); music: {pend[0].get('audio', 'none')}")
        url = signed_url(bucket.blob(pend[0]["video"]))
        with urllib.request.urlopen(urllib.request.Request(url, method="HEAD"), timeout=30) as r:
            log(f"DRY RUN: signed video link OK (HTTP {r.status}, {r.headers.get('Content-Length')} bytes)")


def main():
    bucket = storage.Client().bucket(BUCKET)
    qblob = bucket.blob("queue/queue.json")
    qblob.reload()
    queue = json.loads(qblob.download_as_text())
    if os.environ.get("DRY_RUN") == "1":
        return dry_run(bucket, queue)
    today = datetime.now(IST).date().isoformat()
    now = datetime.now(IST).strftime("%Y-%m-%dT%H:%M")
    # optional "not_before": "YYYY-MM-DDTHH:MM" (IST) holds an item until that time
    due = [i for i in queue if i["status"] in ("pending", "failed") and i["date"] <= today and i.get("attempts", 0) < 3
           and i.get("not_before", "") <= now]
    posted_today = sum(1 for i in queue if i["status"] == "posted" and i.get("posted_on") == today)
    if posted_today >= MAX_PER_DAY:
        log(f"{today}: already posted {posted_today} today (max {MAX_PER_DAY}), nothing to do"); return
    if not due:
        log(f"{today}: nothing due"); return
    item = sorted(due, key=lambda i: (i["date"], i.get("not_before", "")))[0]
    log(f"{today}: posting {item['video']} (scheduled {item['date']}, music: {item.get('audio', 'none')})")
    try:
        caption = bucket.blob(item["caption"]).download_as_text().strip()
        if len(re.findall(r"#\w+", caption)) > 5:
            raise RuntimeError("caption has more than 5 hashtags")
        mid, link = publish(signed_url(bucket.blob(item["video"])), caption,
                            item.get("audio_id"), item.get("audio_volume", 20))
        item.update(status="posted", media_id=mid, permalink=link, posted_on=today,
                    posted_at=datetime.now(IST).isoformat(timespec="seconds"))
        log(f"published {mid} {link}")
    except Exception as e:
        item.update(status="failed", attempts=item.get("attempts", 0) + 1, error=str(e)[:400])
        log(f"FAILED: {e}")
    qblob.upload_from_string(json.dumps(queue, indent=2), content_type="application/json",
                             if_generation_match=qblob.generation)
    if item["status"] != "posted":
        sys.exit(1)


if __name__ == "__main__":
    main()
