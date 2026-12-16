"""القطة: قطة رمادية مزرقة قاعدة، مزاجها عالي وما بتهتم، وكل وضعية دالة بالزمن.
python3 cat.py  -> static/ moving/ characters-cat.json
png.py بيطلع الـPNG و preview.py فريمات الفيديو."""
import math, os, json, xml.etree.ElementTree as ET

W, H = 400, 540
GROUND = 505
INK = '#2b2631'
FUR, FUR_D, STRIPE = '#a3abbd', '#8790a3', '#5f667a'
CREAM, PINK, NOSE = '#efe8dc', '#e8a3ab', '#d9707f'
EYE, MOUTH_IN, RED = '#f0b53a', '#5a2a36', '#d6455a'
BG = '#e5ad45'               # خلفية المسرح المقترحة (خردلي)
SW = 4.4
FPS = 15                     # فريمات المفتاح جوا الـSVG، والمتصفح بيمشّي الحركة بيناتهن
TAU = 2 * math.pi
sm = lambda t: t * t * (3 - 2 * t)
sn = lambda t: math.sin(TAU * t)
cs = lambda t: math.cos(TAU * t)
def ramp(t, a, b): return sm(max(0, min(1, (t - a) / (b - a))))
def hold(t, a, b, c, d): return ramp(t, a, b) - ramp(t, c, d)
def bump(t, a, b): return math.sin(math.pi * max(0, min(1, (t - a) / (b - a))))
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
KAP = .5523
def ell(cx, cy, rx, ry):
    kx, ky = rx * KAP, ry * KAP
    return [('M', (cx - rx, cy)), ('C', (cx - rx, cy - ky), (cx - kx, cy - ry), (cx, cy - ry)),
            ('C', (cx + kx, cy - ry), (cx + rx, cy - ky), (cx + rx, cy)),
            ('C', (cx + rx, cy + ky), (cx + kx, cy + ry), (cx, cy + ry)),
            ('C', (cx - kx, cy + ry), (cx - rx, cy + ky), (cx - rx, cy)), ('Z',)]
def body_tf(sx=1, sy=1, lean=0, dy=0):
    """الجسم ثابت من تحت (الأرض)، بيتمدد وبيميل لفوق. dy للنطّة."""
    def g(p):
        h = GROUND - p[1]
        return (200 + (p[0] - 200) * sx + lean * h / 250, GROUND - h * sy + dy)
    return g

# ---------- عناصر SVG ----------
def P(d, fill='none', stroke=None, w=SW, o=1):
    s = f'<path d="{d}" fill="{fill}"'
    if stroke: s += f' stroke="{stroke}" stroke-width="{f(w)}" stroke-linecap="round" stroke-linejoin="round"'
    return s + f' opacity="{f(max(0, min(1, o)))}"/>'
def E(cx, cy, rx, ry, fill, o=1):
    return f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(max(rx, 0))}" ry="{f(max(ry, 0))}" fill="{fill}" opacity="{f(max(0, min(1, o)))}"/>'

def heart(cx, cy, s):
    pts = [('M', (0, 8)), ('C', (-15, -2), (-14, -15), (-6, -15)), ('C', (-2, -15), (0, -12), (0, -9)),
           ('C', (0, -12), (2, -15), (6, -15)), ('C', (14, -15), (15, -2), (0, 8)), ('Z',)]
    return path(pts, lambda p: (cx + p[0] * s, cy + p[1] * s))
def vein(cx, cy, s):
    """علامة العصبية: أربع قوسات"""
    q = []
    for a in range(4):
        r = rot((0, 0), 90 * a)
        q += [('M', r((4, -14))), ('Q', r((5, -5)), r((14, -4)))]
    return path(q, lambda p: (cx + p[0] * s, cy + p[1] * s))

# ---------- الشكل ----------
BODY = [('M', (110, 505)), ('C', (92, 440), (104, 340), (148, 282)), ('C', (165, 262), (235, 262), (252, 282)),
        ('C', (296, 340), (308, 440), (290, 505)), ('Z',)]
