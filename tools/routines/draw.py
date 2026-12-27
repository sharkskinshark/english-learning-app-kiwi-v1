"""Draws the comic pictures of 日常生活 as SVG. render.js turns them into pictures/routines/*.webp.

    python3 tools/routines/draw.py OUT_FOLDER && node tools/routines/render.js OUT_FOLDER

The learner is an original kiwi bird with a yellow scarf. The pictures are drawn
here line by line; no other artwork is copied.
"""
import sys
from pathlib import Path

INK = "#2b2a28"
WIDTH, HEIGHT = 500, 430
RESTING_WING = "M-8 34 q-30 6 -34 34 q22 2 38 -14"


def path(d, fill="none", width=5, stroke=INK):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>'


def circle(x, y, r, fill, width=4):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{INK}" stroke-width="{width}"/>'


def place(transform, *parts):
    return f'<g transform="{transform}">{"".join(parts)}</g>'


def text(x, y, size, words, fill=INK):
    return f'<text x="{x}" y="{y}" text-anchor="middle" font-size="{size}" font-weight="700" fill="{fill}" font-family="DejaVu Sans Mono,monospace">{words}</text>'


def kiwi(eye="open", legs="stand", bag=False, wing=RESTING_WING, front=""):
    """The bird, about 210 high, with its middle at 0,0. `front` is drawn over the body."""
    parts = []
    if legs == "stand":
        parts.append(path("M-18 94 v34 l-18 6 M-18 128 l14 8 M18 94 v34 l18 6 M18 128 l-10 9"))
    elif legs == "shoes":  # striped socks and red shoes
        for x in (-22, 20):
            parts.append(path(f"M{x - 7} 92 h14 v32 h-14 z", "#ffffff", 4) + path(f"M{x - 7} 102 h14 M{x - 7} 112 h14", width=4, stroke="#4f8fc4"))
            parts.append(path(f"M{x - 10} 122 h20 q16 4 20 18 h-40 z", "#d8432f", 4))
    elif legs == "run":
        for x, y, turn in ((-22, 90, 48), (22, 90, -38)):
            parts.append(place(f"translate({x} {y}) rotate({turn})", path("M-7 0 h14 v32 h-14 z", "#ffffff", 4), path("M-7 10 h14 M-7 20 h14", width=4, stroke="#4f8fc4"),
                               path("M-10 30 h20 q16 4 20 18 h-40 z", "#d8432f", 4)))
    if bag:
        parts.append(path("M-62 6 q-34 0 -34 34 v26 q0 14 16 14 h30 z", "#4f8fc4") + path("M-92 48 h28"))
    parts.append(path("M-2 -88 C48 -92 58 -44 50 -16 C84 14 82 96 2 98 C-78 98 -84 22 -48 -10 C-62 -48 -44 -86 -2 -88 Z", "#a9764a"))
    parts.append(path("M-6 98 C-44 92 -44 34 4 30 C52 34 48 92 6 98", "#e3c49a", 0, "none"))
    parts.append(path("M-6 -88 q-4 -20 -18 -22 M0 -88 q2 -22 14 -26 M-3 -88 q-1 -16 -2 -28", width=4))
    parts.append(path("M46 -52 C84 -52 112 -34 124 -10 C98 -26 72 -30 48 -30 Z", "#f4dcae"))
    parts.append(path("M12 -54 q8 8 16 0") if eye == "closed" else f'<circle cx="20" cy="-52" r="5.5" fill="{INK}"/>')
    parts.append('<ellipse cx="8" cy="-30" rx="10" ry="6" fill="#e58f7b" opacity=".75"/>')
    parts.append(path("M-50 -14 C-20 6 26 4 52 -16 L54 2 C24 20 -24 20 -54 4 Z", "#f2b632"))
    parts.append(path("M-40 10 l-12 30 l18 -4 l8 -24", "#f2b632"))
    if bag:
        parts.append(path("M-34 14 q-14 28 -4 54", width=6, stroke="#31678f"))
    parts.append(front)
    parts.append(path(wing, "#8f6038"))
    return "".join(parts)


def backpack(x, y, scale=1):
    return place(f"translate({x} {y}) scale({scale})", path("M-14 -52 q14 -18 28 0"), path("M-40 -20 q0 -32 40 -32 q40 0 40 32 v62 h-80 z", "#4f8fc4"),
                 path("M-26 8 h52 v34 h-52 z", "#7fb3d5"), path("M-26 20 h52"))


