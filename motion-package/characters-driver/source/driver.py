"""سوّاقة القهوة: بنت بشعر قصير وغرّة ومنديل أصفر، سايقة سيارة مكشوفة ومحمّلة كاسات قهوة.
كل وضعية دالة بالزمن t من 0 لـ1، وبتلف بلا قصّة.
python3 driver.py  -> static/ moving/ characters-driver.json
png.py بيطلع الـPNG و preview.py فريمات الفيديو."""
import math, os, json, xml.etree.ElementTree as ET

W, H = 600, 440
INK = '#1f1b24'
CAR, CAR_D, CREAM, SEAT = '#ee8b6d', '#cf6c52', '#fbf0dc', '#a9533f'
CUP, SLEEVE, LID, LID_D = '#fffaf1', '#7fc8b2', '#6e4a3b', '#553629'
SKIN, SKIN_D, HAIR, TOP = '#efbd98', '#cf8f6b', '#2a2433', '#34437a'
BAND, BAND_D, PINK, MOUTH, TONGUE = '#f5c242', '#c8941d', '#f29a9a', '#5a2430', '#ef7b86'
GLASS, TIRE, RIM = '#cfe8ef', '#2a2630', '#e9e4dc'
RED, RED_D, GOLD, GOLD_D = '#e5485c', '#9a2236', '#f3c242', '#9a6b0f'
SW = 3.4
FPS = 30
TAU = 2 * math.pi
sm = lambda t: t * t * (3 - 2 * t)
sn = lambda t: math.sin(TAU * t)
cs = lambda t: math.cos(TAU * t)
def cl(x, a=0, b=1): return max(a, min(b, x))
def ramp(t, a, b): return sm(cl((t - a) / (b - a)))
def hold(t, a, b, c, d): return ramp(t, a, b) - ramp(t, c, d)
def lerp(a, b, k): return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)
def f(v): v = round(v, 1); return str(int(v)) if v == int(v) else str(v)

# ---------- هندسة ----------
def rot(c, deg):
    r = math.radians(deg); co, si = math.cos(r), math.sin(r)
    return lambda p: (c[0] + (p[0] - c[0]) * co - (p[1] - c[1]) * si, c[1] + (p[0] - c[0]) * si + (p[1] - c[1]) * co)
def mv(dx, dy): return lambda p: (p[0] + dx, p[1] + dy)
def chain(*fs):
    """chain(a, b)(p) = a(b(p)): الأخير بينطبق أول"""
    def g(p):
        for fn in reversed(fs): p = fn(p)
        return p
    return g
ID = lambda p: p
def path(cmds, tf=ID):
    out = []
    for c in cmds:
        k, pts = c[0], c[1:]
        out.append(k + ' '.join(f(tf(p)[0]) + ' ' + f(tf(p)[1]) for p in pts))
    return ''.join(out)
def oval(cx, cy, rx, ry):
    """شكل بيضاوي من 4 منحنيات، لينلف ويتحرك مع أي تحويل"""
    k = .5523
    return [('M', (cx + rx, cy)), ('C', (cx + rx, cy + ry * k), (cx + rx * k, cy + ry), (cx, cy + ry)),
            ('C', (cx - rx * k, cy + ry), (cx - rx, cy + ry * k), (cx - rx, cy)),
            ('C', (cx - rx, cy - ry * k), (cx - rx * k, cy - ry), (cx, cy - ry)),
            ('C', (cx + rx * k, cy - ry), (cx + rx, cy - ry * k), (cx + rx, cy)), ('Z',)]
def poly(pts, close=False):
    c = [('M', pts[0])] + [('L', p) for p in pts[1:]]
    return c + [('Z',)] if close else c
def ik(s, h, L1, L2, sign):
    dx, dy = h[0] - s[0], h[1] - s[1]; d0 = math.hypot(dx, dy) or 1
    d = max(abs(L1 - L2) + .01, min(L1 + L2 - .01, d0))
    a = (L1 * L1 - L2 * L2 + d * d) / (2 * d); hh = math.sqrt(max(0, L1 * L1 - a * a))
    ux, uy = dx / d0, dy / d0
    return (s[0] + ux * a - sign * uy * hh, s[1] + uy * a + sign * ux * hh)

# ---------- عناصر SVG ----------
def P(d, fill='none', stroke=None, w=SW, o=1):
    s = f'<path d="{d}" fill="{fill}"'
    if stroke: s += f' stroke="{stroke}" stroke-width="{f(w)}" stroke-linecap="round" stroke-linejoin="round"'
    return s + f' opacity="{f(cl(o))}"/>'
def E(c, r, fill, o=1, stroke=None, w=SW, ry=None):
    s = f'<ellipse cx="{f(c[0])}" cy="{f(c[1])}" rx="{f(max(r, 0))}" ry="{f(max(r if ry is None else ry, 0))}" fill="{fill}"'
    if stroke: s += f' stroke="{stroke}" stroke-width="{f(w)}"'
    return s + f' opacity="{f(cl(o))}"/>'

