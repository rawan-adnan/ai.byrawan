/*! Motion units — pure functions of time, no dependencies.
 *  const m = Motion.mount(el, 'drop-in', { text:'كلمة', start:1.2 });
 *  m.seek(t)  → draws the frame for second t (any order, any time)
 *  m.end, m.impact, m.cue → timing for the mix
 *  Every distance is in em, so a unit scales with the element's font-size.
 *  Colours come from CSS variables: --m-ink --m-accent --m-soft --m-paper --m-good
 */
(function (root) {
  'use strict';
  /* ---------- maths ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, u) => a + (b - a) * u;
  const E = {
    lin: u => u,
    in2: u => u * u, in3: u => u * u * u,
    out3: u => 1 - Math.pow(1 - u, 3),
    out5: u => 1 - Math.pow(1 - u, 5),
    io3: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
    back: u => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2),
    inBack: u => 2.4 * u * u * u - 1.4 * u * u
  };
  /* progress of p between seconds a and b, eased */
  const k = (p, a, b, e = E.out3) => e(clamp((p - a) / (b - a)));
  /* damped oscillation starting at second a: 1 → 0 */
  const ring = (p, a, hz = 4, damp = 7) => p < a ? 0 : Math.exp(-(p - a) * damp) * Math.cos((p - a) * hz * 6.2832);
  const wob = (p, a, hz = 4, damp = 7) => p < a ? 0 : Math.exp(-(p - a) * damp) * Math.sin((p - a) * hz * 6.2832);
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- drawing ---------- */
  const f = n => +n.toFixed(4);
  function set(el, s) {
    const t = [];
    if (s.persp) t.push(`perspective(${s.persp}em)`);
    if (s.x || s.y || s.z) t.push(`translate3d(${f(s.x || 0)}em,${f(s.y || 0)}em,${f(s.z || 0)}em)`);
    if (s.rx) t.push(`rotateX(${f(s.rx)}deg)`);
    if (s.ry) t.push(`rotateY(${f(s.ry)}deg)`);
    if (s.r) t.push(`rotate(${f(s.r)}deg)`);
    if (s.skew) t.push(`skewX(${f(s.skew)}deg)`);
    const sx = (s.s ?? 1) * (s.sx ?? 1), sy = (s.s ?? 1) * (s.sy ?? 1);
    if (sx !== 1 || sy !== 1) t.push(`scale(${f(sx)},${f(sy)})`);
    el.style.transform = t.join(' ') || 'none';
    if ('o' in s) el.style.opacity = f(clamp(s.o));
    if ('blur' in s) el.style.filter = s.blur > .002 ? `blur(${f(s.blur)}em)` : 'none';
  }
  function mk(parent, css, html, cls) {
    const d = document.createElement('span');
    d.style.cssText = 'display:inline-block;' + css;
    if (cls) d.className = cls;
    if (html != null) d.textContent = html;
    parent.appendChild(d);
    return d;
  }
  const ABS = 'position:absolute;';
  const INK = 'var(--m-ink,#171720)', ACC = 'var(--m-accent,#776bb5)', SOFT = 'var(--m-soft,#cfc6f5)',
    PAPER = 'var(--m-paper,#fcfbf8)', GOOD = 'var(--m-good,#bcdccc)';
  const CARD = `background:${PAPER};border:.035em solid ${INK};border-radius:.28em;color:${INK};white-space:nowrap;`;
  function svg(parent, css, vb, inner) {
    const b = mk(parent, ABS + css);
    b.innerHTML = `<svg viewBox="${vb}" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible">${inner}</svg>`;
    return b;
  }
  const stroke = `fill="none" stroke="${ACC}" stroke-linecap="round" pathLength="1" stroke-dasharray="1" vector-effect="non-scaling-stroke"`;
  function drawn(path, u) { path.style.strokeDashoffset = f(1 - u); path.style.opacity = u > .001 ? 1 : 0; }

  /* ---------- Arabic-safe letters ----------
   * Splitting Arabic into boxes breaks the joins. Each letter is redrawn with zero-width
   * joiners so it keeps its joined shape, and is placed exactly where the browser put it in
   * the whole word. At rest the whole, untouched word is shown instead. */
  const AR = /[ؠ-يٮ-ۓ]/, NOFWD = /[ء-إاةد-زوىٱ-ٳٵ-ٷڈ-ڙۀ-ۋ]/;
  const base = c => c.replace(/[ً-ٰٟ]/g, '');
  function clusters(text) {
    const g = [...new Intl.Segmenter('ar', { granularity: 'grapheme' }).segment(text)].map(s => ({ c: s.segment, i: s.index }));
    const out = [];
    /* «الله» is one drawn shape in most Arabic fonts, so it moves as one piece */
    const holy = [...text.matchAll(/[اٱ]?ل[\u064B-\u0652]*ل[\u064B-\u0652\u0670]*ه(?![\u0620-\u064A])/g)].map(m => [m.index, m.index + m[0].length]);
    for (const x of g) {
      const p = out[out.length - 1];
      if (p && holy.some(([a, b]) => p.i >= a && x.i < b)) { p.c += x.c; continue; }
      if (p && /ل$/.test(base(p.c)) && /^[اأإآ]/.test(x.c)) p.c += x.c; else out.push({ ...x });
    }
    out.forEach((x, n) => {
      const a = base(x.c), prev = n ? base(out[n - 1].c) : '', next = n < out.length - 1 ? base(out[n + 1].c) : '';
      const joinPrev = AR.test(a[0]) && a[0] !== 'ء' && prev && AR.test(prev.slice(-1)) && !NOFWD.test(prev.slice(-1));
      const joinNext = next && AR.test(next[0]) && next[0] !== 'ء' && AR.test(a.slice(-1)) && !NOFWD.test(a.slice(-1));
      x.s = (joinPrev ? '‍' : '') + x.c + (joinNext ? '‍' : '');
    });
    return out;
  }
  function letters(word) {
    const node = word.firstChild, text = node.data, fs = parseFloat(getComputedStyle(word).fontSize);
    const wr = word.getBoundingClientRect(), sc = wr.width / word.offsetWidth || 1, em = fs * sc;
    const layer = mk(word.parentNode, ABS + 'inset:0;pointer-events:none');
    layer.setAttribute('aria-hidden', 'true'); layer.setAttribute('data-layout-ignore', ''); layer.setAttribute('data-layout-allow-overflow', '');
    const list = [];
    /* some typefaces stack or fuse letters; --m-split tells how far a word may be cut:
     * letter (default) · plain (letters unless the text carries harakat) · word (never inside a word) */
    const mode = getComputedStyle(word).getPropertyValue('--m-split').trim(), whole = mode === 'word' || (mode === 'plain' && /[\u064B-\u0652\u0670]/.test(text));
    const parts = whole ? [...text.matchAll(/\S+/g)].map(m => ({ c: m[0], i: m.index, s: m[0] })) : clusters(text);
    for (const c of parts) {
      if (!c.c.trim()) continue;
      const r = document.createRange(); r.setStart(node, c.i); r.setEnd(node, c.i + c.c.length);
      const b = r.getBoundingClientRect();
      const x = (b.left - wr.left) / em, w = b.width / em;
      const el = mk(layer, ABS + `left:${f(x)}em;top:0;width:${f(w)}em;display:flex;justify-content:center;white-space:pre;line-height:inherit`, null);
      mk(el, 'flex:none', c.s);
      list.push({ el, c: c.c, x, w, cx: x + w / 2, rtl: AR.test(c.c) });
    }
    const W = wr.width / em;
    return { layer, list, W, whole(on) { word.style.opacity = on ? 1 : 0; layer.style.opacity = on ? 0 : 1; } };
  }
  const isRtl = t => { const m = /[A-Za-z֐-ࣿ]/.exec(t || ''); return !m || !/[A-Za-z]/.test(m[0]); };

  const rtlOf = o => o.dir ? o.dir === 'rtl' : isRtl(o.text);

  /* ---------- registry ---------- */
  const defs = {};
  /* phase: enter (hidden before start) · emph (at rest before and after) · exit (gone after) · state (stays changed) */
  function def(id, meta, build) { defs[id] = { id, target: 'any', ...meta, build }; }

  /* ===== دخول ===== */
  def('drop-in', { ar: 'نزول من فوق', fam: 'دخول', mean: ['نزول', 'وصول', 'تثبيت'], phase: 'enter', dur: .75, impact: .3, demo: 'نزلت', use: 'كلمة بتوصل وبتثبت بمكانها، بداية جملة' },
    c => { c.w.style.transformOrigin = '50% 85%'; return p => { const u = k(p, 0, .3, E.in2), q = ring(p, .3, 3.4, 9); set(c.w, { y: mix(-4, 0, u), sy: p < .3 ? mix(1.25, 1.1, u) : 1 - .3 * q, sx: p < .3 ? .92 : 1 + .16 * q, o: k(p, 0, .06) }); }; });
  def('push-in-right', { ar: 'دفشة من اليمين', fam: 'دخول', mean: ['دخول', 'إضافة', 'تالي'], phase: 'enter', dur: .7, impact: .34, demo: 'وبعدين', use: 'الكلمة الجاية بالجملة، ماشية مع اتجاه القراية' }, c => push(c, 1));
  def('push-in-left', { ar: 'دفشة من اليسار', fam: 'دخول', mean: ['رجوع', 'عكس', 'مقاطعة'], phase: 'enter', dur: .7, impact: .34, demo: 'بالعكس', use: 'فكرة معاكسة، رجوع، أو مقاطعة' }, c => push(c, -1));
  function push(c, d) { c.w.style.transformOrigin = '50% 100%'; return p => { const u = k(p, 0, .34, E.out3); set(c.w, { x: d * 7 * (1 - u) - d * .16 * wob(p, .3, 2.4, 9), skew: d * 16 * (1 - k(p, .12, .36)) - d * 9 * wob(p, .34, 2.6, 8), o: k(p, 0, .08) }); }; }
  def('rise-in', { ar: 'طلوع من تحت السطر', fam: 'دخول', mean: ['كشف', 'طلوع', 'بداية'], phase: 'enter', dur: .6, impact: .12, demo: 'من الأول', use: 'عنوان أو سطر كامل بهدوء' },
    c => { c.box.style.clipPath = 'inset(-.12em -1em -.08em -1em)'; return p => set(c.w, { y: 1.5 * (1 - k(p, 0, .6, E.out5)), r: 5 * (1 - k(p, 0, .6, E.out5)) }); });
  def('zoom-in-from-dot', { ar: 'تكبير من نقطة', fam: 'دخول', mean: ['ظهور', 'ولادة', 'تكبير'], phase: 'enter', dur: .5, impact: .2, demo: 'فكرة', use: 'شي جديد بيظهر من العدم' },
    c => { const d = mk(c.box, ABS + `left:50%;top:50%;width:.22em;height:.22em;margin:-.11em;border-radius:50%;background:${ACC}`); return p => { set(d, { s: k(p, 0, .1) * (1 - k(p, .12, .22)) * 1.6 }); set(c.w, { s: k(p, .1, .5, E.back), o: k(p, .1, .16) }); }; });
  def('slam', { ar: 'خبطة تقيلة', fam: 'دخول', mean: ['قوة', 'صدمة', 'خلاصة'], phase: 'enter', dur: .8, impact: .22, demo: 'مجاني', use: 'أقوى كلمة بالريل، مرة أو مرتين بالكتير' },
    c => { const a = [0, 1].map(() => mk(c.box, ABS + `inset:-.1em -.35em;border:.05em solid ${ACC};border-radius:.35em;opacity:0`)); return p => { const u = k(p, 0, .22, E.in3); set(c.w, { s: mix(4.2, 1, u) - .09 * ring(p, .22, 5, 11), o: k(p, 0, .14), x: .07 * wob(p, .22, 11, 8), y: .05 * ring(p, .22, 9, 8) * (p >= .22), blur: .12 * (1 - u) }); a.forEach((e, n) => { const v = k(p, .22 + n * .07, .7 + n * .08); set(e, { sx: 1 + .22 * v, sy: 1 + .6 * v, o: p < .22 + n * .07 ? 0 : (1 - v) * .9 }); }); }; });
  def('stamp-in', { ar: 'ختم', fam: 'دخول', mean: ['اعتماد', 'تأكيد', 'رسمي'], phase: 'enter', dur: .6, impact: .2, demo: 'معتمد', use: 'حكم نهائي: معتمد، مرفوض، مجاني' },
    c => { c.w.style.cssText += `color:${ACC};border:.07em solid ${ACC};border-radius:.2em;padding:.02em .32em .08em;`; return p => { const u = k(p, 0, .2, E.in3); set(c.w, { s: mix(2.6, 1, u) - .07 * ring(p, .2, 4, 12), r: mix(-22, -7, u), o: k(p, 0, .12) * (p < .2 ? .75 : mix(1, .92, k(p, .2, .6))) }); }; });
  def('letters-fall', { ar: 'أحرف بتنزل', fam: 'دخول', mean: ['بناء', 'ترتيب', 'نزول'], phase: 'enter', target: 'text', dur: 1, impact: .2, demo: 'حرف حرف', use: 'كلمة بتنبنى قدام المشاهد' },
    c => byLetter(c, 1, (e, p, n) => { const u = k(p, 0, .26, E.in2), q = ring(p, .26, 3.5, 10); set(e.el, { y: -2.2 * (1 - u) - .16 * Math.abs(wob(p, .26, 2.4, 8)), r: (n % 2 ? 14 : -14) * (1 - u), sy: p < .26 ? 1 : 1 - .14 * q, o: k(p, 0, .08) }); }, .26));
  def('letters-rise', { ar: 'أحرف بتطلع', fam: 'دخول', mean: ['طلوع', 'نمو', 'حماس'], phase: 'enter', target: 'text', dur: 1, impact: .1, demo: 'بتطلع', use: 'نمو أو تفاؤل، كلمة قصيرة' },
    c => { c.box.style.clipPath = 'inset(-.35em -1em -.1em -1em)'; return byLetter(c, 1, (e, p) => set(e.el, { y: 1.7 * (1 - k(p, 0, .42, E.back)), o: k(p, 0, .05) }), .42); });
  def('type-in', { ar: 'كتابة', fam: 'دخول', mean: ['كتابة', 'برومبت', 'طلب'], phase: 'enter', target: 'text', dur: 1.3, impact: 0, demo: 'اكتبلي بوست', use: 'برومبت، رسالة، أو أي شي عم ينكتب' },
    c => { const L = letters(c.w), n = L.list.length, cur = mk(c.box, ABS + `top:14%;height:72%;width:.06em;left:0;background:${ACC};border-radius:.03em`); const rtl = rtlOf(c.o); return p => { const step = (c.d.dur - .15) / n, shown = clamp(Math.floor(p / step) + 1, 0, n); L.whole(p >= c.d.dur); L.list.forEach((e, i) => e.el.style.opacity = i < shown ? 1 : 0); const e = L.list[shown - 1]; cur.style.left = f(!e ? (rtl ? L.W : 0) : e.rtl ? e.x - .1 : e.x + e.w + .04) + 'em'; cur.style.opacity = p >= c.d.dur ? (Math.floor((p - c.d.dur) / .4) % 2 ? 1 : 0) : 1; }; });
  def('zoom-cam', { ar: 'تقريب عالكاميرا', fam: 'دخول', mean: ['تقريب', 'سرعة', 'تركيز'], phase: 'enter', dur: .6, impact: .28, demo: 'قرّب', use: 'نقلة لتفصيل مهم' },
    c => { const g = c.ghosts(3); return p => { const z = q => k(q, 0, .42, E.out5); g.forEach((e, n) => set(e, { s: mix(.04, 1, z(p - .035 * (n + 1))), o: p > .42 ? 0 : .16 / (n + 1) * 2 })); set(c.w, { s: mix(.04, 1, z(p)) + .05 * wob(p, .34, 2.5, 9), o: k(p, 0, .06), blur: .14 * (1 - k(p, 0, .25)) }); }; });
  def('flip-in', { ar: 'قلبة لقدام', fam: 'دخول', mean: ['كشف', 'وجه تاني', 'تغيير'], phase: 'enter', dur: .8, impact: .22, demo: 'المفاجأة', use: 'كشف جواب كان مخبّى' },
    c => { c.w.style.transformOrigin = '50% 100%'; return p => set(c.w, { persp: 5, rx: p < .25 ? mix(-95, 0, k(p, 0, .25, E.in2)) : 34 * wob(p, .25, 1.9, 5.5), o: k(p, 0, .06) }); });
  def('scatter-gather', { ar: 'تجميع من الفوضى', fam: 'دخول', mean: ['تجميع', 'ترتيب', 'حل'], phase: 'enter', target: 'text', dur: 1.05, impact: .8, demo: 'منرتبها', use: 'من فوضى لنظام، حل مشكلة' },
    c => { const L = letters(c.w), R = rng(c.o.seed || 11); L.list.forEach(e => { e.a = R() * 6.28; e.d = 1.4 + R() * 1.8; e.r = (R() - .5) * 300; }); return p => { const done = p >= .98; L.whole(done); L.list.forEach((e, n) => { const a = k(p, 0, .18), u = k(p, .25 + n * .02, .8 + n * .02, E.io3); set(e.el, { x: Math.cos(e.a + p * .5) * e.d * 1.25 * (1 - u), y: Math.sin(e.a + p * .5) * e.d * .62 * (1 - u), r: e.r * (1 - u), s: mix(.7, 1, u), o: a }); }); }; });
  def('focus-in', { ar: 'وضوح تدريجي', fam: 'دخول', mean: ['وضوح', 'فهم', 'هدوء'], phase: 'enter', dur: .9, impact: .5, demo: 'وضحت', use: 'لحظة فهم، أو جملة هادية بلا صوت' },
    c => { const g = c.ghosts(2); return p => { const u = k(p, 0, .9); set(c.w, { blur: .34 * (1 - u), s: mix(1.1, 1, u), o: k(p, 0, .35) }); g.forEach((e, n) => set(e, { x: (n ? 1 : -1) * .5 * (1 - u), o: .3 * (1 - u) * k(p, 0, .2), blur: .1 })); }; });

  /* ===== تأكيد ===== */
  def('weight', { ar: 'الكلمة بتتقل', fam: 'تأكيد', mean: ['أهمية', 'وزن', 'تأكيد'], phase: 'state', target: 'text', dur: .55, impact: .1, demo: 'أهم شي', use: 'الكلمة الي عليها نبرة الصوت (بدو خط variable)' },
    c => p => { const u = k(p, 0, .4, E.out3); c.w.style.fontVariationSettings = `"wght" ${f(mix(c.o.from || 250, c.o.to || 900, u))}`; set(c.w, { s: mix(.94, 1, u) + .05 * wob(p, .2, 2.4, 7) }); });
  def('stretch-release', { ar: 'مطّ وإفلات', fam: 'تأكيد', mean: ['طول', 'كتير', 'مبالغة'], phase: 'emph', dur: 1.05, impact: .42, demo: 'طويييل', use: 'كلمة بتنمط بالصوت: كتييير، طويييل' },
    c => p => { const u = k(p, 0, .42, E.io3), q = p < .42 ? u : ring(p, .42, 3, 6.5); set(c.w, { sx: 1 + .5 * q, sy: 1 - .26 * q }); });
  def('press', { ar: 'كبسة زر', fam: 'تأكيد', mean: ['كبسة', 'فعل', 'CTA'], phase: 'emph', dur: .6, impact: .1, demo: 'احفظ', use: 'زر، أمر مباشر، احفظ وتابعني' },
    c => { c.w.style.cssText += CARD + `padding:.02em .5em .1em;`; return p => { const d = p < .1 ? k(p, 0, .1) : p < .2 ? 1 : 1 - k(p, .2, .5, E.back); c.w.style.boxShadow = `0 ${f(.14 * (1 - d))}em 0 ${INK}`; c.w.style.background = p > .1 && p < .42 ? SOFT : PAPER; set(c.w, { y: .13 * d, s: 1 - .03 * d }); }; });
  def('heartbeat', { ar: 'نبضة قلب', fam: 'تأكيد', mean: ['حياة', 'شعور', 'حب'], phase: 'emph', dur: 1, impact: .08, demo: 'بحبها', use: 'كلمة فيها شعور' },
    c => p => { const b = a => p < a ? 0 : p < a + .08 ? k(p, a, a + .08) : 1 - k(p, a + .08, a + .34); set(c.w, { s: 1 + .13 * b(0) + .2 * b(.24) }); });
  def('wave', { ar: 'موجة بتمرق', fam: 'تأكيد', mean: ['حركة', 'استمرار', 'انسياب'], phase: 'emph', target: 'text', dur: 1.1, impact: .1, demo: 'عم تشتغل', use: 'شي شغّال أو عم يتحمّل' },
    c => { const L = letters(c.w), N = L.list.length; return p => { const on = p > 0 && p < c.d.dur; L.whole(!on); L.list.forEach((e, n) => { const v = clamp((p - n / N * .6) / .5); set(e.el, { y: -.36 * Math.sin(v * Math.PI) ** 2 }); }); }; });
  def('marker', { ar: 'قلم تحديد', fam: 'تأكيد', mean: ['تمييز', 'مهم', 'تحديد'], phase: 'state', dur: .5, impact: .05, demo: 'هون السر', use: 'تمييز كلمة جوا جملة' },
    c => { const b = c.under(`inset:.16em -.16em .06em;background:${SOFT};border-radius:.1em;transform-origin:${rtlOf(c.o) ? '100%' : '0'} 50%`); return p => set(b, { sx: k(p, 0, .42, E.io3), skew: -6 }); });
  def('underline', { ar: 'خط مستقيم تحت', fam: 'تأكيد', mean: ['تأكيد', 'تمييز'], phase: 'state', dur: .45, impact: .05, demo: 'انتبه', use: 'تأكيد هادي. الخط مستقيم دايما (قاعدة روان)' },
    c => { const b = mk(c.box, ABS + `left:0;right:0;bottom:-.06em;height:.09em;border-radius:.05em;background:${ACC};transform-origin:${rtlOf(c.o) ? '100%' : '0'} 50%`); return p => set(b, { sx: k(p, 0, .4, E.io3) }); });
  def('circle', { ar: 'دايرة بالإيد', fam: 'تأكيد', mean: ['تمييز', 'اختيار', 'هون'], phase: 'state', dur: .65, impact: .05, demo: 'هاد', use: 'اختيار شي من بين أشياء، توقيع دفتر المهندسة' },
    c => { const s = svg(c.box, 'inset:-.2em -.42em -.22em;color:inherit', '0 0 200 100', `<path ${stroke} style="stroke-width:.075em" d="M150 10 C90 -6 8 12 7 50 C6 92 80 98 118 94 C176 88 198 66 192 42 C186 16 130 4 78 12"/>`).querySelector('path'); return p => drawn(s, k(p, 0, .6, E.io3)); });
  def('shake', { ar: 'رجفة', fam: 'تأكيد', mean: ['خطر', 'غلط', 'رفض'], phase: 'emph', dur: .65, impact: .02, demo: 'غلط', use: 'خطأ أو تحذير' },
    c => p => set(c.w, { x: .24 * wob(p, 0, 8, 6), r: 2.4 * wob(p, 0, 8, 6) }));
  def('swing', { ar: 'معلّقة وعم تتمرجح', fam: 'تأكيد', mean: ['انتظار', 'معلّق', 'تردد'], phase: 'emph', dur: 2, impact: .1, demo: 'ناطرين', use: 'شي لسا ما انحسم' },
    c => { const t = mk(c.w, ABS + `left:50%;bottom:94%;width:.04em;height:1.3em;background:${INK}`); mk(t, ABS + `left:-.08em;top:-.08em;width:.2em;height:.2em;border-radius:50%;background:${ACC}`); c.w.style.transformOrigin = '50% -1.15em'; return p => set(c.w, { r: 15 * wob(p, 0, .95, 1.5) * (1 - k(p, 1.7, 2, E.lin)) }); });
  def('strike', { ar: 'شطب', fam: 'تأكيد', mean: ['إلغاء', 'رفض', 'مش هيك'], phase: 'state', dur: .55, impact: .08, demo: 'اشتراك', use: 'شي ملغي أو مش صحيح' },
    c => { const b = mk(c.box, ABS + `left:-.14em;right:-.14em;top:54%;height:.1em;border-radius:.05em;background:${ACC};transform-origin:100% 50%`); return p => { set(b, { r: -4, sx: k(p, 0, .26, E.io3) }); set(c.w, { o: mix(1, .38, k(p, .2, .55)), s: mix(1, .96, k(p, .2, .55)) }); }; });
  def('lens', { ar: 'عدسة بتفتش', fam: 'تأكيد', mean: ['بحث', 'فحص', 'تدقيق'], phase: 'emph', target: 'text', dur: 1.7, impact: .1, demo: 'افحصها منيح', use: 'بحث، قراية، أو تدقيق بملف' },
    c => { const R = .72, l = mk(c.box, ABS + `left:0;top:50%;width:${2 * R}em;height:${2 * R}em;margin:${-R}em;border-radius:50%;overflow:hidden;background:${PAPER};box-shadow:0 0 0 .07em ${INK}`), z = mk(l, ABS + 'left:0;top:0;white-space:nowrap;transform-origin:0 0;color:' + ACC, c.o.text), h = mk(c.box, ABS + `left:0;top:50%;width:.6em;height:.13em;border-radius:.07em;background:${INK};transform-origin:0 50%`); const W = c.W, H = c.H; return p => { const u = k(p, .12, 1.45, E.io3), o = k(p, 0, .14) * (1 - k(p, 1.5, 1.7)), x = mix(W + .1, -.1, u), y = .12 * Math.sin(u * 9); set(l, { x, y, o, s: mix(.6, 1, o) }); z.style.transform = `translate(${f(R - x * 1.45)}em,${f(R - (H / 2 + y) * 1.45)}em) scale(1.45)`; set(h, { x: x - R * .7, y: y + R * .72, r: 135, o, s: mix(.6, 1, o) }); }; });
  def('light-on', { ar: 'ضو بيشعل', fam: 'تأكيد', mean: ['فكرة', 'تشغيل', 'إلهام'], phase: 'state', dur: .9, impact: .1, demo: 'شغّلها', use: 'تشغيل ميزة أو لحظة إلهام' },
    c => { const b = c.under(`inset:-.12em -.5em -.16em;background:var(--m-night,#171720);border-radius:.34em`); return p => { const on = p < .1 ? 0 : p < .16 ? 1 : p < .24 ? .25 : p < .3 ? .9 : p < .36 ? .45 : 1; const g = on * (p > .36 ? 1 - .25 * k(p, .36, .9) : 1); c.w.style.color = on ? `color-mix(in srgb,#fff ${f(on * 100)}%,#5b5b6b)` : '#4a4a59'; c.w.style.textShadow = `0 0 ${f(.1 * g)}em ${SOFT},0 0 ${f(.5 * g)}em ${ACC},0 0 ${f(1.1 * g)}em ${ACC}`; set(b, { o: 1 }); }; });
  def('frame-lock', { ar: 'قفل الهدف', fam: 'تأكيد', mean: ['هدف', 'دقة', 'تحديد'], phase: 'state', dur: .6, impact: .3, demo: 'الهدف', use: 'تحديد شي بالضبط، أو كلمة لازم تنحفظ' },
    c => { const q = [[1, 1], [0, 1], [1, 0], [0, 0]].map(([r, b]) => ({ r, b, e: mk(c.box, ABS + `${r ? 'right' : 'left'}:-.32em;${b ? 'bottom' : 'top'}:-.12em;width:.36em;height:.36em;border:0 solid ${ACC};border-${r ? 'right' : 'left'}-width:.08em;border-${b ? 'bottom' : 'top'}-width:.08em`) })); return p => { const u = k(p, 0, .3, E.in2), w = .1 * ring(p, .3, 4, 10) * (p >= .3); q.forEach(({ r, b, e }) => set(e, { x: (r ? 1 : -1) * (1.5 * (1 - u) - w), y: (b ? 1 : -1) * (.9 * (1 - u) - w), o: k(p, 0, .1) })); set(c.w, { s: 1 - .05 * ring(p, .3, 4, 10) * (p >= .3) }); }; });
  def('crack', { ar: 'كسر', fam: 'تأكيد', mean: ['كسر', 'فشل', 'خربت'], phase: 'state', dur: .7, impact: .12, demo: 'خربت', use: 'شي انكسر، خطة فشلت، قاعدة انكسرت' },
    c => { const J = [[54, 0], [47, 22], [56, 40], [44, 58], [53, 78], [46, 100]], seam = (d) => J.map(([x, y]) => `${x + d}% ${mix(-15, 115, y / 100)}%`); const a = c.copy(), b = c.copy(); a.style.clipPath = `polygon(-20% -15%,${seam(.2).join(',')},-20% 115%)`; b.style.clipPath = `polygon(120% -15%,${seam(-.2).join(',')},120% 115%)`; a.style.transformOrigin = '30% 100%'; b.style.transformOrigin = '70% 100%'; return p => { const br = p >= .12, u = k(p, .12, .34), s = br ? 0 : .06 * Math.sin(p * 160); c.w.style.opacity = br ? 0 : 1; a.style.visibility = b.style.visibility = br ? 'visible' : 'hidden'; set(c.w, { x: s }); const w = .03 * wob(p, .34, 4, 8); set(a, { x: -.2 * u, r: -7 * u - w * 60, y: .1 * u }); set(b, { x: .2 * u, r: 9 * u + w * 60, y: .16 * u }); }; });

  /* ===== خروج ===== */
  def('shrink-away', { ar: 'تصغير واختفاء', fam: 'خروج', mean: ['تصغير', 'اختفاء', 'قلّة'], phase: 'exit', dur: .4, impact: .05, demo: 'اختفت', use: 'شي بيقل أو بيروح' }, c => p => set(c.w, { s: 1 - k(p, 0, .38, E.inBack), r: -8 * k(p, .1, .38, E.in2) }));
  def('fade-dim', { ar: 'انبهات', fam: 'خروج', mean: ['تراجع', 'خلفية', 'أقل أهمية'], phase: 'state', dur: .4, impact: 0, demo: 'الباقي', use: 'كلمة بترجع لورا لحتى يبين غيرها' }, c => p => { const u = k(p, 0, .4); set(c.w, { o: mix(1, .26, u), s: mix(1, .9, u) }); });
  def('hinge-fall', { ar: 'انفكت ووقعت', fam: 'خروج', mean: ['سقوط', 'فشل', 'انهيار'], phase: 'exit', dur: 1.35, impact: .05, demo: 'وقعت', use: 'فشل مضحك أو شي ما صمد' },
    c => { const n = mk(c.box, ABS + `right:-.06em;top:.1em;width:.14em;height:.14em;border-radius:50%;background:${ACC}`); c.w.style.transformOrigin = '100% .17em'; return p => { const r = -62 * (1 - ring(p, 0, 1.25, 2.6)) * (p > 0), q = k(p, .9, 1.35, E.in2); set(c.w, { y: 6 * q, r: r - 14 * q, o: 1 - k(p, 1.2, 1.35) }); set(n, { o: 1 - k(p, .95, 1.1), y: 0 }); }; });
  def('evaporate', { ar: 'تبخّر', fam: 'خروج', mean: ['ضياع', 'نسيان', 'هدر'], phase: 'exit', target: 'text', dur: 1.2, impact: 0, demo: 'راحت عالفاضي', use: 'توكنز، وقت، أو معلومة عم تضيع' },
    c => { const L = letters(c.w), R = rng(5); L.list.forEach(e => { e.a = R() * .45; e.b = R() - .5; }); return p => { L.whole(p <= 0); L.list.forEach(e => { const u = k(p, e.a, e.a + .75, E.in2); set(e.el, { y: -1.5 * u, x: .7 * e.b * u + .08 * Math.sin(u * 7), o: 1 - u, blur: .2 * u, r: 24 * e.b * u }); }); }; });
  def('cut', { ar: 'قص', fam: 'خروج', mean: ['قص', 'اختصار', 'فصل'], phase: 'exit', dur: .8, impact: .14, demo: 'اختصرها', use: 'اختصار أو حذف' },
    c => { const a = c.copy(), b = c.copy(); a.style.clipPath = 'polygon(-20% -20%,120% -20%,120% 44%,-20% 62%)'; b.style.clipPath = 'polygon(120% 44%,-20% 62%,-20% 125%,120% 125%)'; const l = mk(c.box, ABS + `left:-.4em;right:-.4em;top:53%;height:.05em;background:${ACC};transform-origin:100% 50%`); return p => { const cut = p >= .14; c.w.style.opacity = cut ? 0 : 1; a.style.visibility = b.style.visibility = cut ? 'visible' : 'hidden'; const u = k(p, .2, .8, E.in2), v = k(p, .14, .24); set(l, { r: -5, sx: k(p, 0, .14, E.in2), o: 1 - k(p, .2, .4) }); set(a, { x: .12 * v + .9 * u, y: -.05 * v - .5 * u, r: 5 * u, o: 1 - k(p, .45, .8) }); set(b, { x: -.12 * v - .9 * u, y: .05 * v + .6 * u, r: 7 * u, o: 1 - k(p, .45, .8) }); }; });
  def('erase', { ar: 'مسح بالممحاة', fam: 'خروج', mean: ['مسح', 'حذف', 'من جديد'], phase: 'exit', dur: .85, impact: .05, demo: 'امسحها', use: 'حذف أو بداية من جديد' },
    c => { const e = mk(c.box, ABS + `left:0;top:-.08em;bottom:-.08em;width:.5em;margin-left:-.25em;border-radius:.12em;background:${SOFT};border:.035em solid ${INK}`); const W = c.W; return p => { const u = k(p, .08, .75, E.io3), x = mix(W + .2, -.2, u); c.w.style.clipPath = u > 0 ? `inset(-30% ${f(clamp((W - x) / W) * 100)}% -30% -5%)` : 'none'; set(e, { x, y: .09 * Math.sin(u * 38), r: 6 * Math.sin(u * 38), o: k(p, 0, .08) * (1 - k(p, .75, .85)) }); }; });
  def('explode', { ar: 'انفجار', fam: 'خروج', mean: ['انفجار', 'انتشار', 'زيادة'], phase: 'exit', target: 'text', dur: .9, impact: .16, demo: 'انفجرت', use: 'انتشار، ترند، أو تفكيك' },
    c => { const L = letters(c.w), R = rng(21), dots = Array.from({ length: 14 }, (_, n) => ({ e: mk(c.box, ABS + `left:50%;top:50%;width:.16em;height:.16em;border-radius:50%;background:${n % 3 ? SOFT : ACC};opacity:0`), a: n / 14 * 6.28 + R() * .4, d: 2 + R() * 1.6 })); L.list.forEach(e => { e.dx = (e.cx - L.W / 2) * 1.5 + (R() - .5); e.dy = (R() - .62) * 3.4; e.r = (R() - .5) * 260; }); return p => { L.whole(p < .16); set(c.w, { s: 1 - .14 * k(p, 0, .16, E.in2) }); const u = k(p, .16, .9), o = 1 - k(p, .5, .9); L.list.forEach(e => set(e.el, { x: e.dx * u, y: e.dy * u + 1.1 * u * u, r: e.r * u, o })); dots.forEach(d => set(d.e, { x: Math.cos(d.a) * d.d * u, y: Math.sin(d.a) * d.d * .6 * u, s: 1.4 * (1 - u), o: p < .16 ? 0 : 1 })); }; });
  def('domino', { ar: 'دومينو', fam: 'خروج', mean: ['تسلسل', 'نتيجة', 'انهيار'], phase: 'state', target: 'text', dur: 1.25, impact: .1, demo: 'ورا بعض', use: 'غلطة بتجر غلطة، سبب ونتيجة' },
    c => { const L = letters(c.w), N = L.list.length; L.list.forEach(e => e.el.style.transformOrigin = '0 82%'); return p => { L.whole(p <= 0); L.list.forEach((e, n) => { const a = n / N * .7, u = k(p, a, a + .3, E.in2); set(e.el, { r: -44 * u + 5 * wob(p, a + .3, 3, 9), y: .1 * u, o: mix(1, .75, u) }); }); }; });
  def('fly-by', { ar: 'مرّت جنب الكاميرا', fam: 'خروج', mean: ['سرعة', 'عبور', 'انتقال'], phase: 'exit', dur: .5, impact: .3, demo: 'بسرعة', use: 'نقلة من مشهد لمشهد عبر الكلمة' }, c => p => { const u = k(p, 0, .5, E.in3); set(c.w, { s: 1 + 11 * u, x: -5 * u, blur: .05 * u, o: 1 - k(p, .36, .5) }); });

  /* ===== علاقة (كلمتين) ===== */
  def('flip-turn', { ar: 'تبديل بقلبة', fam: 'علاقة', mean: ['تبديل', 'قبل وبعد', 'تصحيح'], phase: 'state', target: 'text', dur: .7, impact: .2, demo: 'قبل', demo2: 'بعد', use: 'كلمة بتصير كلمة تانية' },
    c => { const b = c.second(); return p => { const u = k(p, 0, .62, E.io3), a = 90 * u; c.cube(c.w, -a); c.cube(b, 90 - a); c.w.style.opacity = u > .97 ? 0 : 1 - .6 * u; b.style.opacity = u < .03 ? 0 : .4 + .6 * u; }; });
  def('swap-roll', { ar: 'تبديل بدفشة', fam: 'علاقة', mean: ['تبديل', 'تحديث', 'تالي'], phase: 'state', target: 'text', dur: .6, impact: .1, demo: 'القديم', demo2: 'الجديد', use: 'نسخة جديدة بتدفش القديمة' },
    c => { const b = c.second(); c.box.style.clipPath = 'inset(-.06em -3em -.06em -3em)'; return p => { const u = k(p, 0, .5, E.back); set(c.w, { y: -1.5 * u, o: p >= .6 ? 0 : 1 }); set(b, { y: 1.5 * (1 - u) }); b.style.color = ACC; }; });
  def('focus-shift', { ar: 'نقل التركيز', fam: 'علاقة', mean: ['مقارنة', 'اختيار', 'انتقال'], phase: 'state', target: 'text', dur: .6, impact: .08, demo: 'هاد', demo2: 'ولا هاد', use: 'تنقّل بين خيارين' },
    c => { const { a, b, A, B } = c.pair(.9), h = mk(c.box, ABS + `left:0;top:-.04em;bottom:-.1em;border-radius:.26em;background:${SOFT};z-index:-1`); return p => { const u = k(p, 0, .5, E.io3), l = k(p, 0, .34, E.io3), r = k(p, .14, .5, E.io3), L = mix(A.x, B.x, l) - .25, Rr = mix(A.x + A.w, B.x + B.w, r) + .25; h.style.left = f(L) + 'em'; h.style.width = f(Rr - L) + 'em'; a.style.opacity = f(mix(1, .35, u)); b.style.opacity = f(mix(.35, 1, u)); }; });
  def('merge', { ar: 'اندماج', fam: 'علاقة', mean: ['جمع', 'اندماج', 'سوا'], phase: 'enter', target: 'text', dur: .95, impact: .4, demo: 'كلود', demo2: 'إنت', use: 'شيين بيصيروا شي واحد' },
    c => { const { a, b } = c.pair(.5), h = mk(c.box, ABS + `inset:-.1em -.4em -.16em;border-radius:1em;background:${SOFT};z-index:-1`), d = mk(c.box, ABS + `left:${f(c.gapX)}em;top:54%;width:.22em;height:.22em;margin:-.11em;border-radius:50%;background:${ACC}`); return p => { const u = k(p, 0, .4, E.in2), q = ring(p, .4, 2.6, 8) * (p >= .4); set(a, { x: 3.4 * (1 - u) + .12 * q, o: k(p, 0, .1) }); set(b, { x: -3.4 * (1 - u) - .12 * q, o: k(p, 0, .1) }); set(d, { s: k(p, .4, .62, E.back) }); set(h, { sx: k(p, .42, .8, E.back), sy: k(p, .42, .6), o: p < .42 ? 0 : 1 }); }; });
  def('link', { ar: 'خط ربط', fam: 'علاقة', mean: ['ربط', 'اتصال', 'إرسال'], phase: 'enter', target: 'text', dur: 1.2, impact: .15, demo: 'فكرتك', demo2: 'كلود', use: 'ربط أداتين أو سبب بنتيجة' },
    c => { const { a, b, A, B } = c.pair(1.9);[a, b].forEach(e => { e.style.color = INK; mk(e, ABS + `inset:-.04em -.28em -.12em;${CARD}z-index:-1`); }); const x0 = B.x + B.w + .34, len = A.x - .34 - x0, l = mk(c.box, ABS + `left:${f(x0)}em;top:56%;width:${f(len)}em;height:.07em;border-radius:.04em;background:${ACC};transform-origin:100% 50%`), d = mk(c.box, ABS + `left:${f(x0)}em;top:56%;width:.28em;height:.28em;margin:-.105em -.14em;border-radius:50%;background:${ACC}`); return p => { set(a, { s: k(p, 0, .3, E.back), o: k(p, 0, .05) }); const u = k(p, .3, .78, E.io3); set(l, { sx: u }); set(d, { x: len * (1 - u), s: p < .3 ? 0 : 1 - k(p, .78, .95) }); set(b, { s: k(p, .74, 1.1, E.back), o: p < .74 ? 0 : 1 }); }; });
  def('balance', { ar: 'ميزان', fam: 'علاقة', mean: ['مقارنة', 'أفضلية', 'فرق'], phase: 'enter', target: 'text', dur: 1.7, impact: .45, demo: 'الجودة', demo2: 'السرعة', use: 'مين أتقل بالمقارنة. الأولى (يمين) بتربح' },
    c => { const { a, b, A, B } = c.pair(1.1), W = c.PW, bm = mk(c.box, ABS + `left:-.3em;width:${f(W + .6)}em;top:118%;height:.09em;border-radius:.05em;background:${INK}`), t = svg(c.box, `left:${f(W / 2 - .35)}em;top:128%;width:.7em;height:.55em`, '0 0 100 80', `<path d="M50 0 L100 80 L0 80Z" fill="${ACC}"/>`); return p => { const r = 9 * (1 - ring(p, .45, 1.1, 2.6)) * (p >= .45), rad = r * Math.PI / 180, yb = Math.sin(rad); set(bm, { r, sx: k(p, 0, .25) }); const ax = A.x + A.w / 2 - W / 2, bx = B.x + B.w / 2 - W / 2; set(b, { y: -2.2 * (1 - k(p, .05, .28, E.in2)) + bx * yb, r, o: k(p, .05, .1) }); set(a, { y: -3 * (1 - k(p, .22, .45, E.in2)) + ax * yb, r, o: k(p, .22, .28) }); set(t, { sy: k(p, 0, .2), o: k(p, 0, .05) }); }; });

  /* ===== مجموعة وأرقام ===== */
  const ITEMS = ['قالب', 'صوت', 'خط', 'لون'];
  def('stack-in', { ar: 'تكديس كروت', fam: 'مجموعة', mean: ['تراكم', 'إضافة', 'كمية'], phase: 'enter', target: 'items', dur: 1.5, impact: .24, demo: '', items: ITEMS, use: 'أشياء بتتجمع فوق بعض' },
    c => { const e = c.cards(2.9, 1.15); return p => e.forEach((x, n) => { const a = n * .32, u = k(p, a, a + .24, E.in2); let dip = 0; for (let m = n + 1; m < e.length; m++) dip += .07 * ring(p, m * .32 + .24, 4, 11) * (p >= m * .32 + .24); set(x, { y: mix(-4, .95 - n * .64, u) + dip, r: mix(n % 2 ? 16 : -16, n % 2 ? 2.5 : -2.5, u), o: k(p, a, a + .06) }); }); });
  def('list-build', { ar: 'قائمة بتنعلّم', fam: 'مجموعة', mean: ['خطوات', 'إنجاز', 'قائمة'], phase: 'enter', target: 'items', dur: 2, impact: .1, demo: '', items: ITEMS.slice(0, 3), use: 'خطوات أو متطلبات، كل وحدة بتنعلّم' },
    c => { const N = c.o.items.length, e = c.cards(5, .98, 'display:flex;align-items:center;justify-content:space-between;padding:0 .4em;direction:rtl;font-size:.8em'); const t = e.map(x => { const b = mk(x, `position:relative;width:.56em;height:.56em;border-radius:50%;border:.045em solid ${INK}`); return { b, p: svg(b, 'inset:22% 18%', '0 0 100 80', `<path ${stroke.replace(ACC, INK)} style="stroke-width:.09em" d="M96 6 L38 74 L4 40"/>`).querySelector('path') }; }); t.forEach(q => q.p.setAttribute('d', 'M4 42 L36 74 L96 6')); return p => e.forEach((x, n) => { const a = n * .5; set(x, { y: (n - (N - 1) / 2) * 1.22, x: 3 * (1 - k(p, a, a + .34, E.out5)), o: k(p, a, a + .14) }); const u = k(p, a + .34, a + .54); t[n].b.style.background = u > 0 ? GOOD : 'transparent'; set(t[n].b, { s: 1 + .25 * Math.sin(Math.PI * u) }); drawn(t[n].p, u); }); });
  def('fan', { ar: 'مروحة كروت', fam: 'مجموعة', mean: ['خيارات', 'تنوّع', 'عرض'], phase: 'enter', target: 'items', dur: .95, impact: .25, demo: '', items: ITEMS, use: 'كذا خيار بنفس الوقت' },
    c => { const N = c.o.items.length, e = c.cards(1.9, 2.6, 'display:flex;align-items:flex-start;justify-content:flex-start;direction:rtl;padding:.12em .2em 0 0'); e.forEach(x => { x.style.transformOrigin = '50% 130%'; x.firstChild.style.fontSize = '.5em'; }); return p => { const g = k(p, 0, .25, E.back), u = k(p, .25, .85, E.back); e.forEach((x, n) => { const v = (N - 1) / 2 - n; set(x, { y: 2.4 * (1 - g), r: v * 22 * u, o: k(p, 0, .08) }); }); }; });
  def('orbit', { ar: 'مدار حوالين الفكرة', fam: 'مجموعة', mean: ['نظام', 'محور', 'سياق'], phase: 'enter', target: 'items', dur: 3, impact: .2, demo: 'كلود', items: ITEMS, use: 'فكرة بالنص وكل شي بيدور حواليها' },
    c => { const N = c.o.items.length; c.w.style.zIndex = 5; c.w.style.position = 'relative'; const e = c.o.items.map(t => mk(c.box, ABS + CARD + `left:50%;top:50%;font-size:.46em;padding:0 .45em .1em;transform-origin:0 0`, t)); return p => { set(c.w, { s: k(p, 0, .35, E.back) }); const g = k(p, .2, .9), sp = mix(0, 1, p / 3) + .25 * k(p, .2, 1.2); e.forEach((x, n) => { const a = (n / N + sp) * 6.2832, z = Math.sin(a), s = mix(.72, 1.14, (z + 1) / 2) * g; x.style.zIndex = z > 0 ? 9 : 1; x.style.opacity = f(g * mix(.5, 1, (z + 1) / 2)); x.style.transform = `translate(${f(Math.cos(a) * 5.4 * g)}em,${f((z * 2.2 - Math.cos(a) * .7) * g)}em) scale(${f(s)}) translate(-50%,-50%)`; }); }; });
  def('count-up', { ar: 'عدّاد', fam: 'مجموعة', mean: ['رقم', 'نتيجة', 'نمو'], phase: 'enter', target: 'number', dur: 1.3, impact: 1.05, demo: '100%', use: 'رقم حقيقي مع مصدره عالشاشة' },
    c => { const m = /([^\d]*)([\d,]*\.?\d+)(.*)/.exec(c.o.text) || ['', '', '0', ''], v = +m[2].replace(/,/g, ''), dec = (m[2].split('.')[1] || '').length; c.w.style.fontVariantNumeric = 'tabular-nums'; c.w.style.direction = 'ltr'; c.w.style.minWidth = f(c.W) + 'em'; c.w.style.textAlign = 'center'; return p => { const u = countU(p); c.w.textContent = m[1] + (p >= 1.05 ? v : v * u).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3]; set(c.w, { s: mix(.86, 1, u) + .14 * wob(p, 1.05, 2.2, 9), o: k(p, 0, .1) }); }; });
  def('progress', { ar: 'شريط تحميل', fam: 'مجموعة', mean: ['تحميل', 'تقدّم', 'وقت'], phase: 'enter', dur: 1.5, impact: .15, demo: 'عم يحمّل', use: 'شغل عم يصير، أو نسبة' },
    c => { const b = mk(c.box, ABS + `left:-.2em;right:-.2em;top:112%;height:.34em;border-radius:.2em;border:.035em solid ${INK};background:${PAPER};overflow:hidden`), i = mk(b, ABS + `inset:0;background:${ACC};transform-origin:100% 50%`), S = [[0, 0], [.2, .22], [.45, .38], [.75, .71], [.95, .78], [1.25, 1]]; return p => { set(c.w, { y: .4 * (1 - k(p, 0, .2)), o: k(p, 0, .15) }); set(b, { sx: k(p, 0, .2), o: k(p, 0, .05), s: 1 + .05 * wob(p, 1.35, 3, 9) }); const q = p - .12; let v = 1; for (let n = 1; n < S.length; n++) if (q < S[n][0]) { v = mix(S[n - 1][1], S[n][1], E.io3(clamp((q - S[n - 1][0]) / (S[n][0] - S[n - 1][0])))); break; } i.style.transform = `scaleX(${f(clamp(v) * (c.o.value ?? 1))})`; }; });
  def('bars', { ar: 'أعمدة بتكبر', fam: 'مجموعة', mean: ['نمو', 'زيادة', 'أرباح'], phase: 'enter', dur: 1.2, impact: .1, demo: 'زادت', use: 'نمو بالشعور، مش بيانات حقيقية' },
    c => { const H = [.5, .8, 1.15, 1.7, 2.5], W = 4.6, g = mk(c.box, ABS + `left:50%;bottom:-1.3em;width:${W}em;height:2.6em;margin-left:${-W / 2}em`), e = H.map((h, n) => mk(g, ABS + `bottom:0;left:${f(n * .95)}em;width:.76em;height:${h}em;border-radius:.14em .14em 0 0;transform-origin:50% 100%;background:${n === 4 ? ACC : SOFT}`)); return p => { e.forEach((x, n) => set(x, { sy: k(p, n * .12, n * .12 + .42, E.back) })); set(c.w, { y: mix(.6, -1.15, k(p, .2, .9, E.back)), x: 0, o: k(p, .15, .3) }); }; });

  /* ===== من كتالوج Motion v1 ===== */
  /* the count speeds up and stops dead at 1.05s; COUNT_TICKS are the moments a tick belongs on */
  const countU = p => Math.pow(clamp(p / 1.05), 1.8);
  const COUNT_TICKS = Array.from({ length: 14 }, (_, n) => +(1.05 * Math.pow(n / 14, 1 / 1.8)).toFixed(3));
  const parse = t => { const m = /([^\d]*)([\d,]*\.?\d+)(.*)/.exec(t) || ['', '', '0', '']; return { pre: m[1], v: +m[2].replace(/,/g, ''), suf: m[3], dec: (m[2].split('.')[1] || '').length }; };
  const times = (c, n, last) => c.o.times || Array.from({ length: n }, (_, i) => n > 1 ? i * last / (n - 1) : 0);

  def('press-land', { ar: 'وصول بكبسة', fam: 'تأكيد', mean: ['وصول مهم', 'قرار'], phase: 'enter', dur: .55, impact: .12, demo: 'القرار', use: 'عنصر مهم بيوصل بكبسة وحدة حاسمة' },
    c => { const b = c.under(`inset:-.04em -.42em -.14em;${CARD}`); c.w.style.color = INK; return p => { const u = k(p, 0, .12, E.in2), d = p < .12 ? 0 : p < .2 ? 1 : 1 - k(p, .2, .5, E.back); b.style.boxShadow = `0 ${f(p < .12 ? .3 * (1 - u) + .12 : .12 * (1 - d))}em 0 ${INK}`; set(c.box, { s: mix(1.28, 1, u) - .025 * d, y: -.22 * (1 - u) + .11 * d, o: k(p, 0, .05) }); }; });
  def('keyword-grow', { ar: 'الكلمة المفتاحية بتكبر', fam: 'تأكيد', mean: ['هاي هي الكلمة', 'تركيز', 'أهمية'], phase: 'state', target: 'text', dur: .6, impact: .1, demo: 'السر هو السياق', use: 'الكلمة المهمة بتكبر وبتتلون وباقي السطر بيهدا. key = رقم الكلمة أو نصها' },
    c => { const W = c.words(), key = c.keyOf(W), g = c.o.grow || 1.4, K = W[key], push = K.w * (g - 1) / 2; K.el.style.transformOrigin = '50% 62%'; return p => { const u = k(p, 0, .42, E.back), v = k(p, 0, .42); W.forEach((x, n) => n === key ? set(x.el, { s: mix(1, g, u) }) : set(x.el, { x: (x.x > K.x ? 1 : -1) * push * u, s: mix(1, .94, v), o: mix(1, .4, v) })); K.el.style.color = `color-mix(in srgb,${ACC} ${f(v * 100)}%,${INK})`; }; });
  def('dot-track', { ar: 'نقطة بتلحق الكلام', fam: 'تأكيد', mean: ['تتبع الصوت', 'إرشاد العين'], phase: 'enter', target: 'text', dur: 1.9, impact: 0, demo: 'شوف كيف بتمشي', use: 'نقطة بتوقف عند الكلمة المنقالة. times = توقيت كل كلمة' },
    c => { const W = c.words(), T = times(c, W.length, 1.45), d = mk(c.box, ABS + `left:0;top:-.2em;width:.26em;height:.26em;margin:-.13em;border-radius:50%;background:${ACC}`), X = W.map(w => w.x + w.w / 2); return p => { let n = 0; while (n < T.length - 1 && p >= T[n + 1]) n++; const u = n ? k(p, T[n], T[n] + .26, E.io3) : 1, x = n ? mix(X[n - 1], X[n], u) : X[0]; set(d, { x, y: -.42 * Math.sin(Math.PI * u) * (n > 0), sx: 1 + .5 * Math.sin(Math.PI * u) * (n > 0), s: k(p, 0, .18, E.back) }); W.forEach((w, i) => { const a = i === 0 ? k(p, 0, .12) : k(p, T[i] + .1, T[i] + .24), z = i < T.length - 1 ? k(p, T[i + 1], T[i + 1] + .2) : 0; w.el.style.opacity = f(mix(.28, 1, a) - .3 * z); set(w.el, { y: -.05 * a * (1 - z) }); }); }; });
  def('morph-word', { ar: 'كلمة بتصير كلمة', fam: 'تحوّل', mean: ['تحوّل معنى', 'استبدال'], phase: 'state', target: 'text', dur: .8, impact: .56, demo: 'صعبة', demo2: 'سهلة', use: 'كلمة بتتحول لكلمة تانية بنفس المكان، حرف لحرف' },
    c => { const h = mk(c.box, ABS + 'left:50%;top:0;translate:-50% 0;white-space:nowrap'), b = mk(h, 'position:relative;white-space:nowrap', c.o.text2 || ''); const A = letters(c.w), B = letters(b), a = A.list, z = B.list, at = (L, l) => l.cx - L.W / 2, N = Math.max(a.length, z.length), pick = (l, i) => l[Math.min(l.length - 1, Math.round(i * (l.length - 1) / Math.max(1, N - 1)))];
      const P = Array.from({ length: N }, (_, i) => [pick(a, i), pick(z, i)]); a.forEach(x => x.to = (P.find(q => q[0] === x) || P[0])[1]); z.forEach(x => x.from = (P.find(q => q[1] === x) || P[0])[0]);
      return p => { A.whole(p <= 0); B.whole(p >= .8); if (p <= 0) B.layer.style.opacity = 0; if (p >= .8) A.layer.style.opacity = c.w.style.opacity = 0; const go = (x, L, o, M, n, dir) => { const u = k(p, n * .03, .5 + n * .03, E.io3), dx = at(M, o) - at(L, x), m = Math.sin(Math.PI * u), same = x.c === o.c; set(x.el, { x: dir ? dx * u : dx * (1 - u), y: -.1 * m, sx: 1 + .25 * m * !same, sy: 1 - .4 * m * !same, blur: same ? 0 : .07 * m, o: dir ? (same ? +(u < .5) : 1 - k(u, .3, .62, E.lin)) : (same ? +(u >= .5) : k(u, .38, .7, E.lin)) }); }; a.forEach((x, n) => go(x, A, x.to, B, n, 1)); z.forEach((x, n) => go(x, B, x.from, A, n, 0)); set(c.box, { s: 1 + .07 * wob(p, .56, 2.4, 9) }); }; });
  def('bar-grow', { ar: 'شريط بيكبر مع الرقم', fam: 'تحوّل', mean: ['مقارنة', 'تقدم', 'رقم'], phase: 'enter', target: 'number', dur: 1.3, impact: 1.05, demo: '87%', use: 'رقم حقيقي مع شريطه. بلا % لازم value بين 0 و1' },
    c => { const n = parse(c.o.text), full = c.o.value ?? (/[%٪]/.test(n.suf) ? n.v / 100 : 1), W = c.o.width || 5, rtl = c.o.dir !== 'ltr'; c.w.textContent = ' '; c.w.style.width = W + 'em'; const t = mk(c.box, ABS + `left:0;right:0;top:1.35em;height:.5em;border-radius:.25em;border:.035em solid ${INK};background:${PAPER};overflow:hidden`), i = mk(t, ABS + `inset:0;background:${ACC};transform-origin:${rtl ? '100%' : '0'} 50%`), l = mk(c.box, ABS + `top:0;left:0;direction:ltr;font-variant-numeric:tabular-nums;white-space:nowrap`, c.o.text), lw = l.offsetWidth / parseFloat(getComputedStyle(l).fontSize); return p => { const u = countU(p), q = u * full; i.style.transform = `scaleX(${f(q)})`; l.textContent = n.pre + (p >= 1.05 ? n.v : n.v * u).toLocaleString('en-US', { minimumFractionDigits: n.dec, maximumFractionDigits: n.dec }) + n.suf; const w = lw, tip = rtl ? W * (1 - q) : W * q; l.style.width = f(w) + 'em'; l.style.textAlign = 'center'; set(l, { x: clamp(tip - w / 2, 0, W - w), s: 1 + .14 * wob(p, 1.05, 2.2, 9), o: k(p, 0, .1) }); set(t, { sx: k(p, 0, .14), sy: 1 + .16 * wob(p, 1.05, 2.6, 9) }); }; });
  def('word-by-word', { ar: 'كلمة كلمة', fam: 'تتابع', mean: ['كلام بينقال هلأ'], phase: 'enter', target: 'text', dur: 1.7, impact: 0, demo: 'كل كلمة بوقتها', use: 'كابشن مع الصوت، أول كلمة عاليمين. times = توقيت كل كلمة، key = الكلمة الحاملة' },
    c => { const W = c.words(), T = times(c, W.length, 1.25), key = c.keyOf(W); return p => W.forEach((w, n) => { const u = k(p, T[n], T[n] + .24, n === key ? E.back : E.out3), now = n === T.length - 1 || p < T[n + 1]; set(w.el, { y: .34 * (1 - u), s: n === key ? mix(.6, 1, u) : mix(.86, 1, u), o: k(p, T[n], T[n] + .09) }); w.el.style.color = n === key || (now && p >= T[n]) ? ACC : INK; }); });
  def('verb-cascade', { ar: 'شلال أفعال', fam: 'تتابع', mean: ['تعداد أفعال', 'إنجاز'], phase: 'enter', target: 'items', dur: 1.75, impact: 0, demo: '', items: ['بيبحث', 'بيكتب', 'بيصمم', 'بينشر'], use: 'أفعال ورا بعض بنفس الإيقاع' },
    c => { c.w.textContent = ' '; const N = c.o.items.length, T = times(c, N, 1.35), s = c.o.dir === 'ltr' ? 1 : -1, e = c.o.items.map((t, n) => { const x = mk(c.box, ABS + 'left:50%;top:50%;translate:-50% -50%;white-space:nowrap', t); x.dir = 'auto'; return x; }); return p => e.forEach((x, n) => { const v = n - (N - 1) / 2, u = k(p, T[n], T[n] + .26, E.out5), z = n < N - 1 ? k(p, T[n + 1], T[n + 1] + .2) : 0; set(x, { x: s * v * 1.05 - s * 1.7 * (1 - u), y: v * 1.08, s: mix(1.12, .96, z), o: k(p, T[n], T[n] + .08) * mix(1, .42, z) }); x.style.color = z < .5 ? ACC : INK; }); });
  def('scene-rise', { ar: 'مشهد بيطلع', fam: 'انتقال مشهد', mean: ['تقدم', 'فصل جديد'], phase: 'state', target: 'scene', dur: .85, impact: .1, demo: 'المشكلة', demo2: 'الحل', use: 'المشهد الجديد بيطلع والقديم بيروح. from وto ممكن يكونوا عناصر كاملة، وsize بالـem' },
    c => { const [w, h] = c.o.size || [5.6, 3.1]; c.w.textContent = ''; c.w.style.cssText += `width:${w}em;height:${h}em;overflow:hidden;display:block;border-radius:${c.o.radius ?? .3}em`; const S = (n, t, bg, fg) => { const e = mk(c.w, ABS + `inset:0;display:flex;align-items:center;justify-content:center;background:${bg};color:${fg}`); n ? e.appendChild(n) : e.append(t || ''); return e; }, a = S(c.o.from, c.o.text, PAPER, INK), b = S(c.o.to, c.o.text2, ACC, 'var(--m-on,#fff)'); return p => { const u = k(p, 0, .7, E.io3); set(a, { y: -h * .42 * u, s: 1 - .1 * u, o: 1 - .5 * u }); set(b, { y: h * (1 - u) - .09 * wob(p, .7, 2.6, 12) * 0 }); b.style.borderRadius = f(.6 * Math.sin(Math.PI * u)) + 'em'; b.style.visibility = p > 0 ? 'visible' : 'hidden'; }; });
  def('conclusion-press', { ar: 'كبسة الخلاصة', fam: 'انتقال مشهد', mean: ['خلاصة', 'قفل'], phase: 'state', target: 'text', dur: 1.1, impact: .42, demo: 'الفكرة منك', items: ['قالب', 'صوت', 'حركة'], use: 'كل شي بيهدا والجملة الأخيرة بتثبت بكبستين' },
    c => { const N = c.o.items.length, e = c.o.items.map((t, n) => mk(c.box, ABS + CARD + `left:50%;top:50%;translate:-50% -50%;font-size:.62em;padding:0 .5em .1em`, t)); return p => { const u = k(p, 0, .34, E.io3); e.forEach((x, n) => { const v = (N - 1) / 2 - n; set(x, { x: v * mix(3.5, 2.5, u), y: mix(0, -2.1, u), s: mix(1, .72, u), o: mix(1, .45, u) }); }); const d = a => p < a ? 0 : Math.exp(-(p - a) * 13) * (1 - Math.exp(-(p - a) * 70)) * 1.5; set(c.w, { s: mix(1.9, 1.12, k(p, .28, .42, E.in2)) - .12 * d(.42) - .12 * d(.6), y: .25, o: k(p, .28, .36) }); }; });
  def('outro-lock', { ar: 'قفل الختام', fam: 'انتقال مشهد', mean: ['نهاية', 'توقيع'], phase: 'enter', target: 'text', dur: 1.5, impact: .62, demo: 'ai.byrawan', demo2: 'تابعني', use: 'الاسم وزر المتابعة بآخر لقطة. img = رابط الصورة الرسمية' },
    c => { c.w.style.fontSize = '.8em'; const im = c.o.img ? mk(c.box, ABS + `left:50%;bottom:108%;width:2em;height:2em;margin-left:-1em;border-radius:50%;background:center/cover url("${c.o.img}")`) : null, b = mk(c.box, ABS + CARD + `left:50%;top:128%;translate:-50% 0;display:flex;align-items:center;gap:.3em;padding:.04em .5em .12em .34em;font-size:.62em;direction:rtl`), ic = mk(b, `position:relative;width:.95em;height:.95em;border-radius:.25em;background:${ACC};flex:none;margin-top:.08em`), q = [0, 90].map(r => mk(ic, ABS + `left:22%;right:22%;top:50%;height:.12em;margin-top:-.06em;border-radius:.06em;background:var(--m-on,#fff);rotate:${r}deg`)), v = svg(ic, 'inset:27% 22%', '0 0 100 80', `<path ${stroke.replace(ACC, 'var(--m-on,#fff)')} style="stroke-width:.12em" d="M4 42 L36 74 L96 6"/>`).querySelector('path'); mk(b, '', c.o.text2 || ''); return p => { if (im) set(im, { s: k(p, 0, .34, E.back) }); set(c.w, { y: .7 * (1 - k(p, .06, .4)), o: k(p, .06, .18) }); const d = a => p < a ? 0 : p < a + .07 ? k(p, a, a + .07) : 1 - k(p, a + .07, a + .24), z = d(.62) + d(.8); set(b, { s: k(p, .26, .54, E.back) * (1 - .1 * z) }); const on = k(p, .82, 1.0); q.forEach(x => x.style.opacity = f(1 - on)); drawn(v, on); b.style.background = p >= .82 ? GOOD : PAPER; }; });

  /* two full panels in one frame; from/to may be real elements, size in em */
  function scenes(c, clip) {
    const [w, h] = c.o.size || [5.6, 3.1], rad = c.o.radius ?? .3;
    c.w.textContent = ''; c.w.style.cssText += `width:${w}em;height:${h}em;display:block;border-radius:${rad}em;overflow:${clip ? 'hidden' : 'visible'}`;
    const S = (n, t, bg, fg) => { const e = mk(c.w, ABS + `inset:0;display:flex;align-items:center;justify-content:center;background:${bg};color:${fg};border-radius:${clip ? 0 : rad}em`); n ? e.appendChild(n) : e.append(t || ''); return e; };
    return { w, h, S, a: () => S(c.o.from, c.o.text, PAPER, INK), b: () => S(c.o.to, c.o.text2, ACC, 'var(--m-on,#fff)') };
  }
  const rays = (c, n, r0, len) => Array.from({ length: n }, (_, i) => { const a = i / n * 360; const e = mk(c.box, ABS + `left:50%;top:50%;width:${len}em;height:.07em;margin:-.035em 0 0;border-radius:.04em;background:${ACC};transform-origin:0 50%`); return { e, a }; });

  def('pop-in', { ar: 'طلوع فجأة', fam: 'دخول', mean: ['ظهور مفاجئ', 'منتج'], phase: 'enter', dur: .55, impact: .03, demo: 'هوب', use: 'عنصر بيطلع فجأة بحجمه الكامل، منتج أو مفاجأة' },
    c => { const R = rays(c, 12, 0, .34), rx = c.W / 2 + .25, ry = c.H / 2 + .05; return p => { const u = k(p, 0, .1, E.out3); set(c.w, { s: mix(.62, 1.16, u) - .16 * k(p, .1, .3, E.io3) - .03 * wob(p, .3, 3, 10), o: p > 0 ? 1 : 0 }); const v = k(p, .04, .42); R.forEach(({ e, a }) => { const t = a * Math.PI / 180, d = mix(.75, 1.3, v); e.style.transform = `translate(${f(Math.cos(t) * rx * d)}em,${f(Math.sin(t) * ry * d)}em) rotate(${a}deg) scaleX(${f(p < .04 ? 0 : Math.sin(Math.PI * mix(.25, 1, v)))})`; }); }; });
  def('push-out', { ar: 'دفشة لبرا', fam: 'خروج', mean: ['إزاحة', 'استبدال'], phase: 'exit', dur: .55, impact: .16, demo: 'برا', use: 'عنصر بينزاح برا الشاشة. بيطلع مع اتجاه القراية، وdir بيعكسه' },
    c => { const d = rtlOf(c.o) ? -1 : 1; c.w.style.transformOrigin = '50% 100%'; return p => { const w = k(p, 0, .14) * (1 - k(p, .14, .22)), u = k(p, .16, .55, E.in2); set(c.w, { x: -d * .34 * w + d * 12 * u, skew: d * 9 * w - d * 17 * k(p, .16, .28), sx: 1 - .06 * w + .12 * u, o: 1 - k(p, .48, .55, E.lin) }); }; });
  def('highlight-knock', { ar: 'طقطقة تمييز', fam: 'تأكيد', mean: ['انتبه هون', 'تمييز'], phase: 'emph', dur: .75, impact: .05, demo: 'انتبه هون', use: 'دقتين على عنصر موجود أصلا' },
    c => { const b = c.under(`inset:-.02em -.3em -.12em;border-radius:.3em;background:${SOFT}`), L = [-58, -35, -12].map((a, i) => ({ a, e: mk(c.box, ABS + `right:-.42em;top:-.06em;width:.4em;height:.08em;border-radius:.04em;background:${ACC};transform-origin:0 50%`) })); return p => { const n = a => p < a ? 0 : p < a + .05 ? k(p, a, a + .05) : 1 - k(p, a + .05, a + .24), z = Math.max(n(0), n(.2)); set(c.w, { s: 1 + .09 * z, r: -1.6 * n(0) + 1.6 * n(.2) }); set(b, { o: p <= 0 ? 0 : p < .45 ? .55 + .45 * z : .55 * (1 - k(p, .45, .75)), s: 1 + .05 * z }); L.forEach(({ a, e }) => { e.style.transform = `translateX(.36em) rotate(${a}deg) translateX(${f(.1 + .14 * z)}em) scaleX(${f(z)})`; }); }; });
  def('page-turn', { ar: 'قلبة صفحة', fam: 'انتقال مشهد', mean: ['قصة', 'فصل', 'ورقي'], phase: 'state', target: 'scene', dur: .95, impact: .2, demo: 'الفصل الأول', demo2: 'الفصل التاني', use: 'قلبة بين فكرتين، وبتقلب متل الكتاب العربي: الكعب عاليمين' },
    c => { const q = scenes(c), d = c.o.dir === 'ltr' ? -1 : 1, side = d > 0 ? '100%' : '0%'; const b = q.S(c.o.to, c.o.text2, PAPER, INK), sh = mk(b, ABS + `inset:0;border-radius:inherit;background:linear-gradient(to ${d > 0 ? 'left' : 'right'},rgba(23,23,32,.42),rgba(23,23,32,0) 70%)`), a = q.S(c.o.from, c.o.text, PAPER, INK), a2 = mk(a, ABS + `inset:0;border-radius:inherit;background:#171720;opacity:0`), bk = q.S(null, '', SOFT, INK);[a, bk].forEach(e => { e.style.transformOrigin = side + ' 50%'; e.style.boxShadow = '0 0 .05em rgba(23,23,32,.5)'; }); b.style.boxShadow = '0 0 .05em rgba(23,23,32,.5)'; return p => { const u = k(p, 0, .85, E.io3), g = 180 * u, T = `perspective(14em) rotateY(${f(d * g)}deg) skewY(${f(-d * 3 * Math.sin(Math.PI * u))}deg)`; a.style.transform = bk.style.transform = T; a.style.visibility = g < 90 ? 'visible' : 'hidden'; bk.style.visibility = g >= 90 && p < .95 ? 'visible' : 'hidden'; bk.style.opacity = f(1 - k(p, .72, .93, E.lin)); a2.style.opacity = f(.22 * Math.sin(Math.PI * Math.min(u, .5))); sh.style.opacity = f(p <= 0 ? 0 : 1 - k(u, .35, 1, E.lin)); }; });
  def('swipe-premium', { ar: 'سوايب ناعم', fam: 'انتقال مشهد', mean: ['انتقال منتج', 'نعومة'], phase: 'state', target: 'scene', dur: .9, impact: .1, demo: 'اللقطة الأولى', demo2: 'اللقطة التانية', use: 'سحبة ناعمة بين لقطتين. الجديدة بتيجي من اليسار متل السوايب العربي، وdir بيعكسه' },
    c => { const q = scenes(c, true), d = c.o.dir === 'ltr' ? 1 : -1, a = q.a(), dim = mk(a, ABS + 'inset:0;background:#171720;opacity:0'), b = q.b(), io5 = u => u < .5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2; return p => { const u = k(p, 0, .9, io5); b.style.boxShadow = `0 0 .9em rgba(23,23,32,${f(.35 * Math.min(1, u * 12))})`; set(a, { x: -d * q.w * .28 * u, s: 1 - .06 * u }); dim.style.opacity = f(.3 * u); set(b, { x: d * q.w * (1 - u) }); b.style.visibility = p > 0 ? 'visible' : 'hidden'; b.style.borderRadius = f(.5 * Math.sin(Math.PI * u)) + 'em'; }; });
  def('camera-push', { ar: 'الكاميرا بتقرّب', fam: 'كاميرا', mean: ['اقتراب', 'تركيز متزايد'], phase: 'state', dur: 2, impact: 1.6, demo: 'ركّز معي', use: 'تقريب هادي عالعنصر. depth:false بيشيل نقاط العمق' },
    c => { const R = rng(4), D = c.o.depth === false ? [] : Array.from({ length: 16 }, (_, n) => { const z = .3 + R() * .7, a = n / 16 * 6.28 + R() * .3, d = 1.6 + R() * 1.5; return { z, x: Math.cos(a) * (d + c.W * .32), y: Math.sin(a) * d * .62, e: mk(c.box, ABS + `left:50%;top:50%;width:${f(.1 + .14 * z)}em;height:${f(.1 + .14 * z)}em;margin:-.08em;border-radius:50%;background:${n % 3 ? SOFT : ACC};z-index:-1`) }; }); return p => { const u = k(p, 0, 2, x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2); set(c.w, { s: 1 + .34 * u }); D.forEach(q => { const g = 1 + (.25 + 1.1 * q.z) * u; set(q.e, { x: q.x * g, y: q.y * g, s: 1 + q.z * .8 * u, o: .75 - .35 * q.z * u }); }); }; });

  const CATALOG = {"drop-in": ["دخول", "P0"], "push-in-right": ["دخول", "P0"], "push-in-left": ["دخول", "P0"], "rise-in": ["دخول", "P0"], "zoom-in-from-dot": ["دخول", "P0"], "letters-fall": ["دخول", "P1"], "letters-rise": ["دخول", "P1"], "scatter-gather": ["دخول", "P1"], "stack-in": ["دخول", "P0"], "type-in": ["دخول", "P1"], "shrink-away": ["خروج", "P0"], "fade-dim": ["خروج", "P0"], "fly-by": ["خروج", "P2"], "press-land": ["تأكيد", "P0"], "keyword-grow": ["تأكيد", "P0"], "dot-track": ["تأكيد", "P0"], "stamp-in": ["تأكيد", "P1"], "stretch-release": ["تحوّل", "P1"], "flip-turn": ["تحوّل", "P0"], "morph-word": ["تحوّل", "P1"], "count-up": ["تحوّل", "P0"], "bar-grow": ["تحوّل", "P1"], "word-by-word": ["تتابع", "P0"], "verb-cascade": ["تتابع", "P0"], "list-build": ["تتابع", "P0"], "focus-shift": ["تتابع", "P0"], "scene-rise": ["انتقال مشهد", "P0"], "conclusion-press": ["انتقال مشهد", "P0"], "outro-lock": ["انتقال مشهد", "P0"], "pop-in": ["دخول", "P1"], "push-out": ["خروج", "P1"], "highlight-knock": ["تأكيد", "P1"], "page-turn": ["انتقال مشهد", "P1"], "swipe-premium": ["انتقال مشهد", "P1"], "camera-push": ["كاميرا", "P1"]};
  const EXTRA_FAM = {"slam": "دخول", "zoom-cam": "دخول", "flip-in": "دخول", "focus-in": "دخول", "crack": "تحوّل", "swap-roll": "تحوّل", "merge": "تتابع", "link": "تتابع", "balance": "تتابع", "fan": "تتابع", "orbit": "تتابع", "progress": "تتابع", "bars": "تتابع"};
  for (const id in defs) { const m = defs[id], q = CATALOG[id]; m.catalog = !!q; m.priority = q ? q[1] : null; m.fam = q ? q[0] : EXTRA_FAM[id] || m.fam; }

  function byLetter(c, _, draw, each) {
    const L = letters(c.w), N = L.list.length, gap = N > 1 ? Math.min(.09, (c.d.dur - each - .2) / (N - 1)) : 0;
    return p => { L.whole(p >= c.d.dur); L.list.forEach((e, n) => draw(e, p - n * gap, n)); };
  }

  /* ---------- context ---------- */
  function context(host, d, o) {
    const keep = !o.text && d.target === 'any' ? [...host.childNodes] : null;
    host.textContent = '';
    const box = mk(host, 'position:relative;isolation:isolate;white-space:nowrap;line-height:1.35', null, 'm-box');
    const w = mk(box, 'position:relative;white-space:nowrap;will-change:transform', keep ? null : (o.text || ' '), 'm-w');
    box.dir = rtlOf(o) ? 'rtl' : 'ltr';
    if (keep) keep.forEach(n => w.appendChild(n));
    const fs = parseFloat(getComputedStyle(w).fontSize);
    const c = { host, box, w, o, d, W: w.offsetWidth / fs, H: w.offsetHeight / fs };
    c.copy = () => { const e = w.cloneNode(true); e.style.position = 'absolute'; e.style.inset = '0'; e.style.visibility = 'hidden'; e.setAttribute('aria-hidden', 'true'); box.appendChild(e); return e; };
    c.ghosts = n => Array.from({ length: n }, () => { const e = w.cloneNode(true); e.style.position = 'absolute'; e.style.inset = '0'; e.style.opacity = 0; e.style.zIndex = -1; e.style.color = ACC; e.setAttribute('aria-hidden', 'true'); box.appendChild(e); return e; });
    c.under = css => mk(box, ABS + 'z-index:-1;' + css);
    c.second = () => mk(box, ABS + 'left:50%;top:0;white-space:nowrap;margin-left:0;translate:-50% 0', o.text2 || '');
    c.cube = (e, a) => { e.style.transformOrigin = '50% 50% -.62em'; e.style.backfaceVisibility = 'hidden'; e.style.transform = `perspective(6em) rotateX(${f(a)}deg)`; };
    /* a line split into words, each kept whole; x and w in em from the left edge */
    c.words = () => {
      const t = o.text.trim().split(/\s+/); w.textContent = '';
      const els = t.map((x, n) => { if (n) w.append(' '); const e = mk(w, 'position:relative', x); return e; });
      const b = w.getBoundingClientRect(), sc = b.width / w.offsetWidth || 1;
      return els.map(el => { const q = el.getBoundingClientRect(); return { el, x: (q.left - b.left) / sc / fs, w: q.width / sc / fs }; });
    };
    c.keyOf = W => { const K = o.key; if (typeof K === 'number') return clamp(K, 0, W.length - 1); const n = W.findIndex(x => x.el.textContent === K); return n < 0 ? W.length - 1 : n; };
    /* two words side by side; the first one spoken sits on the right in Arabic */
    c.pair = gap => {
      w.textContent = ' ';
      const a = mk(box, ABS + 'top:0;white-space:nowrap', o.text), b = mk(box, ABS + 'top:0;white-space:nowrap', o.text2 || '');
      const aw = a.offsetWidth / fs, bw = b.offsetWidth / fs, W = aw + bw + gap, rtl = rtlOf(o);
      const A = { x: rtl ? bw + gap : 0, w: aw }, B = { x: rtl ? 0 : aw + gap, w: bw };
      w.style.width = f(W) + 'em'; a.style.left = f(A.x) + 'em'; b.style.left = f(B.x) + 'em';
      c.PW = W; c.gapX = (rtl ? bw : aw) + gap / 2;
      return { a, b, A, B };
    };
    c.cards = (cw, ch, css = 'display:flex;align-items:center;justify-content:center;padding-bottom:.06em') => {
      w.textContent = ' ';
      return o.items.map(t => { const e = mk(box, ABS + CARD + `left:50%;top:50%;width:${cw}em;height:${ch}em;margin:${-ch / 2}em ${-cw / 2}em;box-sizing:border-box;` + css); const s = mk(e, 'font-size:.72em;line-height:1.2', t); s.dir = 'auto'; return e; });
    };
    return c;
  }

  /* ---------- public ---------- */
  function mount(host, id, opts = {}) {
    if (typeof host === 'string') host = document.querySelector(host);
    const d = defs[id]; if (!d) throw new Error(`Motion "${id}" not found`);
    const o = { start: 0, speed: 1, ...(d.items ? { items: d.items } : {}), ...opts };
    if (d.target === 'text' && !o.text) o.text = host.textContent.trim();
    const c = context(host, d, o), draw = d.build(c);
    /* real word times are in seconds from start, so they are never stretched */
    const dur = o.times ? Math.max(...o.times) + .45 : d.dur, sp = o.times ? 1 : o.duration ? d.dur / o.duration : o.speed;
    const end = o.start + dur / sp;
    const inst = {
      id, el: host, start: o.start, end, impact: o.start + d.impact / sp,
      cue: { motion: id, start: o.start, impact: o.start + d.impact / sp, end },
      seek(t) {
        const raw = (t - o.start) * sp, p = Math.max(0, raw);
        /* after the end only looping details (the caret) keep reading the clock */
        draw(id === 'type-in' ? p : Math.min(p, dur));
        const gone = (d.phase === 'enter' && raw < 0) || (d.phase === 'exit' && raw >= dur);
        c.box.style.visibility = gone ? 'hidden' : '';
        return inst;
      }
    };
    return inst.seek(o.start - 1);
  }
  /* several units on one clock; drive(list) also follows HyperFrames' seek event */
  function drive(list) {
    const go = t => list.forEach(m => m.seek(t));
    root.addEventListener('hf-seek', e => go(e.detail.time));
    go(0); return go;
  }
  const meta = () => Object.values(defs).map(({ build, ...m }) => m);
  const find = q => meta().filter(m => m.mean.some(x => x.includes(q)) || m.ar.includes(q));
  root.Motion = { mount, drive, meta, find, defs, countTicks: COUNT_TICKS, version: '0.4.0' };
})(window);