def lunch_bag(x, y, scale=1):
    return place(f"translate({x} {y}) scale({scale})", path("M-20 -26 q20 -34 40 0"), path("M-36 -26 h72 l6 62 h-84 z", "#f2a65a"),
                 path("M-42 0 h84", width=4), path("M-8 8 h16 v12 h-16 z", "#fff6cf", 4))


def wake_up():
    return "#cfe3ee", "".join([
        path("M-10 330 H510 V440 H-10Z", "#e9cfa6"),
        path("M330 50 h120 v120 h-120 z", "#fff6cf"), path("M390 50 v120 M330 110 h120"), circle(418, 82, 16, "#f7b733"),
        path("M40 180 v200 M40 220 h30", width=9), path("M62 250 q10 -34 60 -32 q50 0 50 34 z", "#ffffff"),
        place("translate(170 224) rotate(-10)", kiwi("closed", "none")),
        path("M60 290 C150 254 300 262 440 288 V370 H60 Z", "#7fb3d5"),
        path("M60 290 C150 254 300 262 440 288 V312 C300 288 150 284 60 316Z", "#ffffff"),
        path("M160 340 h.1 M230 326 h.1 M300 342 h.1 M370 330 h.1 M110 350 h.1", width=14, stroke="#f2f7fb"), path("M440 240 v150", width=9),
        path("M46 26 h130 v64 h-130 z", "#ffffff"), text(111, 72, 42, "6:40", "#c4472f"),
        path("M30 58 h-14 M192 58 h16 M200 28 l12 -10", width=4)])


def wash():
    foam = "".join(circle(x, y, r, "#ffffff", 3) for x, y, r in ((92, -20, 9), (78, -14, 8), (104, -8, 7)))
    brush = path("M58 28 L98 -12", width=7, stroke="#4f8fc4") + path("M92 -22 l16 12", width=9, stroke="#ffffff") + foam
    return "#d5ece4", "".join([
        path("M0 86 H510 M0 172 H510 M0 258 H510 M84 0 V330 M168 0 V330 M252 0 V330 M336 0 V330 M420 0 V330", width=3, stroke="#bfdcd2"),
        path("M-10 330 H510 V440 H-10Z", "#b9cfd8"),
        path("M300 34 h150 q12 0 12 12 v128 q0 12 -12 12 h-150 q-12 0 -12 -12 v-128 q0 -12 12 -12 z", "#eef8fb"), path("M312 90 l40 -36 M318 120 l70 -64", width=4, stroke="#c5dfe8"),
        place("translate(170 226)", kiwi(wing="M-2 38 q30 -22 66 -10 q-10 26 -48 34", front=brush)),
        path("M296 288 h176 q-6 62 -62 66 v80 h-52 v-80 q-56 -4 -62 -66 z", "#ffffff"), path("M286 288 h196", width=8),
        path("M426 286 v-36 q0 -18 -20 -18 q-18 0 -18 18", width=9, stroke="#8d949b"), path("M388 262 q-7 12 0 18 q7 -6 0 -18", "#7fc4e8", 3),
        path("M306 286 v-34 h34 v34 z", "#f2b632"), path("M316 252 l-8 -30 M330 252 l8 -34", width=6, stroke="#d8432f"),
        path("M438 256 h36 l-4 32 h-28z", "#ffffff", 4), path("M446 256 v-10 h20 v10", "#d8432f", 4), path("M444 270 h24", width=5, stroke="#4f8fc4"),
        path("M22 150 h76", width=8), path("M34 150 h52 v96 h-52z", "#f2a65a"), path("M34 222 h52", width=4, stroke="#fff6cf")])