SHADE = [('M', (110, 505)), ('C', (92, 440), (104, 340), (148, 282)), ('C', (132, 335), (126, 425), (142, 505)), ('Z',)]
BIB = [('M', (163, 292)), ('C', (150, 340), (156, 385), (176, 410)), ('L', (187, 401)), ('L', (200, 420)),
       ('L', (213, 401)), ('L', (224, 410)), ('C', (244, 385), (250, 340), (237, 292)), ('Z',)]
HAUNCH = [[('M', (124, 500)), ('C', (112, 455), (128, 420), (160, 424))],
          [('M', (276, 500)), ('C', (288, 455), (272, 420), (240, 424))]]

EARS = {  # نقاط الدان: الشمال، واليمين فيها قطعة مقصوصة
    'L': [(-88, -50), (-72, -112), (-22, -70)],
    'R': [(22, -70), (72, -112), (81, -88), (75, -84), (88, -50)],
}
EAR_IN = {'L': [(-66, -98), (-33, -71), (-76, -58)], 'R': [(66, -98), (33, -71), (76, -58)]}
EAR_PIV = {'L': (-55, -62), 'R': (55, -62)}
CHEEK_R = [(100, -28), (104, 0), (98, 16), (110, 28), (94, 36), (104, 50), (84, 52)]
EYES = [(-36, -14), (36, -14)]
ERX, ERY = 19, 15

S0 = dict(sx=1, sy=1, lean=0, jump=0, tilt=0, hx=0, hy=0, turn=0, nod=0, zoom=1,
          earL=0, earR=0, lidL=(.3, 0), lidR=(.3, 0), look=(0, 0), pw=4.4, happy=0,
          mouth={'w': 1}, mo=0, whisk=0, blush=0,
          tail=(28, 120, 30, 20, 1), pawL=0, pawR=0)

