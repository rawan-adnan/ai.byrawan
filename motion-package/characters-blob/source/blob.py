"""البلوبة: شخصية بيضا بسيطة بخط أسود، وكل وضعية دالة بالزمن.
python3 blob.py  -> static/ moving/ characters-blob.json
png.py بيطلع الـPNG و preview.py فريمات الفيديو."""
import math, os, re, sys, json, subprocess, xml.etree.ElementTree as ET

W, H = 400, 540
DY = 94                      # كل الرسمة نازلة لتحت، وفوق الراس فاضي للقلوب والإشارات
INK, BODY, SHADE = '#1b1b1f', '#f1f1f3', '#d5d5da'
RED, RED_D, PINK = '#e23a4e', '#8e1f2e', '#f3a3ad'
SW = 4.6                     # عرض الخط
FPS = 30
TAU = 2 * math.pi
sm = lambda t: t * t * (3 - 2 * t)
sn = lambda t: math.sin(TAU * t)
cs = lambda t: math.cos(TAU * t)
def ramp(t, a, b): return sm(max(0, min(1, (t - a) / (b - a))))
def hold(t, a, b, c, d): return ramp(t, a, b) - ramp(t, c, d)
def f(v): v = round(v, 1); return str(int(v)) if v == int(v) else str(v)

# ---------- هندسة ----------
def rot(c, deg):
    r = math.radians(deg); co, si = math.cos(r), math.sin(r)
    return lambda p: (c[0] + (p[0] - c[0]) * co - (p[1] - c[1]) * si, c[1] + (p[0] - c[0]) * si + (p[1] - c[1]) * co)
def body_tf(sx=1, sy=1, shear=0, dx=0):
    """الجسم ثابت من تحت (y=H)، بيتمدد وبيميل لفوق."""
    cx = 227
    def g(p):
        x, y = p[0], p[1] + DY
        y2 = H - (H - y) * sy
        x2 = cx + (x - cx) * sx + shear * (H - y2) / 100 + dx * (H - y2) / (H - 120)
        return (x2, y2)
    return g
def path(cmds, tf):
    out = []
    for c in cmds:
        k, pts = c[0], c[1:]
        out.append(k + ' '.join(f(tf(p)[0]) + ' ' + f(tf(p)[1]) for p in pts))
    return ''.join(out)

# الجسم بإحداثيات الأساس (قبل النزلة)
BODY_OUT = [('M', (52, 446)), ('C', (60, 330), (70, 220), (100, 140)), ('C', (125, 70), (175, 34), (230, 34)),
            ('C', (292, 34), (342, 60), (357, 98)), ('C', (366, 122), (352, 142), (330, 146)),
            ('C', (326, 210), (330, 330), (344, 446))]
BODY_FILL = BODY_OUT + [('L', (344, 460)), ('L', (52, 460)), ('Z',)]
SHADE_P = [('M', (52, 446)), ('C', (60, 330), (70, 220), (100, 140)), ('C', (106, 125), (113, 108), (123, 94)),
           ('C', (117, 170), (115, 232), (123, 300)), ('C', (128, 360), (118, 410), (113, 446)), ('L', (113, 460)), ('L', (52, 460)), ('Z',)]
CHIN = [('M', (196, 156)), ('C', (240, 162), (290, 160), (326, 152)), ('L', (326, 172)), ('C', (290, 176), (240, 176), (196, 166)), ('Z',)]

# الإيد اليسار (على يسار الشاشة). الإيد اليمين مراية حوالين x=227
PIV = (150, 192)
def arm_shape(frac):
    So, Si, T1, T2 = (104, 190), (192, 188), (178, 346), (191, 344)
    a = (So[0] + (T1[0] - So[0]) * frac, So[1] + (T1[1] - So[1]) * frac)
    stroke = [('M', a), ('L', T1), ('Q', (185, 358), T2), ('L', Si), ('Q', (189, 173), (168, 170))]
    fill = [('M', So), ('L', T1), ('Q', (185, 358), T2), ('L', Si), ('Q', (150, 176), So), ('Z',)]
    return stroke, fill
