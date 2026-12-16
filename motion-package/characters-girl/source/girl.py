"""البنّوتة: بنت صغيرة بخط حبر أسود، شعر بوب أسود وكنزة بيضا وتنورة سودا، وكل وضعية دالة بالزمن.
python3 girl.py  -> static/ moving/ characters-girl.json
png.py بيطلع الـPNG و preview.py فريمات الفيديو."""
import math, os, re, json, xml.etree.ElementTree as ET

W, H = 400, 560
GY = 528                      # الأرض
INK, PAPER, SKIN = '#1d1b22', '#fffdf8', '#fff3ea'
PINK, MOUTH, TONGUE = '#f4a3b0', '#47252c', '#ef8a98'
YEL, YEL_D = '#f5c94a', '#a87a12'
BLUE, BLUE_D = '#9fd3f2', '#3f86b3'
RED, RED_D = '#ee5a6f', '#9a2a3b'
SW = 5                        # عرض الخط
FPS = 30
TAU = 2 * math.pi
sm = lambda t: t * t * (3 - 2 * t)
sn = lambda t: math.sin(TAU * t)
cs = lambda t: math.cos(TAU * t)
cl = lambda x, a=0, b=1: max(a, min(b, x))
def ramp(t, a, b): return sm(cl((t - a) / (b - a)))
def hold(t, a, b, c, d): return ramp(t, a, b) - ramp(t, c, d)
def mix(a, b, u): return a + (b - a) * u
def f(v): v = round(v, 1); return str(int(v)) if v == int(v) else str(v)

# ---------- هندسة ----------
def rot(c, deg):
    r = math.radians(deg); co, si = math.cos(r), math.sin(r)
    return lambda p: (c[0] + (p[0] - c[0]) * co - (p[1] - c[1]) * si, c[1] + (p[0] - c[0]) * si + (p[1] - c[1]) * co)
def path(cmds, tf):
    out = []
    for c in cmds:
        k, pts = c[0], c[1:]
        out.append(k + ' '.join(f(tf(p)[0]) + ' ' + f(tf(p)[1]) for p in pts))
    return ''.join(out)
def ell(cx, cy, rx, ry):
    k = .5523
    return [('M', (cx - rx, cy)), ('C', (cx - rx, cy - ry * k), (cx - rx * k, cy - ry), (cx, cy - ry)),
            ('C', (cx + rx * k, cy - ry), (cx + rx, cy - ry * k), (cx + rx, cy)),
            ('C', (cx + rx, cy + ry * k), (cx + rx * k, cy + ry), (cx, cy + ry)),
            ('C', (cx - rx * k, cy + ry), (cx - rx, cy + ry * k), (cx - rx, cy)), ('Z',)]
ID = lambda p: p

def P(d, fill='none', stroke=None, w=SW, o=1):
    s = f'<path d="{d}" fill="{fill}"'
    if stroke: s += f' stroke="{stroke}" stroke-width="{f(w)}" stroke-linecap="round" stroke-linejoin="round"'
    return s + f' opacity="{f(cl(o))}"/>'

# ---------- الجسم (إحداثيات الجسم قبل الحركة) ----------
NECK = (200, 300)
HEAD = (200, 212)
SHO = {'L': (155, 320), 'R': (245, 320)}
HIP = {'L': (183, 462), 'R': (217, 462)}
UP, LO, LEG = 50, 44, 60
TORSO = [('M', (166, 300)), ('C', (151, 302), (143, 320), (141, 346)), ('L', (132, 438)), ('Q', (200, 450), (268, 438)),
         ('L', (259, 346)), ('C', (257, 320), (249, 302), (234, 300)), ('Z',)]
