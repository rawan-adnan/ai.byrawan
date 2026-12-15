/*! Brush-painted portraits that act — pure functions of time, no dependencies.
 *  Portraits.mount('#box', { who:'teta', action:'suspicious' }).seek(t)
 *  Portraits.mount('#box', { who:'hijab', actions:[ {at:0,do:'talk'}, {at:2,do:'smug'}, {at:3,who:'beard',do:'shocked'} ] })
 *  Options: who, start, end, action | actions, bg (true = own colour, false = none, or a colour), talk ([[from,to]] or t=>0..1)
 *  A new `who` in the list is a hard cut. Await Portraits.ready before filming.
 */
(function (root) {
  'use strict';
  const PARTS = /*PARTS*/;
  const { sin, cos, abs, min, max, floor, PI } = Math, TAU = PI * 2, cl = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, u) => a + (b - a) * u, f = n => n.toFixed(1);
  const back = u => { u = cl(u) - 1; return 1 + 2.4 * u * u * u + 1.4 * u * u; }, out = u => 1 - (1 - cl(u)) ** 3, io = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const hash = n => { const x = sin(n * 127.1 + 31.7) * 43758.5453; return x - floor(x); }, noise = (x, s) => { const i = floor(x), u = x - i; return mix(hash(i + s * 57.3), hash(i + 1 + s * 57.3), u * u * (3 - 2 * u)) * 2 - 1; };
  const hold = (t, K) => { let v = K[0][1]; for (let i = 1; i < K.length; i++) if (t >= K[i][0]) v = mix(v, K[i][1], back((t - K[i][0]) / .22)); return v; };
  const babble = t => cl(.5 + .7 * sin(t * 17) * cos(t * 6.3) + .2 * sin(t * 29));
  const INK = '#1b1822', WHITE = '#fffdf6';

  /* who: eyes [cx, cy, rx, ry, pupil], brow [half width, thickness, colour, arch, lift], mouth [x, y, colour], layers drawn bottom to top */
  const W = {
    hijab:    { ar: 'المحجبة', bg: '#a99ce8', skin: '#eebd98', eL: [464, 972, 46, 43, 20], eR: [616, 972, 46, 43, 20], brow: [49, 21, INK, 16, 16], mouth: [544, 1122, '#a53a3f'], z: 'body head* FACE nose^ front*', piv: 1330, rest: 'side-eye' },
    beard:    { ar: 'الملتحي', bg: '#f4c95d', skin: '#d99a6c', eL: [458, 936, 50, 54, 19], eR: [622, 936, 50, 54, 19], brow: [54, 28, INK, 18, 12], mouth: [540, 1140, '#d9777a'], z: 'back* neck head* beard* FACE nose^ up body', piv: 1250, rest: 'shocked' },
    teta:     { ar: 'التيتا', bg: '#eda3bd', skin: '#f0c7a6', eL: [456, 1000, 48, 42, 18], eR: [624, 1000, 48, 42, 18], brow: [56, 22, '#b9b0c6', 12, 20], mouth: [541, 1136, '#a53a3f'], z: 'back* neck body head* FACE nose^ glasses^', piv: 1250, rest: 'suspicious' },
    mustache: { ar: 'أبو شوارب', bg: '#8fc4e6', skin: '#b9764d', eL: [458, 960, 50, 42, 20], eR: [622, 960, 50, 42, 20], brow: [58, 30, INK, 22, 20], mouth: [546, 1152, '#5b1d1d'], z: 'neck body head* FACE nose^ stache^', piv: 1250, rest: 'smug' },
    coffee:   { ar: 'بنت القهوة', bg: '#9fd3ba', skin: '#f3cfb4', eL: [456, 984, 52, 44, 20], eR: [624, 984, 52, 44, 20], brow: [44, 15, '#3d1517', 10, 10], mouth: [543, 1138, '#a53a3f'], z: 'back* neck body head* front* FACE nose^ mug mugline cap', piv: 1250, rest: 'tired' },
    hoodie:   { ar: 'أبو الهودي', bg: '#262238', skin: '#8a5336', eL: [458, 974, 50, 50, 18], eR: [622, 974, 50, 50, 18], brow: [54, 24, INK, 16, 14], mouth: [540, 1134, '#3c1512'], z: 'back* neck body head* FACE nose^', piv: 1250, rest: 'nervous' }
  };

  /* pose. br: [lift, angle (+ = inner end down), arch]; lid: [closed 0..1, angle]; m: [half width, smile, open, skew, wave]; turn/nod slide the features over the head */
  const BASE = { bL: [0, 0, 0], bR: [0, 0, 0], lL: [.02, 0], lR: [.02, 0], look: [0, 0], pu: 1, eo: 1, joy: 0, m: [50, 16, 0, 0, 0], teeth: 0, grit: 0, tilt: 0, hx: 0, hy: 0, by: 0, bx: 0, zoom: 1, turn: 0, nod: 0, arm: 0, point: 0, wag: 0, up: 0, mug: 0, sweat: 0, tear: 0, talk: 0 };
  const A = {}, act = (id, ar, mean, use, dur, impact, pose) => { A[id] = { id, ar, mean, use, dur, impact, pose }; };
  const shake = (t, a, s) => a * noise(t * 26, s);

  act('rest', 'طبعه', ['عادي', 'أساسي'], 'أول ظهور للشخصية، كل واحد بطبعه', 3, .2, null);
  act('stand', 'هادي', ['عادي', 'انتظار'], 'بين تعبيرين، أو عم يسمع', 2.6, .1, t => ({ look: [hold(t % 2.6, [[0, 0], [1.1, 14], [2, 0]]), 0], tilt: 1.2 * sin(t * 1.4) }));
  act('talk', 'بيحكي', ['شرح', 'حكي'], 'عم يشرح أو يرد. مع صوت حقيقي مرّر talk', 2.6, .1, t => ({ talk: 1, tilt: 3 * noise(t * 1.7, 2), hy: 5 * noise(t * 3.1, 4), nod: 6 * noise(t * 2.6, 5), bL: [-10 * max(0, noise(t * 1.5, 9)), 0, 6], bR: [-14 * max(0, noise(t * 1.3, 7)), 0, 6], look: [8 * noise(t * .9, 3), 0], by: 3 * noise(t * 2, 8) }));
  act('happy', 'فرحان', ['فرح', 'نجاح'], 'زبطت، أو نتيجة حلوة', 1.8, .2, t => { const j = abs(sin(t * 5.2)); return { joy: 1, m: [66, 34, 46, 0, 0], bL: [-18, -6, 12], bR: [-18, -6, 12], hy: -16 * j, by: -12 * j, tilt: 5 * sin(t * 5.2) }; });
  act('laugh', 'بيضحك', ['ضحك', 'مزح'], 'نكتة أو شي مضحك', 1.8, .2, t => ({ joy: 1, m: [74, 40, 82 + 12 * sin(t * 22), 0, 0], bL: [-26, -10, 16], bR: [-26, -10, 16], hy: -6 + 11 * sin(t * 22), by: 5 * sin(t * 22 + 1), nod: -12, tilt: -6 + 3 * sin(t * 3) }));
  act('sad', 'زعلان', ['زعل', 'خيبة'], 'ما زبطت، أو خسارة', 2.4, .35, t => ({ bL: [-4, -20, 2], bR: [-4, -20, 2], lL: [.3, -10], lR: [.3, -10], look: [-6, 14], m: [40, -26, 0, 0, 2 * sin(t * 9)], tilt: -5, hy: 16, nod: 12, by: 8 + 4 * sin(t * 2.4), tear: t < .4 ? 0 : ((t - .4) % 1.4) / 1.4 }));
  act('angry', 'معصّب', ['غضب', 'إزعاج'], 'شي مزعج أو غلط عم يتكرر', 1.8, .25, t => ({ bL: [18, 22, -8], bR: [18, 22, -8], lL: [.3, 14], lR: [.3, 14], pu: .8, m: [44, -22, 30, 0, 0], grit: 1, hx: shake(t, 5, 1), hy: 8 + shake(t, 4, 2), zoom: 1.05, by: -8 }));
  act('shocked', 'مصدوم', ['صدمة', 'مفاجأة'], 'خبر أو رقم ما كان متوقع', 2, .15, t => { const s = t < .5 ? 1 - t / .5 : 0; return { bL: [-30, -6, 16], bR: [-30, -6, 16], lL: [-.3, 0], lR: [-.3, 0], eo: 1.22, pu: .72, look: [shake(t, 2.5, 3), 2], m: [44, 0, 104, 0, 0], hy: -14 - 26 * s, by: -8 * s, hx: shake(t, 3, 5), up: 1, nod: -4 }; });
  act('side-eye', 'مش مقتنع', ['شك', 'يا سلام'], 'كلام كبير ما بيتصدّق', 2.6, .3, t => { const k = t % 2.6 > 1.5 && t % 2.6 < 1.75; return { bL: [4, 2, -8], bR: [-24, -2, 22], lL: [.4, 0], lR: [k ? .5 : .04, 0], look: [22, 0], m: [50, 6, 0, 16, 0], tilt: 2.5 + sin(t * 1.5), turn: -8 }; });
  act('suspicious', 'مشكّك', ['مراقبة', 'في شي غلط'], 'شي مش مزبوط أو مصدر مشبوه', 2.8, .35, t => { const x = hold(t % 2.8, [[0, -16], [1.1, 17], [2.3, -16]]); return { bL: [10, 12, -6], bR: [10, 12, -6], lL: [.46, 9], lR: [.46, 9], look: [x, 3], turn: x * .6, m: [52, -16, 0, 2, 0], zoom: 1.04, hy: 6 }; });
  act('smug', 'واثق زيادة', ['ثقة', 'قلتلك'], 'قلتلك من الأول، أو تفاخر', 2.6, .3, t => ({ bL: [-6, 0, 6], bR: [-22 - 10 * max(0, sin(t * 5)) * (t % 2.6 > 1.3), 0, 12], lL: [.48, -4], lR: [.48, -4], look: [8, 2], m: [62, 26, 34, 12, 0], teeth: 1, tilt: 3 + 2 * sin(t * 1.6), nod: -5, hy: -4 }));
  act('nervous', 'متوتر', ['توتر', 'ورطة'], 'ورطة، أو غلطة عم تتخبّى', 2.4, .25, t => ({ bL: [-12, -12, 6], bR: [-12, -12, 6], eo: 1.08, pu: .9, look: [hold(t % 2.4, [[0, -24], [.7, 22], [1.1, -24], [1.9, 20]]), 5], m: [84, 4, 62, 0, 0], grit: 1, hx: shake(t, 3.4, 1), hy: shake(t, 2.6, 2), bx: shake(t, 1.6, 4), sweat: (t % 1.2) / 1.2 + .001 }));
  act('tired', 'تعبان', ['إرهاق', 'ملل', 'نعس'], 'آخر الليل، أو شغل متكرر', 3.4, .5, t => { const q = t % 3.4, d = q < 2.2 ? io(q / 2.2) : 1 - out((q - 2.2) / .25); return { bL: [4, -10, 0], bR: [4, -10, 0], lL: [.54 + .4 * d, -6], lR: [.5 + .44 * d, -6], look: [0, 14], m: [60, -2, 0, 0, 7], hy: 6 + 26 * d, tilt: -1 - 5 * d, nod: 8 * d, by: 6 }; });
  act('think', 'بيفكّر', ['تفكير', 'سؤال'], 'سؤال أو قرار', 2.6, .35, t => ({ bL: [6, 8, -6], bR: [-22, 0, 16], look: [18 + 3 * sin(t * 1.7), -20], m: [34, -6, 0, 12, 0], turn: 10, nod: -8, tilt: 5 + sin(t * 1.6) }));
  act('yes', 'اي', ['موافقة', 'صح'], 'تأكيد أو جواب صح', 1.6, .2, t => { const n = sin(min(t, 1.2) * TAU * 1.67); return { nod: 20 * n, hy: 9 * n, m: [56, 24, 0, 0, 0], bL: [-8, 0, 6], bR: [-8, 0, 6], lL: [.16, 0], lR: [.16, 0] }; });
  act('no', 'لا', ['لا', 'غلط', 'ممنوع'], 'شي لازم ما ينعمل', 1.6, .2, t => { const n = sin(min(t, 1.2) * TAU * 1.67); return { turn: 26 * n, tilt: 2 * n, look: [-12 * n, 0], m: [40, -14, 0, 0, 0], bL: [12, 12, -6], bR: [12, 12, -6], lL: [.2, 6], lR: [.2, 6] }; });
  act('wave', 'بيسلّم', ['مرحبا', 'وداع'], 'مرحبا أو وداع', 2, .35, t => ({ arm: 1, mug: 1, wag: 5 * sin(t * 11), m: [62, 30, 34, 0, 0], bL: [-14, -4, 8], bR: [-14, -4, 8], tilt: 4 + 2 * sin(t * 5.5), look: [4, 0] }));
  act('point-up', 'بيأشّر لفوق', ['فوق', 'العنوان'], 'تأشير على الجملة الي فوق راسه', 2, .35, t => ({ point: 1, mug: 1, wag: 3 * sin(t * 7), look: [10, -20], nod: -6, m: [48, 20, 0, 4, 0], bL: [-16, 0, 8], bR: [-16, 0, 8], tilt: -3 }));
  /* what each person adds to the shared pose */
  const OWN = {
    coffee: { rest: t => { const q = t % 4.2, s = q < 2 ? 0 : q < 2.6 ? io((q - 2) / .6) : q < 3.4 ? 1 : 1 - io((q - 3.4) / .6); return { bL: [4, -10, 0], bR: [4, -10, 0], lL: [mix(.54, 1, s), -6 * (1 - s)], lR: [mix(.5, 1, s), -6 * (1 - s)], look: [0, 14], m: [60, -2, 0, 0, 7], hy: 6 + 10 * s, nod: 6 * s, by: 4 + 2 * sin(t * 2), mug: -s }; } },
    hijab: { rest: t => A['side-eye'].pose(t) }, beard: { rest: t => A.shocked.pose(t) }, teta: { rest: t => A.suspicious.pose(t) }, mustache: { rest: t => A.smug.pose(t) }, hoodie: { rest: t => A.nervous.pose(t) }
  };
  const poseOf = (who, id, t) => ({ ...BASE, ...(OWN[who][id] || A[id].pose)(t) });

  /* ---------- the face ---------- */
  let boil = 0, uid = 0;
  const poly = (P, s, amp = 2) => 'M' + P.map(([x, y], i) => f(x + amp * noise(i * .9, s + boil * 5)) + ' ' + f(y + amp * noise(i * .9 + 40, s + boil * 5))).join('L');
  const line = (P, w, c, s) => `<path d="${poly(P, s)}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shape = (P, c, s, x = '') => `<path d="${poly(P, s)}Z" fill="${c}" ${x}/>`;
  const oval = (cx, cy, rx, ry, n = 26) => Array.from({ length: n }, (_, i) => [cx + rx * cos(i / n * TAU), cy + ry * sin(i / n * TAU)]);
  function eye(w, E, lid, P, side, id) {
    const [cx, cy, rx, r0, pr] = E, ry = r0 * P.eo; if (P.joy > .5) return line(Array.from({ length: 11 }, (_, i) => [cx - rx * .86 + i * rx * .172, cy + 12 - 34 * sin(i / 10 * PI)]), 15, INK, side + 20);
    const O = oval(cx, cy, rx, ry), px = cx + P.look[0] * .9, py = cy + P.look[1] * .9, r = pr * P.pu, shut = lid[0], c = `<clipPath id="${id}${side}"><path d="${poly(O, side)}Z"/></clipPath>`;
    if (shut > .93) return line(Array.from({ length: 9 }, (_, i) => [cx - rx + i * rx / 4, cy + 6 + 12 * sin(i / 8 * PI)]), 11, INK, side + 20);
    let s = c + shape(O, WHITE, side) + `<g clip-path="url(#${id}${side})"><ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r)}" ry="${f(r * 1.12)}" fill="${INK}"/><circle cx="${f(px - r * .3)}" cy="${f(py - r * .42)}" r="${f(r * .27)}" fill="${WHITE}"/></g>`;
    if (shut > .1) { const y = cy - ry + 2 * ry * shut, a = lid[1] * PI / 180 * (side ? -1 : 1), k = cl(1 - ((y - cy) / ry) ** 2) ** .5 * rx + 5, yl = y - k * Math.tan(a), yr = y + k * Math.tan(a), m = rx + 14;
      s += `<clipPath id="${id}l${side}"><ellipse cx="${cx}" cy="${cy}" rx="${f(rx + 4)}" ry="${f(ry + 4)}"/></clipPath><path clip-path="url(#${id}l${side})" d="M${cx - m} ${f(y - m * Math.tan(a))}L${cx + m} ${f(y + m * Math.tan(a))}V${cy - ry - 30}H${cx - m}Z" fill="${w.skin}"/>` + line([[cx - k, yl], [cx, y - 1], [cx + k, yr]], 10, INK, side + 30); }
    return s;
  }
  const brow = (w, E, b, P, side) => { const [hw, th, c, ar, lift] = w.brow, a = (b[1] - 4) * PI / 180 * (side ? -1 : 1), cx = E[0], cy = E[1] - E[3] - lift + b[0], h = ar + b[2]; return line(Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1, x = u * hw, y = -h * (1 - u * u) + h * .4; return [cx + x * cos(a) - y * sin(a), cy + x * sin(a) + y * cos(a)]; }), th, c, side + 40); };
  function mouth(w, P, id) {
    let [mw, c, o, sk, wv] = P.m; const [mx, my, col] = w.mouth, base = u => my + c * (.5 - u * u) - sk * u + wv * sin(u * 9);
    if (o < 7) return line(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return [mx + u * mw, base(u)]; }), 16, col, 60);
    const up = P.grit > .5 ? .5 : .45 - .42 * cl(c / 30), N = 13, top = [], bot = []; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, r = P.grit > .5 ? (1 - u ** 6) ** .5 : (1 - u * u) ** .5; top.push([mx + u * mw, base(u) - o * up * r]); bot.push([mx + u * mw, base(u) + o * (1 - up) * r]); }
    const S = [...top, ...bot.reverse()], dk = '#4a1119';
    if (P.grit > .5) return shape(S, WHITE, 60) + [-.66, -.33, 0, .33, .66].map(u => line([[mx + u * mw, base(u) - o * .44], [mx + u * mw, base(u) + o * .44]], 6, dk, 61 + u)).join('') + line([[mx - mw * .95, base(-.95)], [mx, base(0)], [mx + mw * .95, base(.95)]], 6, dk, 66) + line([...S, S[0]], 10, dk, 60);
    if (P.teeth > .5) return shape(S, WHITE, 60) + line([...S, S[0]], 10, w.mouth[2], 60);
    const cp = `<clipPath id="${id}m"><path d="${poly(S, 60)}Z"/></clipPath>`, th = max(0, min(20, o * .3));
    return cp + shape(S, dk, 60) + `<g clip-path="url(#${id}m)">${o > 24 ? shape([...top, ...top.map(([x, y]) => [x, y + th]).reverse()], WHITE, 62, '') : ''}${o > 30 ? `<ellipse cx="${mx}" cy="${f(base(0) + o * (1 - up))}" rx="${f(mw * .62)}" ry="${f(o * .3)}" fill="#e8737b"/>` : ''}</g>`;
  }
  const drop = (x, y, s, o) => `<path d="M${f(x)} ${f(y - 34 * s)}C${f(x + 30 * s)} ${f(y + 12 * s)} ${f(x + 24 * s)} ${f(y + 34 * s)} ${f(x)} ${f(y + 35 * s)}C${f(x - 24 * s)} ${f(y + 34 * s)} ${f(x - 30 * s)} ${f(y + 12 * s)} ${f(x)} ${f(y - 34 * s)}Z" fill="#7cc4ec" opacity="${o.toFixed(2)}"/>`;

  const NS = 'http://www.w3.org/2000/svg', mk = (n, at, p) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); p && p.append(e); return e; };
  const URL_ = {}; for (const w in PARTS) for (const n in PARTS[w]) URL_[w + n] = 'data:image/webp;base64,' + PARTS[w][n][4];
  function figure(who, svg) {
    const w = W[who], g = mk('g', { style: 'display:none' }, svg), L = {}, id = 'pt' + ++uid, pic = (n, par) => { const [x, y, a, b] = PARTS[who][n]; return mk('image', { x, y, width: a, height: b, href: URL_[who + n] }, par); };
    const all = mk('g', {}, g); for (const z of w.z.split(' ')) { const n = z.replace(/[*^]/, ''), k = mk('g', {}, all); if (n !== 'FACE') pic(n, k); L[n] = [k, z.includes('*') ? 'head' : z.includes('^') ? 'face' : n]; }
    const hand = {}; for (const n of ['arm', 'point']) { hand[n] = mk('g', {}, all); pic(n, hand[n]); } const fx = mk('g', {}, all);
    return { show: v => { g.style.display = v ? '' : 'none'; }, draw(P, t, amp) {
      const bl = (t + hash(uid + 3) * 2) % 3.1, blink = bl < .13 && P.joy < .5 ? sin(bl / .13 * PI) * 1.2 : 0, br = 3 * sin(t * 2.1), cx = 540, py = w.piv;
      P = { ...P, lL: [max(P.lL[0], blink), P.lL[1] * (1 - cl(blink))], lR: [max(P.lR[0], blink), P.lR[1] * (1 - cl(blink))] };
      if (amp != null) { P.grit = P.teeth = 0; P.m = [mix(46, 36, amp), max(P.m[1], -10) * .6, amp * 62, P.m[3] * .5, 0]; }
      const head = `translate(${f(P.hx + P.bx)} ${f(P.hy + P.by * .6 + br)}) rotate(${P.tilt.toFixed(2)} ${cx} ${py})`, face = q => head + ` translate(${f(P.turn * q)} ${f(P.nod * q)})`, body = `translate(${f(P.bx)} ${f(P.by)}) translate(${cx} 1960) scale(1 ${(1 + br * .0016).toFixed(4)}) translate(${-cx} -1960)`;
      all.setAttribute('transform', P.zoom === 1 ? '' : `translate(540 1920) scale(${P.zoom.toFixed(3)}) translate(-540 -1920)`);
      for (const n in L) { const [k, kind] = L[n]; let tr = kind === 'head' ? head : kind === 'face' ? face(n === 'nose' ? 1.35 : n === 'stache' ? 1.1 : 1) : body;
        if (n === 'neck') tr = `translate(${f((P.hx + P.bx) * .5)} ${f((P.hy + P.by) * .4 + br * .5)})`;
        if (n === 'stache' && P.m[2] > 30) tr += ` translate(0 ${f(-min(16, (P.m[2] - 30) * .3))})`;
        if (n === 'up') { k.style.display = P.up < .02 ? 'none' : ''; tr = `translate(${f(P.hx)} ${f(P.hy + 900 * (1 - P.up))})`; }
        if (n === 'mug' || n === 'mugline' || n === 'cap') { k.style.display = P.mug > .97 || (n === 'cap' && P.mug > -.75) || (n === 'mugline' && P.mug < -.12) ? 'none' : ''; tr = `translate(0 ${f(P.by + br + (P.mug > 0 ? 560 * P.mug : 322 * P.mug))})`; }
        k.setAttribute('transform', tr); }
      const jaw = L.beard; if (jaw) jaw[0].setAttribute('transform', head + ` translate(0 ${f(min(14, P.m[2] * .12))})`);
      const eyes = eye(w, w.eL, P.lL, P, 0, id) + eye(w, w.eR, P.lR, P, 1, id), lips = mouth(w, P, id), brows = brow(w, w.eL, P.bL, P, 0) + brow(w, w.eR, P.bR, P, 1);
      L.FACE[0].setAttribute('transform', face(1)); L.FACE[0].innerHTML = eyes + lips + brows;
      for (const n in hand) { const v = P[n]; hand[n].style.display = v < .02 ? 'none' : ''; hand[n].setAttribute('transform', `translate(${n === 'arm' ? 412 : 424} ${f(650 + 1350 * (1 - v))}) rotate(${(6 + P.wag).toFixed(2)} 430 1400)`); }
      let s = ''; if (P.sweat) { const q = P.sweat; s += drop(684, 880 + 110 * q * q, .9, sin(PI * cl(q)) ** .5) + drop(398, 1000 + 70 * ((q + .5) % 1) ** 2, .62, sin(PI * ((q + .5) % 1)) ** .5); } if (P.tear) s += drop(w.eL[0] - 8, w.eL[1] + 66 + 110 * P.tear ** 2, .72, cl(sin(PI * P.tear) * 1.6)); fx.innerHTML = s; fx.setAttribute('transform', face(1)); } };
  }

  const $ = x => typeof x === 'string' ? document.querySelector(x) : x;
  const lerp = (a, b, u) => { const r = {}; for (const n in b) r[n] = Array.isArray(b[n]) ? b[n].map((v, i) => mix(a[n][i], v, u)) : n === 'sweat' || n === 'tear' ? (u > .6 ? b[n] : 0) : n === 'talk' ? b[n] : mix(a[n], b[n], u); return r; };
  function mount(host, opt = {}) {
    host = $(host); if (!host) throw Error('Portraits: box not found');
    let who = opt.who || 'hijab'; const list = (opt.actions || [{ at: 0, do: opt.action || 'rest' }]).slice().sort((a, b) => a.at - b.at).map(a => { who = a.who || who; if (!W[who]) throw Error('Portraits: no person "' + who + '"'); const d = a.do || 'rest'; if (!A[d]) throw Error('Portraits: no action "' + d + '"'); return { ...a, do: d, who }; });
    const st = opt.start || 0, stop = opt.end ?? Infinity, el = document.createElement('div'); el.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden';
    const svg = mk('svg', { viewBox: '0 0 1080 1920', preserveAspectRatio: 'xMidYMax slice', role: 'img', 'aria-label': W[list[0].who].ar, style: 'position:absolute;inset:0;width:100%;height:100%;display:block;direction:ltr' }, el), bg = mk('rect', { x: -2000, y: -2000, width: 5080, height: 5920 }, svg), F = {}; list.forEach(a => F[a.who] = F[a.who] || figure(a.who, svg)); host.append(el);
    const dur = (a, i) => (list[i + 1] ? list[i + 1].at : a.at + A[a.do].dur) - a.at, cues = list.map((a, i) => ({ motion: 'portrait-' + a.do, who: a.who, cut: !!i && list[i - 1].who !== a.who, start: st + a.at, impact: st + a.at + (i && list[i - 1].who !== a.who ? 0 : A[a.do].impact), end: st + a.at + dur(a, i) })); let last = null;
    const inst = { id: 'portrait', el, start: st, end: cues[cues.length - 1].end, cues, remove() { root.removeEventListener('hf-seek', on); el.remove(); }, seek(G) {
      const t = G - st; if (t < 0 || G >= stop) { svg.style.visibility = 'hidden'; last = null; return inst; } svg.style.visibility = '';
      let i = 0; while (i < list.length - 1 && t >= list[i + 1].at - 1e-6) i++; const a = list[i], pv = list[i - 1], tau = max(0, t - a.at), cut = pv && pv.who !== a.who; boil = floor(t * 6 + .001) % 3;
      if (last !== a.who) { for (const n in F) F[n].show(n === a.who); bg.setAttribute('fill', opt.bg === false ? 'none' : typeof opt.bg === 'string' ? opt.bg : W[a.who].bg); last = a.who; }
      let P = poseOf(a.who, a.do, tau); if (!cut && tau < .3) P = lerp(pv ? poseOf(a.who, pv.do, pv.at > t ? 0 : t - pv.at) : BASE, P, back(tau / .3)); if (cut && tau < .16) P.zoom *= 1 + .035 * (1 - tau / .16);
      const tk = typeof opt.talk === 'function' ? cl(opt.talk(G)) : opt.talk ? (opt.talk.some(([p, q]) => G >= p && G < q) ? babble(t) : null) : P.talk ? babble(t) : null;
      F[a.who].draw(P, t, tk); return inst; } };
    const on = e => inst.seek(e.detail.time); root.addEventListener('hf-seek', on); return inst.seek(st);
  }
  const FAM = { 'حالات': 'rest stand talk think', 'مشاعر': 'happy laugh sad angry shocked nervous tired', 'مواقف': 'side-eye suspicious smug yes no wave point-up' };
  const ready = Promise.all(Object.values(URL_).map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); }));
  root.Portraits = { mount, ready, people: Object.fromEntries(Object.entries(W).map(([k, v]) => [k, { ar: v.ar, bg: v.bg, rest: v.rest }])), meta: () => Object.entries(FAM).flatMap(([fam, v]) => v.split(' ').map(i => { const { pose, ...m } = A[i]; return { ...m, fam }; })), version: '0.1.0' };
})(window);
