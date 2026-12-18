/*! ريل الـADHD: 3 أشكال للبداية (8 ثواني) لتختار روان واحد. window.LOOK = 1 | 2 | 3 قبل هالملف.
 *  1 إشعارات: المخ متل موبايل عم تنهال عليه إشعارات، وبالآخر بيوقعوا.
 *  2 سبورة: راس مرسوم بالقلم، أفكار مكتوبة حواليه بأسهم، وبالآخر بتنشطب.
 *  3 بلوبة: شخصية طرية والأفكار فقاعات بتلف حوالين راسها، وبالآخر بتطير.
 *  كلشي من مكتبات الباكج: Identity, Motion, Elements, Background, Sketch, runtime.js (ساعة وأصوات).
 */
(function (root) {
  'use strict';
  const N = root.LOOK || 1;
  const HOOK = 'Claude Duet هو أعظم اختراع طلع للي عندو *ADHD*';
  const L1 = 'لأنو مخ الـADHD ما *بيسكّر،*';
  const L2 = 'كل دقيقة في فكرة *جديدة،* وكل فكرة *بتضيع*';
  const IDEAS = ['ردّي على ريم', 'فكرة ريل جديدة!', 'موعد الدكتور؟', 'اشتري حليب', 'كمّلي الباكج', 'شو اسم الفيلم؟', 'اتصلي بماما', 'فكرة تانية!', 'الفاتورة!'];
  const LOOKS = {
    1: { identity: { palette: 'ocean', font: 'alexandria', caption: 'ibm-plex-sans-arabic' }, bg: 'dot-wave', word: 'rise-in', key: 'pop-in' },
    2: { identity: { palette: 'newspaper', font: 'playpen-sans-arabic', caption: 'playpen-sans-arabic' }, bg: 'notebook-grid', word: 'rise-in', key: 'drop-in' },
    3: { identity: { palette: 'y2k', font: 'baloo-bhaijaan-2', caption: 'baloo-bhaijaan-2' }, bg: 'glass-drops', word: 'pop-in', key: 'zoom-in-from-dot' }
  };
  const K = LOOKS[N];
  const T_HOOK = .3, T_L1 = 3.9, T_L2 = 5.3, LOST = 7.35, DUR = 8.8;
  root.TEMPLATE = { id: 'adhd-look-' + N, name: 'ريل الـADHD: شكل ' + N, duration: DUR, identity: K.identity };

  /* the script's words: *x* is a key word; English words in a row stay together (right-to-left order) */
  const words = say => { const out = []; String(say).replace(/\*([^*]+)\*|(\S+)/g, (m, k, w) => { (k || w).split(/\s+/).forEach(x => out.push({ w: x, key: !!k })); return m; });
    return out.reduce((a, w) => { const p = a[a.length - 1]; if (p && p.key === w.key && /[A-Za-z0-9]$/.test(p.w) && /^[A-Za-z]/.test(w.w)) p.w += ' ' + w.w; else a.push(w); return a; }, []); };

  const css = document.createElement('style');
  css.textContent = `
.capl{position:absolute;left:70px;right:70px;display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:.1em .28em;direction:rtl;text-align:center;line-height:1.15;z-index:5}
.capl .w{display:inline-block;font-family:var(--m-caption-font),sans-serif;font-weight:700;color:var(--m-ink)}
.capl .k{display:inline-block;color:var(--m-accent);font-weight:800}
.hook{top:560px;font-size:92px}.hook .k{font-size:170px}
.top{top:190px;font-size:74px}.top .k{font-size:96px}
.idea{position:absolute;z-index:4}
.L1 .idea{width:430px}
.L2 .idea{font-family:var(--m-caption-font),sans-serif;font-weight:700;font-size:52px;color:var(--m-ink);white-space:nowrap}
.L3 .idea{width:380px}
#fig{position:absolute;left:330px;top:1010px;width:420px;z-index:3;transform-origin:50% 100%}
.L1 .hook .first{display:inline-block;padding:.05em .45em .12em;border-radius:999px;background:var(--m-accent);color:var(--m-on)}
`;
  document.head.append(css);

  TV2.boot((me) => {
    const stage = document.getElementById('stage'), units = [], marks = [];
    stage.classList.add('L' + N);
    const bg = document.createElement('div'); bg.className = 'layer'; stage.append(bg);
    Background.drive([Background.mount(bg, K.bg, me.background)]);
    const scene = (a, b) => { const s = document.createElement('div'); s.className = 'scene'; stage.append(s); TV2.onTime(t => { s.style.display = t >= a && t < b ? '' : 'none'; }); return s; };

    /* one sentence, word by word, from time t; returns the spans and the time it ends */
    const say = (host, cls, text, t, step = .3) => {
      const box = document.createElement('div'); box.className = 'capl ' + cls; host.append(box);
      const spans = words(text).map((w, i) => {
        const sp = document.createElement('span'); sp.className = w.key ? 'k' : 'w'; if (i === 0) sp.classList.add('first'); box.append(sp);
        units.push(TV2.cue(Motion.mount(sp, w.key ? K.key : K.word, { text: w.w, start: t }), w.w, { weight: w.key ? 'big' : 'small' }));
        t += step + (w.key ? .2 : 0) + Math.min(.15, Array.from(w.w).length * .015); return sp;
      });
      return { box, spans, end: t };
    };

    /* ── the hook ── */
    const s1 = scene(0, T_L1 - .1);
    const h = say(s1, 'hook', HOOK, T_HOOK, .28);
    const keyWord = h.spans[h.spans.length - 1];
    if (N === 1) { const pill = h.spans[0]; TV2.onTime(t => { const k = Math.min(1, Math.max(0, (t - T_HOOK) / .25)); pill.style.background = `color-mix(in srgb, var(--m-accent) ${k * 100}%, transparent)`; }); }
    if (N === 2) marks.push({ host: s1, kind: 'circle', el: keyWord, at: h.end + .1 }, { host: s1, kind: 'underline', el: h.spans[0], at: h.end + .45 });

    /* ── the noisy head ── */
    const s2 = scene(T_L1 - .1, 1e9);
    const top1 = say(s2, 'top', L1, T_L1, .26);
    TV2.onTime(t => { top1.box.style.display = t < T_L2 - .05 ? '' : 'none'; });
    const top2 = say(s2, 'top', L2, T_L2, .2);
    TV2.onTime(t => { top2.box.style.display = t >= T_L2 - .05 ? '' : 'none'; });

    /* ideas arrive faster and faster */
    const times = IDEAS.map((_, i) => T_L1 + .35 + 3.0 * (1 - Math.pow(1 - i / IDEAS.length, 1.6)));
    const rnd = (i, k) => { const x = Math.sin((i + 1) * 12.9898 * k) * 43758.5453; return x - Math.floor(x); };
    const ideas = IDEAS.map((txt, i) => {
      const d = document.createElement('div'); d.className = 'idea'; s2.append(d);
      let x, y, r = (rnd(i, 3) - .5) * 26;
      if (N === 3) { x = 0; y = 0; }
      else { x = (i % 2 ? 50 : (N === 1 ? 560 : 640)) + (rnd(i, 1) - .3) * 120; y = 560 + Math.floor(i / 2) * 260 + rnd(i, 2) * 60; }
      Object.assign(d.style, { left: x + 'px', top: y + 'px', transform: `rotate(${r}deg)` });
      if (N === 2) { r = (rnd(i, 3) - .5) * 10; Object.assign(d.style, i % 2 ? { left: 30 + rnd(i, 1) * 30 + 'px' } : { left: 'auto', right: 30 + rnd(i, 1) * 30 + 'px' }, { transform: `rotate(${r}deg)` }); }
      if (N === 1) TV2.cue(Elements.mount(d, 'ui-notice', { start: times[i], text: txt, text2: 'هلق' }), 'إشعار: ' + txt, { sound: 21, strength: 'soft', why: 'إشعار نازل من فوق' });
      if (N === 3) TV2.cue(Elements.mount(d, 'ui-message', { start: times[i], text: txt, side: i % 2 ? 'left' : 'right' }), 'فكرة: ' + txt, { sound: 90, strength: 'soft', why: 'فقاعة بتنفتح' });
      if (N === 2) { const sp = document.createElement('span'); d.append(sp); units.push(TV2.cue(Motion.mount(sp, 'pop-in', { text: txt, start: times[i] }), txt, { weight: 'small' })); }
      return { d, x, y, r, i };
    });

    /* look 3: the blob sits in the middle and the ideas go round her head */
    let fig = null;
    if (N === 3) {
      fig = document.createElement('img'); fig.id = 'fig'; fig.alt = ''; s2.append(fig);
      const src = m => '../../characters-blob/static/' + m + '.svg';
      [src('06-shocked'), src('05-sad'), src('04-think')].forEach(u => { const im = new Image(); im.src = u; });
      TV2.onTime(t => {
        const m = t < T_L2 ? '04-think' : t < LOST ? '06-shocked' : '05-sad';
        const u = src(m); if (!fig.src.endsWith(m + '.svg')) fig.src = u;
        const k = Math.min(1, Math.max(0, (t - T_L1) / .35)), e = 1 - Math.pow(1 - k, 3);
        fig.style.opacity = k; fig.style.transform = `scale(${.9 + .1 * e}) translateY(${(1 - e) * 20}px)` + (t > T_L2 && t < LOST ? ` rotate(${Math.sin(t * 22) * 2}deg)` : '');
      });
      TV2.cues.push({ motion: 'character', start: T_L1, impact: T_L1 + .15, end: T_L1 + .4, label: 'البلوبة بتطلع', sound: 89, strength: 'soft', why: 'الشخصية بتبين' });
    }
    if (N === 3) TV2.onTime(t => ideas.forEach(o => {
      const a = o.i / IDEAS.length * Math.PI * 2 + (t - T_L1) * (0.6 + Math.max(0, t - T_L2) * .35), R = 330 + (o.i % 3) * 40;
      const lost = Math.max(0, t - LOST - o.i * .05), fly = lost * lost * 900;
      const x = 540 + Math.cos(a) * (R + fly) - 190, y = 1180 + Math.sin(a) * (R * .75 + fly) - 60;
      Object.assign(o.d.style, { left: x + 'px', top: y + 'px', opacity: Math.max(0, 1 - lost * 1.4) });
    }));
    /* look 2: a pen arrow from the head to each idea, and at the end every idea gets struck out */
    if (N === 2) marks.push({ host: s2, kind: 'circle', rect: { x: 450, y: 1040, w: 180, h: 230 }, at: T_L1 + .1 });
    if (N === 2) ideas.forEach(o => {
      marks.push({ host: s2, kind: 'arrow', from: [540, 1160], el: o.d, at: times[o.i] - .05 });
      marks.push({ host: s2, kind: 'strike', el: o.d, at: LOST + o.i * .08 });
    });
    /* look 1: at the end the notices fall off the screen */
    if (N === 1) TV2.onTime(t => ideas.forEach(o => {
      const lost = Math.max(0, t - LOST - o.i * .06);
      o.d.style.transform = `translateY(${lost * lost * 2600}px) rotate(${o.r + lost * (o.i % 2 ? 60 : -60)}deg)`;
      o.d.style.opacity = Math.max(0, 1 - lost * 1.2);
    }));
    if (N !== 2) TV2.cues.push({ motion: 'fall', start: LOST, impact: LOST + .1, end: LOST + .6, label: 'الأفكار بتضيع', sound: 28, strength: 'mid', why: 'الأفكار بتروح وبتختفي' });

    Motion.drive(units);
    /* hand-drawn marks once the words are laid out (measured where they rest) */
    const ghost = el => { let x = 0, y = 0, n = el; while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      const g = document.createElement('div'); g.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${el.offsetWidth}px;height:${el.offsetHeight}px;visibility:hidden;pointer-events:none`; stage.append(g); return g; };
    if (marks.length) Sketch.drive(marks.map((m, i) => {
      const o = { start: m.at, color: me.palette.accent, fill: me.palette.soft, seed: 7 + i };
      if (m.kind === 'arrow') {
        const g = ghost(m.el), gx = parseFloat(g.style.left), gy = parseFloat(g.style.top), gw = parseFloat(g.style.width), gh = parseFloat(g.style.height);
        const to = [gx + gw / 2 < 540 ? gx + gw + 18 : gx - 18, gy + gh / 2], dx = to[0] - m.from[0], dy = to[1] - m.from[1], l = Math.hypot(dx, dy);
        Object.assign(o, { from: [m.from[0] + dx / l * 135, m.from[1] + dy / l * 135], to, dur: .35 });
      }
      else if (m.rect) o.rect = m.rect;
      else o.target = ghost(m.el);
      TV2.cues.push({ motion: m.kind, start: m.at, impact: m.at + .1, end: m.at + .4, label: 'قلم', sound: 68, strength: 'soft', why: 'قلم عم يرسم' });
      return Sketch.mount(m.host, m.kind, o);
    }));
  });
})(window);
