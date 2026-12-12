#!/usr/bin/env python3
"""Small Instagram API helper (Instagram API with Instagram/Unified login).

Reads IG_ACCESS_TOKEN from .env next to this file. The token is never printed.

Usage:
  python3 ig.py check                       # who am I + token expiry
  python3 ig.py refresh                     # extend token by ~60 days, saves to .env
  python3 ig.py media [--limit 10]          # list recent posts
  python3 ig.py insights                    # account insights (last day)
  python3 ig.py media-insights MEDIA_ID     # insights for one post
  python3 ig.py publish IMAGE_URL [--caption "text"]   # publish a photo (public JPEG URL)
  python3 ig.py publish-reel VIDEO_URL [--caption "text"]  # publish a Reel (public MP4 URL)
"""
import argparse
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

IG_BASE = "https://graph.instagram.com"
API_VERSION = "v27.0"
FB_BASE = f"https://graph.facebook.com/{API_VERSION}"
ENV_PATH = Path(__file__).resolve().parent / ".env"
# Instagram account ID for thepremium_chaser (shown on the app's API setup page).
DEFAULT_IG_USER_ID = "17841443673054339"


def is_fb_token():
    # Tokens from "API setup with Unified login" are Facebook-style (start with EAA)
    # and only work on graph.facebook.com.
    return get_token().startswith("EAA")


def base_url():
    return FB_BASE if is_fb_token() else IG_BASE


def ig_user_id():
    uid = load_env().get("IG_USER_ID")
    if uid:
        return uid
    if is_fb_token():
        return DEFAULT_IG_USER_ID
    return call("me", {"fields": "user_id"})["user_id"]


# ---------- .env handling ----------
def load_env():
    env = {}
    if ENV_PATH.exists():
        for line in ENV_PATH.read_text().splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def save_env_value(key, value):
    lines = ENV_PATH.read_text().splitlines() if ENV_PATH.exists() else []
    out, found = [], False
    for line in lines:
        if line.strip().startswith(f"{key}="):
            out.append(f"{key}={value}")
            found = True
        else:
            out.append(line)
    if not found:
        out.append(f"{key}={value}")
    ENV_PATH.write_text("\n".join(out) + "\n")
    ENV_PATH.chmod(0o600)


def get_token():
    token = load_env().get("IG_ACCESS_TOKEN", "")
    if not token:
        sys.exit(f"No IG_ACCESS_TOKEN in {ENV_PATH}. Paste your token there first.")
    return token


