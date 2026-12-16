"""بنت الكعكة: بنت واثقة بكعكة شعر مبعثرة وقلم مغروز فيها، وكل وضعية دالة بالزمن.
python3 bun.py  -> static/ moving/ characters-bun.json
png.py بيطلع الـPNG و preview.py فريمات الفيديو."""
import math, os, json, xml.etree.ElementTree as ET

W, H = 400, 540
INK = '#1b1b1f'
SKIN, SKIN_D = '#fde4d4', '#f1c7b1'
SWEAT, SWEAT_D = '#8c7ae6', '#6b58c9'          # الكنزة
MINT, MINT_D = '#6fd6b0', '#3f9e7d'             # ربطة الشعر
GOLD, GOLD_D = '#ffd166', '#b8860b'
CORAL, FRECK = '#f49a82', '#c98a6a'
SW = 4.4
FPS = 24
TAU = 2 * math.pi
sm = lambda t: t * t * (3 - 2 * t)
sn = lambda t: math.sin(TAU * t)
cs = lambda t: math.cos(TAU * t)
mix = lambda a, b, u: a + (b - a) * u
mixp = lambda a, b, u: (mix(a[0], b[0], u), mix(a[1], b[1], u))
def ramp(t, a, b): return sm(max(0, min(1, (t - a) / (b - a))))
def hold(t, a, b, c, d): return ramp(t, a, b) - ramp(t, c, d)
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
def blobby(pts):
    """نقاط مسكّرة -> منحنى ناعم (Catmull-Rom)"""
    n = len(pts); cmds = [('M', pts[0])]
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        cmds.append(('C', c1, c2, p2))
    return cmds + [('Z',)]

def P(d, fill='none', stroke=None, w=SW, o=1):
    s = f'<path d="{d}" fill="{fill}"'
    if stroke: s += f' stroke="{stroke}" stroke-width="{f(w)}" stroke-linecap="round" stroke-linejoin="round"'
    return s + f' opacity="{f(max(0, min(1, o)))}"/>'
def E(cx, cy, rx, ry, fill, o=1, stroke=None, w=SW):
    s = f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(max(rx, 0))}" ry="{f(max(ry, 0))}" fill="{fill}"'
    if stroke: s += f' stroke="{stroke}" stroke-width="{f(w)}"'
    return s + f' opacity="{f(max(0, min(1, o)))}"/>'

# ---------- الهيكل ----------
class Rig:
    """bx,by: الجسم. tilt,hx,hy: الراس (بيدور حوالين الرقبة). shr: رفعة الكتاف."""
    def __init__(s, bx=0, by=0, tilt=0, hx=0, hy=0, shr=0):
        s.bx, s.by, s.shr = bx, by, shr
        r = rot((200, 300), tilt)
        s.B = lambda p: (p[0] + bx, p[1] + by)
        s.H = lambda p: (lambda q: (q[0] + bx, q[1] + by))(r((200 + p[0] + hx, 205 + p[1] + hy)))
    def S(s, side): return s.B((128, 345 - s.shr) if side == 'L' else (272, 345 - s.shr))

def arm(pts, o=1, hand=True, hr=15):
    d = path([('M', pts[0])] + [('L', p) for p in pts[1:]], lambda p: p)
    out = [P(d, stroke=INK, w=37, o=o), P(d, stroke=SWEAT, w=28, o=o)]
    if hand: out.append(E(pts[-1][0], pts[-1][1], hr, hr, SKIN, o, INK, SW))
    return out
def finger(a, b, o=1):
    d = path([('M', a), ('L', b)], lambda p: p)
    return [P(d, stroke=INK, w=17, o=o), P(d, stroke=SKIN, w=9, o=o)]

# الكعكة: كتلة مبعثرة فوق الراس مايلة شوي لليمين (إحداثيات الراس، المركز 0,0)
BUN_C, BUN_BASE = (16, -128), (14, -92)
BUN_PTS = [(BUN_C[0] + (37 + 5 * math.sin(5 * a + 1) + 3 * math.sin(3 * a)) * math.cos(a),
            BUN_C[1] + (35 + 5 * math.sin(5 * a + 1) + 3 * math.sin(3 * a)) * math.sin(a)) for a in [i * TAU / 11 for i in range(11)]]
