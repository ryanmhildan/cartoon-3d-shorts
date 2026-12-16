"""Upload video ke channel YouTube sendiri, dengan jadwal tayang.

Contoh:
  .venv/Scripts/python.exe tools/upload.py --login
  .venv/Scripts/python.exe tools/upload.py ayam_jam --at "2026-11-20 17:00"
  .venv/Scripts/python.exe tools/upload.py ayam_jam kucing_jatuh --at "2026-11-20 17:00" --every 24
  .venv/Scripts/python.exe tools/upload.py ayam_jam --private        (upload private, tanpa jadwal)
  .venv/Scripts/python.exe tools/upload.py ayam_jam --dry-run        (cek judul/deskripsi saja)

Jam ditulis dalam WIB (UTC+7). Judul diambil dari opsi 1 di out/<slug>/upload.txt
(ganti dengan --title 2 / --title 3, atau --title "Judul sendiri").

Butuh client_secret*.json (OAuth Desktop app dari Google Cloud) di folder project.
Token login disimpan di .youtube_token.json (privat, jangan dibagikan).
Scope yang dipakai hanya youtube.upload.
"""
import argparse
import base64
import datetime as dt
import glob
import hashlib
import http.server
import json
import os
import re
import secrets
import sys
import threading
import time
import urllib.parse
import webbrowser

import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOKEN_FILE = os.path.join(ROOT, ".youtube_token.json")
SCOPE = "https://www.googleapis.com/auth/youtube.upload"
WIB = dt.timezone(dt.timedelta(hours=7))
CHUNK = 8 * 1024 * 1024  # kelipatan 256 KB


def die(msg):
    print("ERROR: " + msg)
    sys.exit(1)


# ---------- OAuth ----------

def load_client():
    files = sorted(glob.glob(os.path.join(ROOT, "client_secret*.json")))
    if not files:
        die("client_secret*.json tidak ditemukan di folder project.")
    with open(files[0], encoding="utf-8") as f:
        data = json.load(f)
    c = data.get("installed") or data.get("web")
    if not c:
        die("Format client_secret tidak dikenal (harus tipe Desktop app).")
    return c


def login(client):
    """Login sekali lewat browser (loopback + PKCE), simpan refresh token."""
    verifier = secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    state = secrets.token_urlsafe(16)
    result = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            if "code" in q or "error" in q:
                result.update({k: v[0] for k, v in q.items()})
                ok = "code" in q and q.get("state", [""])[0] == state
                body = ("Login berhasil. Tab ini boleh ditutup." if ok else "Login gagal. Lihat terminal.")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.end_headers()
                self.wfile.write(f"<html><body style='font-family:sans-serif'><h2>{body}</h2></body></html>".encode())
            else:
                self.send_response(404)
                self.end_headers()

        def log_message(self, *a):
            pass

    server = http.server.HTTPServer(("127.0.0.1", 0), Handler)
    redirect = f"http://127.0.0.1:{server.server_port}"
    url = client["auth_uri"] + "?" + urllib.parse.urlencode({
        "client_id": client["client_id"],
        "redirect_uri": redirect,
        "response_type": "code",
        "scope": SCOPE,
        "access_type": "offline",
        "prompt": "consent",
        "state": state,
        "code_challenge": challenge,
        "code_challenge_method": "S256",
    })
    print("Membuka browser untuk login Google. Kalau tidak terbuka, salin link ini:\n" + url + "\n")
    webbrowser.open(url)
    t = threading.Thread(target=lambda: [server.handle_request() for _ in range(20) if not result])
    t.daemon = True
    t.start()
    t.join(timeout=300)
    server.server_close()
    if "code" not in result:
        die("Login tidak selesai: " + result.get("error", "waktu habis (5 menit)"))
    if result.get("state") != state:
        die("Login ditolak: state tidak cocok.")
    r = requests.post(client["token_uri"], data={
        "code": result["code"],
        "client_id": client["client_id"],
        "client_secret": client.get("client_secret", ""),
        "redirect_uri": redirect,
        "grant_type": "authorization_code",
        "code_verifier": verifier,
    }, timeout=60)
    if r.status_code != 200:
        die(f"Gagal menukar kode login ({r.status_code}): {r.text[:300]}")
    tok = r.json()
    if "refresh_token" not in tok:
        die("Google tidak memberi refresh token. Cabut akses di myaccount.google.com/permissions lalu login lagi.")
    save_token(tok)
    print("Login tersimpan di .youtube_token.json")
    return tok


