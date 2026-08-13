"""Download IKEA worktop photos, pick fill-frame surface close-ups, crop studio bg."""
from __future__ import annotations

import json
import ssl
import urllib.request
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
CT_DIR = ROOT / "public" / "textures" / "ikea" / "countertops"
CANDIDATES = ROOT / "scripts" / "ikea-texture-candidates.json"
MANIFEST = ROOT / "scripts" / "ikea-manifest.json"

UA = "kitchen-planner/1.0"
CTX = ssl.create_default_context()
WHITE_DIFF = 22
INSET = 0.07
# Product shots that never yield a usable albedo (solid white laminates).
SOLID_FALLBACK = {
    "ikea-ekbacken-white-high-gloss": "#F5F4F0",
    "ikea-jarstorp-white": "#F3F2EE",
}


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, context=CTX, timeout=60) as res:
        return res.read()


def content_bbox(im: Image.Image, thresh: int = WHITE_DIFF) -> tuple[int, int, int, int] | None:
    rgb = im.convert("RGB")
    white = Image.new("RGB", rgb.size, (255, 255, 255))
    gray = ImageChops.difference(rgb, white).convert("L")
    bw = gray.point(lambda v: 255 if v > thresh else 0)
    bw = bw.filter(ImageFilter.MaxFilter(5))
    return bw.getbbox()


def white_frac(im: Image.Image, thresh: int = 238) -> float:
    rgb = im.convert("RGB").resize((160, 160), Image.Resampling.BILINEAR)
    pix = rgb.load()
    n = 160 * 160
    white = 0
    for y in range(160):
        for x in range(160):
            r, g, b = pix[x, y]
            if r >= thresh and g >= thresh and b >= thresh:
                white += 1
    return white / n


def quadrant_std(im: Image.Image) -> float:
    """3D corner shots have uneven brightness across the frame; close-ups don't."""
    g = im.convert("L").resize((48, 48), Image.Resampling.BILINEAR)
    pix = g.load()
    means = []
    for oy in (0, 24):
        for ox in (0, 24):
            total = 0
            for y in range(oy, oy + 24):
                for x in range(ox, ox + 24):
                    total += pix[x, y]
            means.append(total / (24 * 24))
    mean = sum(means) / 4
    var = sum((m - mean) ** 2 for m in means) / 4
    return var**0.5


def shot_score(im: Image.Image) -> float:
    """Lower is better — fill-frame surface beats a 3D slab on white paper."""
    return white_frac(im) * 1.4 + quadrant_std(im) / 70.0


def inset_box(
    box: tuple[int, int, int, int], size: tuple[int, int], frac: float
) -> tuple[int, int, int, int]:
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    dx, dy = int(w * frac), int(h * frac)
    x0 = max(0, x0 + dx)
    y0 = max(0, y0 + dy)
    x1 = min(size[0], x1 - dx)
    y1 = min(size[1], y1 - dy)
    if x1 - x0 < 64 or y1 - y0 < 64:
        return box
    return x0, y0, x1, y1


def crop_surface(im: Image.Image) -> Image.Image:
    box = content_bbox(im)
    if box is None:
        w, h = im.size
        return im.crop(inset_box((0, 0, w, h), im.size, 0.04))
    cropped = im.crop(inset_box(box, im.size, INSET))
    w, h = cropped.size
    if w > h * 1.35:
        side = h
        x0 = (w - side) // 2
        cropped = cropped.crop((x0, 0, x0 + side, h))
    elif h > w * 1.35:
        side = w
        cropped = cropped.crop((0, 0, w, side))
    return cropped


def save_jpg(im: Image.Image, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    rgb = im.convert("RGB")
    max_edge = 2048
    if max(rgb.size) > max_edge:
        rgb.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
    rgb.save(dest, "JPEG", quality=90, optimize=True)


def pick_best(urls: list[str]) -> tuple[str, Image.Image, float]:
    best: tuple[str, Image.Image, float] | None = None
    for url in urls:
        try:
            raw = fetch(url)
            im = Image.open(BytesIO(raw))
            im.load()
        except Exception as e:
            print(f"  FAIL {url.split('/')[-1][:48]}  {e}")
            continue
        score = shot_score(im)
        print(
            f"  {score:5.3f}  w={white_frac(im):4.0%}  q={quadrant_std(im):5.1f}  "
            f"{url.split('/')[-1].split('?')[0]}"
        )
        if best is None or score < best[2]:
            best = (url, im, score)
    if best is None:
        raise RuntimeError("no downloadable candidate")
    return best


def drop_map(entry: dict, color: str) -> None:
    entry.pop("map", None)
    entry.pop("file", None)
    entry.pop("source", None)
    entry["color"] = color


def main() -> None:
    cands = json.loads(CANDIDATES.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    by_id = {c["id"]: c for c in manifest["countertops"]}

    for cid, info in cands.items():
        print(f"\n{cid}")
        entry = by_id.get(cid)
        if cid in SOLID_FALLBACK:
            if entry:
                drop_map(entry, SOLID_FALLBACK[cid])
            dest = CT_DIR / info["file"]
            if dest.exists():
                dest.unlink()
            print(f"  solid {SOLID_FALLBACK[cid]} (no usable surface photo)")
            continue

        url, im, score = pick_best(info["urls"])
        out = crop_surface(im)
        dest = CT_DIR / info["file"]
        save_jpg(out, dest)
        if entry:
            entry["source"] = url
            entry["map"] = f"/textures/ikea/countertops/{info['file']}"
            entry["file"] = info["file"]
        print(f"  -> {dest.name}  {out.size[0]}x{out.size[1]}  score={score:.3f}")

    MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"\nWrote {len(cands)} entries")


if __name__ == "__main__":
    main()