STRANDS = [[('M', (-10, -150)), ('C', (-30, -186), (-58, -150), (-26, -140))],
           [('M', (22, -162)), ('C', (30, -198), (4, -198), (12, -178))],
           [('M', (50, -112)), ('C', (80, -110), (82, -82), (62, -92))]]
TEXTURE = [[('M', (-6, -140)), ('Q', (10, -154), (30, -146))], [('M', (0, -118)), ('Q', (20, -132), (40, -120))], [('M', (14, -102)), ('Q', (26, -110), (40, -104))]]
HEAD = [('M', (0, -82)), ('C', (48.6, -82), (88, -45.3), (88, 0)), ('C', (88, 47), (46, 82), (0, 82)),
        ('C', (-46, 82), (-88, 47), (-88, 0)), ('C', (-88, -45.3), (-48.6, -82), (0, -82)), ('Z',)]
HAIR = [('M', (-91, 8)), ('C', (-98, -62), (-52, -98), (0, -98)), ('C', (56, -98), (98, -62), (92, -4)),
        ('Q', (62, -54), (-2, -48)), ('Q', (-20, -44), (-40, -28)), ('Q', (-44, -48), (-62, -52)), ('Q', (-86, -36), (-91, 8)), ('Z',)]
EYES = [(-36, 8), (36, 8)]

def head_back(g, bunrot=0, sw=0):
    br = rot(BUN_BASE, bunrot)
    gb = lambda p: g.H(br(p))
    out = []
    # القلم مغروز بالكعكة، نصه مخبّى وراها
    pa, pb = (-36, -104), (70, -152)
    d = path([('M', pa), ('L', pb)], gb)
    out += [P(d, stroke=INK, w=17), P(d, stroke=GOLD, w=10)]
    tip = [('M', (66, -158)), ('L', (90, -162)), ('L', (75, -143)), ('Z',)]
    out.append(P(path(tip, lambda p: gb(p)), fill='#f2d7a6', stroke=INK, w=3))
    era = path([('M', (-36, -104)), ('L', (-45, -100))], gb)
    out += [P(era, stroke=INK, w=17), P(era, stroke='#f08ca0', w=10)]
    for s in STRANDS:
        out.append(P(path(s, gb), stroke=INK, w=4))
    out.append(P(path(blobby(BUN_PTS), gb), fill=INK, stroke=INK, w=3))
    for s in TEXTURE:
        out.append(P(path(s, gb), stroke='#55556a', w=3))
    return out

def torso(g):
    s = g.shr
    body = [('M', (62, 600)), ('C', (64, 430), (84, 356), (146, 334 - s)), ('Q', (200, 322 - s * .4), (254, 334 - s)),
            ('C', (316, 356), (336, 430), (338, 600))]
    neck = [('M', (178, 250)), ('L', (179, 336)), ('L', (221, 336)), ('L', (222, 250))]
    coll = [('M', (164, 331 - s * .4)), ('Q', (200, 362 - s * .4), (236, 331 - s * .4)), ('Q', (200, 346 - s * .4), (164, 331 - s * .4)), ('Z',)]
    return [P(path(neck, g.B), fill=SKIN), P(path(neck[:2], g.B), stroke=INK), P(path([('M', (221, 336)), ('L', (222, 250))], g.B), stroke=INK),
            P(path(body + [('Z',)], g.B), fill=SWEAT), P(path(body, g.B), stroke=INK), P(path(coll, g.B), fill=SWEAT_D, stroke=INK, w=3.6),
            P(path([('M', (110, 600)), ('Q', (112, 470), (122, 420))], g.B), stroke=SWEAT_D, w=4)]