def mirror(p): return (454 - p[0], p[1])
def arm(side, deg, g):
    """الإيد النازلة: خطين جوا الجسم. deg بيحركها شوي حوالين الكتف."""
    st, _ = arm_shape(0.375)
    r = rot(PIV, deg)
    tf = (lambda p: g(r(p))) if side == 'L' else (lambda p: g(mirror(r(p))))
    return path(st, tf)
# الإيد المرفوعة: زعنفة طالعة من طرف الجسم
EDGE = {'L': (70, 222), 'R': (327, 236)}
def flipper(side, ang, L, g):
    """ang: 0 أفقي لبرّا، 90 لفوق تماما. L الطول."""
    bx, by = EDGE[side]
    sg = -1 if side == 'L' else 1
    r = math.radians(ang)
    u = (sg * math.cos(r), -math.sin(r)); n = (-u[1], u[0])
    add = lambda p, v, k: (p[0] + v[0] * k, p[1] + v[1] * k)
    base_ = (bx - sg * 8, by)
    A, B = add(base_, n, -24), add(base_, n, 24)
    tip = add(base_, u, L)
    tl, tr = add(tip, n, -9), add(tip, n, 9)
    d = [('M', A), ('C', add(add(A, u, .5 * L), n, 3), add(tl, u, -.3 * L), tl), ('Q', add(tip, u, 12), tr),
         ('C', add(tr, u, -.3 * L), add(add(B, u, .5 * L), n, -3), B)]
    return path(d, g), path(d + [('Z',)], g)
def heart(cx, cy, s):
    pts = [('M', (0, 8)), ('C', (-15, -2), (-14, -15), (-6, -15)), ('C', (-2, -15), (0, -12), (0, -9)),
           ('C', (0, -12), (2, -15), (6, -15)), ('C', (14, -15), (15, -2), (0, 8)), ('Z',)]
    return path(pts, lambda p: (cx + p[0] * s, cy + p[1] * s))
def star(cx, cy, s):
    pts = [('M', (0, -10)), ('Q', (1.5, -1.5), (10, 0)), ('Q', (1.5, 1.5), (0, 10)), ('Q', (-1.5, 1.5), (-10, 0)), ('Q', (-1.5, -1.5), (0, -10)), ('Z',)]
    return path(pts, lambda p: (cx + p[0] * s, cy + p[1] * s))
def zed(cx, cy, s):
    return path([('M', (-6, -7)), ('L', (6, -7)), ('L', (-6, 7)), ('L', (6, 7))], lambda p: (cx + p[0] * s, cy + p[1] * s))

# ---------- عناصر SVG ----------
def P(d, fill='none', stroke=None, w=SW, o=1, cap='round'):
    s = f'<path d="{d}" fill="{fill}"'
    if stroke: s += f' stroke="{stroke}" stroke-width="{f(w)}" stroke-linecap="{cap}" stroke-linejoin="round"'
    return s + f' opacity="{f(max(0, min(1, o)))}"/>'
def E(cx, cy, rx, ry, fill, o=1, stroke=None, w=SW):
    s = f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(max(rx, 0))}" ry="{f(max(ry, 0))}" fill="{fill}"'
    if stroke: s += f' stroke="{stroke}" stroke-width="{f(w)}"'
    return s + f' opacity="{f(max(0, min(1, o)))}"/>'