def heart(cx, cy, s):
    pts = [('M', (0, 8)), ('C', (-15, -2), (-14, -15), (-6, -15)), ('C', (-2, -15), (0, -12), (0, -9)),
           ('C', (0, -12), (2, -15), (6, -15)), ('C', (14, -15), (15, -2), (0, 8)), ('Z',)]
    return path(pts, lambda p: (cx + p[0] * s, cy + p[1] * s))
def star(cx, cy, s):
    pts = [('M', (0, -10)), ('Q', (1.5, -1.5), (10, 0)), ('Q', (1.5, 1.5), (0, 10)), ('Q', (-1.5, 1.5), (-10, 0)), ('Q', (-1.5, -1.5), (0, -10)), ('Z',)]
    return path(pts, lambda p: (cx + p[0] * s, cy + p[1] * s))
def zed(cx, cy, s):
    return path([('M', (-6, -7)), ('L', (6, -7)), ('L', (-6, 7)), ('L', (6, 7))], lambda p: (cx + p[0] * s, cy + p[1] * s))

# ---------- الكاسة: أساسها (0,0) وطولها 52 ----------
def cup(pos, deg=0, s=1, tf=ID, o=1):
    g = chain(tf, mv(*pos), rot((0, 0), deg), lambda p: (p[0] * s, p[1] * s))
    w = SW * max(.75, s)
    return [P(path(poly([(-14, 0), (-18.5, -43), (18.5, -43), (14, 0)], True), g), fill=CUP, stroke=INK, w=w, o=o),
            P(path(poly([(-15.6, -13), (-17.2, -29), (17.2, -29), (15.6, -13)], True), g), fill=SLEEVE, stroke=INK, w=w * .8, o=o),
            P(path(poly([(-22, -43), (22, -43), (21, -50), (-21, -50)], True), g), fill=LID_D, stroke=INK, w=w, o=o),
            P(path([('M', (-17, -50)), ('C', (-15, -61), (15, -61), (17, -50)), ('Z',)], g), fill=LID, stroke=INK, w=w, o=o)]
def cup_top(pos, deg=0, s=1, tf=ID):
    return chain(tf, mv(*pos), rot((0, 0), deg))((0, -60 * s))
def steam(top, t, o=1, n=2):
    out = []
    for i in range(n):
        q = (t + i / n) % 1
        x0, y0 = top[0] - 7 + 14 * i, top[1] - 4
        pts = [(x0 + 4 * math.sin(TAU * (q * 1.0 + j / 6)) * (j / 6 + .3), y0 - j * 5 - 14 * q) for j in range(7)]
        out.append(P(path(poly(pts)), stroke='#b9aea3', w=3, o=o * math.sin(math.pi * q)))
    return out

# ---------- الطريق ----------
GROUND = 392
def road(t):
    out = [P(path([('M', (0, GROUND)), ('L', (W, GROUND))]), stroke=INK, w=4)]
    off = 750 * t
    for i in range(5):
        x = (i * 150 - off) % 750 - 75
        o = cl((x + 40) / 40) * cl((640 - x) / 40)
        out.append(P(path([('M', (x, 414)), ('L', (x + 54, 414))]), stroke=INK, w=5, o=.55 * o))
    return out

# ---------- السيارة ----------
BODY = [('M', (70, 300)), ('C', (70, 272), (84, 262), (110, 262)), ('L', (362, 262)), ('C', (376, 262), (384, 254), (394, 252)),
        ('L', (470, 258)), ('C', (516, 262), (540, 280), (544, 306)), ('L', (546, 330)), ('C', (546, 344), (538, 350), (524, 350)),
        ('L', (482, 350)), ('C', (480, 320), (462, 304), (440, 304)), ('C', (418, 304), (400, 320), (398, 350)),
        ('L', (212, 350)), ('C', (210, 320), (192, 304), (170, 304)), ('C', (148, 304), (130, 320), (128, 350)),
        ('L', (88, 350)), ('C', (76, 350), (70, 344), (70, 334)), ('Z',)]
SHADE = [('M', (70, 322)), ('L', (128, 322)), ('C', (136, 312), (150, 304), (170, 304)), ('C', (192, 304), (210, 320), (212, 350)),
         ('L', (128, 350)), ('L', (88, 350)), ('C', (76, 350), (70, 344), (70, 334)), ('Z',)]