RIB = [('M', (137, 424)), ('Q', (200, 436), (263, 424))]
SKIRT = [('M', (148, 430)), ('L', (134, 474)), ('Q', (200, 484), (266, 474)), ('L', (252, 430)), ('Z',)]
def heart_cmds(cx, cy, s):
    pts = [('M', (0, 8)), ('C', (-15, -2), (-14, -15), (-6, -15)), ('C', (-2, -15), (0, -12), (0, -9)),
           ('C', (0, -12), (2, -15), (6, -15)), ('C', (14, -15), (15, -2), (0, 8)), ('Z',)]
    return [(c[0],) + tuple((cx + p[0] * s, cy + p[1] * s) for p in c[1:]) for c in pts]
def star_cmds(cx, cy, s, n=5, inner=.45):
    out = []
    for i in range(2 * n):
        r = s if i % 2 == 0 else s * inner
        a = -math.pi / 2 + i * math.pi / n
        out.append(('M' if i == 0 else 'L', (cx + r * math.cos(a), cy + r * math.sin(a))))
    return out + [('Z',)]
def spark_cmds(cx, cy, s):  # نجمة بأربع روس
    return [(c[0],) + tuple((cx + p[0] * s, cy + p[1] * s) for p in c[1:]) for c in
            [('M', (0, -10)), ('Q', (1.6, -1.6), (10, 0)), ('Q', (1.6, 1.6), (0, 10)), ('Q', (-1.6, 1.6), (-10, 0)), ('Q', (-1.6, -1.6), (0, -10)), ('Z',)]]
def drop_cmds(cx, cy, s):
    return [(c[0],) + tuple((cx + p[0] * s, cy + p[1] * s) for p in c[1:]) for c in
            [('M', (0, -11)), ('C', (6, -2), (8, 3), (8, 6)), ('C', (8, 11), (-8, 11), (-8, 6)), ('C', (-8, 3), (-6, -2), (0, -11)), ('Z',)]]

def ik(S, T, side, bend):
    dx, dy = T[0] - S[0], T[1] - S[1]
    d = min(math.hypot(dx, dy), UP + LO - .5); d = max(d, abs(UP - LO) + .5)
    base = math.atan2(dy, dx)
    a = math.acos(cl((UP * UP + d * d - LO * LO) / (2 * UP * d), -1, 1))
    c1 = (S[0] + UP * math.cos(base + a), S[1] + UP * math.sin(base + a))
    c2 = (S[0] + UP * math.cos(base - a), S[1] + UP * math.sin(base - a))
    s = -1 if side == 'L' else 1
    if bend == 'out': e = c1 if s * (c1[0] - 200) > s * (c2[0] - 200) else c2
    elif bend == 'in': e = c1 if s * (c1[0] - 200) < s * (c2[0] - 200) else c2
    elif bend == 'down': e = c1 if c1[1] > c2[1] else c2
    else: e = c1 if c1[1] < c2[1] else c2
    h = (e[0] + LO * math.cos(math.atan2(T[1] - e[1], T[0] - e[0])), e[1] + LO * math.sin(math.atan2(T[1] - e[1], T[0] - e[0])))
    return e, h

DEF = dict(dx=0, dy=0, lean=0, sx=1, sy=1, tilt=0, hx=0, hy=0, hair=0,
           hL=(128, 409), hR=(272, 409), bL='out', bR='out', backL=0, backR=0, fistL=0, fistR=0,
           legL=4, legR=4, liftL=0, liftR=0,
           eye='dot', look=(0, 0), blink=1, brow=0, browo=0, mouth='smile', mo=.3, blush=.55, shy=0)

def rig(p):
    def G(q):
        x = 200 + (q[0] - 200) * p['sx']; y = GY - (GY - q[1]) * p['sy']
        x, y = rot((200, GY), p['lean'])((x, y))
        return (x + p['dx'], y + p['dy'])
    hr = rot(NECK, p['tilt'])
    Hf = lambda q: G(hr((HEAD[0] + p['hx'] + q[0], HEAD[1] + p['hy'] + q[1])))
    return G, Hf