def head_front(g, sw=0, swl=None):
    swl = sw if swl is None else swl
    out = [P(path(HEAD, g.H), fill=SKIN, stroke=INK)]
    # خصلتين نازلين حوالين الوش
    out.append(P(path([('M', (86, -18)), ('Q', (104 + sw * .4, 26), (90 + sw, 62))], g.H), stroke=INK, w=4.4))
    out.append(P(path([('M', (-86, -12)), ('Q', (-104 + swl * .4, 30), (-86 + swl, 58))], g.H), stroke=INK, w=4.4))
    out.append(P(path(HAIR, g.H), fill=INK, stroke=INK, w=3))
    # الربطة
    c = g.H((14, -94))
    sc = [('M', (-16, -100)), ('C', (-8, -112), (34, -112), (44, -100)), ('C', (48, -90), (36, -84), (14, -84)), ('C', (-10, -84), (-22, -90), (-16, -100)), ('Z',)]
    out.append(P(path(sc, g.H), fill=MINT, stroke=INK, w=3.6))
    out.append(P(path([('M', (4, -106)), ('Q', (8, -96), (4, -87))], g.H), stroke=MINT_D, w=2.6))
    out.append(P(path([('M', (26, -106)), ('Q', (30, -96), (26, -87))], g.H), stroke=MINT_D, w=2.6))
    # حلق
    for x in (-86, 86):
        p = g.H((x, 40))
        out.append(E(p[0], p[1], 7, 9, 'none', 1, GOLD_D, 3.4))
    return out

MOUTHS = {
    'smirk': [('M', (-14, 47)), ('Q', (0, 52), (13, 44)), ('Q', (18, 41), (20, 36))],
    'flat':  [('M', (-12, 47)), ('Q', (0, 48), (13, 46)), ('Q', (16, 46), (17, 46))],
    'smile': [('M', (-16, 42)), ('Q', (-6, 54), (4, 54)), ('Q', (14, 54), (20, 42))],
    'pout':  [('M', (-6, 48)), ('Q', (0, 44), (6, 48)), ('Q', (0, 52), (-6, 48))],
}
def face(g, lid=(.4, .4), look=(0, 0), brow=(0, 0), happy=(0, 0), mouth='smirk', mo=0, blush=.55, puff=0):
    """lid: قديش الجفن نازل (0 مفتوحة، 1 مسكّرة). happy: عين مسكّرة مقوّسة. brow: رفعة الحواجب."""
    out = []
    for i, (ex, ey) in enumerate(EYES):
        L, hp = lid[i], happy[i]
        side = -1 if i == 0 else 1
        sc = g.H((ex, ey)); vis = 1 - hp
        out.append(E(sc[0], sc[1], 15, 11, '#ffffff', vis, INK, 3.2))
        ic = g.H((ex + look[0], ey + look[1]))
        out.append(E(ic[0], ic[1], 7.5, 7.5, INK, vis))
        hl = g.H((ex + look[0] - 2.6, ey + look[1] - 2.8))
        out.append(E(hl[0], hl[1], 2.3, 2.3, '#ffffff', vis))
        ly = ey - 11 + 24 * L
        lidp = [('M', (ex - 20, ey - 18)), ('L', (ex + 20, ey - 18)), ('L', (ex + 20, ly)), ('Q', (ex, ly + 1.5), (ex - 20, ly)), ('Z',)]
        out.append(P(path(lidp, g.H), fill=SKIN, o=vis))
        ln = [('M', (ex - 16, ly + 1)), ('Q', (ex, ly - 1), (ex + 16, ly + 1)), ('L', (ex + 16 * side + 6 * side, ly - 4))] if side > 0 else \
             [('M', (ex + 16, ly + 1)), ('Q', (ex, ly - 1), (ex - 16, ly + 1)), ('L', (ex - 22, ly - 4))]
        out.append(P(path(ln, g.H), stroke=INK, w=4.4, o=vis))
        out.append(P(path([('M', (ex - 14, ey + 4)), ('Q', (ex, ey - 9), (ex + 14, ey + 4))], g.H), stroke=INK, w=4.4, o=hp))
        b = brow[i]
        bx0, bx1 = (ex - 15, ex + 13) if side < 0 else (ex - 13, ex + 15)
        bp = [('M', (bx0, ey - 22 - b * (.4 if side < 0 else 1))), ('Q', (ex, ey - 29 - b * 1.2), (bx1, ey - 22 - b * (1 if side < 0 else .4)))]
        out.append(P(path(bp, g.H), stroke=INK, w=5))
    for sx in (-1, 1):
        c = g.H((52 * sx, 32))
        out.append(E(c[0], c[1], 15 + 3 * puff, 7 + 2 * puff, CORAL, blush))
        for dx, dy in ((-6, -4), (3, -6), (6, 2)):
            c = g.H((52 * sx + dx * sx, 28 + dy))
            out.append(E(c[0], c[1], 1.6, 1.6, FRECK, .9))
    out.append(P(path([('M', (-1, 16)), ('Q', (-7, 27), (3, 28))], g.H), stroke=INK, w=3.4))
    ms = mouth if isinstance(mouth, dict) else {mouth: 1}
    for k in MOUTHS:
        out.append(P(path(MOUTHS[k], g.H), stroke=INK, w=4.4, o=ms.get(k, 0) * (1 if mo < .05 else 0)))
    dp = 4 + 22 * mo
    op = [('M', (-17, 42)), ('Q', (2, 46), (20, 41)), ('Q', (16, 42 + dp), (1, 43 + dp)), ('Q', (-14, 42 + dp), (-17, 42)), ('Z',)]
    tg = [('M', (-7, 44 + dp * .75)), ('Q', (2, 38 + dp * .5), (11, 44 + dp * .7)), ('Q', (2, 45 + dp), (-7, 44 + dp * .75)), ('Z',)]
    vis = 1 if mo >= .05 else 0
    out.append(P(path(op, g.H), fill='#3a2430', stroke=INK, w=3.8, o=vis))
    out.append(P(path(tg, g.H), fill='#ee6f86', o=vis * min(1, mo * 3)))
    return out