STRIPE = [('M', (74, 290)), ('L', (540, 290)), ('L', (542, 300)), ('L', (72, 300)), ('Z',)]
WHEELS = [(170, 350), (440, 350)]
def wheels(tf, spin):
    out = []
    for (x, y) in WHEELS:
        c = tf((x, y))
        out += [E(c, 35, TIRE, stroke=INK, w=SW), E(c, 19, RIM, stroke=INK, w=2.6)]
        for k in range(3):
            a = math.radians(spin + k * 120)
            out.append(P(path([('M', (x, y)), ('L', (x + 15 * math.cos(a), y + 15 * math.sin(a)))], tf), stroke=INK, w=3.4))
        out.append(E(c, 5, INK))
    return out
def car_body(tf):
    return [P(path(BODY, tf), fill=CAR), P(path(SHADE, tf), fill=CAR_D), P(path(STRIPE, tf), fill=CREAM),
            P(path(BODY, tf), stroke=INK),
            P(path([('M', (300, 266)), ('L', (300, 346))], tf), stroke=INK, w=2.6),
            P(path([('M', (268, 276)), ('L', (286, 276))], tf), stroke=INK, w=5),
            P(path(oval(532, 291, 8, 10), tf), fill='#ffe7a3', stroke=INK, w=2.8),
            P(path(oval(77, 285, 5, 8), tf), fill=RED, stroke=INK, w=2.6),
            P(path([('M', (536, 334)), ('L', (556, 334))], tf), stroke=INK, w=5),
            P(path([('M', (78, 342)), ('L', (58, 342))], tf), stroke=INK, w=6)]
def seat(tf):
    return [P(path([('M', (150, 262)), ('L', (150, 222)), ('C', (150, 208), (216, 208), (216, 222)), ('L', (218, 262)), ('Z',)], tf),
              fill=SEAT, stroke=INK),
            P(path([('M', (262, 262)), ('L', (262, 214)), ('C', (262, 200), (286, 200), (286, 214)), ('L', (288, 262)), ('Z',)], tf),
              fill=SEAT, stroke=INK)]
def windshield(tf):
    return [P(path(poly([(394, 252), (372, 196), (382, 194), (406, 254)], True), tf), fill=GLASS, o=.55),
            P(path([('M', (394, 252)), ('L', (372, 196)), ('L', (382, 194)), ('L', (406, 254))], tf), stroke=INK, w=3)]
def wheel_ring(tf):
    return [P(path([('M', (380, 240)), ('L', (398, 262))], tf), stroke=INK, w=4),
            P(path(oval(0, 0, 7, 24), chain(tf, mv(378, 236), rot((0, 0), -16))), stroke=INK, w=5)]
# الكاسات بالمقعد الخلفي: 4 تحت، 3، 2
STACK = [(118, 272), (158, 272), (198, 272), (238, 272), (138, 222), (178, 222), (218, 222), (158, 172), (198, 172)]
def back_cups(tf, sway):
    out = []
    for i, (x, y) in enumerate(STACK):
        row = 0 if y > 260 else 1 if y > 200 else 2
        d = sway * (row + 1) * (1 if i % 2 else -.7)
        dx = sway * row * 1.4
        out += cup((x + dx, y), d, 1, tf)
    # حبل مربوط على الكومة
    a, b = tf((112, 226)), tf((246, 226))
    out.append(P(path([('M', (108 + sway * 1.4, 232)), ('Q', (178 + sway * 2, 246), (250 + sway * 1.4, 232))], tf), stroke=BAND_D, w=3.4))
    return out

# ---------- البنت ----------
NECK = (322, 208)
SH_N, SH_F = (304, 226), (344, 224)          # كتف قريب وبعيد
WHEEL_N, WHEEL_F = (370, 238), (380, 226)    # الإيدين عالدركسيون
def arm(sh, hand, sign, tf, o=1):
    e = ik(sh, hand, 34, 44, sign)
    d = path([('M', sh), ('L', e), ('L', hand)], tf)
    return [P(d, stroke=INK, w=18, o=o), P(d, stroke=TOP, w=12, o=o)]
def hand(p, tf, o=1):
    return [E(tf(p), 7.5, SKIN, o, INK, 2.8)]
def torso(tf, long=False):
    b = 302 if long else 266
    return [P(path([('M', (322, 196)), ('L', (322, 216))], tf), stroke=INK, w=19), P(path([('M', (322, 196)), ('L', (322, 216))], tf), stroke=SKIN, w=13),
            P(path([('M', (290, b)), ('C', (288, 240), (292, 222), (306, 214)), ('L', (338, 214)), ('C', (352, 222), (356, 240), (354, b)), ('Z',)], tf), fill=TOP, stroke=INK),
            P(path([('M', (308, 214)), ('C', (306, 226), (318, 228), (322, 218)), ('C', (326, 228), (338, 226), (336, 214)), ('Z',)], tf), fill=CUP, stroke=INK, w=2.6)]