# ---------- HTTP ----------
def call(path, params=None, method="GET"):
    params = dict(params or {})
    params["access_token"] = get_token()
    url = f"{base_url()}/{path.lstrip('/')}"
    data = None
    if method == "GET":
        url += "?" + urllib.parse.urlencode(params)
    else:
        data = urllib.parse.urlencode(params).encode()
    req = urllib.request.Request(url, data=data, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")
        try:
            err = json.loads(body).get("error", {})
            msg = f"{err.get('type', 'Error')} ({err.get('code')}): {err.get('message')}"
        except ValueError:
            msg = body[:500]
        sys.exit(redact(f"API error {e.code}: {msg}"))


def redact(text):
    # Never let the token reach the terminal (e.g. inside paging "next" URLs).
    token = load_env().get("IG_ACCESS_TOKEN", "")
    if token:
        text = text.replace(token, "<TOKEN>")
    return text


def show(obj):
    if isinstance(obj, dict):
        obj = {k: v for k, v in obj.items() if k != "paging"}
    print(redact(json.dumps(obj, indent=2, ensure_ascii=False)))


# ---------- commands ----------
def cmd_check(_):
    if is_fb_token():
        show(call(ig_user_id(), {"fields": "id,username,name,media_count,followers_count"}))
        print("\nToken type: Facebook-style (Unified login), using graph.facebook.com.")
        return
    me = call("me", {"fields": "user_id,username,account_type,media_count,followers_count"})
    show(me)
    exp = load_env().get("IG_TOKEN_EXPIRES_AT")
    if exp:
        when = datetime.fromtimestamp(int(exp), tz=timezone.utc)
        days = (int(exp) - time.time()) / 86400
        print(f"\nToken expires: {when:%Y-%m-%d %H:%M} UTC (~{days:.0f} days left)")
    else:
        print("\nToken expiry unknown. Run `python3 ig.py refresh` to extend it and record the expiry.")


def cmd_refresh(_):
    if is_fb_token():
        sys.exit("This is a Facebook-style (Unified login) token; the Instagram refresh endpoint does not apply. "
                 "If it stops working, generate a new one on the app's API setup page.")
    res = call("refresh_access_token", {"grant_type": "ig_refresh_token"})
    new_token = res.get("access_token")
    if not new_token:
        sys.exit("Refresh did not return a token.")
    expires_at = int(time.time()) + int(res.get("expires_in", 0))
    save_env_value("IG_ACCESS_TOKEN", new_token)
    save_env_value("IG_TOKEN_EXPIRES_AT", str(expires_at))
    when = datetime.fromtimestamp(expires_at, tz=timezone.utc)
    print(f"Token refreshed and saved to .env. New expiry: {when:%Y-%m-%d} UTC")


def cmd_media(a):
    show(call(f"{ig_user_id()}/media", {
        "fields": "id,caption,media_type,permalink,timestamp,like_count,comments_count",
        "limit": a.limit,
    }))


def cmd_insights(_):
    show(call(f"{ig_user_id()}/insights", {
        "metric": "reach,views,accounts_engaged,total_interactions,likes,comments,shares,saves",
        "period": "day",
        "metric_type": "total_value",
    }))


def cmd_media_insights(a):
    show(call(f"{a.media_id}/insights", {"metric": "reach,views,likes,comments,shares,saved,total_interactions"}))


def cmd_publish(a):
    user_id = ig_user_id()
    params = {"image_url": a.image_url}
    if a.caption:
        params["caption"] = a.caption
    container = call(f"{user_id}/media", params, method="POST")
    cid = container["id"]
    print(f"Container created: {cid}. Waiting for processing...")
    for _ in range(30):
        status = call(cid, {"fields": "status_code"}).get("status_code")
        if status == "FINISHED":
            break
        if status in ("ERROR", "EXPIRED"):
            sys.exit(f"Media processing failed: {status}")
        time.sleep(2)
    res = call(f"{user_id}/media_publish", {"creation_id": cid}, method="POST")
    print(f"Published. Media ID: {res.get('id')}")


def upload_local_video(cid, path):
    """Resumable upload of a local file into an existing REELS container."""
    data = Path(path).read_bytes()
    req = urllib.request.Request(
        f"https://rupload.facebook.com/ig-api-upload/{API_VERSION}/{cid}", data=data, method="POST",
        headers={"Authorization": f"OAuth {get_token()}", "offset": "0", "file_size": str(len(data))})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            res = json.loads(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(redact(f"Upload failed {e.code}: {e.read().decode(errors='replace')[:500]}"))
    if not res.get("success"):
        sys.exit(redact(f"Upload failed: {res}"))
    print(f"Uploaded {len(data) / 1e6:.1f} MB.")


def gcs_signed_url(path, minutes=60):
    """Upload a local file to the private GCS bucket and return a short-lived signed URL.

    Needs GCS_BUCKET in .env and a service-account key at GCP_KEY_FILE (default gcp-key.json).
    Run ig.py with .venv/bin/python (google-cloud-storage is installed there).
    """
    from datetime import timedelta
    from google.cloud import storage

    env = load_env()
    key = Path(__file__).resolve().parent / env.get("GCP_KEY_FILE", "gcp-key.json")
    if not key.is_file():
        sys.exit(f"Service-account key not found at {key}")
    client = storage.Client.from_service_account_json(str(key))
    blob = client.bucket(env["GCS_BUCKET"]).blob(f"reels/{int(time.time())}-{Path(path).name}")
    blob.upload_from_filename(str(path), content_type="video/mp4")
    print(f"Uploaded to gs://{env['GCS_BUCKET']}/{blob.name}")
    url = blob.generate_signed_url(version="v4", expiration=timedelta(minutes=minutes), method="GET")
    return url, blob


def cmd_publish_reel(a):
    user_id = ig_user_id()
    caption = Path(a.caption_file).read_text().strip() if a.caption_file else a.caption
    tags = __import__("re").findall(r"#\w+", caption or "")
    if len(tags) > 5:
        sys.exit(f"Caption has {len(tags)} hashtags; Instagram allows 5 per post (since Dec 2025). Trim it first.")
    local = Path(a.video).expanduser()
    params = {"media_type": "REELS", "share_to_feed": "true"}
    if a.trial:
        # Trial Reel: shown to non-followers first. MANUAL = you share it later; SS_PERFORMANCE = auto-share if it does well.
        params["trial_params"] = json.dumps({"graduation_strategy": a.trial})
        params.pop("share_to_feed")
    blob = None
    use_gcs = local.is_file() and load_env().get("GCS_BUCKET")
    if use_gcs:
        params["video_url"], blob = gcs_signed_url(local)
    elif local.is_file():
        params["upload_type"] = "resumable"
    else:
        params["video_url"] = a.video
    if caption:
        params["caption"] = caption
    if a.audio_id:
        # Licensed track from Instagram's library (see `ig.py audio`). Volumes are 1-100; 1 = practically silent.
        params["audio_configuration"] = json.dumps({"audio_id": a.audio_id, "audio_volume": a.audio_volume,
                                                    "video_volume": 100})
    container = call(f"{user_id}/media", params, method="POST")
    cid = container["id"]
    if local.is_file() and not use_gcs:
        upload_local_video(cid, local)
    print(f"Reel container created: {cid}. Instagram is processing the video (can take a few minutes)...")
    for _ in range(60):  # up to ~10 minutes
        status = call(cid, {"fields": "status_code,status"})
        code = status.get("status_code")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            sys.exit(f"Video processing failed: {code} {status.get('status', '')}")
        time.sleep(10)
    else:
        sys.exit(f"Still processing after 10 minutes. Container {cid} was not published.")
    res = call(f"{user_id}/media_publish", {"creation_id": cid}, method="POST")
    mid = res.get("id")
    link = call(mid, {"fields": "permalink"}).get("permalink") if mid else None
    print(f"Published Reel. Media ID: {mid}" + (f"\n{link}" if link else ""))
    if blob is not None:
        blob.delete()  # Instagram has its own copy now; keep the bucket empty
        print("Removed the temporary copy from the bucket.")


def cmd_audio(a):
    p = {"audio_type": "music", "user_id": ig_user_id()}
    if a.q:
        p["search_query"] = a.q
    for x in call("ig_audio", p).get("audio", []):
        print(f"{x['audio_id']:>18}  {x['duration_in_ms'] // 1000:>4}s  {x['title']} - {x.get('display_artist', '')}")


def main():
    p = argparse.ArgumentParser(description="Instagram API helper")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check").set_defaults(fn=cmd_check)
    sub.add_parser("refresh").set_defaults(fn=cmd_refresh)
    m = sub.add_parser("media"); m.add_argument("--limit", type=int, default=10); m.set_defaults(fn=cmd_media)
    sub.add_parser("insights").set_defaults(fn=cmd_insights)
    mi = sub.add_parser("media-insights"); mi.add_argument("media_id"); mi.set_defaults(fn=cmd_media_insights)
    pb = sub.add_parser("publish"); pb.add_argument("image_url"); pb.add_argument("--caption"); pb.set_defaults(fn=cmd_publish)
    pr = sub.add_parser("publish-reel", help="VIDEO is a local .mp4 path or a public URL")
    pr.add_argument("video"); pr.add_argument("--caption"); pr.add_argument("--caption-file")
    pr.add_argument("--trial", choices=["MANUAL", "SS_PERFORMANCE"],
                    help="post as a Trial Reel (non-followers only); reportedly needs ~200 followers")
    pr.add_argument("--audio-id", help="attach a library track by audio_id (from `ig.py audio`)")
    pr.add_argument("--audio-volume", type=int, default=1, help="music volume 1-100 (default 1 = muted feel)")
    au = sub.add_parser("audio", help="list trending music (or search with --q)")
    au.add_argument("--q"); au.set_defaults(fn=cmd_audio)
    sub.add_parser("limit", help="posts used/allowed in the last 24 h").set_defaults(
        fn=lambda _: show(call(f"{ig_user_id()}/content_publishing_limit", {"fields": "config,quota_usage"})))
    pr.set_defaults(fn=cmd_publish_reel)
    a = p.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