def bathroom():
    bubbles = "".join(circle(x, y, r, "#ffffff", 3) for x, y, r in ((104, 22, 9), (122, 14, 11), (138, 28, 8)))
    return "#d5e4ec", "".join([
        path("M0 86 H510 M0 172 H510 M0 258 H510 M84 0 V330 M168 0 V330 M252 0 V330 M336 0 V330 M420 0 V330", width=3, stroke="#c0d3dd"),
        path("M-10 330 H510 V440 H-10Z", "#b9cfd8"),
        path("M22 176 h84 v92 h-84z", "#ffffff"), path("M50 192 h18", width=6, stroke="#8d949b"),
        path("M16 268 h124 q0 56 -46 66 v56 h-54 v-60 q-24 -14 -24 -62z", "#ffffff"), path("M10 268 h136", width=10),
        path("M330 288 h146 q-6 62 -52 66 v80 h-46 v-80 q-46 -4 -48 -66 z", "#ffffff"), path("M320 288 h166", width=8),
        path("M446 286 v-60 q0 -22 -26 -22 q-24 0 -24 22", width=11, stroke="#8d949b"), path("M428 196 h26", width=9, stroke="#8d949b"),
        path("M396 236 v44", width=9, stroke="#7fc4e8"),
        path("M448 268 h34 v18 h-34z", "#f7b5c8", 4),
        place("translate(248 226)", kiwi(wing="M10 34 q60 -26 124 -2 q-50 30 -112 18"), bubbles)])


def get_dressed():
    comb = path("M-62 -92 l50 -20", width=9, stroke="#4f8fc4") + path("M-46 -96 l5 13 M-36 -100 l5 13 M-26 -104 l5 13 M-16 -108 l5 13", width=4, stroke="#4f8fc4")
    return "#efe6f5", "".join([
        path("M-10 336 H510 V440 H-10Z", "#dcb98c"), path("M40 396 q130 -34 270 0 q-130 32 -270 0z", "#8fc1a9"),
        path("M18 52 h150", width=9), path("M62 52 v12 l-34 20 h68 l-34 -20", width=4),
        path("M36 84 h16 q10 12 20 0 h16 l24 24 l-16 16 l-10 -8 v62 h-48 v-62 l-10 8 l-16 -16z", "#7fc48a"),
        path("M132 52 v24", width=4), path("M114 76 h38 l6 94 h-20 l-5 -56 l-5 56 h-20z", "#4f8fc4"),
        path("M382 50 q54 -30 108 0 v284 h-108z", "#ffffff"), path("M396 62 q40 -20 80 0 v258 h-80z", "#dff0f6"), path("M408 130 l40 -50 M412 170 l50 -64", width=4, stroke="#ffffff"),
        place("translate(244 246)", kiwi(wing="M-26 26 q-26 -40 -24 -112 q-20 -14 -30 6 q-8 84 32 136", front=comb))])


def breakfast():
    flakes = "".join(circle(x, y, 7, fill, 2.5) for x, y, fill in ((240, 296, "#a8643a"), (262, 290, "#d99a3e"), (284, 297, "#8a2f3b"), (306, 293, "#a8643a")))
    return "#fbe6d0", "".join([
        path("M60 40 h100 v90 h-100z", "#d9eef7"), path("M110 40 v90"),
        place("translate(210 215)", kiwi(legs="none", wing="M30 40 q34 -4 50 20 q-24 14 -46 0")),
        path("M-10 300 H510 V440 H-10Z", "#c98f55"), path("M20 350 h120 M260 390 h160 M330 340 h90", width=3, stroke="#a26d3a"),
        path("M210 300 h130 q-6 58 -65 58 q-59 0 -65 -58z", "#ffffff"), path("M216 300 q58 -26 118 0 q-58 16 -118 0z", "#f6ecd2"), flakes,
        path("M300 292 L346 236", width=7, stroke="#8d949b"),
        '<ellipse cx="418" cy="354" rx="62" ry="15" fill="#ffffff" stroke="#2b2a28" stroke-width="5"/>',
        path("M394 318 q0 -52 24 -52 q24 0 24 52z", "#fff8ee"), path("M392 318 q0 34 26 34 q26 0 26 -34z", "#e9785e"),
        path("M66 250 l14 -26 h40 l14 26 v88 h-68z", "#ffffff"), text(100, 302, 22, "MILK", "#31678f")])


def take_bags():
    watch = path("M46 34 l16 24", width=13, stroke="#31678f") + circle(54, 46, 13, "#ffffff") + path("M54 46 v-7 M54 46 l5 3", width=3)
    return "#f6e3ea", "".join([
        path("M-10 330 H510 V440 H-10Z", "#dcb98c"),
        path("M270 60 h170 v14 h-170z", "#c98f55"), path("M286 60 v-32 h16 v32 M302 60 v-40 h18 v40 M322 60 l10 -36 l16 4 l-8 32", "#8fc1a9", 4), circle(410, 42, 17, "#7fc48a"),
        path("M250 268 h244 v16 h-244z", "#c98f55"), path("M268 284 v106 M476 284 v106", width=9),
        path("M460 212 h28 v56 h-28z", "#7fc4e8", 4), path("M466 212 v-14 h16 v14", "#d8432f", 4), path("M460 236 h28", width=4),
        backpack(410, 224), lunch_bag(308, 230),
        place("translate(140 236)", kiwi(wing="M-4 36 q34 -14 66 6 q-14 28 -50 22"), watch)])