EYES = [(176, 100), (316, 98)]
def face(g, eye='dot', blink=1, look=(0, 0), mouth='smile', mo=0, brow=0, blush=0, tear=None):
    """eye: dot | happy | sleep | wide | mix(dict of opacities)"""
    out = []
    ops = eye if isinstance(eye, dict) else {eye: 1}
    for i, (ex, ey) in enumerate(EYES):
        c = g((ex + look[0], ey + look[1]))
        out.append(E(c[0], c[1], 5.2, 6.2 * blink, INK, ops.get('dot', 0)))
        cw = g((ex, ey))
        out.append(E(cw[0], cw[1], 12, 13, '#ffffff', ops.get('wide', 0), INK, 3.4))
        cp = g((ex + look[0] * .6, ey + look[1] * .6 + 1))
        out.append(E(cp[0], cp[1], 5.5, 6, INK, ops.get('wide', 0)))
        out.append(P(path([('M', (ex - 11, ey + 4)), ('Q', (ex, ey - 9), (ex + 11, ey + 4))], g), stroke=INK, w=4, o=ops.get('happy', 0)))
        out.append(P(path([('M', (ex - 10, ey)), ('Q', (ex, ey + 7), (ex + 10, ey))], g), stroke=INK, w=4, o=ops.get('sleep', 0)))
        bx = [(ex - 13, ey - 17), (ex + 11, ey - 25)] if i == 0 else [(ex - 11, ey - 25), (ex + 13, ey - 17)]
        out.append(P(path([('M', bx[0]), ('L', bx[1])], g), stroke=INK, w=4, o=brow))
    for (ex, ey) in EYES:
        c = g((ex + (6 if ex < 200 else -2), ey + 26))
        out.append(E(c[0], c[1], 16, 7, PINK, blush * .75))
    # الحنك (خط الضحكة اللي بيكمّل البوز)
    M = {
        'smile': [('M', (146, 122)), ('C', (156, 142), (172, 150), (205, 150)), ('C', (250, 150), (300, 148), (330, 146))],
        'soft':  [('M', (160, 136)), ('C', (168, 146), (180, 150), (205, 150)), ('C', (250, 150), (300, 148), (330, 146))],
        'flat':  [('M', (176, 150)), ('C', (220, 151), (290, 149), (330, 146))],
        'frown': [('M', (150, 162)), ('C', (160, 150), (176, 148), (205, 148)), ('C', (250, 148), (300, 148), (330, 146))],
    }
    lines = mouth if isinstance(mouth, dict) else {mouth: 1}
    for k, o in lines.items():
        out.append(P(path(M[k], g), stroke=INK, o=o))
    # التم المفتوح: mo من 0 (مسكّر) لـ1 (مفتوح كتير)
    if mo is not None:
        dpt = 6 + 40 * mo
        op = [('M', (158, 138)), ('C', (170, 150), (186, 151), (205, 151)), ('C', (250, 151), (296, 149), (318, 147)),
              ('C', (300, 147 + dpt), (250, 152 + dpt * 1.15), (206, 150 + dpt)), ('C', (182, 146 + dpt * .9), (164, 140 + dpt * .5), (158, 138)), ('Z',)]
        tg = [('M', (196, 150 + dpt * .82)), ('C', (210, 140 + dpt * .45), (250, 140 + dpt * .45), (270, 151 + dpt * .7)), ('C', (250, 152 + dpt * 1.05), (220, 152 + dpt * 1.05), (196, 150 + dpt * .82)), ('Z',)]
        vis = 1 if mo > 0.02 else 0
        out.append(P(path(op, g), fill='#3a2a2e', stroke=INK, w=3.6, o=vis))
        out.append(P(path(tg, g), fill='#e86a7a', o=vis * min(1, mo * 3)))
    if tear is not None:
        ty, to = tear
        c = g((172, 114 + ty))
        out.append(P(path([('M', (0, -11)), ('C', (6, -2), (8, 3), (8, 6)), ('C', (8, 11), (-8, 11), (-8, 6)), ('C', (-8, 3), (-6, -2), (0, -11)), ('Z',)],
                           lambda p: (c[0] + p[0], c[1] + p[1])), fill='#8ec9ec', stroke='#3d7fa8', w=2.4, o=to))
    return out

def base(g, armL=0, armR=0, up=None):
    """الجسم والإيدين. up={'L':(زاوية، طول، قديش مرفوعة 0..1), 'R':...}"""
    up = up or {}
    out = [P(path(BODY_FILL, g), fill=BODY), P(path(SHADE_P, g), fill=SHADE), P(path(CHIN, g), fill='#e3e3e8')]
    out.append(P(path(BODY_OUT, g), stroke=INK))
    for side, deg in (('L', armL), ('R', armR)):
        k = up[side][2] if side in up else 0
        out.append(P(arm(side, deg, g), stroke=INK, o=1 - k))
    for side in ('L', 'R'):
        if side in up:
            ang, L, k = up[side]
            st, fl = flipper(side, ang, 18 + (L - 18) * k, g)
            o = min(1, k * 5)
            out += [P(fl, fill=BODY, o=o), P(st, stroke=INK, o=o)]
    return out

# ---------- الوضعيات ----------
def blinker(t, at):
    b = 1
    for a in at:
        if a <= t < a + .12: b = min(b, abs(1 - 2 * (t - a) / .12) ** 1.2 * .9 + .1)
    return b