EYES = [(307, 172), (337, 172)]
def scarf_tails(tf, t, amp=1, fast=1, droop=0):
    out = []
    for k, (L, dr, ph) in enumerate(((58, -6, 0), (46, 10, .35))):
        top, bot = [], []
        for j in range(9):
            s = j / 8
            x = 288 - L * s * (1 - .5 * droop)
            y = 140 + dr * s * (1 - droop) + droop * 44 * s ** 1.2 + amp * 7 * s * math.sin(TAU * (fast * t - s * .9 + ph))
            w = 4.5 - 1.8 * s
            top.append((x, y - w)); bot.append((x, y + w))
        out.append(P(path(poly(top + bot[::-1], True), tf), fill=BAND, stroke=INK, w=2.6))
    return out
def head(tf, t, eyes=None, blink=1, look=(0, 0), mouth=None, mo=0, brow=0, blush=.35, scarf=(1, 1)):
    eyes = eyes or {'open': 1}
    mouth = mouth or {'smile': 1}
    out = scarf_tails(tf, t, *scarf)
    out.append(P(path([('M', (284, 172)), ('C', (282, 132), (300, 118), (322, 118)), ('C', (346, 118), (362, 132), (360, 172)),
                       ('C', (362, 196), (356, 208), (348, 210)), ('L', (296, 210)), ('C', (288, 206), (282, 194), (284, 172)), ('Z',)], tf), fill=HAIR, stroke=INK))
    out.append(P(path(oval(322, 172, 33, 36), tf), fill=SKIN, stroke=INK))
    # خدود ونمش
    for i, (cx, cy) in enumerate(((300, 186), (344, 186))):
        out.append(E(tf((cx, cy)), 7, PINK, blush, ry=4))
        for dx, dy in ((-3, -3), (2, -4), (0, 1)):
            out.append(E(tf((cx + dx + (4 if i == 0 else -4), cy + dy - 3)), 1.2, SKIN_D))
    out.append(P(path([('M', (321, 177)), ('Q', (326, 183), (320, 185))], tf), stroke=SKIN_D, w=2.4))
    # العيون: كل الأشكال موجودة، والظاهر حسب الوزن
    for i, (ex, ey) in enumerate(EYES):
        op = eyes.get('open', 0) * (1 - (eyes.get('winkL', 0) if i == 0 else 0))
        out.append(E(tf((ex + look[0], ey + look[1])), 4.6, INK, op, ry=6 * blink))
        out.append(E(tf((ex + look[0] - 1.4, ey + look[1] - 2.2)), 1.5, '#ffffff', op * (blink > .6)))
        out.append(P(path([('M', (ex - 7, ey + 3)), ('Q', (ex, ey - 7), (ex + 7, ey + 3))], tf), stroke=INK, w=3.6, o=eyes.get('happy', 0) + (eyes.get('winkL', 0) if i == 0 else 0)))
        out.append(P(path([('M', (ex - 7, ey)), ('Q', (ex, ey + 6), (ex + 7, ey))], tf), stroke=INK, w=3.6, o=eyes.get('closed', 0)))
        hv = eyes.get('half', 0)
        out.append(P(path([('M', (ex - 5, ey)), ('C', (ex - 5, ey + 7), (ex + 5, ey + 7), (ex + 5, ey)), ('Z',)], tf), fill=INK, o=hv))
        out.append(P(path([('M', (ex - 7.5, ey - .5)), ('L', (ex + 7.5, ey - .5))], tf), stroke=INK, w=3.6, o=hv))
        out.append(P(star(*tf((ex, ey)), .78), fill=GOLD, stroke=INK, w=1.8, o=eyes.get('star', 0)))
        # الحواجب: brow موجب = نعسانة (الطرف لبرّا نازل)
        sg = -1 if i == 0 else 1
        out.append(P(path([('M', (ex - 6 * sg - 0, ey - 12)), ('L', (ex + 6 * sg, ey - 12 + 3 * brow))], tf), stroke=INK, w=3))
    # التم
    out.append(P(path([('M', (312, 191)), ('Q', (322, 200), (332, 191))], tf), stroke=INK, w=3.4, o=mouth.get('smile', 0)))
    out.append(P(path([('M', (315, 194)), ('L', (329, 193))], tf), stroke=INK, w=3.2, o=mouth.get('flat', 0)))
    d = 4 + 15 * mo
    vo = mouth.get('open', 0)
    out.append(P(path([('M', (311, 190)), ('C', (316, 191), (328, 191), (333, 190)), ('C', (331, 190 + d), (313, 190 + d), (311, 190)), ('Z',)], tf), fill=MOUTH, stroke=INK, w=2.8, o=vo))
    out.append(P(path([('M', (316, 190 + d * .78)), ('C', (318, 190 + d * .5), (326, 190 + d * .5), (328, 190 + d * .78)), ('C', (325, 190 + d * .98), (319, 190 + d * .98), (316, 190 + d * .78)), ('Z',)], tf), fill=TONGUE, o=vo * cl(mo * 3)))
    out.append(E(tf((322, 194)), 4, MOUTH, mouth.get('o', 0), INK, 2.6, ry=5))
    # الغرّة والمنديل
    out.append(P(path([('M', (287, 163)), ('C', (286, 128), (304, 117), (322, 117)), ('C', (341, 117), (358, 128), (357, 163)),
                       ('C', (353, 153), (347, 150), (340, 151)), ('L', (304, 151)), ('C', (297, 150), (291, 153), (287, 163)), ('Z',)], tf), fill=HAIR, stroke=INK))
    out.append(P(path([('M', (291, 137)), ('C', (304, 123), (340, 123), (353, 137)), ('L', (350, 145)), ('C', (338, 133), (306, 133), (294, 145)), ('Z',)], tf), fill=BAND, stroke=INK, w=2.8))
    out.append(E(tf((290, 141)), 6.5, BAND, 1, INK, 2.6))
    return out

