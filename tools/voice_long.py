"""Narrator for a long video, one ElevenLabs call per chapter (cached) -> voice.wav + words.json + chapters.json.

usage: .venv/Scripts/python.exe tools/voice_long.py projects/<slug>/script.txt projects/<slug> [--gap=0.9]

script.txt: chapters start with a line "## <chapter title>" (not spoken); one sentence per line under it.
Each chapter's audio is cached in <out_dir>/cache/voice_<hash>/ by its text + voice settings, so after an edit
only the changed chapters cost ElevenLabs credits. Chapters are joined with --gap seconds of silence.
chapters.json = [{"title": "...", "start": 0.0, "end": 61.2, "words": 140}, ...]  (seconds; for music "from" and
YouTube chapter timestamps)
"""
import hashlib
import json
import os
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from voice import elevenlabs, load_env  # noqa: E402

SETTINGS = ("ELEVENLABS_VOICE_ID", "ELEVENLABS_MODEL_ID", "ELEVENLABS_STABILITY", "ELEVENLABS_SIMILARITY",
            "ELEVENLABS_STYLE", "ELEVENLABS_SPEED")


def chapters(text):
    out, cur = [], None
    for line in text.splitlines():
        line = line.strip()
        if line.startswith("## "):
            cur = {"title": line[3:].strip(), "lines": []}
            out.append(cur)
        elif line:
            if cur is None:
                cur = {"title": "Pembuka", "lines": []}
                out.append(cur)
            cur["lines"].append(line)
    return [c for c in out if c["lines"]]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) < 2:
        sys.exit(__doc__)
    gap = float(next((a.split("=")[1] for a in sys.argv if a.startswith("--gap=")), 0.9))
    src, out_dir = args
    chs = chapters(open(src, encoding="utf-8").read())
    if not chs:
        sys.exit("ERROR: script is empty")
    env = load_env()
    sig = json.dumps([env.get(k, "") for k in SETTINGS])
    cache = os.path.join(out_dir, "cache")
    os.makedirs(cache, exist_ok=True)
    audio, words, info, t, new_chars = [], [], [], 0.0, 0
    for i, c in enumerate(chs, 1):
        text = "\n".join(c["lines"])
        if len(text) > 4800:
            sys.exit(f"ERROR: chapter {i} '{c['title']}' has {len(text)} characters; split it (max ~4800 per call)")
        d = os.path.join(cache, f"voice_{hashlib.sha1((sig + text).encode()).hexdigest()[:10]}")
        if not os.path.exists(os.path.join(d, "words.json")):
            os.makedirs(d, exist_ok=True)
            wav, w = elevenlabs(text, d)
            json.dump(w, open(os.path.join(d, "words.json"), "w", encoding="utf-8"), ensure_ascii=False)
            new_chars += len(text)
            print(f"  new chapter {i}: {c['title']} ({len(text)} characters)")
        x, sr = sf.read(os.path.join(d, "voice.wav"), dtype="float32")
        w = json.load(open(os.path.join(d, "words.json"), encoding="utf-8"))
        if i > 1:
            audio.append(np.zeros(int(gap * sr), np.float32))
            t += gap
        words += [{"word": e["word"], "start": round(e["start"] + t, 3), "end": round(e["end"] + t, 3)} for e in w]
        info.append({"title": c["title"], "start": round(t, 3), "end": round(t + len(x) / sr, 3), "words": len(w)})
        audio.append(x)
        t += len(x) / sr
    sf.write(os.path.join(out_dir, "voice.wav"), np.concatenate(audio), sr)
    json.dump(words, open(os.path.join(out_dir, "words.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    json.dump(info, open(os.path.join(out_dir, "chapters.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"OK: voice.wav {t:.1f}s ({t / 60:.1f} min), {len(words)} words, {len(info)} chapters, "
          f"{len(words) / t:.2f} words/s; new ElevenLabs characters this run: {new_chars} -> {out_dir}")


if __name__ == "__main__":
    main()
