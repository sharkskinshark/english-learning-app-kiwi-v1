"""The pictures of the five school stories: class, football, laps, clean and pack."""
from kit import (FORWARD, INK, UP, backpack, ball, book, bubble, chair, circle, desk, flat_book, goal, kiwi,
                 lunch_bag, open_book, path, place, room, text, tree, window)

RED, YELLOW, GREEN, BLUE, PURPLE = "#d8432f", "#f2b632", "#7fc48a", "#4f8fc4", "#c7a3dc"  # scarves of the class
WALL, FLOOR, SKY = "#f3e9d2", "#dcb98c", "#dff0f6"
GLASSES = circle(20, -52, 15, "none") + path("M35 -52 h12 M5 -54 l-18 -4", width=4)


def bird(x, y, scale=1, scarf=YELLOW, flip=False, turn=0, **look):
    """A kiwi with its middle at x, y. flip: it looks to the left."""
    return place(f"translate({x} {y}) rotate({turn}) scale({-scale if flip else scale} {scale})", kiwi(scarf=scarf, **look))


def board(x, y, width, height, *marks):
    return path(f"M{x} {y} h{width} v{height} h{-width} z", "#3f6b52") + path(f"M{x} {y} h{width} v{height} h{-width} z", width=9, stroke="#a26d3a") + "".join(marks)


def chalk(d):
    return path(d, width=4, stroke="#ffffff")


def field(horizon=230):
    return circle(440, 46, 20, "#f7b733") + path("M40 70 q10 -24 34 -14 q20 -22 40 2 q22 0 18 20 h-90 q-14 -2 -2 -8z", "#ffffff", 3) + path(f"M-10 {horizon} H510 V440 H-10Z", "#a5d38c")


def school_building(x, y):
    return path(f"M{x} {y} v-120 h200 v120 z", "#f3d8b6") + path(f"M{x + 74} {y - 120} l26 -34 l26 34 z", "#d98f5c") + "".join(
        path(f"M{x + dx} {y - 96 + dy} h26 v24 h-26 z", "#fff6cf", 4) for dx in (20, 62, 112, 154) for dy in (0, 42))


# Good morning, class

def gate():
    bars = path("M306 150 v196 M330 150 v196 M354 150 v196 M306 172 h72 M306 320 h72", width=6)
    cap = path("M-46 -72 q46 -44 92 -2 z", "#31678f") + path("M36 -74 h34", width=8, stroke="#31678f")
    return SKY, "".join([
        school_building(30, 268), path("M-10 268 H510 V440 H-10Z", "#d8d2c4"), path("M284 104 h26 v248 h-26z M474 104 h26 v248 h-26z", "#d98f5c"), path("M270 60 h240 v46 h-240z", "#ffffff"), text(390, 93, 28, "SCHOOL"), bars,
        bird(418, 262, .92, BLUE, True, front=cap, wing=UP), bird(130, 262, .96, legs="shoes", bag=True, wing=UP), bubble(120, 60, 142, 56, "Hello!", 24, 26)])


def stairs():
    return WALL, "".join([
        path("M-10 440 V372 H110 V336 H200 V300 H290 V264 H380 V228 H510 V440 Z", "#c9d2d8"), path("M110 372 v68 M200 336 v104 M290 300 v140 M380 264 v176", width=3, stroke="#8d949b"),
        path("M404 74 h84 v154 h-84z", "#d98f5c"), circle(418, 156, 5, YELLOW), path("M418 92 h56 v34 h-56z", "#d9eef7", 4), path("M400 32 h92 v30 h-92z", "#ffffff", 4), text(446, 55, 20, "3A"),
        window(40, 50),
        bird(222, 188, .86, legs="run", bag=True, wing=FORWARD, turn=-4)])


def hook():
    return WALL, "".join([
        room(FLOOR), path("M300 60 h180 v18 h-180z", "#c98f55"), "".join(path(f"M{x} 78 v18 q0 14 14 10", width=7, stroke="#8d949b") for x in (324, 384, 444)),
        place("translate(392 158)", path("M-20 -26 q20 -60 40 0"), lunch_bag(0, 0)),
        chair(238, 306), desk(320, 270, 170), backpack(222, 344, .84), flat_book(360, 254, GREEN),
        bird(116, 246, legs="shoes", wing="M8 26 q40 -14 78 6 q-24 26 -70 22")])