def arm_layer(p, G, side, opacity):
    S = SHO[side]
    e, h = ik(S, p['h' + side], side, p['b' + side])
    d = path([('M', S), ('L', e), ('L', h)], G)
    hx, hy = h[0] + (h[0] - e[0]) / LO * 5, h[1] + (h[1] - e[1]) / LO * 5
    fist = p['fist' + side]
    hand = path(ell(hx, hy, 9 + 1.5 * fist, 9 + 1.5 * fist), G)
    return [P(d, stroke=INK, w=25, o=opacity), P(d, stroke=PAPER, w=15, o=opacity),
            P(hand, fill=SKIN, stroke=INK, w=4.4, o=opacity)]

def legs(p, G):
    out = []
    for side in ('L', 'R'):
        s = -1 if side == 'L' else 1
        a = math.radians(p['leg' + side]); lift = p['lift' + side]
        Hp = HIP[side]
        ft = (Hp[0] + s * LEG * math.sin(a), Hp[1] + LEG * math.cos(a) - lift)
        d = path([('M', Hp), ('L', ft)], G)
        out += [P(d, stroke=INK, w=17), P(d, stroke=SKIN, w=8.6)]
        out.append(P(path(ell(ft[0] + s * 5, ft[1] + 4, 15, 8), G), fill=INK))
    return out

EYES = (-30, 30)
def face(p, Hf):
    out = []
    ops = p['eye'] if isinstance(p['eye'], dict) else {p['eye']: 1}
    lx, ly = p['look']
    for i, ex in enumerate(EYES):
        ey = 16
        o = ops.get('dot', 0)
        out.append(P(path(ell(ex + lx, ey + ly, 6.6, 8.2 * p['blink']), Hf), fill=INK, o=o))
        out.append(P(path(ell(ex + lx - 2, ey + ly - 3.4 * p['blink'], 2.1, 2.3 * p['blink']), Hf), fill='#ffffff', o=o * (p['blink'] > .5)))
        out.append(P(path([('M', (ex - 11, ey + 4)), ('Q', (ex, ey - 9), (ex + 11, ey + 4))], Hf), stroke=INK, w=4.6, o=ops.get('happy', 0)))
        out.append(P(path([('M', (ex - 10, ey)), ('Q', (ex, ey + 8), (ex + 10, ey))], Hf), stroke=INK, w=4.6, o=ops.get('closed', 0)))
        out.append(P(path([('M', (ex - 10, ey + 3)), ('Q', (ex, ey - 4), (ex + 10, ey + 3))], Hf), stroke=INK, w=4.6, o=ops.get('sad', 0)))
        sg = 1 if i == 0 else -1
        out.append(P(path([('M', (ex - 8 * sg, ey - 8)), ('L', (ex + 7 * sg, ey)), ('L', (ex - 8 * sg, ey + 8))], Hf), stroke=INK, w=4.6, o=ops.get('wince', 0)))
        out.append(P(path(star_cmds(ex + lx * .4, ey + ly * .4, 11 * (1 + .12 * p.get('tw', 0)), 4, .38), Hf), fill=INK, o=ops.get('star', 0)))
        # الحواجب: brow موجب = قلقانة (الطرف الجوّاني لفوق)، سالب = معصبة
        b = p['brow']
        out.append(P(path([('M', (ex - 10 * sg, ey - 15 + 3 * b)), ('L', (ex + 9 * sg, ey - 15 - 4 * b))], Hf), stroke=INK, w=4, o=p['browo']))
    for ex in EYES:
        cx = ex * 1.68
        out.append(P(path(ell(cx, 40, 15, 8), Hf), fill=PINK, o=p['blush'] * .8))
        for k in (-7, 0, 7):
            out.append(P(path([('M', (cx + k + 3, 33)), ('L', (cx + k - 3, 45))], Hf), stroke='#e07c8d', w=2.6, o=p['shy']))
    M = {
        'smile': [('M', (-10, 42)), ('Q', (0, 51), (10, 42))],
        'cat': [('M', (-13, 42)), ('Q', (-6.5, 50), (0, 43)), ('Q', (6.5, 50), (13, 42))],
        'flat': [('M', (-8, 46)), ('L', (8, 46))],
        'frown': [('M', (-10, 50)), ('Q', (0, 41), (10, 50))],
        'wavy': [('M', (-12, 46)), ('Q', (-6, 41), (0, 46)), ('Q', (6, 51), (12, 46))],
    }
    lines = p['mouth'] if isinstance(p['mouth'], dict) else {p['mouth']: 1}
    for k, sh in M.items():
        out.append(P(path(sh, Hf), stroke=INK, w=4.4, o=lines.get(k, 0)))
    ov = lines.get('open', 0); mo = p['mo']
    w, h = 10 + 5 * mo, 6 + 30 * mo
    op = [('M', (-w, 40)), ('Q', (0, 43), (w, 40)), ('C', (w + 1, 40 + h), (-w - 1, 40 + h), (-w, 40)), ('Z',)]
    out.append(P(path(op, Hf), fill=MOUTH, stroke=INK, w=4, o=ov))
    out.append(P(path(ell(0, 40 + h * .66, w * .55, h * .2), Hf), fill=TONGUE, o=ov * cl(mo * 3)))
    out.append(P(path(ell(0, 47, 6 + 2 * mo, 7.5 + 4 * mo), Hf), fill=MOUTH, stroke=INK, w=4, o=lines.get('o', 0)))
    return out