def p01_rest(t):  # رايق: الشكل الأصلي، بيتنفّس وبيرمش
    g = body_tf(sy=1 + .012 * sn(t), shear=1.2 * sn(t))
    return base(g) + face(g, blink=blinker(t, [.62]))

def p02_love(t):  # مغرم: قلوب طالعة من فوق راسه
    g = body_tf(sy=1 + .015 * sn(2 * t), shear=3 * sn(t))
    out = base(g) + face(g, eye='happy', blush=1)
    for i, (x, y, s) in enumerate(((150, 92, 1.6), (226, 66, 1.75), (300, 88, 1.6))):
        q = (t + i / 3) % 1
        k = .8 + .25 * math.sin(TAU * q * 2)
        out.append(P(heart(x + 6 * math.sin(TAU * (q + i * .3)), y - 40 * q + 16, s * k), fill=RED, stroke=RED_D, w=2.6,
                     o=min(1, q * 5) * min(1, (1 - q) * 3)))
    return out

def p03_wave(t):  # بيسلّم
    a = 56 + 13 * sn(2 * t)
    g = body_tf(shear=-2 + 2 * sn(t), sy=1 + .01 * sn(2 * t))
    return base(g, up={'R': (a, 112, 1)}) + face(g, eye='dot', blink=blinker(t, [.4]), mo=.18 + .1 * sn(2 * t), blush=.5)

def p04_think(t):  # بيفكّر
    g = body_tf(shear=-5 + 1.5 * sn(t))
    k = 3 * sn(2 * t)
    out = base(g, armL=k * .5, armR=-k * .5) + face(g, look=(5, -6), mouth={'flat': 1}, mo=None, blink=blinker(t, [.85]))
    for i, (x, y, r) in enumerate(((322, 80, 5), (342, 58, 7.5), (366, 32, 11))):
        a = .08 + i * .14
        out.append(E(x, y, r, r, INK, hold(t, a, a + .1, .86, .96)))
    return out

def p05_sad(t):  # زعلان
    g = body_tf(sy=.965 + .008 * sn(t), shear=-2 + .8 * sn(t), sx=1.01)
    q = (t * 1) % 1
    return base(g, armL=-4, armR=-4) + face(g, eye='dot', look=(0, 4), brow=1, mouth={'frown': 1}, mo=None,
                                          tear=(42 * sm(q), min(1, q * 6) * min(1, (1 - q) * 4)))

def p06_shocked(t):  # مصدوم
    j = math.exp(-((t - .18) / .07) ** 2)
    u = ramp(t, .1, .2) - ramp(t, .85, .97)
    g = body_tf(sy=1 + .06 * j + .01 * u, sx=1 - .02 * j)
    w = 5 * sn(6 * t)
    out = base(g, up={'L': (55 + w, 100, u), 'R': (55 - w, 100, u)})
    out += face(g, eye={'dot': 1 - u, 'wide': u}, mouth={'smile': 1 - u, 'flat': u}, mo=0, brow=0)
    # التم O
    c = g((226, 172))
    out.append(E(c[0], c[1], 13 * u, 17 * u, '#3a2a2e', u, INK, 3.6))
    # علامة تعجب
    ex = path([('M', (0, -26)), ('L', (0, 4))], lambda p: (352 + p[0], 30 + p[1] - 6 * j))
    out.append(P(ex, stroke=INK, w=9, o=u))
    out.append(E(352, 50 - 6 * j, 5, 5, INK, u))
    return out

def p07_excited(t):  # متحمّس: بينط وإيديه لفوق
    b = abs(math.sin(TAU * t))
    g = body_tf(sy=.96 + .07 * b, sx=1.02 - .03 * b, shear=2 * sn(2 * t))
    out = base(g, up={'L': (62 + 14 * sn(2 * t), 108, 1), 'R': (56 - 12 * sn(2 * t), 104, 1)})
    out += face(g, eye='happy', mouth='smile', mo=.75 + .15 * b, blush=.7)
    for i, (x, y, s) in enumerate(((60, 118, 1.3), (350, 150, 1.0), (96, 40, .9), (330, 24, 1.15))):
        q = (2 * t + i / 4) % 1
        k = math.sin(math.pi * q)
        out.append(P(star(x, y, s * k), fill='#f3c242', stroke='#9a6b0f', w=1.6, o=k))
    return out