def turn_in():
    return WALL, "".join([
        room(FLOOR), board(290, 44, 190, 110, chalk("M316 78 h60 M316 100 h90 M316 122 h44")),
        path("M250 264 h244 v130 h-244z", "#c98f55"), path("M240 250 h264 v18 h-264z", "#dcb98c"), path("M330 300 h84 v18 h-84z", "#dcb98c", 4),
        flat_book(300, 234, RED), flat_book(304, 218, GREEN), flat_book(298, 202, BLUE), path("M430 250 v-34 h34 v34 z", "#ffffff", 4), path("M438 214 v-28 M448 214 v-34 M456 214 l6 -26", width=5, stroke=RED),
        bird(130, 246, legs="shoes", wing="M8 26 q46 -40 100 -42 q-18 42 -84 60"), place("translate(236 176) rotate(-8)", path("M-34 -24 h68 v50 h-68z", "#ffffff"), path("M-22 6 h44 M-22 16 h30", width=3, stroke="#8d949b")), text(236, 172, 17, "NAME", BLUE)])


def friend():
    return WALL, "".join([
        room(FLOOR), window(200, 44), bubble(20, 26, 152, 66, "Ready?", 25, 80), bubble(338, 26, 124, 66, "Yes!", 27, 40),
        bird(120, 244, .96, GREEN, legs="shoes", bag=True, wing=UP), bird(386, 244, .96, flip=True, legs="shoes", wing=FORWARD)])


def look_at_board():
    return WALL, "".join([
        room(FLOOR), board(250, 36, 230, 146, text(365, 92, 32, "1 English", "#ffffff"), chalk("M286 122 h150 M286 146 h100")),
        chair(70, 306), bird(150, 214, legs="none", wing=FORWARD), desk(190, 290, 260), open_book(290, 246, .8),
        path("M356 268 h84 v22 h-84z", BLUE), path("M366 278 h60", width=4, stroke="#ffffff"), path("M380 266 l10 -20", width=6, stroke=YELLOW)])


def bell_rings():
    return "#f8dfc0", "".join([
        room(FLOOR), path("M250 60 h190 v170 h-190z", "#d9eef7"), circle(400, 100, 18, "#f7b733"), path("M252 200 q90 -30 186 0 v28 h-186z", "#8fc77c", 3),
        path("M250 60 l-56 -20 v210 l56 -20z", "#eef8fb"), path("M440 60 l50 -20 v210 l-50 -20z", "#eef8fb"), path("M240 236 h210", width=10),
        path("M46 64 q34 -44 68 0 l8 34 h-84z", YELLOW), circle(80, 106, 9, RED), path("M22 50 l-10 -12 M16 78 h-14 M138 50 l10 -12 M144 78 h14", width=5),
        bird(150, 254, legs="shoes", wing="M8 26 q30 -44 72 -60 q2 44 -44 76")])


def teacher():
    pupils = "".join(bird(x, 358, .72, scarf, legs="none", eye="open") for x, scarf in ((80, GREEN), (216, YELLOW), (352, RED)))
    return WALL, "".join([
        room(FLOOR), board(24, 40, 250, 130, text(149, 116, 30, "Hello!", "#ffffff")), bubble(292, 22, 196, 58, "Good morning!", 22, 100),
        bird(400, 218, .96, PURPLE, True, front=GLASSES, wing=UP), pupils])


# Football time

def run_to_pitch():
    return SKY, "".join([
        field(), goal(330, 246, 140, 82), path("M-10 330 Q250 280 510 330", width=5, stroke="#ffffff"),
        bird(300, 250, .74, GREEN, legs="run", wing=FORWARD, turn=6), bird(120, 254, .92, legs="run", wing=UP, turn=8), bird(430, 296, .8, RED, legs="run", wing=UP, turn=6), ball(226, 372)])