def hair_back(p):
    s = p['hair']
    return [('M', (-96, 22)), ('C', (-104, -60), (-60, -106), (0, -106)), ('C', (60, -106), (104, -60), (96, 22)),
            ('C', (96 + s, 50), (94 + s, 70), (84 + s * 1.4, 86)), ('Q', (68 + s, 94), (60 + s * .5, 78)), ('L', (-60 + s * .5, 78)),
            ('Q', (-68 + s, 94), (-84 + s * 1.4, 86)), ('C', (-94 + s, 70), (-96 + s, 50), (-96, 22)), ('Z',)]
FRINGE = [('M', (-84, 2)), ('C', (-90, -72), (-42, -96), (0, -96)), ('C', (42, -96), (90, -72), (84, 2)),
          ('C', (80, -10), (76, -20), (66, -22)), ('Q', (52, -15), (36, -24)), ('Q', (18, -17), (0, -25)),
          ('Q', (-18, -17), (-36, -24)), ('Q', (-52, -15), (-66, -22)), ('C', (-76, -20), (-80, -10), (-84, 2)), ('Z',)]

def draw(**kw):
    p = dict(DEF); p.update(kw)
    G, Hf = rig(p)
    out = []
    for side in ('L', 'R'): out += arm_layer(p, G, side, p['back' + side])
    out += legs(p, G)
    out.append(P(path(SKIRT, G), fill=INK))
    out.append(P(path(TORSO, G), fill=PAPER, stroke=INK))
    out.append(P(path(RIB, G), stroke=INK, w=3.4))
    out.append(P(path(heart_cmds(226, 382, .9), G), fill=YEL, stroke=INK, w=3))
    out.append(P(path(hair_back(p), Hf), fill=INK))
    out.append(P(path(ell(0, 10, 80, 74), Hf), fill=SKIN, stroke=INK))
    out.append(P(path(FRINGE, Hf), fill=INK))
    out.append(P(path([('M', (-58, -66)), ('Q', (-44, -80), (-26, -84))], Hf), stroke='#ffffff', w=4.4, o=.85))
    out.append(P(path(star_cmds(60, -50, 14), Hf), fill=YEL, stroke=INK, w=3.2))
    out += face(p, Hf)
    for side in ('L', 'R'): out += arm_layer(p, G, side, 1 - p['back' + side])
    return out, p, G, Hf