# ---------- المشهد ----------
def scene(t, bob=0, tilt=0, spin=None, sway=0, hd=(0, 0, 0), face=None, near=None, far=WHEEL_F, near_sign=1,
          held=None, back_fx=(), front_fx=(), scarf=(1, 1)):
    """near: وين الإيد القريبة (WHEEL_N افتراضيا). held: (زاوية، حجم) للكاسة بالإيد القريبة."""
    car = chain(mv(0, bob), rot((305, 352), tilt))
    hx, hy, hdeg = hd
    htf = chain(car, rot(NECK, hdeg), mv(hx, hy))
    near = near or WHEEL_N
    spin = 1200 * t if spin is None else spin
    out = road(t)
    out.append(E((306, GROUND + 3), 236 - bob * 2, '#3b2a20', .14, ry=8))
    out += list(back_fx)
    out += seat(car)
    out += arm(SH_F, far, 1, car)
    out += torso(car)
    out += car_body(car) + wheels(car, spin)
    out += head(htf, t, **(face or {}))
    out += wheel_ring(car)
    out += hand(far, car)
    out += arm(SH_N, near, near_sign, car)
    if held:
        deg, s = held
        out += cup((near[0] + 2, near[1] + 16 * s), deg, s, car)
    out += hand(near, car)
    out += windshield(car)
    out += list(front_fx)
    return out

def blinker(t, at):
    b = 1
    for a in at:
        if a <= t < a + .06: b = min(b, abs(1 - 2 * (t - a) / .06) * .9 + .1)
    return b

def speed_lines(t, n=4, o=1, y0=200):
    out = []
    for i in range(n):
        q = (2 * t + i / n) % 1
        x = 70 - 90 * q
        y = y0 + i * 34
        out.append(P(path([('M', (x, y)), ('L', (x - 46 + 20 * q, y))]), stroke=INK, w=3.2, o=o * math.sin(math.pi * q)))
    return out

# ---------- الوضعيات ----------
def p01_drive(t):  # بتسوق ومبسوطة
    return scene(t, bob=1.6 * sn(4 * t), tilt=.4 * sn(2 * t), sway=1.2 * sn(4 * t), hd=(0, 0, 2.5 * sn(t)),
                 face=dict(blink=blinker(t, [.68]), mouth={'smile': 1}, look=(1.5, 0)), back_fx=speed_lines(t, 3, .45, 240))

def p02_sip(t):  # بتشرب قهوة وهي سايقة
    rest, mouthp = (350, 250), (338, 214)
    up = hold(t, .16, .34, .74, .9)
    sip = hold(t, .32, .4, .66, .74)
    happy = hold(t, .78, .84, .95, .99)
    near = lerp(rest, mouthp, up)
    deg = -8 - 54 * sip
    face = dict(eyes={'open': 1 - sip - happy, 'closed': sip, 'happy': happy}, blink=blinker(t, [.08]),
                mouth={'smile': 1 - sip, 'o': sip}, blush=.35 + .4 * happy, look=(-2 * up, -1))
    top = cup_top((near[0] + 2, near[1] + 16 * .62), deg, .62, chain(mv(0, 1.2 * sn(3 * t))))
    return scene(t, bob=1.2 * sn(3 * t), sway=1 * sn(3 * t), hd=(0, -1 * sip, -4 * sip), face=face, near=near, held=(deg, .62),
                 front_fx=steam(top, (2 * t) % 1, 1 - up))

def p03_wave(t):  # بتسلّم من الشباك
    near = (276 + 9 * sn(2 * t), 150 - 3 * cs(4 * t))
    return scene(t, bob=1.4 * sn(2 * t), sway=1 * sn(2 * t), hd=(0, 0, 3 + 2 * sn(t)), near=near, near_sign=-1,
                 face=dict(mouth={'open': 1}, mo=.45 + .1 * sn(2 * t), blush=.55, blink=blinker(t, [.55])))