def two_teams():
    def side(places, scarf, flip):
        return "".join(bird(x, y, .62, scarf, flip, legs="shoes") for x, y in places)
    return SKY, "".join([field(200), path("M250 206 V440", width=5, stroke="#ffffff"), side(((150, 214), (70, 262), (170, 318)), YELLOW, False), side(((350, 214), (430, 262), (330, 318)), RED, True), ball(250, 392),
                         text(110, 122, 24, "YELLOW", "#a87400"), text(372, 122, 24, "RED", "#b8321f")])


def goalkeeper():
    def glove(x, y):
        return path(f"M{x - 16} {y + 14} v-24 q4 -10 10 0 q2 -14 10 -2 q8 -10 10 4 q10 -2 6 12 l-8 14 z", GREEN)
    return SKY, "".join([
        field(), goal(60, 300, 380, 220), path("M-10 318 H510", width=5, stroke="#ffffff"),
        bird(250, 250, scarf=RED, legs="shoes", wing="M10 26 q30 -40 84 -46 q-4 40 -54 78", front=path("M-30 24 q-44 -6 -70 -50 q-10 44 40 84 z", "#8f6038")), glove(150, 220), glove(344, 200)])


def dribble():
    def rival(x, flip):
        return bird(x, 232, .84, RED, flip, legs="shoes", wing=UP)
    return SKY, "".join([
        field(), rival(96, False), rival(416, True), path("M150 402 q50 -50 92 -20 t96 -10", width=5, stroke="#ffffff").replace("/>", ' stroke-dasharray="4 14"/>'),
        bird(250, 254, legs="run", wing=UP, turn=10), ball(330, 380, 22), path("M180 126 h-40 l12 -10 M140 126 l12 10", width=5, stroke="#8d949b"), path("M306 112 h50 l-14 -12 M356 112 l-14 12", width=7, stroke=RED)])


def miss():
    return SKY, "".join([
        field(), goal(290, 300, 190, 130), ball(410, 96), path("M230 330 Q300 190 384 108", width=5, stroke="#8d949b").replace("/>", ' stroke-dasharray="4 14"/>'),
        bird(140, 256, eye="open", legs="shoes", wing="M6 34 q0 -60 34 -84 q24 34 0 88"), bubble(150, 36, 130, 58, "Oh no!", 24, 20)])


def top_corner():
    return SKY, "".join([
        field(), goal(250, 320, 230, 220), ball(446, 134, 22), path("M196 350 Q300 260 418 150", width=6, stroke=RED).replace("/>", ' stroke-dasharray="4 14"/>'), path("M400 146 l20 2 l-4 20", width=6, stroke=RED),
        bird(330, 280, .62, RED, True, legs="shoes", wing=UP), bird(110, 256, legs="run", wing=UP, turn=-6)])


def score():
    bits = "".join(path(f"M{x} {y} l8 8", width=8, stroke=colour) for x, y, colour in ((60, 60, RED), (120, 40, BLUE), (180, 70, YELLOW), (250, 40, GREEN), (320, 64, RED), (400, 100, BLUE), (30, 130, GREEN), (290, 120, PURPLE)))
    return SKY, "".join([
        field(), goal(320, 290, 170, 130), ball(440, 270, 18), bits, path("M60 398 h80 M190 404 h90 M320 398 h60", width=5, stroke="#7fae67"),
        bird(100, 228, .82, eye="closed", legs="shoes", wing=UP, turn=-8), bird(234, 210, .94, eye="closed", legs="shoes", wing=UP), bird(360, 266, .66, RED, True, legs="shoes"), bubble(330, 26, 120, 58, "GOAL!", 25, 24)])


def shake_hands():
    return SKY, "".join([
        field(), path("M170 30 h160 v78 h-160z", "#3b3d40"), text(250, 86, 48, "1–0", "#ffffff"), path("M186 108 v30 M314 108 v30", width=7),
        bird(126, 254, legs="shoes", wing="M8 28 q60 -14 112 0 q-20 34 -106 24"), bird(374, 254, scarf=RED, flip=True, legs="shoes", wing="M8 28 q60 -14 112 0 q-20 34 -106 24"), ball(250, 392),
        path("M462 372 h24 v40 h-24z", "#7fc4e8", 4), path("M467 372 v-12 h14 v12", RED, 4)])