def save_token(tok):
    tok["expires_at"] = time.time() + int(tok.get("expires_in", 3600)) - 60
    with open(TOKEN_FILE, "w", encoding="utf-8") as f:
        json.dump(tok, f)


def access_token(client):
    if not os.path.exists(TOKEN_FILE):
        tok = login(client)
    else:
        with open(TOKEN_FILE, encoding="utf-8") as f:
            tok = json.load(f)
    if time.time() < tok.get("expires_at", 0):
        return tok["access_token"]
    r = requests.post(client["token_uri"], data={
        "client_id": client["client_id"],
        "client_secret": client.get("client_secret", ""),
        "refresh_token": tok["refresh_token"],
        "grant_type": "refresh_token",
    }, timeout=60)
    if r.status_code != 200:
        print("Login lama sudah tidak berlaku (status 'Testing' kedaluwarsa tiap 7 hari). Login ulang...")
        tok = login(client)
        return tok["access_token"]
    new = r.json()
    new["refresh_token"] = tok["refresh_token"]
    save_token(new)
    return new["access_token"]


# ---------- upload.txt ----------

def parse_upload_txt(slug, title_choice):
    path = os.path.join(ROOT, "out", slug, "upload.txt")
    if not os.path.exists(path):
        die(f"{path} tidak ada.")
    with open(path, encoding="utf-8") as f:
        text = f.read().replace("\r\n", "\n")
    sec = {}
    cur = None
    for line in text.split("\n"):
        head = line.strip().upper()
        if head.startswith("JUDUL"):
            cur = "judul"
        elif head == "DESKRIPSI":
            cur = "deskripsi"
        elif head == "HASHTAG":
            cur = "hashtag"
        elif cur:
            sec.setdefault(cur, []).append(line)
    titles = [re.sub(r"^\s*\d+[.)]\s*", "", l).strip() for l in sec.get("judul", []) if l.strip()]
    if title_choice.isdigit():
        i = int(title_choice) - 1
        if not 0 <= i < len(titles):
            die(f"Opsi judul {title_choice} tidak ada di upload.txt.")
        title = titles[i]
    else:
        title = title_choice.strip()
    desc = "\n".join(sec.get("deskripsi", [])).strip()
    tags_line = " ".join(l.strip() for l in sec.get("hashtag", []) if l.strip())
    hashtags = re.findall(r"#\w+", tags_line)
    description = (desc + "\n\n" + " ".join(hashtags)).strip()
    tags = [h[1:] for h in hashtags]
    if not title or len(title) > 100:
        die("Judul kosong atau lebih dari 100 karakter.")
    if len(description) > 5000:
        die("Deskripsi lebih dari 5000 karakter.")
    return title, description, tags


# ---------- upload ----------

def upload(client, slug, title, description, tags, publish_at, privacy):
    video = os.path.join(ROOT, "out", slug, slug + ".mp4")
    if not os.path.exists(video):
        die(f"{video} tidak ada.")
    size = os.path.getsize(video)
    status = {"privacyStatus": privacy, "selfDeclaredMadeForKids": False, "containsSyntheticMedia": False}
    if publish_at:
        status["privacyStatus"] = "private"
        status["publishAt"] = publish_at.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    body = {
        "snippet": {
            "title": title,
            "description": description,
            "tags": tags,
            "categoryId": "27",  # Education
            "defaultLanguage": "id",
            "defaultAudioLanguage": "id",
        },
        "status": status,
    }
    r = requests.post(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        headers={
            "Authorization": "Bearer " + access_token(client),
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Type": "video/mp4",
            "X-Upload-Content-Length": str(size),
        },
        data=json.dumps(body), timeout=60)
    if r.status_code != 200:
        die(f"YouTube menolak permintaan upload ({r.status_code}): {r.text[:500]}")
    session = r.headers["Location"]

    sent = 0
    tries = 0
    with open(video, "rb") as f:
        while True:
            f.seek(sent)
            chunk = f.read(CHUNK)
            end = sent + len(chunk) - 1
            try:
                r = requests.put(session, data=chunk, timeout=300, headers={
                    "Authorization": "Bearer " + access_token(client),
                    "Content-Length": str(len(chunk)),
                    "Content-Range": f"bytes {sent}-{end}/{size}",
                })
            except requests.RequestException as e:
                r = None
                err = str(e)
            if r is not None and r.status_code in (200, 201):
                print(f"  100%")
                return r.json()
            if r is not None and r.status_code == 308:
                rng = r.headers.get("Range")
                sent = int(rng.split("-")[1]) + 1 if rng else 0
                tries = 0
                print(f"  {sent * 100 // size}%")
                continue
            if r is not None and r.status_code not in (500, 502, 503, 504):
                die(f"Upload gagal ({r.status_code}): {r.text[:500]}")
            tries += 1
            if tries > 6:
                die("Upload gagal berkali-kali: " + (r.text[:300] if r is not None else err))
            time.sleep(2 ** tries)
            # tanya YouTube sudah sampai mana
            q = requests.put(session, timeout=60, headers={
                "Authorization": "Bearer " + access_token(client),
                "Content-Length": "0",
                "Content-Range": f"bytes */{size}",
            })
            if q.status_code in (200, 201):
                return q.json()
            rng = q.headers.get("Range")
            sent = int(rng.split("-")[1]) + 1 if rng else 0