def p04_sleepy(t):  # قبل القهوة: نعسانة
    nod = .5 - .5 * cs(t)
    face = dict(eyes={'half': 1 - nod * .9, 'closed': nod * .9}, mouth={'flat': 1}, brow=1, blush=.1, look=(0, 1))
    out = []
    for i in range(3):
        q = (t + i / 3) % 1
        out.append(P(zed(380 + 64 * q, 132 - 100 * q, 1 + .9 * q), stroke=INK, w=3.6, o=math.sin(math.pi * q)))
    puffs = []
    for i in range(3):
        q = (t + i / 3) % 1
        puffs.append(E((52 - 70 * q, 340 - 18 * q), 7 + 14 * q, '#bdb3a8', .7 * math.sin(math.pi * q), INK, 2))
    return scene(t, bob=.8 * sn(2 * t), sway=.6 * sn(t), hd=(-1, 3 + 6 * nod, -5 - 7 * nod), face=face, back_fx=puffs, front_fx=out,
                 scarf=(.35, 1))

def p05_excited(t):  # بعد القهوة: طايرة
    b = abs(math.sin(TAU * t))
    bob = -9 * b
    near = (284, 150 + 10 * (1 - b))
    stars = []
    for i, (x, y, s) in enumerate(((272, 96, 1.2), (380, 110, 1.0), (330, 70, 1.3), (238, 150, .9))):
        q = (2 * t + i / 4) % 1
        k = math.sin(math.pi * q)
        stars.append(P(star(x, y + bob, s * k), fill=GOLD, stroke=GOLD_D, w=1.6, o=k))
    return scene(t, bob=bob, tilt=-1.5 * b, sway=3.2 * sn(2 * t), hd=(0, -2 * b, 4 * sn(2 * t)), near=near, near_sign=-1, held=(10 * sn(2 * t), .62),
                 face=dict(eyes={'star': 1}, mouth={'open': 1}, mo=.85, blush=.75), back_fx=speed_lines(t, 4, 1, 200), front_fx=stars,
                 scarf=(1.6, 2))

def p06_wink(t):  # بتغمز والكاسة جنب وجها
    w = hold(t, .2, .28, .62, .7)
    near = (354, 212 + 2 * sn(t))
    k = math.sin(math.pi * cl((t - .24) / .5))
    spark = [P(star(280, 168, 1.1 * k), fill=GOLD, stroke=GOLD_D, w=1.6, o=k)]
    top = cup_top((near[0] + 2, near[1] + 16 * .62), 14, .62)
    return scene(t, bob=1.2 * sn(2 * t), sway=1 * sn(2 * t), hd=(0, 0, -3 - 3 * w), near=near, held=(14, .62),
                 face=dict(eyes={'open': 1, 'winkL': w}, blink=1, mouth={'smile': 1}, blush=.4 + .4 * w),
                 front_fx=spark + steam(top, (2 * t) % 1, .9))

def p07_love(t):  # مغرومة بالقهوة: قلوب طالعة من الكاسة
    near = (346, 236)
    top = cup_top((near[0] + 2, near[1] + 16 * .62), 0, .62)
    hearts = []
    for i in range(3):
        q = (t + i / 3) % 1
        k = .75 + .2 * math.sin(TAU * q * 2)
        hearts.append(P(heart(top[0] + 14 + 46 * q + 8 * math.sin(TAU * (q + i * .3)), top[1] - 8 - 96 * q, 1.05 * k), fill=RED, stroke=RED_D, w=2.2,
                        o=cl(q * 5) * cl((1 - q) * 3)))
    # الإيد التانية كمان عالكاسة: حضن
    return scene(t, bob=1.2 * sn(2 * t), sway=1 * sn(2 * t), hd=(0, 0, 5 * sn(t)), near=near, far=(354, 230), held=(0, .62),
                 face=dict(eyes={'happy': 1}, mouth={'smile': 1}, blush=1), front_fx=hearts)

def p08_sing(t):  # بتغني عالطريق
    beat = abs(math.sin(TAU * 2 * t))
    notes = []
    for i in range(3):
        q = (t + i / 3) % 1
        x, y = 360 + 70 * q + 8 * math.sin(TAU * (q * 2 + i)), 150 - 90 * q
        o = cl(q * 5) * cl((1 - q) * 3)
        notes.append(P(path(oval(0, 0, 7, 5), chain(mv(x, y), rot((0, 0), -20))), fill=INK, o=o))
        notes.append(P(path([('M', (x + 6, y - 1)), ('L', (x + 6, y - 26)), ('Q', (x + 14, y - 22), (x + 16, y - 14))]), stroke=INK, w=3, o=o))
    return scene(t, bob=1.5 * sn(4 * t), sway=1.5 * sn(4 * t), hd=(2 * sn(2 * t), -2 * beat, 7 * sn(2 * t)),
                 face=dict(eyes={'happy': 1}, mouth={'open': 1}, mo=.25 + .45 * abs(math.sin(TAU * 4 * t)), blush=.5), front_fx=notes)

