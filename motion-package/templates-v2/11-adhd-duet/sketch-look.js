/*! ريل الـADHD، شكل «رسم بخط الإيد» (على روح الريلز يلي بعتتهن روان 2026-12-19):
 *  ورق كريمي بنقط خفيفة، شخص مرسوم بالقلم، أفكار مرسومة صغيرة بتطلع حوالين راسه، كلام قليل فوق عاليمين
 *  بينكتب، وكلمة وحدة بلون دهبي مع خطين بخط الإيد. فراغ كتير وحركة هادية.
 *  أدوات الباكج: Rough.js (sketch/vendor)، Identity (الخط)، runtime.js (الساعة والأصوات).
 */
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const INK = '#1f2a44', GOLD = '#b8892b', RED = '#c4473b', GREEN = '#5f8a6a', BLUE = '#3f6f9f', PAPER = '#f4efe6';
  const T = { hook: .3, l1: 3.9, l2: 5.6, lost: 7.6, dur: 9.4 };
  root.TEMPLATE = { id: 'adhd-sketch', name: 'ريل الـADHD: رسم بخط الإيد', duration: T.dur, identity: { palette: { bg: PAPER, accent: GOLD }, font: 'ibm-plex-sans-arabic', caption: 'ibm-plex-sans-arabic' } };
  const clamp = x => Math.min(1, Math.max(0, x)), ease = u => 1 - Math.pow(1 - u, 2.2);

  const css = document.createElement('style');
  css.textContent = `
#stage{background:${PAPER} !important}
#dots{position:absolute;inset:0;background-image:radial-gradient(rgba(31,42,68,.13) 1.6px,transparent 1.9px);background-size:34px 34px}
.cap{position:absolute;right:90px;left:90px;top:250px;direction:rtl;text-align:right;font-family:'ibm-plex-sans-arabic',sans-serif;font-weight:700;color:${INK};font-size:66px;line-height:1.35;z-index:5}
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
    const draws = [];   /* every pen stroke: drawn from its start over its dur, shown until its end */

    /* a group of rough shapes that the pen draws in order, from start, over dur */
    function pen(shapes, { start, dur = .5, end = 1e9, color = INK, width = 5, rough: r = 1.1, seed = 3, group = null }) {
      const g = document.createElementNS(NS, 'g'); (group || svg).append(g);
      const paths = [];
      shapes(gen, { stroke: color, strokeWidth: width, roughness: r, seed, bowing: 1.1 }).forEach(d => rc.draw(d).querySelectorAll('path').forEach(p => { p.setAttribute('stroke-linecap', 'round'); p.setAttribute('pathLength', '1'); g.append(p); paths.push(p); }));
      draws.push({ g, paths, start, dur, end });
      return g;
    }
    TV2.onTime(t => draws.forEach(d => {
      d.g.style.display = t >= d.start && t < d.end ? '' : 'none';
      const u = ease(clamp((t - d.start) / d.dur)) * d.paths.length;
      d.paths.forEach((p, i) => { const k = clamp(u - i); p.style.strokeDasharray = k >= 1 ? 'none' : `${k.toFixed(4)} 2`; });
    }));

    /* ── the person: ground, body, then the face ── */
    const cx = 540, hy = 1010;
    pen(g => [g.line(150, 1500, 930, 1500)], { start: T.hook, dur: .5, width: 4, rough: .8 });
    TV2.cues.push({ motion: 'draw', start: T.hook, impact: T.hook + .1, end: T.hook + 1.1, label: 'القلم عم يرسم الشخص', sound: 67, strength: 'soft', why: 'قلم رصاص عالورق' });
    const body = document.createElementNS(NS, 'g'); svg.append(body);
    pen(g => [g.circle(cx, hy, 150), g.line(cx, hy + 75, cx, 1300), g.line(cx, 1300, cx - 62, 1497), g.line(cx, 1300, cx + 62, 1497)], { start: T.hook + .25, dur: .9, group: body, seed: 5 });
    /* arms: relaxed until the noise starts, then both hands on the head */
    pen(g => [g.line(cx, 1150, cx - 85, 1265), g.line(cx, 1150, cx + 85, 1265)], { start: T.hook + .9, dur: .3, end: T.l2, group: body });
    pen(g => [g.line(cx, 1150, cx - 95, 1050), g.line(cx - 95, 1050, cx - 70, 965), g.line(cx, 1150, cx + 95, 1050), g.line(cx + 95, 1050, cx + 70, 965)], { start: T.l2, dur: .25, group: body, seed: 8 });
    /* face: calm, then lost */
    pen(g => [g.circle(cx - 28, hy - 8, 10, { fill: INK, fillStyle: 'solid' }), g.circle(cx + 28, hy - 8, 10, { fill: INK, fillStyle: 'solid' }), g.line(cx - 22, hy + 35, cx + 22, hy + 35)], { start: T.hook + 1.1, dur: .3, end: T.l2, group: body });
    pen(g => [g.line(cx - 40, hy - 18, cx - 16, hy + 2), g.line(cx - 40, hy + 2, cx - 16, hy - 18), g.line(cx + 16, hy - 18, cx + 40, hy + 2), g.line(cx + 16, hy + 2, cx + 40, hy - 18),
      g.curve([[cx - 26, hy + 40], [cx - 12, hy + 30], [cx, hy + 42], [cx + 12, hy + 30], [cx + 26, hy + 40]])], { start: T.l2, dur: .3, group: body, color: INK, seed: 9 });

    /* ── the little drawings of thoughts around the head, faster and faster ── */
    const things = [
      { at: 0, x: 300, y: 760, c: GOLD, d: (g, s, x, y) => [g.circle(x, y, 70, s), g.line(x - 16, y + 42, x + 16, y + 42, s), g.line(x - 12, y + 56, x + 12, y + 56, s), g.line(x, y - 12, x, y + 14, s)] },                 /* lightbulb */
      { at: .45, x: 780, y: 740, c: BLUE, d: (g, s, x, y) => [g.rectangle(x - 32, y - 55, 64, 110, s), g.line(x - 10, y + 40, x + 10, y + 40, s)] },                                                                   /* phone */
      { at: .85, x: 190, y: 1010, c: RED, d: (g, s, x, y) => [g.circle(x, y, 84, s), g.line(x, y, x, y - 28, s), g.line(x, y, x + 22, y + 10, s)] },                                                                      /* clock */
      { at: 1.15, x: 890, y: 980, c: GREEN, d: (g, s, x, y) => [g.rectangle(x - 46, y - 32, 92, 64, s), g.line(x - 46, y - 32, x, y + 6, s), g.line(x, y + 6, x + 46, y - 32, s)] },                                     /* mail */
      { at: 1.4, x: 420, y: 650, c: RED, d: (g, s, x, y) => [g.curve([[x - 22, y - 20], [x - 10, y - 42], [x + 14, y - 40], [x + 22, y - 18], [x + 4, y + 4], [x, y + 20]], s), g.circle(x, y + 44, 8, { ...s, fill: s.stroke, fillStyle: 'solid' })] },  /* ? */
      { at: 1.6, x: 680, y: 630, c: GOLD, d: (g, s, x, y) => [g.line(x - 34, y + 30, x + 34, y - 30, s), g.line(x + 34, y - 30, x + 44, y - 22, s), g.line(x - 34, y + 30, x - 44, y + 38, s)] },                         /* pencil */
      { at: 1.78, x: 230, y: 1250, c: BLUE, d: (g, s, x, y) => [g.line(x - 40, y - 30, x - 26, y - 30, s), g.line(x - 26, y - 30, x - 14, y + 18, s), g.line(x - 14, y + 18, x + 38, y + 18, s), g.line(x + 38, y + 18, x + 46, y - 14, s), g.line(x + 46, y - 14, x - 20, y - 14, s), g.circle(x - 6, y + 36, 14, s), g.circle(x + 30, y + 36, 14, s)] },  /* cart */
      { at: 1.93, x: 850, y: 1230, c: RED, d: (g, s, x, y) => [g.curve([[x, y + 30], [x - 40, y - 4], [x - 26, y - 34], [x, y - 14], [x + 26, y - 34], [x + 40, y - 4], [x, y + 30]], s)] },                             /* heart */
      { at: 2.05, x: 560, y: 800, c: INK, d: (g, s, x, y) => [g.curve([[x - 60, y], [x - 30, y - 30], [x, y + 10], [x + 30, y - 30], [x + 60, y], [x + 20, y + 20], [x - 20, y - 10], [x - 50, y + 10]], s)] }       /* scribble */
    ];
    const T0 = T.l1 + .25, held = [];
    things.forEach((o, i) => {
      const at = T0 + o.at * 1.55, g = pen((gen, s) => o.d(gen, { ...s, stroke: o.c }, o.x, o.y), { start: at, dur: .28, color: o.c, width: 5, seed: 20 + i });
      held.push({ g, o, i });
      TV2.cues.push({ motion: 'doodle', start: at, impact: at + .08, end: at + .3, label: 'فكرة مرسومة', sound: 4, strength: 'soft', why: 'فكرة صغيرة بتطلع' });
    });
    /* «وكل فكرة بتضيع»: the drawings drift down and fade, one after another */
    TV2.onTime(t => held.forEach(h => {
      const k = clamp((t - T.lost - h.i * .07) / .9), e = k * k;
      h.g.setAttribute('transform', `translate(${(h.o.x < 540 ? -1 : 1) * 60 * e} ${420 * e}) rotate(${(h.i % 2 ? 1 : -1) * 25 * e} ${h.o.x} ${h.o.y})`);
      h.g.style.opacity = String(1 - k);
    }));
    TV2.cues.push({ motion: 'fall', start: T.lost, impact: T.lost + .15, end: T.lost + .9, label: 'الأفكار بتضيع', sound: 28, strength: 'soft', why: 'الأفكار بتروح' });

    /* ── the words: few, top right, typed in from the right; one gold word with two hand lines ── */
    const lines = [
      { at: T.hook, end: T.l1 - .15, html: ['<span class="k">Claude Duet</span> هو أعظم اختراع', 'طلع للي عندو <span class="k" data-mark>ADHD</span>'] },
      { at: T.l1, end: T.l2 - .1, html: ['لأنو مخ الـADHD', 'ما <span class="k" data-mark>بيسكّر</span>'] },
      { at: T.l2, end: T.dur + 1, html: ['كل دقيقة في فكرة جديدة،', 'وكل فكرة <span class="k" data-mark>بتضيع</span>'] }
    ];
    const marks = [];
    lines.forEach((L, li) => {
      const cap = document.createElement('div'); cap.className = 'cap'; stage.append(cap);
      TV2.onTime(t => { cap.style.display = t >= L.at && t < L.end ? '' : 'none'; });
      L.html.forEach((h, j) => {
        const ln = document.createElement('span'); ln.className = 'ln'; ln.innerHTML = h; cap.append(ln);
        const s = L.at + j * .75, d = .6 + ln.textContent.length * .012;
        TV2.onTime(t => { const k = clamp((t - s) / d); ln.style.clipPath = `inset(-20% 0 -20% ${(100 - k * 100).toFixed(1)}%)`; });
        TV2.cues.push({ motion: 'type-in', start: s, impact: s + .05, end: s + d, label: 'كتابة: ' + ln.textContent, sound: 9, strength: 'soft', len: d, why: 'كلام عم ينكتب' });
        const k = ln.querySelector('[data-mark]'); if (k) marks.push({ el: k, at: s + d + .1, until: L.end });
      });
    });
    /* two hand-drawn lines under the gold word (measured where it rests) */
    marks.forEach((m, i) => {
      let x = 0, y = 0, n = m.el; while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      const w = m.el.offsetWidth, h = m.el.offsetHeight;
      pen(g => [g.line(x + w + 6, y + h - 4, x - 6, y + h - 2), g.line(x + w - 30, y + h + 12, x + 20, y + h + 14)], { start: m.at, dur: .45, end: m.until, color: GOLD, width: 5, rough: .9, seed: 40 + i });
      TV2.cues.push({ motion: 'underline', start: m.at, impact: m.at + .1, end: m.at + .45, label: 'خطين تحت الكلمة', sound: 68, strength: 'soft', why: 'قلم بيخط تحت الكلمة' });
    });
  });
})(window);