def cat(**kw):
    S = dict(S0); S.update(kw)
    g = body_tf(S['sx'], S['sy'], S['lean'], S['jump'])
    out = []
    # ظل عالأرض
    sh = 1 - min(1, -S['jump'] / 60)
    out.append(E(200, 507, 118 * (.75 + .25 * sh), 9 * (.7 + .3 * sh), '#000000', .14 * (.5 + .5 * sh)))
    # الذنب (ورا الجسم)
    ang, L, bend, tw, hook = S['tail']
    a = math.radians(min(90, ang + 10)); L *= .88
    p0 = g((262, 494))
    dr = (math.cos(a), -math.sin(a)); pr = (-dr[1], dr[0])          # pr عمودي (لبرّا عالشمال)
    tip = (p0[0] + 14 + L * dr[0], p0[1] + L * dr[1])
    c1 = (p0[0] + 34, p0[1] + 6)
    c2 = (tip[0] - dr[0] * L * .55 + pr[0] * bend, tip[1] - dr[1] * L * .55 + pr[1] * bend)
    h2 = (tip[0] + dr[0] * 14 - pr[0] * 6 * hook, tip[1] + dr[1] * 14 - pr[1] * 6 * hook)
    h3 = (tip[0] + dr[0] * 8 - pr[0] * 26 * hook, tip[1] + dr[1] * 8 - pr[1] * 26 * hook)
    I = lambda p: p
    d_tail = path([('M', p0), ('C', c1, c2, tip), ('Q', h2, h3)], I)
    d_tip = path([('M', tip), ('Q', h2, h3)], I)
    out += [P(d_tail, stroke=INK, w=tw + 2 * SW), P(d_tail, stroke=FUR, w=tw), P(d_tip, stroke=STRIPE, w=tw)]
    # الجسم
    out += [P(path(BODY, g), fill=FUR), P(path(SHADE, g), fill=FUR_D), P(path(BIB, g), fill=CREAM)]
    for hc in HAUNCH: out.append(P(path(hc, g), stroke=INK, w=3.6))
    for x0, x1, lift in ((176, 172, S['pawL']), (224, 228, S['pawR'])):
        out.append(P(path([('M', (x0, 414)), ('L', (x1, 488 - lift))], g), stroke=INK, w=3.6))
    out.append(P(path(BODY, g), stroke=INK))
    for cx, lift in ((170, S['pawL']), (230, S['pawR'])):
        out.append(P(path(ell(cx, 496 - lift, 23, 11), g), fill=CREAM, stroke=INK, w=3.6))
        out.append(P(path([('M', (cx - 7, 489 - lift)), ('L', (cx - 7, 496 - lift)), ('M', (cx + 7, 489 - lift)), ('L', (cx + 7, 496 - lift))], g), stroke=INK, w=2.4))
    # الراس
    neck = g((200, 268))
    t = math.radians(S['tilt']); co, si = math.cos(t), math.sin(t); z = S['zoom']
    hc = (neck[0] + 62 * si + S['hx'], neck[1] - 62 * co + S['hy'])
    Hd = lambda p: (hc[0] + (p[0] * co - p[1] * si) * z, hc[1] + (p[0] * si + p[1] * co) * z)
    def Fk(k): return lambda p: Hd((p[0] + S['turn'] * k, p[1] + S['nod'] * k))
    F = Fk(1)
    eL = [rot(EAR_PIV['L'], -S['earL'])(p) for p in EARS['L']]
    eR = [rot(EAR_PIV['R'], S['earR'])(p) for p in EARS['R']]
    eL = [(p[0] - S['turn'] * .3, p[1]) for p in eL]; eR = [(p[0] - S['turn'] * .3, p[1]) for p in eR]
    cheekR = CHEEK_R; cheekL = [(-x, y) for x, y in reversed(CHEEK_R)]
    head = ([('M', eL[0])] + [('L', p) for p in eL[1:]] + [('C', (-8, -74), (8, -74), eR[0])] + [('L', p) for p in eR[1:]] +
            [('C', (96, -42), cheekR[0], cheekR[1]), ('C', (104, 8), (100, 12), cheekR[2])] + [('L', p) for p in cheekR[3:]] +
            [('C', (55, 76), (-55, 76), (-84, 52))] + [('L', p) for p in cheekL[1:5]] +
            [('C', (-100, 12), (-104, 8), (-104, 0)), ('C', (-100, -28), (-96, -42), eL[0]), ('Z',)])
    out.append(P(path(head, Hd), fill=FUR, stroke=INK))
    for side in ('L', 'R'):
        pts = [rot(EAR_PIV[side], (-1 if side == 'L' else 1) * S['ear' + side])(p) for p in EAR_IN[side]]
        pts = [(p[0] - S['turn'] * .3, p[1]) for p in pts]
        out.append(P(path([('M', pts[0]), ('L', pts[1]), ('L', pts[2]), ('Z',)], Hd), fill=PINK))
    # خطوط الجبين
    F8 = Fk(.8)
    for d in ([('M', (-5, -70)), ('L', (5, -70)), ('L', (0, -47)), ('Z',)],
              [('M', (-25, -67)), ('L', (-16, -69)), ('L', (-18, -51)), ('Z',)],
              [('M', (25, -67)), ('L', (16, -69)), ('L', (18, -51)), ('Z',)]):
        out.append(P(path(d, F8), fill=STRIPE))
    F12 = Fk(1.2)
    out.append(P(path([('M', (-34, 22)), ('C', (-34, 4), (-12, 6), (0, 12)), ('C', (12, 6), (34, 4), (34, 22)),
                       ('C', (34, 44), (-34, 44), (-34, 22)), ('Z',)], F12), fill=CREAM))
    for x in (-62, 62):
        out.append(P(path(ell(x, 26, 13, 7), F), fill=PINK, o=S['blush'] * .8))
    # العيون
    eo = 1 - S['happy']
    for i, (ex, ey) in enumerate(EYES):
        k, slope = S['lidL'] if i == 0 else S['lidR']
        lx, ly = S['look']
        Fe = lambda p, ex=ex, ey=ey: F((ex + p[0], ey + p[1]))
        out.append(P(path(ell(0, 0, ERX, ERY), Fe), fill=EYE, o=eo))
        pw = S['pw']
        out.append(P(path(ell(lx, ly, pw, 11 + (pw - 4.4) * .2), Fe), fill=INK, o=eo))
        out.append(P(path(ell(lx * .5 - 5, ly * .5 - 5, 2.8, 2.8), Fe), fill='#ffffff', o=eo))
        out.append(P(path(ell(0, 0, ERX, ERY), Fe), stroke=INK, w=3.4, o=eo))
        # الجفن: فوق خط مايل، مكبّر شوي ليغطّي الخط
        rx, ry, N = ERX + 2.6, ERY + 2.6, 10
        xs = [-rx + 2 * rx * j / N for j in range(N + 1)]
        top = [(x, -ry * math.sqrt(max(0, 1 - (x / rx) ** 2))) for x in xs]
        bot = [-y for _, y in top]
        lid = [(x, max(top[j][1], min(bot[j], -ry + 2 * ry * k + slope * x))) for j, x in enumerate(xs)]
        out.append(P(path([('M', top[0])] + [('L', p) for p in top[1:]] + [('L', p) for p in reversed(lid)] + [('Z',)], Fe), fill=FUR, o=eo))
        out.append(P(path([('M', lid[0])] + [('L', p) for p in lid[1:]], Fe), stroke=INK, w=3.8, o=eo * min(1, k * 6)))
        out.append(P(path([('M', (-15, 5)), ('Q', (0, -11), (15, 5))], Fe), stroke=INK, w=4.2, o=S['happy']))
    # البوز
    out.append(P(path([('M', (-8, 11)), ('L', (8, 11)), ('L', (0, 19)), ('Z',)], Fk(1.25)), fill=NOSE, stroke=INK, w=2.6))
    Fm = Fk(1.2)
    out.append(P(path([('M', (0, 19)), ('L', (0, 25))], Fm), stroke=INK, w=3))
    M = {'w': [('M', (-14, 27)), ('Q', (-6, 33), (0, 25)), ('Q', (6, 33), (14, 27))],
         'frown': [('M', (-12, 33)), ('Q', (-6, 26), (0, 25)), ('Q', (6, 26), (12, 33))],
         'flat': [('M', (-10, 30)), ('Q', (-5, 28), (0, 25)), ('Q', (5, 28), (10, 30))]}
    for key, cmds in M.items():
        out.append(P(path(cmds, Fm), stroke=INK, w=3.2, o=S['mouth'].get(key, 0) * (1 - min(1, S['mo'] * 4))))
    mo = S['mo']; dpt = 4 + 40 * mo; mw = 9 + 9 * mo
    vis = 1 if mo > .02 else 0
    out.append(P(path([('M', (-mw, 26)), ('C', (-mw, 26 + dpt), (mw, 26 + dpt), (mw, 26)), ('C', (mw, 22), (-mw, 22), (-mw, 26)), ('Z',)], Fm),
                 fill=MOUTH_IN, stroke=INK, w=3, o=vis))
    out.append(P(path([('M', (-mw * .65, 26 + dpt * .62)), ('C', (-mw * .4, 26 + dpt * .4), (mw * .4, 26 + dpt * .4), (mw * .65, 26 + dpt * .62)),
                       ('C', (mw * .4, 26 + dpt * .78), (-mw * .4, 26 + dpt * .78), (-mw * .65, 26 + dpt * .62)), ('Z',)], Fm), fill=PINK, o=vis * min(1, mo * 3)))
    for sg in (-1, 1):
        out.append(P(path([('M', (sg * mw * .62, 24)), ('L', (sg * mw * .45, 24 + 9 * min(1, mo * 2))), ('L', (sg * mw * .3, 24)), ('Z',)], Fm), fill='#ffffff', o=vis))
    # الشوارب
    for sg in (-1, 1):
        base_ = (sg * 30, 24)
        r = rot(base_, sg * S['whisk'])
        for end, cy in (((sg * 88, 8), -4), ((sg * 92, 24), 0), ((sg * 86, 40), 4)):
            e = r(end); mid = r(((base_[0] + end[0]) / 2, (base_[1] + end[1]) / 2 - 6 + cy))
            out.append(P(path([('M', base_), ('Q', mid, e)], F12), stroke=INK, w=2.2, o=.85))
    return out, dict(F=F, Hd=Hd, hc=hc, g=g)

