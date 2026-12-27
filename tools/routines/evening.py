"""The pictures of the evening stories “I am home” and “Ready for bed”."""
from kit import (FORWARD, INK, UP, backpack, book, bubble, circle, desk, flat_book, kiwi, lamp, lunch_bag, open_book,
                 path, place, room, text, tiles, window)

DUSK = "#f6c99b"
NIGHT = "#3d5a80"
PYJAMAS = "".join([
    path("M-54 8 C-24 24 24 24 56 2 C78 30 64 96 2 98 C-70 98 -76 40 -54 8 Z", "#b9d7ee"),
    path("M2 20 V96", width=4), path("M-34 40 h.1 M-20 66 h.1 M28 38 h.1 M40 64 h.1 M22 82 h.1 M-46 62 h.1", width=11, stroke="#ffffff"),
])


def moon(x, y):
    return path(f"M{x} {y} a22 22 0 1 0 22 30 a18 18 0 0 1 -22 -30 z", "#ffe48a", 4)


def shirt(x, y, colour, scale=1, turn=0):
    return place(f"translate({x} {y}) rotate({turn}) scale({scale})", path("M-20 -32 h10 q10 12 20 0 h10 l26 18 l-14 20 l-12 -8 v44 h-40 v-44 l-12 8 l-14 -20 z", colour))


def sock(x, y, colour="#ffffff", turn=0):
    return place(f"translate({x} {y}) rotate({turn})", path("M-9 -28 h18 v32 l20 12 q6 12 -8 14 h-14 q-16 -4 -16 -18 z", colour, 4), path("M-9 -18 h18", width=4, stroke="#4f8fc4"))


def bowl(x, y, scale=1, colour="#ffffff"):
    return place(f"translate({x} {y}) scale({scale})", path("M-44 0 h88 q-4 40 -44 40 q-40 0 -44 -40 z", colour))


def spoon(x, y, turn=0):
    return place(f"translate({x} {y}) rotate({turn})", path("M0 0 v44", width=7, stroke="#8d949b"), '<ellipse cx="0" cy="-10" rx="11" ry="15" fill="#c3c9ce" stroke="#2b2a28" stroke-width="4"/>')


def front_door():
    return "#dfe8d2", "".join([
        path("M-10 336 H510 V440 H-10Z", "#c9a679"), path("M256 382 h200 l20 36 h-240z", "#8fc1a9"),
        path("M40 60 h170 v276 h-170z", DUSK), circle(92, 110, 20, "#f28c4a"), path("M42 270 q80 -26 166 4 v62 h-166z", "#a9b06d", 4),
        path("M210 60 l54 26 v284 l-54 -34z", "#d98f5c"), circle(250, 232, 6, "#f2b632"),
        bubble(300, 40, 178, 66, "I’m back!", 25, 40),
        place("translate(330 254)", kiwi(legs="shoes", bag=True, wing=UP))])


def take_off_shoes():
    def pair(x, y, colour):
        return "".join(path(f"M{x + i * 44} {y} v-24 h18 q6 14 20 24 z", colour, 4) for i in (0, 1))
    return "#f3e9d2", "".join([
        room(), path("M286 190 V392 M478 190 V392 M286 246 h192 M286 312 h192 M286 378 h192", width=9),
        pair(304, 240, "#d8432f"), pair(392, 240, "#7fc48a"), pair(304, 306, "#4f8fc4"), pair(392, 306, "#8f6038"), pair(304, 372, "#f2b632"),
        path("M40 60 h120 v84 h-120z", "#ffffff"), path("M52 132 l30 -40 l24 26 l16 -16 l28 30 z", "#8fc77c", 3), circle(138, 82, 9, "#f7b733"),
        path("M40 392 q100 -26 200 0 q-100 26 -200 0z", "#8fc1a9"),
        place("translate(140 254)", kiwi(legs="slippers", wing="M8 26 q50 -26 96 -18 q-24 34 -86 34"))])


def study():
    return "#e6edf5", "".join([
        room(), window(40, 46, DUSK), path("M330 60 h150 v12 h-150z", "#c98f55"),
        path("M344 60 v-34 h16 v34 M360 60 v-42 h18 v42 M380 60 v-30 h16 v30", "#7fc48a", 4), circle(448, 42, 15, "#f2a65a"),
        desk(300, 236, 200), lamp(440, 234), backpack(456, 356, .9),
        lunch_bag(330, 206, .8),
        place("translate(150 254)", kiwi(legs="slippers", wing=FORWARD), bowl(88, 28, .72), spoon(110, 4, 24))])


