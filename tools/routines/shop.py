"""The pictures of the three shopping stories. The shops are invented: no real signs or logos."""
from kit import FORWARD, INK, UP, bubble, circle, kiwi, path, place, room, text, tiles

WALL, FLOOR, SKY = "#eef3e2", "#d8d2c4", "#dff0f6"
GREEN, PURPLE, RED, BLUE = "#7fc48a", "#c7a3dc", "#d8432f", "#4f8fc4"  # scarves: Mum or Dad is green, the shop assistant purple
GLASSES = circle(20, -52, 15, "none") + path("M35 -52 h12 M5 -54 l-18 -4", width=4)
APRON = path("M-34 24 C-10 34 24 34 42 18 L52 72 C40 100 -34 104 -52 76 Z", "#e6d7f2") + path("M-14 52 h32 v20 h-32 z", "#ffffff", 4)
REACH = "M8 26 q50 -26 104 -18 q-22 34 -92 36"  # a wing that takes something, its tip at 112,8
DOTS = ' stroke-dasharray="4 14"/>'


def bird(x, y, scale=1, scarf="#f2b632", flip=False, turn=0, **look):
    return place(f"translate({x} {y}) rotate({turn}) scale({-scale if flip else scale} {scale})", kiwi(scarf=scarf, **look))


def child(x, y, scale=.9, **look):
    return bird(x, y, scale, legs=look.pop("legs", "shoes"), **look)


def parent(x, y, scale=1.05, **look):
    return bird(x, y, scale, GREEN, legs=look.pop("legs", "shoes"), front=GLASSES + look.pop("front", ""), **look)


def assistant(x, y, scale=.95, **look):
    return bird(x, y, scale, PURPLE, True, legs="none", front=APRON, **look)


def milk(x, y, label="", scale=1):
    """A bottle of milk that stands on y."""
    date = text(0, -22, 17, label, "#c4472f") if label else ""
    return place(f"translate({x} {y}) scale({scale})", path("M-22 0 v-58 l8 -14 h28 l8 14 v58 z", "#ffffff", 4), path("M-12 -72 v-14 h24 v14 z", BLUE, 4), path("M-22 -44 h44 v32 h-44 z", "#fff3a8", 3), date)


def soya(x, y, scale=1):
    return place(f"translate({x} {y}) scale({scale})", path("M-20 0 v-52 l8 -14 h24 l8 14 v52 z", "#f3e3bd", 4), path("M-20 -52 h40", width=3), circle(-5, -30, 6, "#d9b45f", 3), circle(6, -16, 6, "#d9b45f", 3))


def yoghurt(x, y, scale=1):
    return place(f"translate({x} {y}) scale({scale})", path("M-16 0 v-38 l6 -14 h20 l6 14 v38 z", "#ffffff", 4), path("M-10 -52 v-12 h20 v12 z", "#f7b5c8", 4), path("M-16 -32 h32 v18 h-32 z", "#f7b5c8", 3))


def egg(x, y, scale=1, turn=0):
    return place(f"translate({x} {y}) rotate({turn}) scale({scale})", path("M0 -24 q18 14 18 30 a18 17 0 0 1 -36 0 q0 -16 18 -30 z", "#c08a55", 4), path("M-10 0 l6 6 l5 -7 l7 7 M-6 14 l8 -4 l6 4", width=3, stroke="#6b4527"))


def basket(x, y, *things):
    return "".join(things) + path(f"M{x - 46} {y - 40} h92 l-10 44 h-72 z", "#e9785e") + path(f"M{x - 42} {y - 24} h84 M{x - 20} {y - 38} l4 40 M{x + 20} {y - 38} l-4 40", width=3) + path(f"M{x - 36} {y - 40} q36 -44 72 0", width=5)


def fridge(x, y, width, *things):
    """An open fridge of the shop, 250 high, with two shelves."""
    return path(f"M{x} {y} h{width} v290 h-{width} z", "#8fb4c4") + path(f"M{x + 12} {y + 34} h{width - 24} v242 h-{width - 24} z", "#eaf6fb", 4) + path(f"M{x + 12} {y + 150} h{width - 24} M{x + 12} {y + 262} h{width - 24}", width=6) + "".join(things)


def counter(x=230, y=286):
    return path(f"M{x + 12} {y} H510 V440 H{x + 12} z", "#b7d3a0") + path(f"M{x} {y - 8} H510 v18 H{x} z", "#ffffff")