# ---------- الوضعيات ----------
def blinker(t, at, w=.12):
    b = 0
    for a in at:
        if a <= t < a + w: b = max(b, 1 - abs(1 - 2 * (t - a) / w))
    return b
def lids(k, slope=0, blink=0):
    return (max(k, min(1, blink * 1.15)), slope)

def p01_rest(t):  # مش فارقة معها
    b = blinker(t, [.82], .1)
    out, _ = cat(sy=1 + .012 * sn(t), lean=1.5 * sn(t), lidL=lids(.34, 0, b), lidR=lids(.34, 0, b), look=(3, 1),
                 earR=14 * hold(t, .22, .25, .29, .34), whisk=2 * sn(t),
                 tail=(26 + 5 * sn(t), 118, 28, 20, 1 + .9 * hold(t, .52, .58, .64, .74)))
    return out

def p02_side_eye(t):  # بيطلّع بطرف عينه
    u = hold(t, .08, .2, .74, .88)
    out, _ = cat(look=(11 * u, 1), lidL=(.3 + .22 * u, .1 * u), lidR=(.3 + .2 * u, .14 * u), turn=-7 * u, tilt=-4 * u,
                 earL=6 * u, earR=10 * u, mouth={'w': 1 - u, 'frown': u}, sy=1 + .008 * sn(t),
                 tail=(28 + 4 * sn(t), 120, 30, 20, 1), whisk=-3 * u)
    return out