def parse_time(s):
    for fmt in ("%Y-%m-%d %H:%M", "%Y-%m-%dT%H:%M"):
        try:
            return dt.datetime.strptime(s, fmt).replace(tzinfo=WIB)
        except ValueError:
            pass
    die(f'Format jam salah: "{s}". Contoh: "2026-11-20 17:00" (WIB).')


def main():
    ap = argparse.ArgumentParser(description="Upload video ke YouTube dengan jadwal tayang (WIB).")
    ap.add_argument("slugs", nargs="*", help="slug video di out/<slug>/")
    ap.add_argument("--at", help='jam tayang video pertama, WIB, mis. "2026-11-20 17:00"')
    ap.add_argument("--every", type=float, default=24, help="jarak antar video (jam), default 24")
    ap.add_argument("--title", default="1", help="nomor opsi judul di upload.txt atau judul sendiri")
    ap.add_argument("--private", action="store_true", help="upload private tanpa jadwal")
    ap.add_argument("--public", action="store_true", help="langsung publik (butuh project yang lolos audit)")
    ap.add_argument("--login", action="store_true", help="login ulang ke Google")
    ap.add_argument("--dry-run", action="store_true", help="tampilkan isi upload tanpa mengupload")
    ap.add_argument("--force", action="store_true", help="upload lagi walau sudah pernah")
    a = ap.parse_args()

    client = None if a.dry_run else load_client()
    if a.login:
        login(client)
        if not a.slugs:
            return
    if not a.slugs:
        ap.print_help()
        return
    modes = sum([bool(a.at), a.private, a.public])
    if modes != 1:
        die("Pilih salah satu: --at \"YYYY-MM-DD HH:MM\", --private, atau --public.")

    first = parse_time(a.at) if a.at else None
    if first and first < dt.datetime.now(WIB) + dt.timedelta(minutes=20):
        die("Jam tayang harus minimal 20 menit dari sekarang.")

    for i, slug in enumerate(a.slugs):
        when = first + dt.timedelta(hours=a.every * i) if first else None
        title, desc, tags = parse_upload_txt(slug, a.title)
        record = os.path.join(ROOT, "out", slug, "youtube.json")
        print(f"\n[{slug}] {title}")
        print("  tayang: " + (when.strftime("%Y-%m-%d %H:%M WIB") if when else ("publik sekarang" if a.public else "private")))
        if a.dry_run:
            print("  tags: " + ", ".join(tags))
            print("  --- deskripsi ---\n" + desc + "\n  -----------------")
            continue
        if os.path.exists(record) and not a.force:
            with open(record, encoding="utf-8") as f:
                old = json.load(f)
            print(f"  sudah pernah diupload: https://youtu.be/{old['id']} (pakai --force untuk upload lagi)")
            continue
        res = upload(client, slug, title, desc, tags, when, "public" if a.public else "private")
        vid = res["id"]
        info = {
            "id": vid,
            "url": f"https://youtu.be/{vid}",
            "title": title,
            "publishAt": res.get("status", {}).get("publishAt"),
            "privacyStatus": res.get("status", {}).get("privacyStatus"),
            "uploaded": dt.datetime.now(WIB).isoformat(timespec="seconds"),
        }
        with open(record, "w", encoding="utf-8") as f:
            json.dump(info, f, ensure_ascii=False, indent=2)
        with open(os.path.join(ROOT, "topics", "uploaded.txt"), "a", encoding="utf-8") as f:
            f.write(f"{info['uploaded']}\t{slug}\t{info['url']}\t{info['publishAt'] or info['privacyStatus']}\t{title}\n")
        print(f"  selesai: {info['url']}  (cek di studio.youtube.com)")


if __name__ == "__main__":
    main()