def till(x, y, words=""):
    return path(f"M{x} {y} v-24 h64 v24 z", "#8d949b", 4) + path(f"M{x - 4} {y - 24} v-44 h72 v44 z", "#3b3d40", 4) + text(x + 32, y - 38, 22, words, "#a9e6a0")


def steam(x, y):
    return path(f"M{x} {y} q-10 -12 0 -24 q10 -12 0 -24 M{x + 24} {y} q-10 -12 0 -24 q10 -12 0 -24 M{x + 48} {y} q-10 -12 0 -24 q10 -12 0 -24", width=5, stroke="#a9b7bd")


def coin(x, y, words, r=30, fill="#d5dade"):
    return circle(x, y, r, fill, 5) + circle(x, y, r - 7, "none", 2) + text(x, y + r * .28, r * .8, words)


def note(x, y, scale=1, turn=0):
    return place(f"translate({x} {y}) rotate({turn}) scale({scale})", path("M-56 -28 h112 v56 h-112 z", "#eba0a0", 4), circle(-26, 0, 14, "#fbe3e3", 3), text(22, 9, 26, "100", "#8a2f3b"))


def purse(x, y, scale=1):
    return place(f"translate({x} {y}) scale({scale})", path("M-30 -14 q-8 40 6 42 h48 q14 -2 6 -42 z", "#f2a65a", 4), path("M-32 -14 h64", width=8, stroke="#8d949b"), circle(-4, -21, 4, "#f2b632", 3), circle(6, -21, 4, "#f2b632", 3))


def trousers(zipped):
    """Blue trousers with a pocket, over the lower body."""
    pocket = path("M6 48 h42 v30 q-20 10 -42 0 z", "#7fb3d5", 4) + path("M6 48 h42", width=5, stroke="#ffffff") + path(f"M{46 if zipped else 12} 44 v12", width=5, stroke="#f2b632")
    return path("M-68 38 C-30 54 34 54 72 34 C70 80 50 100 2 100 C-50 100 -70 80 -68 38 Z", BLUE) + pocket


# Check the date

def stores():
    def shop(x, colour, sign, height):
        return path(f"M{x} 268 v-{height} h140 v{height} z", "#ffffff") + path(f"M{x} {268 - height} h140 v34 h-140 z", colour) + text(x + 70, 292 - height, 19, sign, "#ffffff") + path(f"M{x + 14} 268 v-70 h46 v70 M{x + 74} 214 h52 v-40 h-52 z", "#d9eef7", 4)
    return SKY, "".join([
        circle(464, 36, 18, "#f7b733"), shop(20, "#8a63a8", "STORE", 176), shop(180, "#3f7f86", "STORE", 156), shop(340, "#b3654a", "STORE", 176),
        path("M-10 268 H510 V360 H-10Z", FLOOR), path("M-10 360 H510 V440 H-10Z", "#7c8084"), path("M30 400 h70 M200 400 h70 M370 400 h70", width=8, stroke="#ffffff"),
        parent(176, 248, .84, wing=UP), child(316, 268, .68)])


def take_basket():
    return WALL, "".join([
        room(FLOOR), path("M20 40 h150 v290 h-150 z", "#d9eef7"), path("M95 40 v290", width=6), path("M20 40 h150 v30 h-150 z", "#3f7f86"), text(95, 63, 20, "OPEN", "#ffffff"),
        path("M400 350 h84 l-8 34 h-68 z M400 330 h84 l-8 34 h-68 z", "#e9785e", 4), child(250, 246, 1, wing=REACH), basket(330, 312),
        place("translate(396 130) rotate(6)", path("M-46 -56 h92 v112 h-92 z", "#ffffff"), path("M-30 -30 h12 v12 h-12 z M-30 -4 h12 v12 h-12 z M-30 22 h12 v12 h-12 z", width=3), path("M-8 -24 h38 M-8 2 h38 M-8 28 h30", width=5, stroke=BLUE))])


def open_fridge():
    air = path("M262 180 q-16 10 -34 2 M262 220 q-18 12 -38 2 M262 262 q-14 10 -30 4", width=5, stroke="#7fc4e8")
    return WALL, "".join([
        room(FLOOR), fridge(270, 50, 180, soya(312, 196), soya(360, 196), yoghurt(408, 196), milk(326, 308, "3/5", .92), milk(392, 308, "3/10", .92)), path("M450 50 l44 26 v282 l-44 -18 z", "#c5e3ee"), air,
        child(130, 250, 1, wing=REACH)])


