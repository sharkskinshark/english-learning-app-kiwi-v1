"""What the comic pictures of 日常生活 share: the pen, the kiwi and the things around it."""
INK = "#2b2a28"
RESTING_WING = "M-8 34 q-30 6 -34 34 q22 2 38 -14"


def path(d, fill="none", width=5, stroke=INK):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>'


def circle(x, y, r, fill, width=4):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{INK}" stroke-width="{width}"/>'


def place(transform, *parts):
    return f'<g transform="{transform}">{"".join(parts)}</g>'


def text(x, y, size, words, fill=INK):
    return f'<text x="{x}" y="{y}" text-anchor="middle" font-size="{size}" font-weight="700" fill="{fill}" font-family="DejaVu Sans Mono,monospace">{words}</text>'


def kiwi(eye="open", legs="stand", bag=False, wing=RESTING_WING, front="", scarf="#f2b632"):
    """The bird, about 210 high, with its middle at 0,0. `front` is drawn over the body."""
    parts = []
    if legs == "stand":
        parts.append(path("M-18 94 v34 l-18 6 M-18 128 l14 8 M18 94 v34 l18 6 M18 128 l-10 9"))
    elif legs == "shoes":  # striped socks and red shoes
        for x in (-22, 20):
            parts.append(path(f"M{x - 7} 92 h14 v32 h-14 z", "#ffffff", 4) + path(f"M{x - 7} 102 h14 M{x - 7} 112 h14", width=4, stroke="#4f8fc4"))
            parts.append(path(f"M{x - 10} 122 h20 q16 4 20 18 h-40 z", "#d8432f", 4))
    elif legs == "slippers":
        for x in (-22, 20):
            parts.append(path(f"M{x} 92 v32") + path(f"M{x - 12} 122 h16 q18 2 22 16 h-38 z", "#f7b5c8", 4))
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
    parts.append(path("M-50 -14 C-20 6 26 4 52 -16 L54 2 C24 20 -24 20 -54 4 Z", scarf))
    parts.append(path("M-40 10 l-12 30 l18 -4 l8 -24", scarf))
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


def room(floor="#dcb98c"):
    return path("M-10 330 H510 V440 H-10Z", floor)


def tiles(line):
    return path("M0 86 H510 M0 172 H510 M0 258 H510 M84 0 V330 M168 0 V330 M252 0 V330 M336 0 V330 M420 0 V330", width=3, stroke=line)


def desk(x, y, width, colour="#c98f55"):
    return path(f"M{x + 16} {y + 14} V404 M{x + width - 16} {y + 14} V404", width=9) + path(f"M{x} {y} h{width} v16 h{-width} z", colour)


def chair(x, y, colour="#e9785e"):
    """From the side, with its back on the left. The seat is at y."""
    return path(f"M{x + 6} {y} V{y + 74} M{x + 62} {y} V{y + 74}", width=8) + path(f"M{x} {y - 78} h14 v78 h56 v12 h-70 z", colour)


def book(x, y, colour, turn=0):
    return place(f"translate({x} {y}) rotate({turn})", path("M-28 -36 h56 v72 h-56 z", colour), path("M-18 -36 v72", width=4), path("M-6 -20 h24 M-6 -8 h24", width=4, stroke="#ffffff"))


def flat_book(x, y, colour, width=84):
    return path(f"M{x} {y} h{width} v16 h{-width} z", colour, 4) + path(f"M{x + 8} {y + 8} h{width - 8}", width=3, stroke="#ffffff")


def open_book(x, y, scale=1):
    return place(f"translate({x} {y}) scale({scale})", path("M0 0 q-24 -16 -56 -6 v44 q32 -10 56 6 q24 -16 56 -6 v-44 q-32 -10 -56 6 z", "#ffffff"), path("M0 0 v44", width=4),
                 path("M-44 8 q18 -4 32 2 M-44 20 q18 -4 32 2 M12 10 q16 -6 32 -2 M12 22 q16 -6 32 -2", width=3, stroke="#8d949b"))


def window(x, y, sky="#d9eef7", width=100, height=90):
    return path(f"M{x} {y} h{width} v{height} h{-width}z", sky) + path(f"M{x + width / 2} {y} v{height} M{x} {y + height / 2} h{width}", width=4)


def lamp(x, y, is_on=True):
    """A desk lamp that stands on y."""
    light = path(f"M{x + 26} {y - 72} l58 72 h-104 z", "#fff3a8", 0, "none") if is_on else ""
    return light + path(f"M{x - 34} {y} h44 M{x - 14} {y} v-46 l26 -32", width=7) + path(f"M{x + 4} {y - 98} l40 14 l-6 26 l-44 -14 z", "#d8432f")


def tree(x, y=250):
    return path(f"M{x} {y} v-60", width=11, stroke="#8f6038") + circle(x, y - 100, 46, "#8fc77c")


def ball(x, y, r=20):
    return circle(x, y, r, "#ffffff") + path(f"M{x - r * .4} {y - r * .3} l{r * .4} {-r * .3} l{r * .4} {r * .3} l{-r * .15} {r * .5} h{-r * .5} z", INK, 2) + path(f"M{x - r * .4} {y - r * .3} l{-r * .5} {-r * .1} M{x + r * .4} {y - r * .3} l{r * .5} {-r * .1} M{x} {y + r * .3} v{r * .6}", width=3)


def goal(x, y, width, height):
    """A football goal with its left foot at x, y."""
    step = 22
    net = " ".join([f"M{x + i} {y} v{-height}" for i in range(step, width, step)] + [f"M{x} {y - i} h{width}" for i in range(step, height, step)])
    return path(f"M{x} {y} v{-height} h{width} v{height} z", "#ffffff", 0, "none").replace("/>", ' opacity=".45"/>') + path(net, width=2, stroke="#9aa3a8") + path(f"M{x} {y} v{-height} h{width} v{height}", width=13) + path(f"M{x} {y} v{-height} h{width} v{height}", width=6, stroke="#ffffff")


def bubble(x, y, width, height, words, size=24, tail=30):
    """A speech bubble with its top left corner at x, y. The tail points down at x + tail."""
    return path(f"M{x + 12} {y} h{width - 24} q12 0 12 12 v{height - 24} q0 12 -12 12 h{-(width - 24 - tail)} l-14 20 l-4 -20 h{-(tail - 18)} q-12 0 -12 -12 v{-(height - 24)} q0 -12 12 -12 z", "#ffffff", 4) + text(x + width / 2, y + height / 2 + size * .36, size, words)


FORWARD = "M8 30 q36 -8 62 18 q-24 18 -56 8"  # a wing that holds something out, its tip at 70,48
UP = "M6 34 q14 -58 58 -74 q12 40 -26 84"  # a raised wing, its tip at 64,-40