def sparkle(cx, cy, s, o=1, fill=GOLD):
    pts = [('M', (0, -12)), ('Q', (2, -2), (12, 0)), ('Q', (2, 2), (0, 12)), ('Q', (-2, 2), (-12, 0)), ('Q', (-2, -2), (0, -12)), ('Z',)]
    return P(path(pts, lambda p: (cx + p[0] * s, cy + p[1] * s)), fill=fill, stroke=INK, w=2.4, o=o * (s > .02))
def line(a, b, o=1, w=4.4, c=INK): return P(path([('M', a), ('L', b)], lambda p: p), stroke=c, w=w, o=o)
def blinker(t, at, d=.1):
    v = 0
    for a in at:
        if a <= t < a + d: v = max(v, 1 - abs(2 * (t - a) / d - 1))
    return v

def build(g, back=(), front=(), fx=(), bunrot=0, sw=0, swl=None, **fc):
    out = []
    for a in back: out += a
    out += head_back(g, bunrot, sw)
    out += torso(g)
    out += head_front(g, sw, swl)
    out += face(g, **fc)
    for a in front: out += a
    return out + list(fx)

# ---------- الوضعيات ----------
def rest_arms(g):  # الإيدين نازلين ورا الكنزة
    return [arm([g.B((138, 384)), g.B((120, 470)), g.B((126, 580))], hand=False), arm([g.B((262, 384)), g.B((280, 470)), g.B((274, 580))], hand=False)]

def p01_smug(t):  # رايقة وواثقة: إيديها ورا راسها
    g = Rig(by=2 * sn(2 * t), tilt=-4 + 2.5 * sn(t), hy=1.5 * sn(2 * t))
    back = [arm([g.S('L'), g.B((58 + 2 * sn(t), 224)), g.H((-62, -34))], hand=False),
            arm([g.S('R'), g.B((342 - 2 * sn(t), 220)), g.H((62, -38))], hand=False)]
    b = blinker(t, [.72], .08)
    k = .5 + .5 * math.sin(TAU * t * 2)
    fx = [sparkle(70, 70, .9 + .35 * k, 1), sparkle(338, 118, .55 + .3 * (1 - k), 1)]
    return build(g, back=back, fx=fx, lid=(.42 + .58 * b, .42 + .58 * b), look=(5, 1), brow=(7 + 2 * sn(t), 0), mouth='smirk')

def p02_flip(t):  # بتطيّر شعرها
    u = hold(t, .04, .28, .6, .9)
    fl = ramp(t, .28, .4) - ramp(t, .55, .9)
    g = Rig(tilt=-2 + 10 * fl - 3 * u, hy=-2 * fl)
    S = g.S('R')
    E_ = mixp(mixp((300, 470), (338, 300), u), (366, 270), fl)
    W_ = mixp(mixp((292, 570), g.H((84, -6)), u), (366, 176), fl)
    front = [arm([S, g.B(E_), W_])]
    sw = 26 * fl * math.cos(TAU * (t - .3) * 1.5) if t > .3 else 0
    hp = hold(t, .26, .34, .72, .86)
    fx = []
    for i, (a, b) in enumerate((((300, 120), (330, 96)), ((318, 150), (352, 140)), ((310, 182), (344, 190)))):
        fx.append(line(g.B(a), g.B(b), o=hold(t, .32 + i * .03, .38 + i * .03, .5, .62)))
    fx.append(sparkle(96, 110, 1.1 * hold(t, .38, .48, .7, .85)))
    return build(g, back=[rest_arms(g)[0]], front=front, fx=fx, bunrot=8 * fl, sw=sw, swl=sw * .6,
                 lid=(.45, .45), happy=(hp, hp), look=(3, 1), brow=(5, 2), mouth='smirk', blush=.55 + .3 * hp)