def compare_dates():
    def ring(x):
        return path(f"M{x - 66} 330 v-190 l18 -34 h96 l18 34 v190 z", "#ffffff") + path(f"M{x - 32} 106 v-32 h64 v32 z", BLUE) + path(f"M{x - 66} 190 h132 v84 h-132 z", "#fff3a8", 4)
    return "#eaf6fb", "".join([
        path("M-10 330 H510 V440 H-10Z", "#c98f55"), path("M24 40 h112 v104 h-112 z", "#ffffff"), path("M24 40 h112 v26 h-112 z", RED), text(80, 60, 16, "TODAY", "#ffffff"), text(80, 118, 38, "3/3"),
        ring(230), ring(400), text(230, 214, 17, "EXPIRY"), text(400, 214, 17, "EXPIRY"), text(230, 256, 36, "3/5", "#c4472f"), text(400, 256, 36, "3/10", "#1f7a3d"),
        circle(462, 116, 24, "#1f7a3d", 4), path("M450 116 l9 10 l15 -19", width=7, stroke="#ffffff"), path("M60 380 h130 M300 400 h150", width=3, stroke="#a26d3a")])


def get_drinks():
    return WALL, "".join([
        room(FLOOR), fridge(300, 50, 176, soya(340, 196), yoghurt(388, 196), yoghurt(436, 196), milk(340, 308, "", .9), milk(390, 308, "", .9), soya(438, 308)),
        bird(150, 250, legs="shoes", wing=UP, front=path("M-30 24 q-40 -6 -62 -46 q-8 42 36 78 z", "#8f6038")), soya(62, 226, 1.05), yoghurt(226, 206, 1.2), circle(256, 116, 18, "#1f7a3d", 3), path("M247 116 l7 8 l12 -15", width=5, stroke="#ffffff")])


def past_date():
    return WALL, "".join([
        room(FLOOR), parent(110, 236, 1.05, wing=REACH), milk(262, 262, "3/1", 1.25), path("M226 262 h74", width=6), path("M240 262 v90 M288 262 v90", width=7),
        path("M296 144 l26 26 M322 144 l-26 26", width=9, stroke=RED), bird(412, 262, .84, flip=True, legs="shoes"), path("M24 34 h92 v80 h-92 z", "#ffffff"), path("M24 34 h92 v22 h-92 z", RED), text(70, 52, 14, "TODAY", "#ffffff"), text(70, 96, 30, "3/3")])


def close_fridge():
    return WALL, "".join([
        room(FLOOR), fridge(304, 50, 170, soya(346, 196), soya(396, 196), yoghurt(438, 196), milk(350, 308, "", .9), soya(420, 308)), path("M304 50 h170 v290 h-170 z", "#d9eef7", 0, "none").replace("/>", ' opacity=".55"/>'),
        path("M322 150 v70", width=9), path("M420 90 l-60 90 M440 130 l-50 76", width=5, stroke="#ffffff"), child(196, 236, 1, wing="M8 26 q50 -56 112 -58 q-14 44 -96 74"),
        basket(92, 366, milk(68, 340, "", .8), soya(100, 338, .85), yoghurt(124, 338, .9))])


# How much is it?

def queue():
    return WALL, "".join([
        room(FLOOR), path("M330 40 h150 v60 h-150 z", "#ffffff"), text(405, 80, 26, "PAY HERE"), assistant(428, 206, .84), counter(300, 280), milk(330, 272, "", .8), soya(372, 272, .85), till(420, 272),
        parent(76, 246, .92), child(206, 262, .84, wing=REACH)])


def scan():
    beam = path("M300 196 l-60 26 M300 200 l-58 50", width=5, stroke=RED)
    return WALL, "".join([
        room(FLOOR), assistant(400, 196, 1, wing="M8 26 q40 -20 88 -20 q-14 32 -78 38"), counter(110, 286), milk(220, 278, "", 1.1), soya(150, 278, 1.05), path("M296 184 h34 v22 h-34 z M322 206 l10 34 h-16 l-8 -34 z", "#3b3d40", 4), beam,
        path("M204 246 v18 M210 246 v18 M216 246 v18 M224 246 v18 M232 246 v18", width=3), bubble(190, 70, 110, 52, "Beep!", 24, 60), path("M20 60 h130 v84 h-130 z", "#3b3d40"), text(85, 94, 22, "40", "#a9e6a0"), text(85, 130, 22, "25", "#a9e6a0")])


