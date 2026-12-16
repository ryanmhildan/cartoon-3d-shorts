"""Fetch Poly Haven (CC0) assets for the "dunia hidup" kit into public/hidup/.

usage:
  .venv/Scripts/python.exe tools/polyhaven.py tex <id> [<id> ...] [--res=2k]
      -> public/hidup/tex/<id>_diff.jpg, _nor.jpg (OpenGL normal), _rough.jpg
  .venv/Scripts/python.exe tools/polyhaven.py model <id> [<id> ...] [--res=1k]
      -> public/hidup/models/<id>/<id>.glb (gltf + bin + textures packed into one .glb, the render browser fails on
         separate files) and, if the model has an alpha map, textures/<id>_alpha_1k.jpg (kit.ts loads it for leaves)
Existing files are skipped.
"""
import json
import os
import struct
import sys

import requests

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "hidup")
API = "https://api.polyhaven.com/files/"
UA = {"User-Agent": "cartoon-shorts-asset-fetch"}


def get(url):
    r = requests.get(url, headers=UA, timeout=120)
    r.raise_for_status()
    return r.content


def save(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)


def tex(i, res):
    d = requests.get(API + i, headers=UA, timeout=60).json()
    for key, suf in (("Diffuse", "diff"), ("nor_gl", "nor"), ("Rough", "rough")):
        out = os.path.join(ROOT, "tex", f"{i}_{suf}.jpg")
        if os.path.exists(out):
            continue
        if key not in d:
            print(f"  {i}: no {key}, skipped")
            continue
        save(out, get(d[key][res]["jpg"]["url"]))
    print(f"tex {i} ok")


def pack_glb(gltf, files):
    """gltf json + {uri: bytes} -> glb bytes (one buffer, images as bufferViews)"""
    blob = bytearray()

    def add(data):
        while len(blob) % 4:
            blob.append(0)
        off = len(blob)
        blob.extend(data)
        return off

    old = [files[b["uri"]] for b in gltf.get("buffers", [])]
    offs = [add(b) for b in old]
    for bv in gltf.get("bufferViews", []):
        bv["byteOffset"] = bv.get("byteOffset", 0) + offs[bv["buffer"]]
        bv["buffer"] = 0
    for im in gltf.get("images", []):
        uri = im.pop("uri")
        data = files[uri]
        off = add(data)
        gltf["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(data)})
        im["bufferView"] = len(gltf["bufferViews"]) - 1
        im["mimeType"] = "image/png" if uri.lower().endswith(".png") else "image/jpeg"
    while len(blob) % 4:
        blob.append(0)
    gltf["buffers"] = [{"byteLength": len(blob)}]
    js = json.dumps(gltf, separators=(",", ":")).encode()
    js += b" " * ((4 - len(js) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    return (struct.pack("<III", 0x46546C67, 2, total) + struct.pack("<II", len(js), 0x4E4F534A) + js
            + struct.pack("<II", len(blob), 0x004E4942) + bytes(blob))


def model(i, res):
    out = os.path.join(ROOT, "models", i, f"{i}.glb")
    if os.path.exists(out):
        print(f"model {i} exists")
        return
    d = requests.get(API + i, headers=UA, timeout=60).json()
    g = d["gltf"][res]["gltf"]
    gltf = json.loads(get(g["url"]))
    files = {}
    for rel, info in g["include"].items():
        files[rel] = get(info["url"])
    alpha = [k for k in files if "_alpha_" in k]
    save(out, pack_glb(gltf, files))
    for k in alpha:
        save(os.path.join(ROOT, "models", i, "textures", f"{i}_alpha_1k.jpg"), files[k])
    print(f"model {i} ok ({os.path.getsize(out) // 1024} KB){' +alpha' if alpha else ''}")


def main():
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    res = next((x.split("=")[1] for x in sys.argv if x.startswith("--res=")), None)
    if len(a) < 2 or a[0] not in ("tex", "model"):
        sys.exit(__doc__)
    for i in a[1:]:
        (tex if a[0] == "tex" else model)(i, res or ("2k" if a[0] == "tex" else "1k"))


if __name__ == "__main__":
    main()