def p03_roll(t):  # بتدوّر عيونها
    a = mix(-.35, math.pi + .35, ramp(t, .12, .55)) if t < .8 else mix(math.pi + .35, TAU - .35, ramp(t, .8, .98))
    r = 5.5
    look = (r * math.cos(a), -3.8 * math.sin(a) + 1)
    up = hold(t, .1, .3, .6, .8)
    sig = hold(t, .58, .66, .82, .95)
    g = Rig(tilt=-3 * up + 2 * sig, hy=-3 * up + 3 * sig, shr=-5 * sig + 3 * up)
    lid = .36 + .14 * up
    fx = []
    for i in range(3):
        q = ramp(t, .6 + i * .04, .9)
        o = hold(t, .6 + i * .04, .66 + i * .04, .84, .95)
        p0 = g.H((-24, 56 + i * 8)); fx.append(P(path([('M', (p0[0] - 14 * q, p0[1] + 8 * q)), ('Q', (p0[0] - 26 * q - 8, p0[1] + 2 + 10 * q), (p0[0] - 40 * q - 10, p0[1] + 12 * q))], lambda p: p), stroke=INK, w=3.6, o=o))
    return build(g, back=rest_arms(g), fx=fx, lid=(lid, lid), look=look, brow=(6 * up, 6 * up),
                 mouth={'flat': 1 - sig, 'pout': sig}, puff=0)

def p04_wink(t):  # غمزة ولمعة
    w = hold(t, .22, .3, .6, .7)
    g = Rig(tilt=4 + 2 * w + sn(t), by=sn(2 * t))
    wig = 3 * math.sin(TAU * t * 3) * w
    Wr = g.B((322 + wig, 214)); Er = g.B((356, 306))
    front = [finger(Wr, (Wr[0] - 12, Wr[1] - 30)) + finger(Wr, (Wr[0] + 8, Wr[1] - 32)) + arm([g.S('R'), Er, Wr])]
    fx = [sparkle(*g.H((70, -40)), 1.3 * w), sparkle(*g.H((104, -62)), .6 * w)]
    return build(g, back=[rest_arms(g)[0]], front=front, fx=fx, lid=(.3, .3 + .7 * w), happy=(0, w), look=(2, 0),
                 brow=(2, 6 * w), mouth={'smirk': 1 - w, 'smile': w}, blush=.55 + .35 * w)

def p05_meh(t):  # مش متأثرة: إيدينها مكتفة
    g = Rig(by=1.5 * sn(t), tilt=-2 - 2 * sn(t))
    rb = hold(t, .15, .35, .78, .95)
    b = blinker(t, [.55], .08)
    front = [arm([g.S('L'), g.B((104, 432)), g.B((246, 424))]), arm([g.S('R'), g.B((296, 434)), g.B((156, 414))])]
    fx = [E(330 + i * 20, 96, 5.5, 5.5, INK, hold(t, .12 + i * .14, .18 + i * .14, .85, .95)) for i in range(3)]
    return build(g, front=front, fx=fx, lid=(.5 + .5 * b, .5 + .5 * b), look=(0, 1), brow=(0, 9 * rb), mouth='flat', blush=.3)

def p06_shrug(t):  # ما بتفرق معها
    u = hold(t, .1, .3, .65, .85)
    g = Rig(shr=22 * u, hy=8 * u, tilt=6 * u)
    L = arm([g.S('L'), g.B(mixp((100, 450), (64, 408), u)), g.B(mixp((108, 560), (26, 352), u))])
    R = arm([g.S('R'), g.B(mixp((300, 450), (336, 408), u)), g.B(mixp((292, 560), (374, 352), u))])
    fx = [line(g.B((60, 300 - 22 * u)), g.B((48, 282 - 22 * u)), o=u), line(g.B((340, 300 - 22 * u)), g.B((352, 282 - 22 * u)), o=u)]
    return build(g, front=[L, R], fx=fx, lid=(.45 + .2 * u, .45 + .2 * u), look=(-4 * u, -2 * u), brow=(7 * u, 7 * u),
                 mouth={'smirk': 1 - u, 'flat': u})