def add_prices():
    return "#fff6da", "".join([
        path("M196 40 h270 v216 h-270 z", "#ffffff"), milk(248, 128, "", .8), text(384, 116, 44, "40"), soya(248, 200, .85), text(330, 190, 40, "+"), text(384, 190, 44, "25"), path("M300 206 h136", width=6), text(384, 248, 44, "65", "#c4472f"),
        path("M-10 336 H510 V440 H-10Z", "#c98f55"), child(104, 236, .96, wing=UP), text(300, 312, 26, "40 + 25 = 65")])


def ways_to_pay():
    phone = path("M-26 -46 h52 q8 0 8 8 v76 q0 8 -8 8 h-52 q-8 0 -8 -8 v-76 q0 -8 8 -8 z", "#3b3d40") + path("M-24 -34 h48 v62 h-48 z", "#d9eef7", 3) + path("M-10 -8 l8 10 l14 -18", width=6, stroke="#1f7a3d")
    card = path("M-52 -32 h104 v64 h-104 z", "#7fb3d5") + path("M-52 -14 h104", width=13) + path("M-38 14 h34", width=5, stroke="#ffffff")
    tap = path("M-46 -28 h92 v56 h-92 z", "#a9d977") + path("M56 -16 q12 16 0 32 M68 -24 q18 24 0 48", width=5)
    def tile(x, y, *body):
        return path(f"M{x} {y} h216 v172 h-216 z", "#ffffff") + "".join(body)
    return "#e6edf5", "".join([
        tile(24, 26, note(118, 82, .95, -5), coin(180, 118, "10", 24)), text(132, 184, 24, "cash"),
        tile(260, 26, place("translate(350 96) rotate(-6)", tap)), text(368, 184, 24, "tap a card"),
        tile(24, 226, place("translate(132 294) rotate(5)", card)), text(132, 384, 24, "credit card"),
        tile(260, 226, place("translate(368 294)", phone)), text(368, 384, 24, "phone")])


def take_purse():
    return WALL, "".join([
        room(FLOOR), counter(370, 280), soya(410, 272), milk(456, 272, "", .9), bird(180, 236, 1.2, legs="shoes", front=trousers(False), wing="M20 20 q62 -10 84 -40 q18 34 -40 64"), purse(318, 192, 1.1), path("M288 146 l-8 -12 M318 142 v-16 M348 146 l8 -12", width=5, stroke="#f2b632")])


def give_note():
    receipt = path("M330 90 h44 v76 l-8 -6 l-7 6 l-7 -6 l-8 6 l-7 -6 l-7 6 z", "#ffffff", 4) + path("M338 106 h28 M338 118 h28 M338 130 h18", width=3, stroke="#8d949b")
    return WALL, "".join([
        room(FLOOR), assistant(414, 208, .95, wing=FORWARD), counter(286, 288), till(420, 280, "65"), child(116, 240, 1, wing=REACH), note(262, 232, .84, -8), receipt, coin(318, 260, "10", 18), coin(352, 264, "5", 15)])


def count_coins():
    return "#fff6da", "".join([
        path("M-10 250 H510 V440 H-10Z", "#c98f55"), coin(86, 320, "10", 42), coin(190, 320, "10", 42), coin(294, 320, "10", 42), coin(398, 320, "5", 36),
        text(138, 330, 30, "+"), text(242, 330, 30, "+"), text(346, 330, 30, "+"), text(250, 410, 34, "= 35", "#ffffff"), bird(126, 150, .82, legs="none", wing=FORWARD), path("M250 40 h220 v96 h-220 z", "#ffffff"), text(360, 78, 25, "100 - 65"), text(360, 118, 30, "= 35", "#1f7a3d")])


def close_zip():
    return "#eaf1f7", "".join([
        path("M110 40 h290 l40 420 h-370 z", BLUE), path("M110 76 h292", width=6), path("M256 76 v364", width=5, stroke="#31678f"), path("M160 66 v20 M340 66 v20", width=16, stroke="#31678f"),
        path("M264 160 h132 l16 170 q-76 34 -150 0 z", "#7fb3d5"), path("M264 160 h132", width=12), path("M270 160 h120", width=5, stroke="#ffffff"), "".join(path(f"M{276 + i * 13} 153 v14", width=3) for i in range(9)),
        path("M386 150 h22 v22 h-22 z M397 172 v22", "#f2b632", 4), purse(334, 252, 1.35), path("M296 122 h72 l-14 -12 M368 122 l-14 12", width=7, stroke=RED), path("M300 210 q36 -14 74 0", width=3, stroke="#4f8fc4")])