# ---------- شغلات حواليها ----------
def fx_hearts(t, pts, s0=1.3):
    out = []
    for i, (x, y) in enumerate(pts):
        q = (t + i / len(pts)) % 1
        k = .85 + .2 * math.sin(TAU * q * 2)
        out.append(P(path(heart_cmds(x + 7 * math.sin(TAU * (q + i * .3)), y - 46 * q + 16, s0 * k), ID), fill=RED, stroke=RED_D, w=2.6,
                     o=min(1, q * 5) * min(1, (1 - q) * 3)))
    return out
def fx_sparks(t, pts, speed=1, col=YEL, dcol=YEL_D):
    out = []
    for i, (x, y, s) in enumerate(pts):
        q = (speed * t + i / len(pts)) % 1
        k = math.sin(math.pi * q)
        out.append(P(path(spark_cmds(x, y, s * k), ID), fill=col, stroke=dcol, w=1.8, o=k))
    return out
def fx_zzz(t, x0=272, y0=112):
    out = []
    for i in range(3):
        q = (t + i / 3) % 1
        x, y, s = x0 + 52 * q, y0 - 66 * q, 1.1 + 1.1 * q
        out.append(P(path([('M', (-6, -7)), ('L', (6, -7)), ('L', (-6, 7)), ('L', (6, 7))], lambda pp: (x + pp[0] * s, y + pp[1] * s)),
                     stroke=INK, w=4, o=min(1, q * 5) * min(1, (1 - q) * 3)))
    return out
def fx_drop(c, s, o, col=BLUE, dcol=BLUE_D):
    return P(path(drop_cmds(c[0], c[1], s), ID), fill=col, stroke=dcol, w=2.4, o=o)

def blinker(t, at):
    b = 1
    for a in at:
        if a <= t < a + .1: b = min(b, abs(1 - 2 * (t - a) / .1) ** 1.2 * .92 + .08)
    return b

# ---------- الوضعيات ----------
def p01_idle(t):  # رايقة: بتتنفّس وبترمش وبتميل شوي
    out, *_ = draw(sy=1 + .01 * sn(t), tilt=3 * sn(t), hair=-2 * sn(t), hL=(128, 409 - 2 * sn(t)), hR=(272, 409 - 2 * sn(t)),
                   blink=blinker(t, [.58]), mouth='smile', blush=.55)
    return out

def p02_wave(t):  # بتسلّم
    a = sn(2 * t)
    out, *_ = draw(tilt=6 + 2 * sn(t), hair=-3, lean=-1.5, hR=(292 + 16 * a, 236 - 6 * abs(a)), bR='down', eye='happy',
                   mouth={'open': 1}, mo=.22 + .06 * a, blush=.8, legL=4, legR=6)
    return out

def p03_happy(t):  # مبسوطة: بتنطنط
    b = abs(math.sin(TAU * t))
    land = max(0, 1 - b * 4)
    out, *_ = draw(dy=-30 * b, sy=1 - .05 * land + .02 * b, sx=1 + .04 * land, tilt=5 * sn(t), hair=-6 * b,
                   hL=(118 - 6 * b, 272 - 30 * b), hR=(282 + 6 * b, 272 - 30 * b), bL='down', bR='down',
                   legL=4 + 10 * b, legR=4 + 10 * b, eye='happy', mouth={'open': 1}, mo=.42 + .1 * b, blush=.85)
    return out + fx_sparks(t, ((70, 150, 1.4), (336, 196, 1.1), (96, 70, 1.0), (318, 62, 1.25)), 2)

def p04_excited(t):  # متحمّسة: إيديها لفوق وعيونها نجوم
    b = abs(math.sin(TAU * t))
    pump = sn(2 * t)
    out, *_ = draw(dy=-22 * b, sy=1 + .03 * b, tilt=4 * sn(t), hair=-5 * b,
                   hL=(132, 202 - 16 * pump), hR=(268, 202 + 16 * pump), fistL=1, fistR=1, bL='out', bR='out',
                   legL=2 + 8 * b, legR=2 + 8 * b, eye='star', tw=pump, mouth={'open': 1}, mo=.62 + .12 * b, blush=.9)
    return out + fx_sparks(t, ((58, 230, 1.6), (344, 250, 1.3), (86, 104, 1.2), (330, 92, 1.5), (200, 30, 1.1)), 2)