# Three laps

def track(y=300):
    """The running track from the side, with three lanes."""
    return path(f"M-10 {y} H510 V440 H-10Z", "#d9785a") + path(f"M-10 {y + 44} H510 M-10 {y + 94} H510", width=4, stroke="#ffffff")


def go_to_track():
    return SKY, "".join([
        field(), tree(60), tree(452), path("M150 330 a110 54 0 0 1 110 -54 h120 a110 54 0 0 1 0 130 h-120 a110 60 0 0 1 -110 -76z", "#d9785a"), path("M214 334 a60 24 0 0 1 60 -24 h90 a50 24 0 0 1 0 56 h-90 a60 28 0 0 1 -60 -32z", "#8fc77c"),
        path("M182 334 a86 40 0 0 1 86 -42 h104 a80 40 0 0 1 0 94 h-104 a86 44 0 0 1 -86 -52z", width=3, stroke="#ffffff"),
        bird(96, 240, .86, legs="shoes", wing=FORWARD), bird(226, 208, .78, GREEN, legs="shoes", wing=UP)])


def shoelaces():
    shoe = "".join([path("M-150 60 V-70 q50 -18 96 4 q26 60 110 72 q70 8 84 54 z", RED), path("M-156 60 h302 v28 h-302 z", "#ffffff"), path("M-54 -58 l44 -22 M-34 -26 l46 -22 M-6 0 l44 -24", width=9, stroke="#ffffff"),
                    path("M-54 -58 l44 -22 M-34 -26 l46 -22 M-6 0 l44 -24", width=3), path("M-28 -72 q-60 -60 -60 -14 q10 28 60 14 q34 -70 62 -30 q4 34 -62 30 l-34 36 M-28 -72 l44 30", width=8), path("M-130 20 h50", width=8, stroke=YELLOW)])
    socks = path("M-140 -70 v-96 h84 v98", "#ffffff") + path("M-140 -120 h84 M-140 -96 h84", width=8, stroke=BLUE)
    return SKY, "".join([path("M-10 250 H510 V440 H-10Z", "#d9785a"), path("M-10 400 H510", width=5, stroke="#ffffff"), place("translate(190 270) scale(.92)", socks, shoe), place("translate(446 220) scale(.6)", socks, shoe)])


def warm_up():
    def arms(x, scarf, flip):
        return bird(x, 250, .92, scarf, flip, eye="closed", legs="shoes", wing="M10 26 q10 -70 40 -122 q28 60 -8 134", front=path("M-30 24 q-50 -40 -48 -110 q42 30 66 104 z", "#8f6038"))
    return SKY, "".join([field(), track(330), path("M44 180 q-20 30 -12 64 M456 180 q20 30 12 64 M226 180 q14 30 0 64 M274 180 q-14 30 0 64", width=5, stroke=BLUE), arms(140, YELLOW, False), arms(360, GREEN, True)])


def start():
    return SKY, "".join([
        field(), tree(440), track(), path("M330 300 L370 440 M344 300 L384 440", width=6, stroke="#ffffff"), text(424, 354, 24, "START", "#ffffff"),
        bird(252, 212, .8, GREEN, legs="shoes", wing=FORWARD, turn=6), bird(130, 262, .9, legs="shoes", wing=FORWARD, turn=6), bubble(20, 28, 220, 58, "Ready, steady, go!", 18, 60)])


def run_slowly():
    heart = path("M0 14 c-30 -22 -20 -44 -4 -40 q6 2 6 8 q2 -8 10 -8 c18 0 18 24 -12 40 z", RED, 4)
    return SKY, "".join([
        field(), tree(60), tree(170), tree(400), track(), path("M112 330 h-52 M104 356 h-60", width=5),
        bird(240, 238, legs="run", wing=FORWARD, turn=4), place("translate(376 180) scale(1.2)", heart), path("M344 150 l-10 -10 M412 150 l10 -10 M378 130 v-14", width=5, stroke=RED), path("M40 40 h110 v50 h-110z", "#ffffff"), text(95, 75, 28, "2 / 3")])


