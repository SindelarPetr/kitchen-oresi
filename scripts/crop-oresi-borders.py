"""Crop Oresi vzorníky samples using the known studio layout + inset."""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path("public/textures/oresi")

# Empirically measured on oresi.cz sample cards (1191×1684 and scaled variants)
FX0, FX1 = 0.138, 0.862
FY0, FY1 = 0.128, 0.775
INSET_PX = 5


def main() -> None:
    n = 0
    for path in sorted(ROOT.rglob("*")):
        if path.suffix.lower() not in {".png", ".webp", ".jpg", ".jpeg"}:
            continue
        im = Image.open(path)
        w, h = im.size
        x0 = int(w * FX0) + INSET_PX
        x1 = int(w * FX1) - INSET_PX
        y0 = int(h * FY0) + INSET_PX
        y1 = int(h * FY1) - INSET_PX
        out = im.crop((x0, y0, x1, y1))
        kwargs = {}
        if path.suffix.lower() == ".png":
            kwargs["optimize"] = True
        elif path.suffix.lower() == ".webp":
            kwargs.update(quality=90, method=4)
        out.save(path, **kwargs)
        n += 1
        print(f"{path.relative_to(ROOT)}  {w}x{h} -> {out.size[0]}x{out.size[1]}")
    print(f"cropped {n}")


if __name__ == "__main__":
    main()