def p03_slow_blink(t):  # رمشة بطيئة
    u = hold(t, .18, .42, .6, .84)
    out, m = cat(lidL=(.26 + .74 * u, 0), lidR=(.26 + .74 * u, 0), tilt=4 * u, hy=2 * u, blush=.6 * u,
                 sy=1 + .01 * sn(t), tail=(30 + 3 * sn(t), 118, 34, 20, 1 + .4 * u), whisk=2 * u)
    q = hold(t, .4, .5, .66, .8)
    out.append(P(heart(300, 132 - 26 * ramp(t, .4, .8), 1.5), fill=RED, stroke='#8e1f2e', w=2.4, o=q))
    return out

def p04_annoyed(t):  # منزعج
    w = sn(2 * t)
    out, m = cat(lidL=(.42, .34), lidR=(.42, -.34), earL=30, earR=30, mouth={'frown': 1}, hx=1.4 * sn(4 * t),
                 tail=(24 + 26 * w, 118, -30 * w, 20, 1 - .6 * w), whisk=-8, look=(0, 2), sy=1 + .01 * sn(2 * t))
    s = 1.1 + .25 * abs(sn(2 * t))
    out.append(P(vein(300, 112, s), stroke=RED, w=4.6))
    return out

def p05_ignore(t):  # عم يطنّش
    u = hold(t, .06, .2, .84, .96)
    peek = hold(t, .5, .56, .66, .72)
    out, _ = cat(turn=-24 * u, tilt=-7 * u, nod=-5 * u, lidL=(max(.3, u), 0), lidR=(max(.3, u - .5 * peek), -.1 * peek),
                 look=(10 * peek, 0), earL=4 * u, earR=14 * u, mouth={'w': 1 - u, 'flat': u}, sy=1 + .01 * sn(t),
                 tail=(28 + 3 * sn(t), 118, 30, 20, 1 + .8 * hold(t, .3, .36, .4, .48)))
    return out