def keep_going():
    sweat = path("M66 -92 q-10 16 0 20 q12 -4 0 -20 M84 -66 q-9 14 0 18 q10 -4 0 -18 M-62 -70 q-9 14 0 18 q10 -4 0 -18", "#7fc4e8", 3)
    return SKY, "".join([
        field(), track(), path("M40 40 h110 v50 h-110z", "#ffffff"), text(95, 75, 28, "3 / 3"), bubble(268, 30, 200, 60, "You can do it!", 21, 130),
        bird(420, 196, .7, GREEN, True, legs="shoes", wing=UP), bird(190, 250, eye="closed", legs="run", wing=FORWARD, turn=12, front=sweat), path("M66 350 h-46 M74 378 h-40", width=5)])


def finish():
    flags = "".join(path(f"M{330 + i * 20} {96 + (i % 2) * 20} h20 v20 h-20 z", INK, 0, "none") for i in range(7))
    return SKY, "".join([
        field(), track(), path("M326 380 V80 M474 300 V80", width=9), path("M330 96 h140 v40 h-140z", "#ffffff", 4), flags, text(400, 84, 26, "FINISH"),
        path("M330 300 L372 440", width=14, stroke="#ffffff"), bird(246, 240, .96, eye="closed", legs="run", wing=UP, turn=8), bird(96, 226, .76, GREEN, legs="run", wing=UP, turn=8)])


def rest():
    bottle = place("translate(98 -8) rotate(-60)", path("M-14 -24 h28 v54 h-28z", "#7fc4e8", 4), path("M-9 -24 v-14 h18 v14", RED, 4))
    towel = path("M-50 -14 C-20 6 26 4 52 -16 L58 6 C24 26 -24 26 -58 8 Z", "#ffffff") + path("M-46 8 v40 h24 v-32", "#ffffff") + path("M-46 38 h24", width=4, stroke=BLUE)
    return SKY, "".join([
        field(), tree(440), path("M60 250 h300 v18 h-300z", "#c98f55"), path("M80 268 v36 M340 268 v36", width=8), bird(190, 220, legs="none", front=towel + bottle, wing="M8 28 q40 -34 88 -40 q0 34 -72 60"),
        path("M46 304 h328 v20 h-328z", "#c98f55"), path("M76 324 v72 M344 324 v72", width=10), path("M176 326 v44 l-16 6 M216 326 v44 l16 6", width=5)])


# Clean and read

def broom(x, y, turn):
    return place(f"translate({x} {y}) rotate({turn})", path("M0 -120 V50", width=9, stroke="#a26d3a"), path("M-24 50 h48 l12 46 h-72 z", YELLOW), path("M-14 64 l-6 30 M0 64 v30 M14 64 l6 30", width=3))


def sweep():
    pan = path("M250 372 h70 v30 h-84 z", BLUE) + path("M320 380 h30 v12 h-30 z", BLUE)
    dust = path("M214 396 h.1 M228 386 h.1 M200 384 h.1 M222 404 h.1", width=9, stroke="#8f6038")
    return WALL, "".join([
        room(FLOOR), board(180, 40, 180, 100), window(400, 50, width=80), bird(100, 236, legs="shoes", wing=FORWARD), broom(176, 300, 8), dust,
        bird(400, 262, .86, GREEN, True, legs="shoes", wing="M8 30 q30 30 44 74 q-40 0 -66 -40"), pan])


def wipe():
    return WALL, "".join([
        room(FLOOR), board(290, 40, 190, 120, chalk("M312 130 h40 M320 110 h20")), bird(404, 214, .8, PURPLE, True, legs="shoes", wing="M6 34 q14 -70 84 -106 q8 50 -48 114"), path("M296 88 h44 v24 h-44z", RED, 4),
        bird(120, 232, scarf=GREEN, legs="shoes", wing="M8 26 q50 -10 90 36 q-36 20 -86 -8"), desk(150, 306, 200), path("M196 306 q-6 -18 18 -16 t40 -2 q14 4 8 18 z", "#f7b5c8"), path("M274 284 q14 -14 26 0 M288 270 q14 -10 26 4", width=4, stroke=BLUE)])


