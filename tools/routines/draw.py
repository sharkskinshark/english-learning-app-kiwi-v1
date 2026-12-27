"""Draws the comic pictures of 日常生活 as SVG. render.js turns them into pictures/routines/*.webp.

    python3 tools/routines/draw.py OUT_FOLDER [name ...] && node tools/routines/render.js OUT_FOLDER

The learner is an original kiwi bird with a yellow scarf. The pictures are drawn
here line by line; no other artwork is copied. kit.py holds what they share.
"""
import sys
from pathlib import Path

import evening
import morning
import school
import shop

WIDTH, HEIGHT = 500, 430
PICTURES = {**morning.PICTURES, **evening.PICTURES, **school.PICTURES, **shop.PICTURES}


def main():
    folder = Path(sys.argv[1])
    folder.mkdir(parents=True, exist_ok=True)
    for name in sys.argv[2:] or PICTURES:
        background, body = PICTURES[name]()
        # The noise filter gives the lines their hand-drawn wobble.
        (folder / f"{name}.svg").write_text(f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" width="{WIDTH}" height="{HEIGHT}">
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
<rect width="{WIDTH}" height="{HEIGHT}" fill="{background}"/><g filter="url(#ink)">{body}</g></svg>
""", encoding="utf-8")


if __name__ == "__main__":
    main()