def p06_sigh(t):  # بيتنهّد
    inh = hold(t, .04, .34, .4, .56)
    exh = hold(t, .42, .56, .82, .96)
    out, m = cat(sy=1 + .045 * inh - .035 * exh, sx=1 - .02 * inh + .03 * exh, look=(0, -8 * inh + 3 * exh),
                 lidL=(.18 + .42 * exh, 0), lidR=(.18 + .42 * exh, 0), earL=14 * exh, earR=14 * exh, hy=6 * exh,
                 mouth={'w': 1 - exh, 'flat': exh}, mo=.12 * hold(t, .4, .45, .55, .62), whisk=-6 * exh,
                 tail=(28 - 10 * exh, 120, 26, 20, 1))
    nose = m['F']((0, 22))
    for i in range(3):
        q = max(0, min(1, (t - .42 - i * .05) / .32))
        o = math.sin(math.pi * q) if 0 < q < 1 else 0
        out.append(E(nose[0] - 18 - 46 * q + i * 4, nose[1] + 14 + 18 * q - i * 6, 6 + 8 * q - i, 5 + 6 * q - i, '#ffffff', o * .85))
    return out

def p07_zoomies(t):  # جنّ فجأة
    j = abs(sn(t))
    out, m = cat(jump=-30 * j, sy=.95 + .1 * j, sx=1.06 - .04 * j, lean=5 * sn(2 * t), lidL=(0, 0), lidR=(0, 0), pw=10,
                 look=(3 * sn(3 * t), -1), earL=-10, earR=-10, mouth={'w': 0}, mo=.22, whisk=10,
                 tail=(84, 140, 6 * sn(2 * t), 28, .2), tilt=4 * sn(2 * t))
    for i, (x, y, L) in enumerate(((70, 250, 50), (52, 310, 64), (74, 370, 44), (330, 270, 50), (348, 330, 64), (326, 390, 44))):
        sg = -1 if x < 200 else 1
        q = (2 * t + i / 6) % 1
        out.append(P(path([('M', (x - sg * 10 * q, y)), ('L', (x + sg * (L - 10 * q), y))], lambda p: p), stroke=INK, w=4, o=math.sin(math.pi * q)))
    return out

def p08_judge(t):  # عم يحكم عليك
    u = hold(t, .08, .45, .86, .98)
    b = blinker(t, [.68], .16)
    k = .3 + .3 * u
    out, _ = cat(look=(0, 2), lidL=lids(k, -.06 * u, b), lidR=lids(k, .06 * u, b), zoom=1 + .05 * u, hy=4 * u, tilt=5 * u,
                 mouth={'w': 1 - u, 'flat': u}, sy=1 + .006 * sn(t),
                 tail=(26, 118, 28, 20, 1 + .7 * hold(t, .3, .36, .42, .5)))
    for i in range(3):
        o = hold(t, .2 + i * .1, .26 + i * .1, .84, .94)
        out.append(E(272 + i * 20, 104, 5.5, 5.5, INK, o))
    return out

def p09_stretch(t):  # بيتمطّى وبيتثاوب
    u = hold(t, .06, .3, .7, .92)
    y = hold(t, .18, .36, .58, .78)
    out, _ = cat(sy=1 + .13 * u, sx=1 - .08 * u, nod=-6 * y, hy=-4 * u, tilt=-3 * y, lidL=(.3 + .7 * u, 0), lidR=(.3 + .7 * u, 0),
                 mo=y, mouth={'w': 1}, earL=16 * y, earR=16 * y, whisk=8 * y,
                 tail=(34 + 18 * u, 120 + 10 * u, 30 - 14 * u, 20, 1 - .5 * u), pawL=4 * u, pawR=4 * u)
    return out