def rubbish_bin():
    return WALL, "".join([
        room(FLOOR), window(60, 50), path("M310 262 h130 l-14 134 h-102z", "#8fb4c4"), path("M300 246 h150 v18 h-150z", "#6f97a8"), path("M346 286 l6 88 M376 286 v88 M404 286 l-6 88", width=4),
        place("translate(330 176) rotate(20)", path("M-18 -10 l10 -12 l16 6 l12 -4 l4 18 l-8 16 l-20 2 l-16 -8 z", "#ffffff", 4), path("M-6 -4 l8 6 l8 -6", width=3)), path("M364 196 q20 10 20 34", width=5, stroke="#8d949b"),
        path("M400 246 q-4 -24 14 -30 q14 14 6 30", "#f7d154", 4), bird(170, 246, legs="shoes", wing="M8 26 q60 -56 132 -66 q-14 50 -112 84")])


def push_chairs():
    return WALL, "".join([
        room(FLOOR), board(150, 36, 220, 96, text(260, 94, 28, "Well done!", "#ffffff")), chair(206, 312), desk(236, 276, 120), chair(364, 312, BLUE), desk(392, 276, 104),
        path("M300 226 l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5z M440 216 l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5z", "#ffe48a", 3),
        bird(116, 246, legs="shoes", wing="M8 26 q50 -20 92 -6 q-24 30 -86 26")])


def shelves(x, y, width, rows, seed=0):
    colours = (RED, BLUE, GREEN, YELLOW, PURPLE)
    parts = [path(f"M{x} {y} h{width} v{rows * 78} h{-width} z", "#e3c49a")]
    for r in range(rows):
        base = y + (r + 1) * 78 - 6
        at = x + 12
        for i in range(99):
            wide = 14 + (i * 7 + r * 5 + seed) % 9
            if at + wide > x + width - 10:
                break
            tall = 40 + (i * 11 + r * 7 + seed) % 20
            if (i + r + seed) % 6 != 5:
                parts.append(path(f"M{at} {base} v{-tall} h{wide} v{tall} z", colours[(i * 2 + r + seed) % 5], 4))
            at += wide
        parts.append(path(f"M{x} {base} h{width}", width=7))
    return "".join(parts)


def quiet_library():
    return "#efe3cf", "".join([
        room("#b98f62"), shelves(20, 40, 150, 4), shelves(350, 40, 140, 4, 2), path("M196 40 h130 v52 h-130z", "#ffffff"), text(261, 75, 26, "Shh..."),
        bird(256, 246, .96, legs="shoes", wing="M10 30 q46 -14 74 -64 q14 40 -30 82")])


def find_books():
    return "#efe3cf", "".join([
        room("#b98f62"), shelves(236, 30, 250, 4, 1), bird(130, 250, legs="shoes", wing="M8 28 q60 -30 104 -108 q24 60 -56 140"), book(258, 142, YELLOW, -10)])


def first_page():
    return "#efe3cf", "".join([
        room("#b98f62"), shelves(330, 36, 150, 3), window(50, 46), bird(170, 218, legs="none", wing=FORWARD), path("M40 292 h420 v18 h-420z", "#c98f55"), path("M66 310 V430 M434 310 V430", width=10),
        open_book(280, 232, 1.35), place("translate(316 256)", path("M-12 6 q0 -16 14 -16 q14 0 16 12 q-12 14 -30 4 z", "#8fc77c", 3)), flat_book(376, 276, RED, 70)])


def borrow():
    card = path("M210 176 h70 v44 h-70z", "#ffffff", 4) + path("M218 186 h20 v22 h-20z", "#8fc1a9", 3) + path("M246 190 h26 M246 202 h20", width=3)
    return "#efe3cf", "".join([
        room("#b98f62"), shelves(340, 30, 146, 2), path("M196 34 h120 v44 h-120z", "#ffffff"), text(256, 64, 21, "LIBRARY"), bird(386, 204, .96, PURPLE, True, legs="none", front=GLASSES, wing=FORWARD),
        path("M256 270 h254 v160 h-254z", "#c98f55"), path("M244 256 h270 v18 h-270z", "#dcb98c"), flat_book(286, 240, RED), flat_book(290, 224, GREEN),
        bird(120, 252, legs="shoes", bag=True, wing="M8 26 q46 -40 88 -44 q-14 42 -72 60"), card])