def kitchen():
    foam = "".join(circle(x, y, r, "#ffffff", 3) for x, y, r in ((276, 260, 10), (296, 252, 12), (318, 262, 9), (256, 266, 8)))
    return "#fbe6d0", "".join([
        tiles("#f0d3b4"), room("#c9a679"), window(44, 44, DUSK), path("M330 40 h150 v84 h-150z M405 40 v84", "#ffffff"), path("M394 84 h.1 M416 84 h.1", width=9),
        place("translate(150 226)", kiwi(legs="none", wing="M8 34 q50 -14 96 8 q-34 30 -92 16")),
        path("M-10 292 H510 V440 H-10Z", "#ffffff"), path("M-10 292 H510", width=12, stroke="#8d949b"), path("M170 316 V430 M340 316 V430", width=4),
        path("M190 292 h150 q-4 40 -30 40 h-90 q-26 0 -30 -40z", "#d5e4ec"),
        bowl(286, 262, .8), foam, path("M232 262 h36 v22 h-36z", "#f2b632", 4),
        path("M372 288 v-76 q0 -30 -34 -30 q-28 0 -28 26", width=11, stroke="#8d949b"), path("M310 216 v32", width=8, stroke="#7fc4e8"),
        path("M424 286 v-54 l8 -14 h28 l8 14 v54 z", "#a9d977"), path("M438 218 v-18 h16 v18 M446 200 v-12", "#ffffff", 4), path("M436 250 h22 M436 262 h22", width=4)])


def dish_rack():
    drops = path("M150 268 v12 M214 276 v10 M330 270 v12", width=5, stroke="#7fc4e8")
    return "#fbe6d0", "".join([
        tiles("#f0d3b4"), path("M-10 330 H510 V440 H-10Z", "#ffffff"), path("M-10 330 H510", width=12, stroke="#8d949b"),
        path("M110 236 q4 -66 50 -72 h48 q46 6 50 72 z", "#ffffff"), path("M160 164 v-12 h48 v12", "#ffffff"), path("M134 218 q6 -28 26 -34", width=3, stroke="#c5dfe8"), spoon(300, 180, 8), drops,
        path("M80 236 h286 l-20 84 h-246z", "#4f8fc4", 0, "none").replace("/>", ' opacity=".25"/>'), path("M80 236 h286 l-20 84 h-246z M128 236 l8 84 M176 236 l4 84 M223 236 v84 M270 236 l-4 84 M318 236 l-8 84", width=6),
        place("translate(430 236) scale(-1 1)", kiwi("closed", "none", wing="M8 26 q30 -16 60 -4 q-18 28 -50 20"))])


def shower():
    foam = "".join(circle(x, y, r, "#ffffff", 3) for x, y, r in ((-34, -78, 14), (-14, -92, 17), (10, -94, 15), (32, -80, 12), (-46, 40, 12), (-30, 62, 14), (14, 60, 12), (40, 44, 10)))
    water = path("M210 116 v26 M236 122 v24 M262 118 v28 M288 122 v22 M186 122 v22", width=6, stroke="#7fc4e8")
    return "#d5ece4", "".join([
        tiles("#bfdcd2"), room("#b9cfd8"), path("M430 30 H236 v40", width=11, stroke="#8d949b"), path("M190 104 q46 -56 94 0 z", "#c3c9ce"), water,
        place("translate(226 252)", kiwi("closed", wing="M-6 24 q-40 -14 -44 -64 q30 4 54 46"), foam),
        path("M350 214 h140 v12 h-140z", "#c98f55"), path("M368 212 v-44 l8 -10 h20 l8 10 v44z", "#c7a3dc"), path("M378 158 v-14 h16 v14", "#ffffff", 4),
        path("M424 194 h46 v18 h-46z", "#f7b5c8"), path("M30 130 h84", width=8), path("M42 130 h60 v112 h-60z", "#f2a65a"), path("M42 216 h60", width=4, stroke="#fff6cf"),
        path("M130 392 h190", width=5, stroke="#8fb4c4")])


def hairdryer():
    dryer = place("translate(98 -58) rotate(12)", path("M-44 -20 h48 a20 20 0 0 1 0 40 h-48 z", "#d8432f"), path("M-6 20 h20 l-4 40 h-18 z", "#d8432f"))
    air = path("M42 -94 h-26 M42 -82 h-34 M42 -70 h-24", width=5, stroke="#4f8fc4")
    return "#efe6f5", "".join([
        room(), path("M36 40 h124 v150 h-124z", "#eef8fb"), path("M50 90 l36 -34 M54 130 l70 -68", width=4, stroke="#c5dfe8"),
        path("M330 236 h160 v16 h-160z", "#c98f55"), path("M346 252 V392 M474 252 V392", width=9), path("M352 236 q2 -26 34 -24 h64 q22 0 22 24 z", "#f2a65a"), path("M372 222 h80", width=4, stroke="#fff6cf"),
        place("translate(200 250)", kiwi("closed", "slippers", front=PYJAMAS + air + dryer, wing="M10 26 q30 0 62 -32 l24 -14 q4 26 -22 44 q-34 26 -58 18"))])


