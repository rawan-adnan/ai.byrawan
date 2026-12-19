/*! ريل الـADHD، تجربة «شخصية حيّة» (5 ثواني). الشخص مش رسمات بتتبدل: عنده مفاصل (كتف، كوع، إيد، ورك، ركبة،
 *  رقبة، راس) وكل وحدة بتتحرك بنعومة من وضعية لوضعية. الإيدين بتنحسب بـIK (الإيد بتروح لهدف والكوع بيلحقها)،
 *  وفي تنفّس ورمشة ونظرة بتلحق كل فكرة، ولفّة الراس بتتجاوز شوي وبترجع (overshoot) متل الحركة الحقيقية.
 *  الخطوط بترجف 8 مرات بالثانية (boil) متل الرسم باليد المتحرك. أدوات الباكج: Rough.js، Identity، runtime.js.
 */
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#1f2a44', GOLD = '#b8892b', RED = '#c4473b', GREEN = '#5f8a6a', BLUE = '#3f6f9f', PAPER = '#f4efe6';
  const DUR = 5.4;
  root.TEMPLATE = { id: 'adhd-alive', name: 'ريل الـADHD: شخصية حيّة', duration: DUR, identity: { palette: { bg: PAPER, accent: GOLD }, font: 'ibm-plex-sans-arabic', caption: 'ibm-plex-sans-arabic' } };

  /* ── easing and keyframes ── */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const io = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;              /* smooth in and out */
  const back = u => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };  /* goes past, comes back */
  const out = u => 1 - Math.pow(1 - u, 3);
  /* keys: [[time, value, ease, dur]] — at each key the value moves from the previous one over dur */
  function track(keys) {
    return t => {
      let v = keys[0][1];
      for (let i = 1; i < keys.length; i++) {
        const [at, to, e = io, d = .35] = keys[i];
        if (t < at) break;
        const u = clamp((t - at) / d); v = v + (to - v) * (e === 'back' ? back(u) : e === 'out' ? out(u) : io(u));
        if (u < 1) return v;
      }
      return v;
    };
  }
  const lerpPt = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

  /* ── the acting, second by second ── */
  const POP = [.55, 1.15, 1.65, 2.0, 2.25, 2.45, 2.62, 2.78];     /* each thought appears */
  const OVER = 3.05, LOST = 3.9;                                  /* hands to the head; the thoughts go */
  const IDEAS = [
    { x: 285, y: 720, c: GOLD, gx: -1, gy: -1 },   /* bulb */
    { x: 805, y: 780, c: BLUE, gx: 1, gy: -.6 },   /* phone */
    { x: 195, y: 1080, c: RED, gx: -1, gy: .2 },   /* clock */
    { x: 880, y: 1080, c: GREEN, gx: 1, gy: .2 },  /* mail */
    { x: 420, y: 600, c: RED, gx: -.5, gy: -1 },   /* ? */
    { x: 250, y: 1330, c: BLUE, gx: -1, gy: .8 },  /* cart */
    { x: 840, y: 1340, c: RED, gx: 1, gy: .8 },    /* heart */
    { x: 680, y: 610, c: INK, gx: .5, gy: -1 }     /* scribble */
  ];
  const gazeKeys = (axis) => { const k = [[0, 0]]; POP.forEach((p, i) => k.push([p + .04, IDEAS[i][axis], 'back', p > 2 ? .14 : .22])); k.push([OVER, axis === 'gx' ? 0 : .3, io, .3], [LOST + .2, axis === 'gx' ? 0 : 1, io, .6]); return k; };
  const gazeX = track(gazeKeys('gx')), gazeY = track(gazeKeys('gy'));
  /* how stressed: 0 calm, 1 overwhelmed, 2 lost/sad */
  const mood = track([[0, 0], [2.0, .5, io, .6], [OVER, 1, io, .3], [LOST + .3, 2, io, .5]]);
  /* hip height: breathing, a small dip each time a thought lands, knees bend when overwhelmed, a sigh at the end */
  const hipK = track([[0, 0], [OVER, 22, 'back', .35], [LOST + .3, -10, io, .4], [LOST + .8, 16, io, .6]]);
  /* hands: [x, y] targets */
  const L0 = [438, 1335], R0 = [642, 1335], LH = [470, 985], RH = [610, 985], LS = [452, 1370], RS = [628, 1370];
  const reachR = track([[0, 0], [1.12, 1, 'back', .3], [1.6, 0, io, .35]]);   /* right hand reaches for the phone */
  const handsUp = track([[0, 0], [OVER, 1, 'back', .42], [LOST + .35, 0, io, .7]]);
  const handsDown = track([[0, 0], [LOST + .35, 1, io, .7]]);
  const blink = t => [.35, 1.9, 2.9].some(b => t > b && t < b + .12) ? 1 : 0;

  const css = document.createElement('style');
  css.textContent = `
#stage{background:${PAPER} !important}
#dots{position:absolute;inset:0;background-image:radial-gradient(rgba(31,42,68,.2) 2px,transparent 2.4px);background-size:34px 34px}
.cap{position:absolute;right:90px;left:90px;top:250px;direction:rtl;text-align:right;font-family:'ibm-plex-sans-arabic',sans-serif;font-weight:700;color:${INK};font-size:68px;line-height:1.35;z-index:5}
.cap .k{color:${GOLD}}
.cap .ln{display:block;white-space:nowrap}
#art{position:absolute;inset:0;width:1080px;height:1920px;overflow:visible;z-index:3}
`;
  document.head.append(css);

  TV2.boot(() => {
    const stage = document.getElementById('stage');
    const dots = document.createElement('div'); dots.id = 'dots'; stage.append(dots);
    const svg = document.createElementNS(NS, 'svg'); svg.id = 'art'; svg.setAttribute('viewBox', '0 0 1080 1920'); stage.append(svg);
    const rc = rough.svg(svg), gen = rc.generator;
    const layer = () => { const g = document.createElementNS(NS, 'g'); svg.append(g); return g; };
    const gGround = layer(), gIdeas = layer(), gBody = layer(), gMarks = layer();
    /* draw rough shapes into a group, replacing what it had; boil = a new wobble 8 times a second */
    const paint = (g, list) => { g.textContent = ''; list.forEach(d => rc.draw(d).querySelectorAll('path').forEach(p => { p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); g.append(p); })); };
    const st = (t, k, o = {}) => ({ stroke: INK, strokeWidth: 9, roughness: 1, bowing: .8, seed: 1 + Math.floor(t * 8) * 13 + k, ...o });

    /* two-bone reach: from the joint to the target, the middle joint bends outward */
    function ik(S, T, a, b, dir) {
      /* two answers exist; keep the one whose middle joint points away from the body (dir -1 left, +1 right) */
      let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy); d = clamp(d, 1, a + b - 1);
      const base = Math.atan2(dy, dx), off = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
      const p1 = [S[0] + a * Math.cos(base + off), S[1] + a * Math.sin(base + off)], p2 = [S[0] + a * Math.cos(base - off), S[1] + a * Math.sin(base - off)];
      return (p1[0] - S[0]) * dir >= (p2[0] - S[0]) * dir ? p1 : p2;
    }

    function drawAll(t) {
      /* ground */
      paint(gGround, [gen.line(150, 1522, 930, 1522, st(t, 1, { strokeWidth: 6, roughness: .7 }))]);

      /* ── body ── */
      const m = mood(t), breath = Math.sin(t * Math.PI * 2 * .55) * (m > 1.5 ? 2 : 5);
      const lands = POP.reduce((s, p) => s + (t > p && t < p + .3 ? Math.sin((t - p) / .3 * Math.PI) * 6 : 0), 0);
      const hip = [540 + Math.sin(t * 1.3) * 3, 1318 + hipK(t) + lands - breath * .4];
      const gx = gazeX(t), gy = gazeY(t), lean = gx * 14 * (m < 1 ? 1 : .3);
      const neck = [hip[0] + lean, hip[1] - 228 - breath + (m > 1.5 ? 14 * (m - 1.5) * 2 : 0)];
      const tilt = gx * .12 + (m > 1.5 ? .12 : 0) + (m > .9 && m < 1.6 ? Math.sin(t * 34) * .05 : 0);   /* shakes a little when overwhelmed */
      const head = [neck[0] + Math.sin(tilt) * 85 + gx * 10, neck[1] - Math.cos(tilt) * 85 + (m > 1.5 ? 12 : 0) + gy * 4];
      const shL = [neck[0] - 8, neck[1] + 34], shR = [neck[0] + 8, neck[1] + 34];
      /* hands: idle sway, the reach, up to the head, then hanging */
      const sway = Math.sin(t * 2.1) * 6;
      let lh = [L0[0] + lean * .6, L0[1] + sway + hipK(t) * .6], rh = [R0[0] + lean * .6, R0[1] - sway + hipK(t) * .6];
      rh = lerpPt(rh, [745, 1120], reachR(t));
      const up = handsUp(t), down = handsDown(t);
      const hx = Math.sin(t * 30) * 4 * (m > .9 && m < 1.6 ? 1 : 0);                           /* fingers rub the head */
      lh = lerpPt(lh, [LH[0] + (head[0] - 540) + hx, LH[1] + (head[1] - 1005)], up);
      rh = lerpPt(rh, [RH[0] + (head[0] - 540) - hx, RH[1] + (head[1] - 1005)], up);
      lh = lerpPt(lh, [LS[0] + lean, LS[1] + hipK(t) * .5], down * (1 - up));
      rh = lerpPt(rh, [RS[0] + lean, RS[1] + hipK(t) * .5], down * (1 - up));
      const le = ik(shL, lh, 125, 125, -1), re = ik(shR, rh, 125, 125, 1);
      /* legs: feet stay on the ground, knees bend outward when the hip drops */
      const fl = [482, 1518], fr = [598, 1518], hl = [hip[0] - 14, hip[1]], hr = [hip[0] + 14, hip[1]];
      const kl = ik(hl, fl, 112, 112, -1), kr = ik(hr, fr, 112, 112, 1);
      const B = [], s = k => st(t, k);
      B.push(gen.linearPath([hl, kl, fl], s(2)), gen.linearPath([hr, kr, fr], s(3)));
      B.push(gen.curve([hip, [(hip[0] + neck[0]) / 2 - lean * .3, (hip[1] + neck[1]) / 2], neck], s(4)));
      B.push(gen.linearPath([shL, le, lh], s(5)), gen.linearPath([shR, re, rh], s(6)));
      B.push(gen.circle(head[0], head[1], 150, s(7, { fill: PAPER, fillStyle: 'solid' })));
      /* face: eyes follow the gaze, blink, squeeze shut when overwhelmed; mouth calm → wobbly → sad */
      const ex = gx * 14, ey = gy * 10 + (m > 1.5 ? 8 : 0), E = [[head[0] - 26 + ex, head[1] - 10 + ey], [head[0] + 26 + ex, head[1] - 10 + ey]];
      const shut = clamp(m * 2 - 1.2) * (m < 1.6 ? 1 : 0);
      E.forEach(([x, y], i) => {
        if (blink(t) || shut > .5) B.push(gen.line(x - 11, y + (shut > .5 ? (i ? -6 : 6) : 0), x + 11, y - (shut > .5 ? (i ? -6 : 6) : 0), s(8 + i, { strokeWidth: 7 })));
        else B.push(gen.circle(x, y, 17, s(8 + i, { fill: INK, fillStyle: 'solid', strokeWidth: 3 })));
      });
      const my = head[1] + 38 + ey * .5, mx = head[0] + ex * .6;
      if (m < .9) B.push(gen.curve([[mx - 22, my - 2], [mx, my + 8 - m * 6], [mx + 22, my - 2]], s(10, { strokeWidth: 7 })));
      else if (m < 1.6) B.push(gen.curve([[mx - 26, my], [mx - 13, my - 9], [mx, my + 2], [mx + 13, my - 9], [mx + 26, my]], s(10, { strokeWidth: 7 })));
      else B.push(gen.curve([[mx - 22, my + 8], [mx, my - 6], [mx + 22, my + 8]], s(10, { strokeWidth: 7 })));
      /* sweat drop and stress lines when overwhelmed */
      if (m > .9 && m < 1.7) { const k = clamp((m - .9) * 3); B.push(gen.line(head[0] + 100, head[1] - 70, head[0] + 125, head[1] - 95, s(11, { strokeWidth: 6, stroke: RED })), gen.line(head[0] - 100, head[1] - 70, head[0] - 125, head[1] - 95, s(12, { strokeWidth: 6, stroke: RED }))); if (k < 1) B.length -= 2; }
      paint(gBody, B);

      /* ── the thoughts: pop in past full size, float, wobble; then drift down and fade ── */
      const I = [];
      IDEAS.forEach((o, i) => {
        const p = POP[i]; if (t < p) return;
        const k = back(clamp((t - p) / .3)), fall = clamp((t - LOST - i * .06) / .85), f = fall * fall;
        if (fall >= 1) return;
        const bob = Math.sin((t - p) * 3 + i) * 8, x = o.x + (o.x < 540 ? -50 : 50) * f, y = o.y + bob + 430 * f, z = k * (1 - f * .3), so = { stroke: o.c, strokeWidth: 8 };
        const P = (a, b) => [x + a * z, y + b * z], S = n => s(20 + i * 7 + n, so);
        const shapes = [
          () => [gen.circle(x, y, 74 * z, S(0)), gen.line(...P(-16, 44), ...P(16, 44), S(1)), gen.line(...P(-12, 58), ...P(12, 58), S(2)), gen.line(...P(0, -12), ...P(0, 14), S(3))],
          () => [gen.rectangle(x - 34 * z, y - 58 * z, 68 * z, 116 * z, S(0)), gen.line(...P(-10, 42), ...P(10, 42), S(1))],
          () => [gen.circle(x, y, 88 * z, S(0)), gen.line(x, y, ...P(0, -30), S(1)), gen.line(x, y, ...P(24, 10), S(2))],
          () => [gen.rectangle(x - 48 * z, y - 34 * z, 96 * z, 68 * z, S(0)), gen.linearPath([P(-48, -34), P(0, 6), P(48, -34)], S(1))],
          () => [gen.curve([P(-22, -20), P(-10, -44), P(14, -42), P(22, -18), P(4, 4), P(0, 20)], S(0)), gen.circle(...P(0, 46), 14 * z, s(25 + i * 7, { ...so, fill: o.c, fillStyle: 'solid' }))],
          () => [gen.linearPath([P(-44, -32), P(-28, -32), P(-15, 18), P(40, 18), P(48, -14), P(-22, -14)], S(0)), gen.circle(...P(-6, 38), 16 * z, S(1)), gen.circle(...P(30, 38), 16 * z, S(2))],
          () => [gen.curve([P(0, 32), P(-42, -4), P(-28, -36), P(0, -14), P(28, -36), P(42, -4), P(0, 32)], S(0))],
          () => [gen.curve([P(-62, 0), P(-30, -32), P(0, 10), P(30, -32), P(62, 0), P(20, 22), P(-20, -10), P(-52, 12)], S(0))]
        ][i]();
        const g = document.createElementNS(NS, 'g'); g.setAttribute('opacity', (1 - fall).toFixed(3));
        g.setAttribute('transform', `rotate(${(Math.sin((t - p) * 2.3 + i) * 6 + (i % 2 ? 1 : -1) * 30 * f).toFixed(2)} ${x} ${y})`);
        shapes.forEach(d => rc.draw(d).querySelectorAll('path').forEach(pp => { pp.setAttribute('stroke-linecap', 'round'); g.append(pp); }));
        I.push(g);
      });
      gIdeas.textContent = ''; I.forEach(g => gIdeas.append(g));
    }
    TV2.onTime(drawAll);
    POP.forEach(p => TV2.cues.push({ motion: 'doodle', start: p, impact: p + .08, end: p + .3, label: 'فكرة بتطلع', sound: 4, strength: 'soft', why: 'فكرة صغيرة بتطلع' }));
    TV2.cues.push({ motion: 'hands', start: OVER, impact: OVER + .3, end: OVER + .5, label: 'الإيدين عالراس', sound: 110, strength: 'soft', why: 'حركة إيد سريعة' });
    TV2.cues.push({ motion: 'fall', start: LOST, impact: LOST + .15, end: LOST + .9, label: 'الأفكار بتضيع', sound: 28, strength: 'soft', why: 'الأفكار بتروح' });

    /* ── words: typed in from the right; the gold word gets two hand lines ── */
    const lines = [{ at: .1, end: LOST - .1, html: ['مخ الـADHD', 'ما <span class="k" data-mark>بيسكّر</span>'] }, { at: LOST, end: 99, html: ['وكل فكرة', '<span class="k" data-mark>بتضيع</span>'] }];
    const marks = [];
    lines.forEach(L => {
      const cap = document.createElement('div'); cap.className = 'cap'; stage.append(cap);
      TV2.onTime(t => { cap.style.display = t >= L.at && t < L.end ? '' : 'none'; });
      L.html.forEach((h, j) => {
        const ln = document.createElement('span'); ln.className = 'ln'; ln.innerHTML = h; cap.append(ln);
        const s0 = L.at + j * .5, d = .35 + ln.textContent.length * .02;
        TV2.onTime(t => { const k = clamp((t - s0) / d); ln.style.clipPath = `inset(-20% 0 -20% ${(100 - k * 100).toFixed(1)}%)`; });
        TV2.cues.push({ motion: 'type-in', start: s0, impact: s0 + .05, end: s0 + d, label: 'كتابة: ' + ln.textContent, sound: 9, strength: 'soft', len: d, why: 'كلام عم ينكتب' });
        const k = ln.querySelector('[data-mark]'); if (k) marks.push({ el: k, at: s0 + d + .05, until: L.end });
      });
    });
    marks.forEach((mk, i) => {
      let x = 0, y = 0, n = mk.el; while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      const w = mk.el.offsetWidth, h = mk.el.offsetHeight;
      TV2.onTime(t => {
        if (t < mk.at || t >= mk.until) { if (mk.g) mk.g.style.display = 'none'; return; }
        const u = out(clamp((t - mk.at) / .4));
        const L1 = [[x + w + 6, y + h + 6], [x + w + 6 - (w + 12) * clamp(u * 1.6), y + h + 8]], L2 = [[x + w - 30, y + h + 24], [x + w - 30 - (w - 50) * clamp(u * 1.6 - .6), y + h + 26]];
        mk.g = mk.g || (() => { const g = document.createElementNS(NS, 'g'); gMarks.append(g); return g; })(); mk.g.style.display = '';
        paint(mk.g, [gen.line(...L1[0], ...L1[1], st(t, 50 + i, { stroke: GOLD, strokeWidth: 7, roughness: .8 }))].concat(u > .4 ? [gen.line(...L2[0], ...L2[1], st(t, 60 + i, { stroke: GOLD, strokeWidth: 7, roughness: .8 }))] : []));
      });
      TV2.cues.push({ motion: 'underline', start: mk.at, impact: mk.at + .1, end: mk.at + .4, label: 'خطين تحت الكلمة', sound: 68, strength: 'soft', why: 'قلم بيخط تحت الكلمة' });
    });
  });
})(window);