def p07_win(t):  # فوز
    b = abs(sn(t))
    g = Rig(by=-16 * b, tilt=3 * sn(t), hy=2 * b)
    back = [arm([g.S('L'), g.B((66, 252)), g.B((86, 150 - 10 * b))], hr=17), arm([g.S('R'), g.B((334, 252)), g.B((314, 150 - 10 * b))], hr=17)]
    fx = []
    for i, (x, y, s) in enumerate(((44, 80, 1.1), (356, 70, 1.2), (30, 240, .8), (372, 232, .9), (200, 26, .8))):
        q = (2 * t + i / 5) % 1; k = math.sin(math.pi * q)
        fx.append(sparkle(x, y, s * k, k, fill=(GOLD, MINT, '#f08ca0')[i % 3]))
    return build(g, back=back, fx=fx, happy=(1, 1), mo=.6 + .2 * b, mouth='smile', brow=(6, 6), blush=.8)

def p08_bored(t):  # زهقانة: خدها على إيدها
    g = Rig(bx=4, tilt=10 + 1.5 * sn(t), hy=2)
    front = [arm([g.B((318, 640)), g.H((72, 66))], hr=17)]
    s = hold(t, .35, .45, .62, .75)
    b = blinker(t, [.86], .14)
    fx = []
    for i in range(3):
        q = ramp(t, .44 + i * .03, .78)
        p0 = g.H((-20, 50 + i * 9))
        fx.append(P(path([('M', (p0[0] - 6 - 18 * q, p0[1] + 4 * q)), ('Q', (p0[0] - 22 - 24 * q, p0[1] - 6 + 4 * q), (p0[0] - 36 - 30 * q, p0[1] + 2 + 6 * q))], lambda p: p),
                    stroke=INK, w=3.6, o=hold(t, .44 + i * .03, .5 + i * .03, .7, .8)))
    return build(g, back=[rest_arms(g)[0]], front=front, fx=fx, lid=(.68 + .32 * b, .68 + .32 * b), look=(-4, 2), brow=(-1, -1),
                 mouth={'flat': 1 - s, 'pout': s}, puff=s, blush=.45 + .2 * s)

def p09_giggle(t):  # بتضحك بخبث
    s = abs(math.sin(TAU * 2 * t))
    g = Rig(shr=5 * s, by=-2 * s, tilt=-3 + 3 * math.sin(TAU * 2 * t))
    front = [arm([g.B((128, 650)), g.H((0, 50))], hr=18)]
    fx = []
    for i in range(3):
        o = .4 + .6 * abs(math.sin(TAU * (2 * t + i / 6)))
        a = g.H((104, -14 + i * 26)); fx.append(P(path([('M', a), ('Q', (a[0] + 12, a[1] + 6), (a[0] + 6, a[1] + 16))], lambda p: p), stroke=INK, w=3.6, o=o))
    return build(g, back=[rest_arms(g)[1]], front=front, fx=fx, happy=(1, 1), brow=(4 + 2 * s, 4 + 2 * s), mouth='smirk', blush=.9)