def p10_purr(t):  # بيخرخر
    out, m = cat(happy=1, blush=.75, pawL=11 * max(0, sn(2 * t)), pawR=11 * max(0, -sn(2 * t)), tilt=5 * sn(t),
                 hx=.8 * sn(8 * t), sy=1 + .008 * sn(4 * t), mouth={'w': 1}, whisk=3,
                 tail=(30 + 4 * sn(t), 118, 36, 20, 1.5))
    for i, (x, y, sg) in enumerate(((92, 360, -1), (78, 400, -1), (308, 360, 1), (322, 400, 1))):
        o = .5 + .5 * sn(4 * t + i / 4)
        out.append(P(path([('M', (x, y - 12)), ('Q', (x + sg * 9, y), (x, y + 12))], lambda p: p), stroke=INK, w=3.4, o=o * .8))
    return out

POSES = [  # id، الاسم، المدة، لحظة الصورة الثابتة، الدالة، بينفع لـ
    ('01-rest', 'مش فارقة معها', 3.2, .1, p01_rest, 'أول ظهور، أو مزاجها العادي'),
    ('02-side-eye', 'بتطلّع بطرف عينها', 3.2, .45, p02_side_eye, 'كلام ما بيتصدّق، أو «عن جد؟»'),
    ('03-slow-blink', 'رمشة بطيئة', 3, .5, p03_slow_blink, 'شي بتحبه بس ما رح تعترف'),
    ('04-annoyed', 'منزعجة', 1.6, .25, p04_annoyed, 'شي مزعج، أو حدا قاطعها'),
    ('05-ignore', 'عم تطنّش', 3.2, .4, p05_ignore, 'طلب ما بدها تنفّذه، أو «مش سامعة»'),
    ('06-sigh', 'بتتنهّد', 2.6, .6, p06_sigh, 'ملل، أو «مرة كمان؟»'),
    ('07-zoomies', 'جنّت فجأة', 1, .25, p07_zoomies, 'خبر بيجنّن، أو طاقة فجأة'),
    ('08-judge', 'عم تحكم عليك', 3.2, .6, p08_judge, 'غلطة واضحة، أو قرار غلط'),
    ('09-stretch', 'بتتمطّى وبتتثاوب', 2.6, .47, p09_stretch, 'صباح، أو آخر شغل طويل'),
    ('10-purr', 'بتخرخر', 1.6, .25, p10_purr, 'مرتاحة أخيرا، أو شي حلو بالسر'),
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
        assert all(e.tag == e0.tag and len(e.attrib) == len(e0.attrib) for e in els), pid
        anims = []
        for a in e0.attrib:
            vals = [e.attrib[a] for e in els]
            if len(set(vals)) > 1:
                anims.append(f'<animate attributeName="{a}" dur="{f(dur)}s" repeatCount="indefinite" values="{";".join(vals)}"/>')
        s = frames[0][j]
        if anims: s = s[:-2] + '>' + ''.join(anims) + f'</{e0.tag}>'
        out.append(s)
    return svg(title, out, 'cat-' + pid)

if __name__ == '__main__':
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for d in ('static', 'moving'): os.makedirs(os.path.join(root, d), exist_ok=True)
    meta = []
    for pid, ar, dur, ts, fn, use in POSES:
        open(f'{root}/static/{pid}.svg', 'w').write(svg(ar, fn(ts), 'cat-' + pid))
        open(f'{root}/moving/{pid}.svg', 'w').write(animated(pid, ar, fn, dur))
        meta.append(dict(id=pid, name_ar=ar, duration=dur, loop=True, use=use))
    json.dump(dict(character='cat', name_ar='القطة', viewBox=[0, 0, W, H], bottom='ground', ground_y=GROUND, stage=BG, actions=meta),
              open(f'{root}/characters-cat.json', 'w'), ensure_ascii=False, indent=1)
    print('ok', len(meta))