# ---------- البنت واقفة لحالها (جسم كامل) ----------
PANTS, SHOE = '#e8d3ae', '#fffaf1'
HIP_L, HIP_R = (311, 310), (333, 310)
def sc(k, o):
    return lambda p: (o[0] + (p[0] - o[0]) * k, o[1] + (p[1] - o[1]) * k)
def legs(tf, feet):
    out = [P(path([('M', (297, 290)), ('L', (347, 290)), ('L', (350, 318)), ('L', (294, 318)), ('Z',)], tf), fill=PANTS, stroke=INK)]
    for hip, (ft, lift) in zip((HIP_L, HIP_R), feet):
        knee = ik(hip, ft, 31.6, 31.6, 1 if hip[0] < 322 else -1)
        d = path([('M', hip), ('L', knee), ('L', ft)], tf)
        out += [P(d, stroke=INK, w=30), P(d, stroke=PANTS, w=24)]
        out.append(P(path(oval(ft[0] + 4, ft[1] + 5, 14, 7), tf), fill=SHOE, stroke=INK, w=3))
    return out
def standing(t, tf, feet=None, near=(292, 296), far=(352, 296), near_sign=1, far_sign=-1, held=None, hd=(0, 0, 0), face=None):
    """near: الإيد على يسار الشاشة، far: على اليمين. held: (زاوية، حجم) للكاسة بالإيد اليمين"""
    feet = feet or [((306, 372), 0), ((338, 372), 0)]
    htf = chain(tf, rot(NECK, hd[2]), mv(hd[0], hd[1]))
    out = legs(tf, feet) + torso(tf, long=True)
    f = dict(scarf=(.25, 1, .75)); f.update(face or {})
    out += head(htf, t, **f)
    out += arm(SH_N, near, near_sign, tf) + hand(near, tf)
    out += arm(SH_F, far, far_sign, tf)
    if held:
        deg, k = held
        out += cup((far[0] - 2, far[1] + 16 * k), deg, k, tf)
    out += hand(far, tf)
    return out
def ground(t, n=6, L=240, o=1):
    out = [P(path([('M', (0, GROUND)), ('L', (W, GROUND))]), stroke=INK, w=4)]
    for i in range(n):
        q = (t + i / n) % 1
        x = 120 + i * 70 - L * q
        out.append(P(path([('M', (x, 404 + 6 * (i % 2))), ('L', (x + 14, 404 + 6 * (i % 2)))]), stroke=INK, w=4, o=.5 * o * math.sin(math.pi * q)))
    return out
def parked_car():
    k = .8
    g = chain(mv(80, 0), sc(k, (305, 385)))
    out = [E((80 + 305, GROUND + 3), 200, '#3b2a20', .14, ry=7)]
    out += seat(g) + car_body(g) + wheels(g, 20) + wheel_ring(g) + windshield(g)
    return out
GIRL_ON_GROUND = mv(0, 20)

def p09_stand_car(t):  # واقفة حد السيارة، والسيارة وراها
    tf = chain(mv(-60, 0), GIRL_ON_GROUND)
    far = (360, 276 + 1.5 * sn(t))
    top = cup_top((far[0] - 2, far[1] + 16 * .62), 0, .62, tf)
    out = [P(path([('M', (0, GROUND)), ('L', (W, GROUND))]), stroke=INK, w=4)] + parked_car()
    out += standing(t, tf, near=(290, 300), far=far, held=(0, .62), hd=(0, 0, 3 * sn(t)),
                    face=dict(blink=blinker(t, [.6]), mouth={'smile': 1}, look=(-2, 0)))
    return out + steam(top, (2 * t) % 1, .9)

def p10_walk(t):  # عم تتمشى لحالها
    p = 2 * t
    tf = chain(mv(-20, -3 * abs(math.sin(TAU * p))), GIRL_ON_GROUND)
    feet = []
    for ph, hx in ((0, 306), (.5, 338)):
        sw = math.sin(TAU * (p + ph))
        lift = max(0, math.cos(TAU * (p + ph))) * 14
        feet.append(((hx + 9 * sw, 372 - lift), 0))
    near = (294 - 10 * math.sin(TAU * p), 292 - 3 * abs(math.sin(TAU * p)))
    far = (360, 276)
    top = cup_top((far[0] - 2, far[1] + 16 * .62), 0, .62, tf)
    out = ground(t)
    out += standing(t, tf, feet=feet, near=near, far=far, held=(0, .62), hd=(0, 0, 2.5 * math.sin(TAU * p)),
                    face=dict(blink=blinker(t, [.35]), mouth={'smile': 1}, look=(4, 0), blush=.45))
    return out + steam(top, (2 * t) % 1, .8)