def inside_out():
    arrow = path("M306 96 a56 40 0 0 1 104 8 M414 80 v28 h-28", width=7, stroke="#d8432f")
    seams = path("M-14 -2 v36 M14 -2 v36", width=3, stroke="#8d949b") + path("M-6 -24 h12 v9 h-12 z", "#f2b632", 3)
    return "#fdf0d8", "".join([
        room(), path("M210 286 h280 v16 h-280z", "#c98f55"), path("M230 302 V404 M470 302 V404", width=9),
        shirt(290, 190, "#dfe8ee", 1.3), place("translate(290 190) scale(1.3)", seams), arrow, shirt(424, 190, "#7fc48a", 1.3),
        sock(270, 256, "#dfe8ee", 80), sock(410, 258, "#ffffff", 80),
        place("translate(112 250)", kiwi("open", "slippers", front=PYJAMAS, wing="M8 26 q50 -30 104 -20 q-20 34 -88 38"))])


def laundry_basket():
    return "#fdf0d8", "".join([
        room(), window(360, 40, NIGHT), moon(410, 52),
        sock(300, 226, "#ffffff", -20), shirt(372, 236, "#7fc48a", 1.1, -14),
        path("M260 262 h180 l-18 134 h-144z", "#e3b878"), path("M264 292 h172 M268 326 h164 M274 360 h152 M300 262 l8 134 M350 262 v134 M400 262 l-8 134", width=4),
        path("M284 262 q66 -26 132 0", width=6),
        bubble(30, 34, 170, 62, "Well done!", 24, 60),
        place("translate(130 250)", kiwi("closed", "slippers", front=PYJAMAS, wing="M8 24 q60 -50 118 -36 q-16 36 -98 54"))])


def desk_lamp():
    return "#dde3f2", "".join([
        room(), window(40, 40, NIGHT), moon(84, 48),
        place("translate(170 222)", kiwi(legs="none", front=PYJAMAS, wing=FORWARD)),
        lamp(400, 288), path("M20 290 h470 v18 h-470z", "#c98f55"), path("M44 308 V430 M466 308 V430", width=10),
        flat_book(270, 272, "#d8432f", 90), place("translate(300 244) rotate(-6)", path("M-40 -26 h80 v52 h-80z", "#f2b632")), text(300, 252, 15, "BOOK")])


def sign():
    glasses = circle(20, -52, 15, "none") + path("M35 -52 h12 M5 -54 l-18 -4", width=4)
    pen = path("M70 48 l22 28", width=9, stroke="#4f8fc4")
    return "#dde3f2", "".join([
        room(), path("M350 40 h120 v84 h-120z", "#ffffff"), path("M362 112 l30 -40 l24 26 l16 -16 l28 30 z", "#8fc77c", 3),
        place("translate(140 206) scale(1.12)", kiwi(legs="none", scarf="#7fc48a", front=glasses, wing=FORWARD), pen),
        path("M20 306 h470 v18 h-470z", "#c98f55"), path("M44 324 V430 M466 324 V430", width=10),
        path("M200 292 l24 -36 h124 l10 36 z", "#ffffff"), path("M236 268 h60 M232 278 h48", width=3, stroke="#8d949b"), path("M286 284 q8 -14 14 -2 t16 -2 t20 -2", width=4, stroke="#31678f"),
        place("translate(420 238) scale(-.72 .72)", kiwi(legs="none", front=PYJAMAS)), path("M340 306 h150", width=5)])


def timetable():
    grid = path("M250 40 h220 v200 h-220z", "#ffffff") + path("M250 80 h220 M250 120 h220 M250 160 h220 M250 200 h220 M305 40 v200 M360 40 v200 M415 40 v200", width=3, stroke="#8d949b")
    days = "".join(text(x, 68, 20, day) for x, day in ((277, "M"), (332, "T"), (387, "W"), (442, "T")))
    return "#dde3f2", "".join([
        room(), grid, days, path("M306 81 h53 v158 h-53z", "#fff3a8", 0, "none"), text(332, 108, 17, "ABC", "#4f8fc4"), text(332, 148, 19, "1+2", "#d8432f"),
        path("M326 188 v-18 h14 v16", width=4), circle(322, 189, 4, INK, 1), circle(336, 187, 4, INK, 1),
        path("M306 81 h53 v158 h-53z", width=4, stroke="#d8432f"),
        place("translate(140 250)", kiwi(legs="slippers", front=PYJAMAS, wing=UP.replace("58 -74", "74 -62"))),
        path("M300 300 h180 v14 h-180z", "#c98f55"), path("M316 314 V400 M464 314 V400", width=9), flat_book(330, 282, "#7fc48a"), flat_book(336, 266, "#4f8fc4", 74)])