def p08_shy(t):  # مستحي
    g = body_tf(shear=4 * sn(t), sy=.99)
    return base(g, armL=-3, armR=-3) + face(g, eye='happy', look=(0, 4), mouth={'soft': 1}, mo=None, blush=.9 + .1 * sn(2 * t))

def p09_sleepy(t):  # نعسان
    g = body_tf(sy=1 + .02 * sn(t), shear=-7 + 2 * sn(t))
    out = base(g) + face(g, eye='sleep', mouth={'flat': 1}, mo=None)
    for i in range(3):
        q = (t + i / 3) % 1
        out.append(P(zed(300 + 50 * q, 66 - 58 * q, 1.2 + 1.1 * q), stroke=INK, w=4,
                     o=min(1, q * 5) * min(1, (1 - q) * 3)))
    return out

def p10_laugh(t):  # بيضحك
    s = math.sin(TAU * 4 * t)
    g = body_tf(sy=1 + .02 * abs(s), shear=3 * s, sx=1 + .01 * abs(s))
    return base(g, armL=-3 - 3 * abs(s), armR=-3 - 3 * abs(s)) + face(g, eye='happy', mouth='smile', mo=.55 + .3 * abs(s), blush=.6)

POSES = [  # id, الاسم، المدة، لحظة الصورة الثابتة، الدالة، بينفع لـ
    ('01-rest', 'رايق', 3, .2, p01_rest, 'أول ظهور، أو مزاج حلو'),
    ('02-love', 'مغرم', 2, .55, p02_love, 'شي بيحبه، نفسيتي ❤'),
    ('03-wave', 'بيسلّم', 1.2, .25, p03_wave, 'مرحبا أو باي'),
    ('04-think', 'بيفكّر', 2.4, .55, p04_think, 'سؤال أو قرار'),
    ('05-sad', 'زعلان', 2.4, .45, p05_sad, 'ما زبطت، أو خبر بيزعّل'),
    ('06-shocked', 'مصدوم', 2, .5, p06_shocked, 'رقم أو خبر ما كان متوقع'),
    ('07-excited', 'متحمّس', 1, .25, p07_excited, 'إطلاق جديد أو نتيجة حلوة كتير'),
    ('08-shy', 'مستحي', 2.4, .25, p08_shy, 'مديح أو موقف محرج'),
    ('09-sleepy', 'نعسان', 3, .5, p09_sleepy, 'آخر الليل أو شغل ممل'),
    ('10-laugh', 'بيضحك', 1, .1, p10_laugh, 'نكتة أو شي مضحك'),
]

def svg(title, body, uid):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><title>{title}</title>\n'
            f'<g id="{uid}">' + ''.join(body) + '</g></svg>\n')

def animated(pid, title, fn, dur):
    n = max(2, round(dur * FPS))
    frames = [fn(i / n * dur / dur) for i in range(n)]  # t من 0 لـ1
    frames.append(fn(1.0 - 1e-9) if False else fn(0))   # آخر فريم = أول فريم، لتلف بلا قصّة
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
        s = fr0 = frames[0][j]
        if anims: s = fr0[:-2] + '>' + ''.join(anims) + f'</{e0.tag}>'
        out.append(s)
    return svg(title, out, 'blob-' + pid)

if __name__ == '__main__':
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for d in ('static', 'moving', 'still-bg', 'still-clear'): os.makedirs(os.path.join(root, d), exist_ok=True)
    meta = []
    for pid, ar, dur, ts, fn, use in POSES:
        open(f'{root}/static/{pid}.svg', 'w').write(svg(ar, fn(ts), 'blob-' + pid))
        open(f'{root}/moving/{pid}.svg', 'w').write(animated(pid, ar, fn, dur))
        meta.append(dict(id=pid, name_ar=ar, duration=dur, loop=True, use=use))
    json.dump(dict(character='blob', name_ar='البلوبة', viewBox=[0, 0, W, H], bottom='cut', actions=meta),
              open(f'{root}/characters-blob.json', 'w'), ensure_ascii=False, indent=1)
    print('ok', len(meta))