def p11_coffee(t):  # عم تشرب قهوة لحالها
    tf = chain(mv(-20, 0), GIRL_ON_GROUND)
    rest, mouthp = (360, 276), (340, 214)
    up = hold(t, .16, .34, .74, .9)
    sip = hold(t, .32, .4, .66, .74)
    happy = hold(t, .78, .84, .95, .99)
    far = lerp(rest, mouthp, up)
    deg = -(4 + 56 * sip)
    face = dict(eyes={'open': 1 - sip - happy, 'closed': sip, 'happy': happy}, blink=blinker(t, [.08]),
                mouth={'smile': 1 - sip, 'o': sip}, blush=.35 + .45 * happy, look=(2 * up, -1))
    top = cup_top((far[0] - 2, far[1] + 16 * .62), deg, .62, tf)
    out = [P(path([('M', (0, GROUND)), ('L', (W, GROUND))]), stroke=INK, w=4)]
    out += standing(t, tf, near=(298, 270), near_sign=1, far=far, held=(deg, .62), hd=(0, -1 * sip, 4 * sip), face=face)
    return out + steam(top, (2 * t) % 1, 1 - up)

POSES = [  # id، الاسم، المدة، لحظة الصورة الثابتة، الدالة، بينفع لـ
    ('01-drive', 'بتسوق', 2, .2, p01_drive, 'رايحين على شي، أو بداية قصة'),
    ('02-sip', 'بتشرب قهوة', 3, .5, p02_sip, 'استراحة، أو «أول شي القهوة»'),
    ('03-wave', 'بتسلّم', 1.2, .25, p03_wave, 'مرحبا أو باي'),
    ('04-sleepy', 'قبل القهوة', 3, .5, p04_sleepy, 'الصبح بكير، أو شغل ممل'),
    ('05-excited', 'بعد القهوة', 1, .25, p05_excited, 'طاقة عالية، إطلاق جديد، أو خبر حلو'),
    ('06-wink', 'بتغمز', 2, .45, p06_wink, 'نصيحة صغيرة أو سر'),
    ('07-love', 'مغرومة بالقهوة', 2, .4, p07_love, 'شي بتحبه كتير'),
    ('08-sing', 'بتغني', 2, .3, p08_sing, 'مزاج حلو، أو موسيقى'),
    ('09-stand-car', 'واقفة حد السيارة', 3, .3, p09_stand_car, 'وصلت، أو بداية قصة على مهل'),
    ('10-walk', 'عم تتمشى', 2, .1, p10_walk, 'رايحة لشي، مشوار، أو انتقال'),
    ('11-coffee', 'عم تشرب قهوة لحالها', 3, .5, p11_coffee, 'استراحة، لحظة هدوء، أو «أول شي القهوة»'),
]

def svg(title, body, uid):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><title>{title}</title>\n'
            f'<g id="{uid}">' + ''.join(body) + '</g></svg>\n')

def animated(pid, title, fn, dur):
    n = max(2, round(dur * FPS))
    frames = [fn(i / n) for i in range(n)] + [fn(0)]   # آخر فريم = أول فريم، لتلف بلا قصّة
    k = len(frames[0])
    assert all(len(fr) == k for fr in frames), pid
    out = []
    for j in range(k):
        els = [ET.fromstring(fr[j]) for fr in frames]
        e0 = els[0]
        assert all(e.tag == e0.tag for e in els), pid
        anims = []
        for a in e0.attrib:
            vals = [e.attrib[a] for e in els]
            if len(set(vals)) > 1:
                anims.append(f'<animate attributeName="{a}" dur="{f(dur)}s" repeatCount="indefinite" values="{";".join(vals)}"/>')
        s = frames[0][j]
        if anims: s = s[:-2] + '>' + ''.join(anims) + f'</{e0.tag}>'
        out.append(s)
    return svg(title, out, 'driver-' + pid)

if __name__ == '__main__':
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for d in ('static', 'moving'): os.makedirs(os.path.join(root, d), exist_ok=True)
    meta = []
    for pid, ar, dur, ts, fn, use in POSES:
        open(f'{root}/static/{pid}.svg', 'w').write(svg(ar, fn(ts), 'driver-' + pid))
        open(f'{root}/moving/{pid}.svg', 'w').write(animated(pid, ar, fn, dur))
        meta.append(dict(id=pid, name_ar=ar, duration=dur, loop=True, use=use))
    json.dump(dict(character='driver', name_ar='سوّاقة القهوة', viewBox=[0, 0, W, H], bottom='road', actions=meta),
              open(f'{root}/characters-driver.json', 'w'), ensure_ascii=False, indent=1)
    print('ok', len(meta))