def leave_home():
    return "#dfe8d2", "".join([
        path("M-10 336 H510 V440 H-10Z", "#c9a679"), path("M28 372 h190 l22 40 h-234z", "#8fc1a9"),
        path("M296 60 h160 v276 h-160z", "#dff0f6"), path("M298 268 q80 -26 156 4 v62 h-156z", "#a9cf8d", 4), circle(420, 104, 17, "#f7b733"),
        path("M296 60 l-54 26 v284 l54 -34z", "#d98f5c"), circle(256, 230, 6, "#f2b632"),
        path("M46 32 h130 v64 h-130 z", "#ffffff"), text(111, 78, 42, "7:10", "#c4472f"),
        place("translate(120 254)", kiwi(legs="shoes", bag=True, wing="M8 30 q36 -8 62 18 q-24 18 -56 8"))])


def run_on_pavement():
    trees = "".join(path(f"M{x} 250 v-60", width=11, stroke="#8f6038") + circle(x, 150, 46, "#8fc77c") for x in (60, 420))
    return "#dff0f6", "".join([
        circle(250, 50, 20, "#f7b733"), path("M-10 250 q130 -50 260 -10 t260 0 v60 H-10z", "#c5e0ac", 4), trees,
        path("M-10 268 H510 V372 H-10Z", "#d8d2c4"), path("M90 268 l-26 104 M240 268 l-12 104 M390 268 l6 104", width=3, stroke="#b5ad9b"),
        path("M-10 372 H510 V440 H-10Z", "#7c8084"), path("M30 408 h70 M200 408 h70 M370 408 h70", width=9, stroke="#ffffff"),
        path("M112 296 h-44 M100 322 h-34 M120 348 h-36", width=5),
        place("translate(230 200) rotate(8)", kiwi(legs="run", bag=True, wing="M8 30 q36 -8 62 18 q-24 18 -56 8"))])


def cross_road():
    zebra = "".join(path(f"M{250 + i * 52} 334 h30 l14 84 h-34z", "#ffffff", 0, "none") for i in range(5))
    red_man = f'<circle cx="398" cy="56" r="4" fill="#fff"/>' + path("M398 63 v12 l-4 11 M398 75 l4 11 M390 72 v-6 h16 v6", width=4, stroke="#fff")
    return "#dff0f6", "".join([
        path("M-10 252 V170 h80 v-44 h80 v60 h60 v66z", "#f3d8b6"), path("M20 192 h24 v24 h-24z M96 150 h26 v26 h-26z", "#fff6cf", 4),
        path("M-10 252 H510 V318 H-10Z", "#d8d2c4"), path("M-10 318 H510 V440 H-10Z", "#7c8084"), zebra,
        path("M398 60 v230", width=10), path("M352 34 h92 v132 h-92z", "#3b3d40"), '<circle cx="398" cy="68" r="22" fill="#d8432f"/><circle cx="398" cy="130" r="24" fill="#2f4a37"/>', red_man,
        place("translate(150 156)", kiwi(legs="shoes", bag=True))])


PICTURES = {
    "morning-wake-up": wake_up, "morning-bathroom": bathroom, "morning-wash": wash, "morning-get-dressed": get_dressed, "morning-breakfast": breakfast,
    "morning-take-bags": take_bags, "morning-leave-home": leave_home, "morning-run": run_on_pavement, "morning-cross-road": cross_road,
}


def main():
    folder = Path(sys.argv[1])
    folder.mkdir(parents=True, exist_ok=True)
    for name, draw in PICTURES.items():
        background, body = draw()
        # The noise filter gives the lines their hand-drawn wobble.
        (folder / f"{name}.svg").write_text(f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" width="{WIDTH}" height="{HEIGHT}">
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
<rect width="{WIDTH}" height="{HEIGHT}" fill="{background}"/><g filter="url(#ink)">{body}</g></svg>
""", encoding="utf-8")


if __name__ == "__main__":
    main()