def p05_love(t):  # مغرمة: إيديها عصدرها وقلوب طالعة
    out, *_ = draw(tilt=8 * sn(t), lean=2 * sn(t), hair=-4 * sn(t), hL=(194, 352), hR=(206, 352), bL='down', bR='down',
                   eye='happy', mouth='cat', blush=1, legL=4, legR=4 + 4 * max(0, sn(t)))
    return out + fx_hearts(t, ((104, 104), (200, 58), (300, 96)))

def p06_shy(t):  # مستحية: إيديها ورا ضهرها، وبتلعب برجلها
    tap = max(0, math.sin(TAU * 2 * t)) * (t < .5)
    out, *_ = draw(tilt=-9 + 2 * sn(t), hx=0, hair=3, lean=1.5 * sn(t), hL=(186, 382), hR=(214, 382), backL=1, backR=1, bL='out', bR='out',
                   look=(-7, 5), blink=blinker(t, [.7]), mouth='wavy', blush=.95 + .05 * sn(2 * t), shy=.9,
                   legR=12 + 8 * tap, liftR=8 * tap)
    return out

def p07_think(t):  # عم تفكّر: إيدها عحنكها
    out, _, G, Hf = draw(tilt=-8 + 2 * sn(t), hair=3, hR=(214, 286 + 2 * sn(t)), bR='out',
                         hL=(222, 360), bL='down', look=(6, -7), blink=blinker(t, [.82]), mouth={'wavy': 1}, browo=1, brow=.4, blush=.4)
    for i, (x, y, r) in enumerate(((290, 136, 5), (308, 112, 7.5), (330, 84, 10))):
        a = .06 + i * .12
        out.append(P(path(ell(x, y, r, r), ID), fill=INK, o=hold(t, a, a + .08, .86, .96)))
    q = [('M', (-10, -10)), ('C', (-10, -24), (12, -24), (12, -10)), ('C', (12, 0), (1, -1), (1, 9))]
    qo = hold(t, .44, .54, .86, .96)
    out.append(P(path(q, lambda pp: (352 + pp[0] * 1.4, 40 + pp[1] * 1.4 + 3 * sn(2 * t))), stroke=INK, w=6, o=qo))
    out.append(P(path(ell(353.4, 59 + 3 * sn(2 * t), 4.2, 4.2), ID), fill=INK, o=qo))
    return out

def p08_stretch(t):  # عم تتمطّى: إيديها لفوق لآخر شي
    u = hold(t, .08, .38, .7, .94)
    w = sn(2 * t) * hold(t, .38, .45, .64, .7)
    out, *_ = draw(sy=1 + .035 * u, lean=3 * w, tilt=4 * w - 3 * u, hair=-4 * w,
                   hL=(mix(128, 98, u), mix(409, 236, u)), hR=(mix(272, 302, u), mix(409, 236, u)), bL='down', bR='down',
                   legL=4, legR=4, eye={'dot': 1 - (u > .3), 'closed': u > .3}, mouth={'smile': 1 - (u > .3), 'o': u > .3}, mo=u,
                   blush=.55, blink=blinker(t, [.97]))
    return out

def p09_yawn(t):  # عم تتثاوب: تمها مفتوح وإيدها عليه
    u = hold(t, .1, .36, .66, .86)
    c = hold(t, .2, .34, .62, .76)
    out, _, G, Hf = draw(tilt=-5 * u, lean=-2 * u, hy=-3 * u, hair=2 * u,
                         hR=(mix(272, 228, c), mix(409, 266, c)), bR='out', eye={'dot': 1 - (u > .3), 'closed': u > .3},
                         mouth={'smile': 1 - (u > .08), 'open': u > .08}, mo=.25 + .75 * u, blush=.45, browo=u, brow=.8,
                         blink=blinker(t, [.94]))
    out.append(fx_drop(Hf((-44, 26 + 10 * ramp(t, .5, .8))), .75, hold(t, .4, .5, .74, .86)))
    return out