def p10_sip(t):  # بتشرب قهوتها
    u = hold(t, .15, .3, .58, .72)
    g = Rig(tilt=-2 + 2 * u, by=sn(t))
    m = g.H((2, 49))
    cx, cy = mix(m[0] + 54, m[0] + 48, u), mix(m[1] + 104, m[1] + 82, u)
    top = (cx - 4, cy - 34)
    st_end = mixp((top[0] - 40, top[1] - 34), m, u)
    cup = [('M', (cx - 30, cy - 30)), ('L', (cx + 30, cy - 30)), ('L', (cx + 22, cy + 50)), ('L', (cx - 22, cy + 50)), ('Z',)]
    lidp = [('M', (cx - 35, cy - 30)), ('Q', (cx, cy - 56), (cx + 35, cy - 30)), ('Z',)]
    straw = path([('M', top), ('L', st_end)], lambda p: p)
    W_ = (cx + 14, cy + 6)
    front = [[P(straw, stroke=INK, w=11), P(straw, stroke='#ff7aa2', w=5.5),
              P(path(cup, lambda p: p), fill='#c99a6c', stroke=INK, w=SW), P(path([('M', (cx - 27, cy - 14)), ('L', (cx + 27, cy - 14))], lambda p: p), stroke='#ffffff', w=7, o=.7),
              P(path(lidp, lambda p: p), fill='#ffffff', stroke=INK, w=SW)] + arm([g.B((330, 640)), W_], hr=16)]
    hp = hold(t, .7, .76, .88, .96)
    fx = [sparkle(*g.H((-96, -60)), 1.1 * hp), sparkle(*g.H((-112, -22)), .6 * hp)]
    return build(g, back=[rest_arms(g)[0]], front=front, fx=fx, lid=(.45 - .1 * hp, .45 - .1 * hp), happy=(hp, hp), look=(5, 1),
                 brow=(5, 1), mouth={'smirk': 1 - u, 'pout': u}, blush=.55 + .25 * hp)

POSES = [  # id، الاسم، المدة، لحظة الصورة الثابتة، الدالة، بينفع لـ
    ('01-smug', 'واثقة', 3, .2, p01_smug, 'أول ظهور، أو «أنا عارفة شو عم أعمل»'),
    ('02-hair-flip', 'بتطيّر شعرها', 1.6, .45, p02_flip, 'ثقة، أو «طبعا زبطت»'),
    ('03-eye-roll', 'بتدوّر عيونها', 2.4, .36, p03_roll, 'شي مكرر أو سؤال بديهي'),
    ('04-wink', 'بتغمز', 1.8, .45, p04_wink, 'نصيحة سرية أو تريك'),
    ('05-unimpressed', 'مش متأثرة', 2.4, .5, p05_meh, 'ادعاء كبير أو هايب مبالغ فيه'),
    ('06-shrug', 'ما بتفرق معها', 1.6, .45, p06_shrug, '«مين بيهتم» أو جواب مش مهم'),
    ('07-victory', 'ربحت', 1, .25, p07_win, 'نتيجة حلوة أو إنجاز'),
    ('08-bored', 'زهقانة', 3, .55, p08_bored, 'شي ممل أو انتظار طويل'),
    ('09-giggle', 'بتضحك بخبث', 1.2, .12, p09_giggle, 'مقلب أو سر حلو'),
    ('10-sip', 'بتشرب قهوتها', 2.4, .45, p10_sip, 'استراحة، أو «تابعوا وأنا بتفرج»'),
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
        assert all(e.tag == e0.tag and set(e.attrib) == set(e0.attrib) for e in els), (pid, j)
        anims = []
        for a in e0.attrib:
            vals = [e.attrib[a] for e in els]
            if len(set(vals)) > 1:
                anims.append(f'<animate attributeName="{a}" dur="{f(dur)}s" repeatCount="indefinite" values="{";".join(vals)}"/>')
        s = frames[0][j]
        if all(e.attrib.get('opacity') == '0' for e in els): continue   # عنصر ما بيبين أبدا
        if anims: s = s[:-2] + '>' + ''.join(anims) + f'</{e0.tag}>'
        out.append(s)
    return svg(title, out, 'bun-' + pid)

def still(fn, ts):
    return [e for e in fn(ts) if 'opacity="0"' not in e]

if __name__ == '__main__':
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for d in ('static', 'moving', 'still-bg', 'still-clear'): os.makedirs(os.path.join(root, d), exist_ok=True)
    meta = []
    for pid, ar, dur, ts, fn, use in POSES:
        open(f'{root}/static/{pid}.svg', 'w').write(svg(ar, still(fn, ts), 'bun-' + pid))
        open(f'{root}/moving/{pid}.svg', 'w').write(animated(pid, ar, fn, dur))
        meta.append(dict(id=pid, name_ar=ar, duration=dur, loop=True, use=use))
    json.dump(dict(character='bun', name_ar='بنت الكعكة', viewBox=[0, 0, W, H], bottom='cut', actions=meta),
              open(f'{root}/characters-bun.json', 'w'), ensure_ascii=False, indent=1)
    print('ok', len(meta))