# Time to go home

def tidy_desk():
    return WALL, "".join([
        room(FLOOR), window(370, 46, "#fbe3b8"), path("M40 40 h200 v66 h-200z", "#ffffff"), "".join(path(f"M{58 + i * 60} 62 h20 v20 h-20 z M{62 + i * 60} 72 l6 6 l14 -18", width=4, stroke=INK if i else "#1f7a3d") for i in range(3)),
        bird(110, 250, legs="shoes", wing="M8 26 q46 -16 84 6 q-24 26 -72 18"), desk(200, 290, 280), flat_book(222, 274, RED), flat_book(228, 258, BLUE, 70), path("M330 268 h84 v22 h-84z", GREEN), path("M340 278 h60", width=4, stroke="#ffffff"),
        path("M430 288 v-44 h28 v44 z", "#7fc4e8", 4), path("M436 244 v-12 h16 v12", RED, 4), place("translate(296 240) rotate(12)", path("M-26 -18 h52 v36 h-52z", "#ffffff", 4))])


def pack_school_books():
    def tick(x, y):
        return circle(x, y, 17, "#1f7a3d", 3) + path(f"M{x - 8} {y} l6 7 l11 -14", width=5, stroke="#ffffff")
    def item(x, colour, words, mark):
        return path(f"M{x} 156 h92 v120 h-92 z", colour) + path(f"M{x + 14} 156 v120", width=4) + path(f"M{x + 24} 176 h58 v34 h-58z", "#ffffff", 3) + text(x + 53, 199, 15, words) + tick(x + 46, 128) + text(x + 53, 250, 24, mark, "#ffffff")
    return WALL, "".join([
        path("M-10 292 H510 V440 H-10Z", "#c98f55"), path("M30 340 h120 M300 400 h150", width=3, stroke="#a26d3a"), item(26, RED, "TEXT", "ABC"), item(136, BLUE, "WORK", "1+2"), item(246, YELLOW, "HOME", ""),
        path("M286 226 q0 -10 12 -10 h12 v30 h-12 q-12 0 -12 6 z M324 226 q0 -10 -12 -10 v30 q12 0 12 6 z", "#ffffff", 3), backpack(424, 238, 1.22)])


def pick_up_case():
    return WALL, "".join([
        room(FLOOR), board(40, 40, 170, 90), chair(330, 306), desk(386, 270, 110), path("M250 372 h104 v30 h-104z", BLUE), path("M262 386 h78", width=4, stroke="#ffffff"), path("M236 360 l-14 -10 M368 360 l14 -10 M302 352 v-14", width=5, stroke=RED),
        bird(140, 262, .96, legs="shoes", turn=16, wing="M8 30 q60 6 96 62 q-50 10 -106 -24")])


def watch_and_bags():
    watch = path("M96 262 h110", width=28) + path("M96 262 h110", width=18, stroke="#31678f") + circle(151, 260, 32, "#ffffff", 5) + path("M151 260 v-18 M151 260 l14 8", width=5)
    empty = path("M388 176 h64 v116 h-64z", "#eef8fb") + path("M400 176 v-26 h40 v26", RED) + path("M396 284 h48", width=5, stroke="#7fc4e8") + path("M402 196 v60", width=4, stroke="#c5dfe8")
    return WALL, "".join([
        window(40, 40, "#fbe3b8"), path("M-10 292 H510 V440 H-10Z", "#c98f55"), path("M40 350 h130 M290 396 h150", width=3, stroke="#a26d3a"), watch,
        path("M262 176 h72 v30 h-72 z", "#ffffff", 4), path("M300 176 v-30", width=7, stroke="#8d949b"), '<ellipse cx="300" cy="138" rx="10" ry="13" fill="#c3c9ce" stroke="#2b2a28" stroke-width="4"/>', lunch_bag(298, 234, 1.4), empty])


