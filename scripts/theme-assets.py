#!/usr/bin/env python3
"""Recolours the green site images for every other theme.

    python3 scripts/theme-assets.py

Reads the themes from src/lib/themes.ts and writes, beside each original in
public/, e.g. e5-gentoo.png and e5-gentoo.ico. Each pixel
keeps its brightness and takes the matching colour from the theme's swatch
ramp; neutral greys stay neutral, so only the green is replaced. Needs Pillow.
"""

import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
# The 88x31 button is drawn per theme by scripts/blinkie.py instead.
SOURCES = ["e5.png", "e5.ico"]


def load_themes():
    src = (ROOT / "src/lib/themes.ts").read_text()
    themes = re.findall(r'name: "(\w+)",\s*swatches: \[([^\]]*)\]', src)
    return [(name, re.findall(r'"(#[0-9a-fA-F]{6})"', sw)) for name, sw in themes]


def rgb(hex_):
    return tuple(int(hex_[i : i + 2], 16) for i in (1, 3, 5))


def luma(c):
    r, g, b = c
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255


def ramp(swatches):
    """A 256-entry lookup: brightness -> colour, through black, the swatches and white."""
    stops = sorted(
        [(0.0, (0, 0, 0)), (1.0, (255, 255, 255))]
        + [(luma(rgb(s)), rgb(s)) for s in swatches]
    )
    table = []
    for i in range(256):
        y = i / 255
        for (y0, c0), (y1, c1) in zip(stops, stops[1:]):
            if y0 <= y <= y1:
                t = 0 if y1 == y0 else (y - y0) / (y1 - y0)
                table.append(tuple(round(a + (b - a) * t) for a, b in zip(c0, c1)))
                break
    return table


def recolour(im, table):
    im = im.convert("RGBA")
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            lo, hi = min(r, g, b), max(r, g, b)
            # How colourful the pixel is: greys keep their grey.
            sat = 0 if hi == 0 else (hi - lo) / hi
            grey = round(luma((r, g, b)) * 255)
            tr, tg, tb = table[grey]
            px[x, y] = (
                round(grey + (tr - grey) * sat),
                round(grey + (tg - grey) * sat),
                round(grey + (tb - grey) * sat),
                a,
            )
    return im


def main():
    themes = load_themes()[1:]  # the first is the green the originals already are
    for source in SOURCES:
        path = PUBLIC / source
        stem, ext = path.stem, path.suffix
        for name, swatches in themes:
            table = ramp(swatches)
            out = PUBLIC / f"{stem}-{name}{ext}"
            if ext == ".ico":
                ico = Image.open(path)
                sizes = sorted(ico.info["sizes"])
                frames = []
                for size in sizes:
                    ico.size = size
                    frames.append(recolour(ico, table))
                frames[-1].save(out, sizes=sizes, append_images=frames[:-1])
            else:
                im = Image.open(path)
                mode = im.mode
                im = recolour(im, table)
                if mode == "RGB":
                    im = im.convert("RGB")
                im.save(out, optimize=True)
            print(f"wrote public/{out.name}")


if __name__ == "__main__":
    main()