def pack_books():
    return "#dde3f2", "".join([
        room(), window(40, 40, NIGHT), moon(84, 48), path("M280 292 h210 v16 h-210z", "#c98f55"), path("M300 308 V404 M470 308 V404", width=9),
        book(362, 164, "#d8432f", -8), book(406, 160, "#7fc48a", 8), backpack(386, 226, 1.35),
        place("translate(160 250)", kiwi(legs="slippers", front=PYJAMAS, wing="M8 26 q50 -30 98 -26 q-20 38 -84 44"), book(112, -26, "#f2b632", 14))])


def pencil_case():
    pencil = place("translate(166 216) rotate(-4)", path("M-60 -10 h104 l24 10 l-24 10 h-104 z", "#f2b632"), path("M-60 -10 h-14 v20 h14", "#f7b5c8"), path("M58 -4 l10 4 l-10 4", INK, 2))
    ruler = place("translate(322 218) rotate(3)", path("M-80 -14 h160 v28 h-160z", "#a9d977"), path("M-64 -14 v10 M-48 -14 v14 M-32 -14 v10 M-16 -14 v14 M0 -14 v10 M16 -14 v14 M32 -14 v10 M48 -14 v14 M64 -14 v10", width=3))
    rubber = place("translate(134 272) rotate(8)", path("M-34 -16 h68 v32 h-68z", "#ffffff"), path("M-34 -16 h34 v32 h-34z", "#4f8fc4"))
    compass = place("translate(238 274) rotate(-90)", path("M0 -46 v-12", width=8), path("M-3 -40 L-20 38 M3 -40 L20 30", width=8, stroke="#8d949b"), path("M20 30 l3 12", width=5, stroke="#f2b632"), circle(0, -42, 8, "#c3c9ce", 4))
    set_square = path("M310 292 h100 v-50 z M352 280 h44 v-22 z", "#f7b5c8", 4).replace("/>", ' fill-rule="evenodd"/>')
    return "#f3e0c4", "".join([
        path("M-10 330 H510 V440 H-10Z", "#c98f55"), path("M30 366 h140 M280 404 h170", width=3, stroke="#a26d3a"),
        path("M70 190 q0 -76 24 -80 h312 q24 4 24 80z", "#7fb3d5"), path("M96 176 h308", width=5, stroke="#ffffff"),
        path("M70 190 h360 v110 q0 20 -20 20 h-320 q-20 0 -20 -20z", "#4f8fc4"), path("M84 194 h332 v104 h-332z", "#dff0f6", 4), pencil, ruler, rubber, compass, set_square,
        path("M430 200 h26 v18 h-26z", "#f2b632", 4), path("M456 209 h20", width=6),
        "".join(path(f"M{90 + i * 14} 184 v12", width=3) for i in range(24))])


def brush_teeth():
    brush = path("M58 28 L98 -12", width=7, stroke="#4f8fc4") + path("M92 -22 l16 12", width=9, stroke="#ffffff") + "".join(circle(x, y, r, "#ffffff", 3) for x, y, r in ((92, -20, 9), (78, -14, 8), (104, -8, 7)))
    reflection = place("translate(376 124) scale(-.6 .6)", kiwi(legs="none", front=PYJAMAS + brush, wing="M-2 38 q30 -22 66 -10 q-10 26 -48 34"))
    return "#c9d8ea", "".join([
        tiles("#b4c6dc"), room("#b9cfd8"), path("M286 30 h184 v156 h-184z", "#eef8fb"), reflection, path("M286 30 h184 v156 h-184z", width=9), path("M298 84 l34 -40", width=4, stroke="#ffffff"),
        window(30, 40, NIGHT, 90, 84), moon(68, 46),
        place("translate(164 240)", kiwi(legs="slippers", front=PYJAMAS + brush, wing="M-2 38 q30 -22 66 -10 q-10 26 -48 34")),
        path("M296 292 h176 q-6 62 -62 66 v80 h-52 v-80 q-56 -4 -62 -66 z", "#ffffff"), path("M286 292 h196", width=8),
        path("M400 290 v-36 q0 -18 -20 -18 q-18 0 -18 18", width=9, stroke="#8d949b"), path("M436 260 h36 l-4 32 h-28z", "#ffffff", 4)])