def cap_under_chair():
    cap = path("M-44 12 q2 -46 46 -46 q40 2 42 46 z", RED) + path("M40 10 q34 -4 48 10 q-20 8 -50 2 z", RED) + path("M0 -34 v46", width=3) + circle(0, -36, 5, YELLOW)
    return WALL, "".join([
        room(FLOOR), window(380, 44, "#fbe3b8"), path("M296 296 h150 v18 h-150z", "#e9785e"), path("M300 296 v-120 h16 v120", "#e9785e"), path("M308 314 V404 M434 314 V404", width=9), place("translate(366 384) scale(.86)", cap),
        path("M330 340 l-10 -8 M410 338 l10 -10", width=5, stroke=YELLOW), bird(130, 262, turn=14, legs="shoes", wing=FORWARD), bubble(150, 40, 180, 60, "There it is!", 22, 30)])


def empty_drawer():
    return WALL, "".join([
        room(FLOOR), board(40, 36, 150, 84), path("M290 196 h200 v20 h-200z", "#dcb98c"), path("M304 216 V404 M476 216 V404", width=10), path("M304 216 h172 v26 h-172z", "#8f6038"),
        path("M282 246 h216 l-14 22 h-188z", "#6b4a2c"), path("M282 268 h216 v52 h-216z", "#c98f55"), path("M368 294 h44", width=7), path("M330 160 l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5z", "#ffe48a", 3),
        bird(150, 250, legs="shoes", bag=True, wing=FORWARD)])


def goodbye():
    return "#cbbf9f", "".join([
        room("#b3946b"), path("M60 30 h110 v22 h-110z", "#8d949b"), path("M330 60 h120 v250 h-120z", "#fff3c4"), path("M330 60 h120 v270 h-120z", width=9, stroke="#a26d3a"),
        bird(392, 226, .84, PURPLE, True, front=GLASSES, wing=UP), bird(70, 270, .72, GREEN, legs="shoes", wing=UP), bird(226, 256, .94, legs="shoes", bag=True, wing=UP), bubble(176, 28, 146, 60, "Goodbye!", 23, 60)])


def line_up():
    cap = path("M-50 -66 q8 -42 56 -34 q42 2 46 34 z", RED) + path("M46 -68 q36 -4 48 10 q-24 6 -50 2 z", RED)
    bars = path("M402 170 v186 M426 170 v186 M450 170 v186 M400 190 h84 M400 330 h84", width=6)
    return "#fbe3c4", "".join([
        circle(60, 60, 24, "#f28c4a"), path("M-10 268 H510 V440 H-10Z", "#d8d2c4"), path("M374 124 h26 v234 h-26z M480 124 h26 v234 h-26z", "#d98f5c"), path("M352 80 h170 v46 h-170z", "#ffffff"), text(430, 112, 26, "SCHOOL"), bars,
        bird(84, 252, .74, GREEN, legs="shoes", bag=True), bird(188, 252, .74, legs="shoes", bag=True, front=cap, wing=UP), bird(298, 252, .74, BLUE, legs="shoes", bag=True), bubble(130, 40, 200, 60, "Let’s go home!", 21, 50)])


PICTURES = {
    "class-gate": gate, "class-stairs": stairs, "class-hook": hook, "class-homework": turn_in, "class-friend": friend, "class-board": look_at_board, "class-window": bell_rings, "class-teacher": teacher,
    "football-run": run_to_pitch, "football-teams": two_teams, "football-goalkeeper": goalkeeper, "football-dribble": dribble, "football-miss": miss, "football-top-corner": top_corner, "football-goal": score, "football-shake-hands": shake_hands,
    "laps-track": go_to_track, "laps-shoelaces": shoelaces, "laps-warm-up": warm_up, "laps-start": start, "laps-run": run_slowly, "laps-tired": keep_going, "laps-finish": finish, "laps-bench": rest,
    "clean-sweep": sweep, "clean-wipe": wipe, "clean-bin": rubbish_bin, "clean-chairs": push_chairs, "clean-library": quiet_library, "clean-shelves": find_books, "clean-page": first_page, "clean-card": borrow,
    "pack-desk": tidy_desk, "pack-books": pack_school_books, "pack-pencil-case": pick_up_case, "pack-watch": watch_and_bags, "pack-cap": cap_under_chair, "pack-drawer": empty_drawer, "pack-goodbye": goodbye, "pack-line-up": line_up,
}