def p10_backache(t):  # وجعها ضهرها: إيديها التنتين عضهرها ومايلة لورا
    k = sn(t)
    out, _, G, Hf = draw(lean=-3 - 1.5 * k, sy=.985 + .01 * k, tilt=-8 - 3 * k, hair=4, hL=(160, 384), hR=(240, 384), backL=1, backR=1,
                         bL='out', bR='out', eye={'wince': 1}, mouth={'wavy': 1}, browo=1, brow=1, blush=.35, legL=6, legR=8)
    out.append(fx_drop(Hf((92, -30 + 6 * ramp(t, .1, .7))), 1, hold(t, .05, .15, .7, .85)))
    for i, (a, l) in enumerate(((-30, 16), (0, 18), (30, 16))):
        o = hold((t + i * .08) % 1, .1, .18, .4, .5) + hold((t + i * .08) % 1, .55, .63, .85, .95)
        r = math.radians(a); c = G((284, 418))
        x0, y0 = c[0] + 14 * math.cos(r), c[1] + 14 * math.sin(r)
        out.append(P(f'M{f(x0)} {f(y0)}L{f(x0 + l * math.cos(r))} {f(y0 + l * math.sin(r))}', stroke=INK, w=4, o=o))
    return out

def p11_sleepy(t):  # نعسانة: راسها بيوقع وبترجع
    n = ramp(t, .05, .55) - ramp(t, .62, .72)
    out, *_ = draw(tilt=6 + 14 * n, hy=4 * n, lean=-1 + 2 * n, sy=1 - .01 * n, hair=-5 * n, hL=(130, 410), hR=(270, 410),
                   eye='closed', mouth={'o': 1}, mo=.0, blush=.6)
    return out + fx_zzz(t)

def p12_cry(t):  # عم تبكي: إيديها ععيونها والدموع نازلة
    sh = math.sin(TAU * 6 * t)
    out, _, G, Hf = draw(dx=1.6 * sh, sy=.99 + .006 * sh, tilt=2 * sh, hy=2,
                         hL=(168, 236 + 2 * sh), hR=(232, 236 - 2 * sh), bL='out', bR='out',
                         eye='sad', mouth={'open': 1}, mo=.32 + .08 * abs(sh), browo=1, brow=1, blush=.7)
    for ex in EYES:
        sg = -1 if ex < 0 else 1
        for j in range(2):
            q = (2 * t + j / 2 + (0 if ex < 0 else .25)) % 1
            c = Hf((ex + sg * 16, 36 + 70 * sm(q)))
            out.append(fx_drop(c, .9, min(1, q * 5) * min(1, (1 - q) * 3)))
    return out

POSES = [  # id، الاسم، المدة، لحظة الصورة الثابتة، الدالة، بينفع لـ
    ('01-idle', 'رايقة', 3, .2, p01_idle, 'أول ظهور، أو مزاج عادي حلو'),
    ('02-wave', 'بتسلّم', 1.4, .25, p02_wave, 'مرحبا أو باي'),
    ('03-happy', 'مبسوطة', 1, .25, p03_happy, 'زبطت، أو خبر حلو'),
    ('04-excited', 'متحمّسة', 1, .25, p04_excited, 'إطلاق جديد أو شي ناطرته'),
    ('05-love', 'مغرمة', 2, .3, p05_love, 'شي بتحبه كتير'),
    ('06-shy', 'مستحية', 2.4, .25, p06_shy, 'مديح أو موقف محرج'),
    ('07-think', 'عم تفكّر', 2.4, .6, p07_think, 'سؤال أو قرار'),
    ('08-stretch', 'عم تتمطّى', 3, .5, p08_stretch, 'بداية يوم أو استراحة'),
    ('09-yawn', 'عم تتثاوب', 3, .5, p09_yawn, 'ملل أو آخر الليل'),
    ('10-backache', 'وجعها ضهرها', 2.4, .3, p10_backache, 'تعب من القعدة أو شغل طويل'),
    ('11-sleepy', 'نعسانة', 3, .5, p11_sleepy, 'آخر الليل أو شغل ممل'),
    ('12-cry', 'عم تبكي', 2, .15, p12_cry, 'خبر بيزعّل، أو ما زبطت'),
]