def own_bag():
    return WALL, "".join([
        room(FLOOR), counter(270, 262), path("M300 254 v-104 h110 v104 z", "#a9d977"), path("M326 150 q0 -44 28 -44 q30 0 30 44", width=8), path("M340 196 q14 -22 28 0 q-14 26 -28 0 z M354 196 v26", "#ffffff", 4), milk(322, 160, "", .6), soya(392, 160, .66), path("M300 160 h110 v94 h-110 z", "#a9d977"),
        path("M340 200 q14 -22 28 0 q-14 26 -28 0 z M354 200 v26", "#ffffff", 4), path("M440 254 v-58 h12 v-18 h8 v18 h14 v-18 h8 v18 h10 v58 z", "#e8f3f7", 4), path("M438 178 l58 78 M496 178 l-58 78", width=7, stroke=RED),
        child(140, 246, 1.02, eye="closed", wing="M8 26 q70 -60 140 -56 q-20 44 -122 74"), bubble(40, 26, 150, 58, "Goodbye!", 23, 70)])


# Hot and cold

def egg_pot(x, y):
    return egg(x - 34, y - 72, 1, -12) + egg(x + 2, y - 78) + egg(x + 38, y - 72, 1, 14) + path(f"M{x - 70} {y - 66} h140 v52 q0 14 -14 14 h-112 q-14 0 -14 -14 z", "#5b5f63") + path(f"M{x - 86} {y - 46} h16 M{x + 70} {y - 46} h16", width=9)


def smell():
    return WALL, "".join([
        room(FLOOR), counter(300, 284), egg_pot(400, 276), steam(370, 166), parent(80, 230, .96), child(216, 256, .86, eye="closed", wing=FORWARD), path("M346 122 q-30 -24 -58 14 q-14 18 -34 14", width=5, stroke="#a9b7bd").replace("/>", DOTS),
        path("M20 370 h66 v34 h-66 z", "#7fc4e8", 4), text(53, 394, 16, "SWIM")])


def pick_egg():
    return WALL, "".join([
        room(FLOOR), counter(250, 300), egg_pot(396, 292), steam(372, 180), child(120, 244, 1, wing="M8 26 q50 -60 112 -76 q0 48 -90 92"), path("M212 196 L300 150 M214 204 L304 178", width=8, stroke="#8d949b"), egg(312, 170, 1, 20),
        path("M262 292 l8 -52 h40 l8 52 z", "#ffffff", 4), path("M60 40 l34 60 h-68 z", "#ffd84d"), path("M60 62 v16 M60 88 v.1", width=6)])


def meal_box(x, y, scale=1):
    return place(f"translate({x} {y}) scale({scale})", path("M-54 -16 h108 l-10 40 h-88 z", "#3b3d40"), path("M-54 -16 q24 -26 54 -6 q30 -20 54 6 z", "#ffffff", 4), path("M-6 -20 q18 -18 40 0 z", "#d99a3e", 4), path("M-40 -22 h.1 M-28 -26 h.1", width=7, stroke=GREEN))


def choose_meal():
    return WALL, "".join([
        room(FLOOR), fridge(310, 50, 166, meal_box(392, 180, .9), meal_box(392, 292, .9)), parent(110, 236, 1.05, wing=REACH), meal_box(250, 220, .9), path("M218 246 h64 v26 h-64 z", "#fff3a8", 4), text(250, 266, 19, "3/12", "#1f7a3d")])


def heat_up():
    return WALL, "".join([
        room(FLOOR), assistant(410, 202, .96, wing=UP), counter(60, 290), path("M90 280 v-116 h200 v116 z", "#8d949b"), path("M104 178 h122 v88 h-122 z", "#fff3a8", 4), meal_box(164, 236, .8), steam(142, 212), path("M242 186 h34 v22 h-34 z", "#3b3d40", 3), text(259, 203, 14, "2:00", "#a9e6a0"), circle(259, 238, 11, RED, 4),
        bubble(40, 30, 262, 62, "Can you heat it up?", 20, 40)])


