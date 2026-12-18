/*! Hand-drawn marks (رسم بخط الإيد) — Rough.js marks that draw themselves on the package's clock.
 *  Needs vendor/rough-4.6.6.js loaded first (MIT, LICENSE in vendor/).
 *
 *    const s = Sketch.mount(stage, 'circle', { target: wordEl, start: 1.2, dur: .6 });   s.seek(t)
 *    Sketch.drive([s1, s2])      // follows hf-seek, like Motion.drive and Background.drive
 *
 *  Kinds: circle (ring round a word), underline, double (two lines under), box, highlight (marker scribble behind
 *  the word), strike (crossed out), arrow (from → to), check (tick), cross (X), bracket (curly side mark).
 *  Where: target (an element inside the stage) or rect {x, y, w, h} in the stage's own pixels. arrow takes from/to
 *  as [x, y] stage pixels or as elements. pad grows the area round the target.
 *  Look: color (default the palette accent), fill (highlight only, default the palette soft colour, light so the word stays readable), width (stroke, default 6), rough (roughness, default 1.3), seed.
 *  Every frame is a function of t: the same seed draws the same wobble every time, so an export is stable.
 *  The pen moves at an even speed: dur is the time from the first touch to the last.
 */
(function (root) {
  'use strict';
  const R = root.rough;
  if (!R) { console.error('sketch.js: load vendor/rough-4.6.6.js first'); return; }
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = u => 1 - Math.pow(1 - u, 2.2);                 /* a hand slows down at the end of a stroke */

  const kinds = {
    circle:    { ar: 'دايرة حوالين الكلمة', use: 'الكلمة المهمة بالجملة', pad: 18, dur: .7 },
    underline: { ar: 'خط تحت', use: 'تأكيد خفيف، رقم، اسم', pad: 6, dur: .45 },
    double:    { ar: 'خطين تحت', use: 'تأكيد قوي: «هاد أهم شي»', pad: 6, dur: .6 },
    box:       { ar: 'مربع', use: 'نتيجة، جواب، شي لازم ينحفظ', pad: 16, dur: .7 },
    highlight: { ar: 'تظليل بالقلم', use: 'كلمة ورا لون متل قلم الفسفوري', pad: 8, dur: .55 },
    strike:    { ar: 'شطب', use: 'الغلط أو الطريقة القديمة', pad: 4, dur: .35 },
    arrow:     { ar: 'سهم', use: 'من شي لشي: من المشكلة للحل، دلّ عالزر', pad: 0, dur: .55 },
    check:     { ar: 'صح', use: 'خلصت، مزبوط، جرّبتها', pad: 0, dur: .35 },
    cross:     { ar: 'غلط', use: 'لا تعملها، خيار مرفوض', pad: 0, dur: .4 },
    bracket:   { ar: 'قوس جنب', use: 'جمع سطرين أو تلاتة بفكرة وحدة', pad: 14, dur: .5 }
  };

  /* where an element sits inside the stage, in the stage's own pixels (the stage may be scaled) */
  function box(stage, el) {
    const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(), k = s.width / (stage.offsetWidth || s.width) || 1;
    return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k };
  }
  const pt = (stage, p) => Array.isArray(p) ? p : (b => [b.x + b.w / 2, b.y + b.h / 2])(box(stage, p));

  function shapes(gen, kind, a, o) {
    const x = a.x - o.pad, y = a.y - o.pad, w = a.w + o.pad * 2, h = a.h + o.pad * 2, st = { stroke: o.color, strokeWidth: o.width, roughness: o.rough, seed: o.seed, bowing: 1.2 };
    const by = y + h;
    switch (kind) {
      case 'circle': return [gen.ellipse(x + w / 2, y + h / 2, w * 1.08, h * 1.25, { ...st, curveStepCount: 14 })];
      case 'underline': return [gen.line(x + w, by, x, by + 4, st)];                                    /* right to left, as Arabic is written */
      case 'double': return [gen.line(x + w, by, x, by + 4, st), gen.line(x + w * .92, by + o.width * 3, x + w * .06, by + o.width * 3 + 3, { ...st, seed: o.seed + 1 })];
      case 'box': return [gen.rectangle(x, y, w, h, st)];
      case 'highlight': return [gen.rectangle(x, y + h * .15, w, h * .8, { ...st, stroke: 'none', fill: o.fill || o.color, fillStyle: 'zigzag', hachureGap: o.width * 2.2, fillWeight: o.width * 2.4, hachureAngle: -20 })];
      case 'strike': return [gen.line(x + w, y + h * .58, x, y + h * .5, { ...st, roughness: o.rough * .6 })];
      case 'arrow': {
        const [x1, y1] = o.from, [x2, y2] = o.to, ang = Math.atan2(y2 - y1, x2 - x1), L = Math.max(28, o.width * 6), mx = (x1 + x2) / 2 + (y2 - y1) * .12, my = (y1 + y2) / 2 - (x2 - x1) * .12;
        return [gen.curve([[x1, y1], [mx, my], [x2, y2]], st),
          gen.linearPath([[x2 - L * Math.cos(ang - .5), y2 - L * Math.sin(ang - .5)], [x2, y2], [x2 - L * Math.cos(ang + .5), y2 - L * Math.sin(ang + .5)]], { ...st, seed: o.seed + 1 })];
      }
      case 'check': { const s = Math.min(w, h) || o.size; return [gen.linearPath([[x, y + s * .55], [x + s * .38, y + s * .9], [x + s, y]], st)]; }
      case 'cross': { const s = Math.min(w, h) || o.size; return [gen.line(x, y, x + s, y + s, st), gen.line(x + s, y, x, y + s, { ...st, seed: o.seed + 1 })]; }
      case 'bracket': { const bx = x + w, c = o.width * 4; return [gen.curve([[bx, y], [bx + c, y + h * .1], [bx + c * .6, y + h * .45], [bx + c * 1.8, y + h * .5], [bx + c * .6, y + h * .55], [bx + c, y + h * .9], [bx, y + h]], st)]; }
    }
    throw new Error('Sketch: unknown kind ' + kind);
  }

  function mount(stage, kind, opts = {}) {
    const k = kinds[kind]; if (!k) throw new Error('Sketch: unknown kind ' + kind);
    const pal = root.Identity && opts.palette ? root.Identity.palettes.find(p => p.id === opts.palette) : null;
    const o = { pad: k.pad, dur: k.dur, start: 0, color: (pal && pal.accent) || '#776bb5', fill: (pal && pal.soft) || '#cfc6f5', width: 6, rough: 1.3, seed: 7, size: 80, ...opts };
    if (o.pad == null) o.pad = k.pad;
    let a = o.rect || (o.target ? box(stage, o.target) : { x: 0, y: 0, w: o.size, h: o.size });
    if (kind === 'arrow') { o.from = pt(stage, o.from || [a.x, a.y]); o.to = pt(stage, o.to || [a.x + a.w, a.y + a.h]); }
    if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'sketch-mark');
    svg.style.cssText = `position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:${kind === 'highlight' ? -1 : 2}`;
    stage.append(svg);
    const rc = R.svg(svg), gen = rc.generator;
    const paths = [];
    shapes(gen, kind, a, o).forEach(d => rc.draw(d).querySelectorAll('path').forEach(p => { p.setAttribute('stroke-linecap', 'round'); svg.append(p); paths.push(p); }));
    svg.querySelectorAll('g').forEach(g => g.remove());
    /* one pen: each path is drawn after the one before it, at the same speed */
    const lens = paths.map(p => p.getTotalLength()), total = lens.reduce((x, y) => x + y, 0) || 1;
    paths.forEach((p, i) => { p.style.strokeDasharray = lens[i] + 1; p.style.strokeDashoffset = lens[i] + 1; });
    const seek = t => {
      let d = ease(clamp((t - o.start) / o.dur)) * total;
      paths.forEach((p, i) => { const s = clamp(d / lens[i]); p.style.strokeDashoffset = (lens[i] + 1) * (1 - s); d -= lens[i]; });
      svg.style.visibility = t < o.start ? 'hidden' : 'visible';
    };
    seek(0);
    return { kind, el: svg, seek, dispose: () => svg.remove() };
  }

  const drive = list => { const go = t => list.forEach(s => s.seek(t)); root.addEventListener('hf-seek', e => go(e.detail.time)); go(0); return go; };
  root.Sketch = { mount, drive, kinds, version: '0.1.0', rough: '4.6.6' };
})(window);