def svg(title, body, uid):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><title>{title}</title>\n'
            f'<g id="{uid}">' + ''.join(body) + '</g></svg>\n')

NUM = re.compile(r'-?\d+(?:\.\d+)?')
def simplify(vals, tol=.25):
    """بيشيل الفريمات اللي بتطلع من الخط المستقيم بين جيرانها، فالحركة نفسها بس الملف أصغر."""
    tpl = [NUM.sub('#', v) for v in vals]
    if len(set(tpl)) > 1: return list(range(len(vals)))
    nums = [[float(x) for x in NUM.findall(v)] for v in vals]
    keep, k, n = [0], 0, len(vals)
    while k < n - 1:
        j = k + 1
        while j + 1 < n:
            c = j + 1; ok = True
            for m in range(k + 1, c):
                u = (m - k) / (c - k)
                if any(abs(a + (b - a) * u - x) > tol for a, b, x in zip(nums[k], nums[c], nums[m])): ok = False; break
            if not ok: break
            j = c
        keep.append(j); k = j
    return keep

def animated(pid, title, fn, dur):
    n = max(2, round(dur * FPS))
    frames = [fn(i / n) for i in range(n)] + [fn(0)]   # آخر فريم = أول فريم، لتلف بلا قصّة
    k = len(frames[0])
    assert all(len(fr) == k for fr in frames), pid
    out = []
    for j in range(k):
        els = [ET.fromstring(fr[j]) for fr in frames]
        e0 = els[0]
        assert all(e.tag == e0.tag and e.attrib.keys() == e0.attrib.keys() for e in els), pid
        if all(float(e.attrib.get('opacity', 1)) == 0 for e in els): continue   # مخفي طول الوقت
        anims = []
        for a in e0.attrib:
            vals = [e.attrib[a] for e in els]
            if len(set(vals)) > 1:
                keep = simplify(vals)
                kt = ';'.join(f'{i / (len(vals) - 1):.4f}'.rstrip('0').rstrip('.') for i in keep)
                anims.append(f'<animate attributeName="{a}" dur="{f(dur)}s" repeatCount="indefinite" '
                             f'values="{";".join(vals[i] for i in keep)}" keyTimes="{kt}"/>')
        s = frames[0][j]
        if anims: s = s[:-2] + '>' + ''.join(anims) + f'</{e0.tag}>'
        out.append(s)
    return svg(title, out, 'girl-' + pid)

def still(fn, ts):
    return [e for e in fn(ts) if float(ET.fromstring(e).attrib.get('opacity', 1)) > 0]

if __name__ == '__main__':
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for d in ('static', 'moving'): os.makedirs(os.path.join(root, d), exist_ok=True)
    meta = []
    for pid, ar, dur, ts, fn, use in POSES:
        open(f'{root}/static/{pid}.svg', 'w').write(svg(ar, still(fn, ts), 'girl-' + pid))
        open(f'{root}/moving/{pid}.svg', 'w').write(animated(pid, ar, fn, dur))
        meta.append(dict(id=pid, name_ar=ar, duration=dur, loop=True, use=use))
    json.dump(dict(character='girl', name_ar='البنّوتة', viewBox=[0, 0, W, H], bottom='feet on ground y=528', actions=meta),
              open(f'{root}/characters-girl.json', 'w'), ensure_ascii=False, indent=1)
    print('ok', len(meta))