def freezer():
    def tub(x, y, colour):
        return path(f"M{x - 22} {y} l5 34 h34 l5 -34 z", "#ffffff", 4) + path(f"M{x - 24} {y} q24 -40 48 0 z", colour, 4)
    return WALL, "".join([
        room(FLOOR), path("M240 236 h250 v160 h-250 z", "#7fc4e8"), path("M240 236 h250 v22 h-250 z", "#ffffff"), path("M490 236 l-24 -120 h-190 l-36 120", "#d9eef7", 4), tub(300, 206, "#8a5a3b"), tub(364, 206, "#fff6cf"), tub(428, 206, "#f7a8b8"),
        text(365, 336, 24, "ICE CREAM", "#ffffff"), child(120, 246, 1, wing="M8 26 q46 -76 92 -86 q10 50 -72 104"), tub(222, 128, "#f7a8b8")])


def open_lid():
    return WALL, "".join([
        tiles("#dfe8cf"), room(FLOOR), parent(140, 210, 1.05, legs="none", wing="M8 26 q60 -40 116 -40 q-16 40 -98 62"), path("M30 306 h450 v18 h-450 z", "#c98f55"), path("M60 324 V430 M450 324 V430", width=10), meal_box(310, 280, 1.15), steam(300, 236), place("translate(268 196) rotate(-34)", path("M-54 -6 h108 v12 h-108 z", "#d9eef7", 4)),
        bird(436, 236, .76, flip=True, legs="none"), path("M400 306 h80", width=5)])


def peel():
    return WALL, "".join([
        tiles("#dfe8cf"), room(FLOOR), child(156, 206, 1.05, legs="none", wing=FORWARD), path("M30 306 h450 v18 h-450 z", "#c98f55"), path("M60 324 V430 M450 324 V430", width=10),
        place("translate(260 248) scale(1.5)", path("M0 -24 q18 14 18 30 a18 17 0 0 1 -36 0 q0 -16 18 -30 z", "#fff8ee", 4), path("M-18 4 l7 -6 l6 6 l5 -6 l6 6 l6 -6 l6 6 a18 17 0 0 1 -36 0 z", "#c08a55", 4)), path("M306 296 l12 -8 l8 10 z M330 286 l10 4 l-4 10 z", "#c08a55", 3),
        path("M376 304 l8 -50 h52 l8 50 z", "#ffffff"), path("M376 252 q34 -64 68 0 z", "#f7a8b8"), path("M388 254 v12 M424 254 v18", width=7, stroke="#f7a8b8"), path("M424 214 l18 -32", width=7, stroke="#8d949b")])


def recycle():
    def bin_(x, colour, sign):
        return path(f"M{x} 250 h100 l-10 146 h-80 z", colour) + path(f"M{x - 8} 236 h116 v16 h-116 z", "#ffffff") + sign
    arrows = place("translate(296 324) scale(.9)", path("M-20 10 l14 -26 M-6 -16 l-14 2 M-6 -16 l4 12 M4 -20 l16 26 M20 6 l2 -14 M20 6 l-12 -4 M14 20 h-28 M-14 20 l10 -8 M-14 20 l10 8", width=6, stroke="#ffffff"))
    waste = path("M416 300 l20 44 M436 300 l-20 44", width=6, stroke="#ffffff")
    return WALL, "".join([
        room(FLOOR), bin_(246, "#4f9a63", arrows), bin_(376, "#7c8084", waste), text(296, 222, 18, "RECYCLE"), text(426, 222, 18, "RUBBISH"), child(120, 246, 1, eye="closed", wing="M8 26 q60 -56 128 -66 q-12 48 -108 84"), path("M248 150 h78 l-8 34 h-62 z", "#3b3d40"), path("M252 150 h70", width=7, stroke="#8d949b"),
        bubble(30, 28, 140, 56, "I’m full!", 23, 70)])


PICTURES = {
    "shop-stores": stores, "shop-basket": take_basket, "shop-fridge": open_fridge, "shop-dates": compare_dates, "shop-soya-milk": get_drinks, "shop-past-date": past_date, "shop-close-fridge": close_fridge,
    "shop-queue": queue, "shop-scan": scan, "shop-add": add_prices, "shop-ways-to-pay": ways_to_pay, "shop-pocket": take_purse, "shop-note": give_note, "shop-coins": count_coins, "shop-close-zip": close_zip, "shop-own-bag": own_bag,
    "shop-smell": smell, "shop-tongs": pick_egg, "shop-meal": choose_meal, "shop-microwave": heat_up, "shop-freezer": freezer, "shop-steam": open_lid, "shop-peel": peel, "shop-recycle": recycle,
}
