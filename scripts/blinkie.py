#!/usr/bin/env python3
"""Draws the animated 88x31 site button for every theme.

    python3 scripts/blinkie.py

Reads the colours from src/lib/themes.ts and writes public/5ee5.gif (green)
and public/5ee5-<theme>.gif: a tiny terminal that types "5ee5.dev", then
blinks its cursor. The text is a tiny hand-drawn pixel font, so it stays crisp at 1x.
Needs Pillow.
"""

import re
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

W, H = 88, 31
TEXT = "5ee5.dev"

# A hand-drawn 9px pixel font, only the glyphs the button needs.
GLYPHS = {
    "5": ["######", "##....", "##....", "#####.", "....##", "....##", "....##", "##..##", ".####."],
    "e": ["......", "......", ".####.", "##..##", "##..##", "######", "##....", "##..##", ".####."],
    "d": ["....##", "....##", ".#####", "##..##", "##..##", "##..##", "##..##", "##..##", ".#####"],
    "v": ["......", "......", "##..##", "##..##", "##..##", "##..##", ".####.", ".####.", "..##.."],
    ".": ["..", "..", "..", "..", "..", "..", "..", "##", "##"],
    "$": ["..##..", ".#####", "##....", "##....", ".####.", "....##", "....##", "#####.", "..##.."],
}
GAP = 1


def text_width(text):
    return sum(len(GLYPHS[ch][0]) + GAP for ch in text) - GAP if text else 0


def draw_text(px, x, y, text, colour):
    for ch in text:
        rows = GLYPHS[ch]
        for dy, row in enumerate(rows):
            for dx, bit in enumerate(row):
                if bit == "#":
                    px[x + dx, y + dy] = colour
        x += len(rows[0]) + GAP
    return x


def load_themes():
    src = (ROOT / "src/lib/themes.ts").read_text()
    out = []
    for name, body in re.findall(r'name: "(\w+)",(.*?)\n    },\n  }', src, re.S):
        colors = dict(re.findall(r'"?([\w-]+)"?: "(#[0-9a-fA-F]{6})"', body))
        out.append((name, colors))
    return out


def rgb(hex_):
    return tuple(int(hex_[i : i + 2], 16) for i in (1, 3, 5))


def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def frame(c, typed, cursor):
    bg, edge, muted, accent = (rgb(c[k]) for k in ("background", "edge", "muted", "accent-text"))
    im = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(im)

    # Window: border plus a title bar with three dots, like a tmux pane.
    d.rectangle([0, 0, W - 1, H - 1], outline=edge)
    d.line([1, 7, W - 2, 7], fill=edge)
    for i, dot in enumerate((accent, mix(bg, muted, 0.6), mix(bg, muted, 0.35))):
        d.rectangle([3 + i * 4, 3, 4 + i * 4, 4], fill=dot)

    # Prompt line, with a one-pixel glow under the typed text.
    px = im.load()
    # Centred in the pane below the title bar, finished text and cursor included.
    full = text_width("$") + 4 + text_width(TEXT) + GAP + 5
    y = 8 + (H - 9 - 9) // 2
    x = draw_text(px, (W - full) // 2, y, "$", muted) + 4
    glow = mix(bg, accent, 0.28)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        draw_text(px, x + dx, y + dy, TEXT[:typed], glow)
    end = draw_text(px, x, y, TEXT[:typed], accent)
    if cursor:
        cx = end + (GAP if typed else 0)
        d.rectangle([cx, y, cx + 4, y + 8], fill=accent)

    # Scanlines: every other row a touch darker.
    for row in range(1, H - 1, 2):
        for col in range(1, W - 1):
            px[col, row] = mix(px[col, row], (0, 0, 0), 0.18)
    return im


def main():
    for name, colors in load_themes():
        frames, times = [], []
        for n in range(len(TEXT) + 1):  # type it out
            frames.append(frame(colors, n, True))
            times.append(140 if n else 400)
        for _ in range(4):  # then blink
            frames += [frame(colors, len(TEXT), False), frame(colors, len(TEXT), True)]
            times += [450, 450]
        times[-1] = 1800  # rest before it loops
        out = PUBLIC / ("5ee5.gif" if name == "green" else f"5ee5-{name}.gif")
        frames[0].save(
            out, save_all=True, append_images=frames[1:], duration=times, loop=0,
            optimize=True, disposal=1,
        )
        print(f"wrote public/{out.name} ({out.stat().st_size} B)")


if __name__ == "__main__":
    main()