def set_alarm():
    clock = "".join([circle(330, 156, 15, "#d8432f"), circle(394, 156, 15, "#d8432f"), path("M336 244 l-12 16 M388 244 l12 16", width=8), circle(362, 204, 48, "#ffffff", 6),
                     path("M362 204 l-30 18 M362 204 l-8 20", width=6), path("M362 166 v6 M400 204 h-6 M324 204 h6 M362 242 v-6", width=4)])
    watch = path("M420 256 h64", width=13, stroke="#31678f") + circle(452, 254, 13, "#ffffff")
    return "#cfd6ea", "".join([
        room(), window(40, 40, NIGHT), moon(84, 48), path("M280 262 h214 v16 h-214z", "#c98f55"), path("M300 278 V404 M474 278 V404", width=9), clock, watch,
        path("M300 50 h124 v58 h-124z", "#ffffff"), text(362, 93, 40, "6:40", "#c4472f"),
        place("translate(160 250)", kiwi(legs="slippers", front=PYJAMAS, wing="M8 26 q60 -56 134 -56 q-14 44 -116 74"))])


def hug():
    glasses = circle(20, -52, 15, "none") + path("M35 -52 h12 M5 -54 l-18 -4", width=4)
    heart = path("M0 14 C-30 -8 -16 -30 0 -14 C16 -30 30 -8 0 14 Z", "#d8432f", 4)
    return "#cfd6ea", "".join([
        room(), window(30, 40, NIGHT), moon(74, 48), path("M400 300 h110 v90 h-110 z", "#7fb3d5"), path("M400 250 v150", width=9), path("M404 300 q4 -34 60 -34 h46 v34 z", "#ffffff"),
        place("translate(196 214) scale(1.15)", kiwi("closed", "slippers", scarf="#7fc48a", front=glasses, wing="M40 84 h.1")),
        place("translate(312 276) scale(-.78 .78)", kiwi("closed", "slippers", front=PYJAMAS, wing="M6 26 q46 -34 104 -30 q-14 40 -90 56")),
        path("M206 286 q80 -22 162 26 q-66 38 -154 8 z", "#8f6038"), place("translate(330 96)", heart), place("translate(374 132) scale(.6)", heart)])


def bed(eye, is_dark):
    wall, quilt = ("#26364f", "#4a6b94") if is_dark else ("#cfd6ea", "#7fb3d5")
    return wall, "".join([
        path("M-10 330 H510 V440 H-10Z", "#8f7a5e" if is_dark else "#e9cfa6"), window(330, 44, NIGHT if not is_dark else "#16233a", 120, 110), moon(392, 58),
        path("M352 70 h.1 M436 118 h.1 M364 128 h.1", width=7, stroke="#ffe48a"),
        path("M40 180 v200", width=9), path("M58 254 q8 -48 78 -44 q62 0 58 48 z", "#dfe8ee" if is_dark else "#ffffff"),
        place("translate(176 230) rotate(-14)", kiwi(eye, "none", front=PYJAMAS, wing="M-8 34 q-20 6 -24 24 q16 2 28 -8")),
        path("M58 300 C150 262 300 268 442 292 V376 H58 Z", quilt), path("M58 300 C150 262 300 268 442 292 V314 C300 290 150 288 58 324Z", "#dfe8ee" if is_dark else "#ffffff"),
        path("M160 346 h.1 M230 332 h.1 M300 348 h.1 M370 336 h.1 M110 356 h.1", width=14, stroke="#f2f7fb"), path("M442 244 v150", width=9)])


def in_bed():
    return bed("open", False)


def good_night():
    wall, body = bed("closed", True)
    return wall, body + text(262, 160, 28, "z", "#ffffff") + text(286, 130, 36, "z", "#ffffff") + bubble(40, 34, 190, 60, "Good night!", 24, 110)


PICTURES = {
    "home-door": front_door, "home-shoes": take_off_shoes, "home-study": study, "home-kitchen": kitchen, "home-dish-rack": dish_rack,
    "home-shower": shower, "home-hairdryer": hairdryer, "home-inside-out": inside_out, "home-basket": laundry_basket,
    "bed-lamp": desk_lamp, "bed-sign": sign, "bed-timetable": timetable, "bed-pack": pack_books, "bed-pencil-case": pencil_case,
    "bed-brush": brush_teeth, "bed-alarm": set_alarm, "bed-hug": hug, "bed-pillow": in_bed, "bed-night": good_night,
}
