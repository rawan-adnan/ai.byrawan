/*! ريل جيجي — the story template (11-story) with five scenes of its own: bad, tools, pack, good, comment.
 *  Same clock, same libraries and same sound rules as reel.js; data.js is the script, style.js the look.
 *  Every frame is a function of the time (hf-seek), so start-here/export.mjs renders it the same way every time.
 */
(function (root) {
  'use strict';
  const S = root.STYLE, R = root.REEL;
  if (!S || !R) { document.body.insertAdjacentHTML('beforeend', '<pre style="color:#c00">style.js or data.js is missing</pre>'); return; }
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), out = u => 1 - Math.pow(1 - clamp(u), 3);
  const back = u => { u = clamp(u); return 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); };

  /* ── the script, read into lines of words (as reel.js) ─────────────────── */
  function words(say) {
    const o = [];
    String(say).replace(/\[([^\]]+)\]|\*([^*]+)\*|(\S+)/g, (m, box, key, w) => {
      if (box) box.split(/\s+/).forEach(x => o.push({ w: x, kind: 'box' }));
      else if (key) key.split(/\s+/).forEach(x => o.push({ w: x, kind: 'key' }));
      else o.push({ w, kind: 'word' });
      return m;
    });
    return o;
  }
  const lines = R.lines.map(l => ({ ...l, words: words(l.say) }));

  /* ── timing: a voice (words from tools/captions.py) sets every word; without one, length and pace do ── */
  const HOLD = { bad: 3.1, tools: 1.2, pack: 2.4, good: 2.9, comment: 2.0 };
  const P = S.pace || {}, LEAD = P.lead ?? .4, GAP = P.gap ?? .55, K = P.speed ?? 1;
  const said = Array.isArray(R.words) ? R.words : (R.words && R.words.words) || [];
  const spoken = said.length ? said.slice() : null;
  let t = LEAD;
  lines.forEach(l => {
    l.words.forEach(w => {
      if (spoken && spoken.length) { const s = spoken.shift(); w.at = +s.start; w.end = +s.end; }
      else {
        w.at = t;
        const len = Array.from(w.w).length;
        /* the tool names come fast, one after the other */
        t += l.scene === 'tools' ? .5 : Math.min(.75, Math.max(.24, .14 + .045 * len)) * K + (w.kind !== 'word' ? .18 : 0);
        w.end = t;
      }
    });
    l.start = Math.max(0, l.words[0].at - .12);
    l.last = l.words[l.words.length - 1].end;
    l.extra = HOLD[l.scene] || 0;
    if (!spoken) t = l.last + l.extra + GAP;
  });
  lines.forEach((l, i) => { l.end = i < lines.length - 1 ? lines[i + 1].start : l.last + l.extra + GAP; });
  const outroAt = lines[lines.length - 1].end, OUTRO = R.handle ? 3.2 : 0;
  const duration = +(outroAt + OUTRO + .2).toFixed(2);
  root.TEMPLATE = { id: S.id, name: R.name || S.name, duration, identity: S.identity, reel: true };

  /* ── Gigi: one figure, a pose per line; big in the middle, small in the corner while a scene plays ── */
  const POSES = { idle: '01-idle', wave: '02-wave', happy: '03-happy', excited: '04-excited', love: '05-love', shy: '06-shy', think: '07-think', tired: '10-backache', sad: '12-cry', cry: '12-cry', laugh: '03-happy', shocked: '04-excited' };
  const pose = m => '../../characters-girl/static/' + (POSES[m] || POSES.idle) + '.svg';
  /* where she stands: [scale, x shift, y shift] — the corner keeps the middle free for the scene */
  const SPOT = { big: [1, 0, 0], corner: [.52, 318, 34] };
  const spotOf = l => (l && l.scene ? SPOT.corner : SPOT.big);

  root.TV2.boot(async (me) => {
    const stage = document.getElementById('stage'), units = [], trs = [], marks = [], fx = [];
    const p = me.palette, cue = root.TV2.cues;
    const push = c => cue.push(c);
    /* the tool names are in Latin letters: make sure the caption font's Latin half is loaded before the first frame */
    try { await document.fonts.load(`700 80px "${me.caption.id}"`, 'HyperFrames'); await document.fonts.load('700 80px "Times New Roman"', 'abc'); } catch (e) {}
    const trAt = (id, at) => { const d = root.Transition.defs[id] || {}; return at - (d.dur || 1) * (d.cut ?? .45); };

    /* background: the template's own (paper + light leak) */
    const bg = document.createElement('div'); bg.className = 'layer'; bg.id = 'bg'; stage.append(bg);
    root.Background.drive([].concat(S.background).map(id => root.Background.mount(bg, id, me.background)));

    /* Gigi */
    const fig = document.createElement('img'); fig.id = 'fig'; fig.alt = ''; stage.append(fig);
    const W = S.character.width || 600;
    Object.assign(fig.style, { position: 'absolute', zIndex: 4, width: W + 'px', left: '50%', marginLeft: -W / 2 + 'px', bottom: (S.character.bottom ?? 70) + 'px', transformOrigin: '50% 100%' });
    lines.forEach(l => { new Image().src = pose(l.mood); });
    let shown = '';
    root.TV2.onTime(tt => {
      const i = lines.findIndex(x => tt >= x.start && tt < x.end), l = lines[i];
      if (tt < lines[0].start) { fig.style.opacity = 0; return; }
      if (tt >= outroAt) { fig.style.opacity = Math.max(0, 1 - (tt - outroAt) / .3); return; }
      if (!l) return;
      const src = pose(l.mood); if (src !== shown) { fig.src = src; shown = src; }
      const a = spotOf(lines[i - 1]) , b = spotOf(l), u = out((tt - l.start) / .45);
      const s = a[0] + (b[0] - a[0]) * u, x = a[1] + (b[1] - a[1]) * u, y = a[2] + (b[2] - a[2]) * u;
      const pop = out((tt - l.start) / .28);
      fig.style.opacity = clamp((tt - lines[0].start) / .3);
      fig.style.transform = `translate(${x}px, ${y + (1 - pop) * 14}px) scale(${s * (.94 + .06 * pop)})`;
    });
    push({ motion: 'character', start: lines[0].start, impact: lines[0].start + .15, end: lines[0].start + .4, label: 'جيجي بتطلع', sound: 89, strength: 'soft', why: 'الشخصية بتبين' });

    /* one scene per line */
    lines.forEach((l, i) => {
      const sc = document.createElement('div'); sc.className = 'scene line-scene' + (l.scene ? ' with-scene' : ''); sc.id = 'L' + i; stage.append(sc);
      if (l.scene !== 'tools') {
        const cap = document.createElement('div'); cap.className = 'cap-block'; sc.append(cap);
        l.words.forEach(w => {
          const sp = document.createElement('span'); sp.className = 'w ' + w.kind; cap.append(sp);
          const m = root.Motion.mount(sp, (S.motion || {})[w.kind] || 'rise-in', { text: w.w, start: w.at });
          /* a small word gets the light tick #4 (its motion has no sound of its own), key and box words their weight */
          units.push(root.TV2.cue(m, w.w, w.kind === 'word' ? { weight: 'small', sound: 4 } : { weight: { key: 'big', box: 'box' }[w.kind] }));
          const mk = (S.marks || {})[w.kind];
          if (mk) marks.push({ el: sp, host: sc, kind: mk, at: w.at + .35 });
        });
      }
      const box = document.createElement('div'); box.className = 'scene-box'; if (l.scene) sc.append(box);
      const at = l.last + .05;   /* the scene starts when the line has been said */
      if (l.scene === 'bad') bad(box, at, l);
      if (l.scene === 'tools') tools(box, l);
      if (l.scene === 'pack') pack(box, l.start, at, lines.find(x => x.scene === 'tools'));
      if (l.scene === 'good') good(box, at);
      if (l.scene === 'comment') comment(box, at);
      if (i) {
        const id = S.transitions[(i - 1) % S.transitions.length];
        trs.push(root.TV2.cue(root.Transition.mount(stage, id, { from: '#L' + (i - 1), to: sc, start: trAt(id, l.start), ...me.transition }), 'انتقال', { role: 'cut', strength: 'soft', sound: S.cutSound }));
      }
    });

    /* ── bad: what Gigi got without the tools ───────────────────────────── */
    function frame(host, kind) {
      const f = document.createElement('div'); f.className = 'clip ' + kind; host.append(f);
      const scr = document.createElement('div'); scr.className = 'clip-screen'; f.append(scr);
      return { f, scr };
    }
    function bad(host, at, l) {
      const { f, scr } = frame(host, 'clip-bad');
      /* a character that is never the same one twice */
      const who = ['characters-girl/static/01-idle', 'characters-silhouette/static/black/01-stand', 'characters-bun/static/01-smug', 'characters-girl/static/04-excited', 'characters-cat/static/02-side-eye'];
      const im = document.createElement('img'); im.className = 'bad-fig'; scr.append(im);
      who.forEach(w => { new Image().src = '../../' + w + '.svg'; });
      /* Arabic as broken tools show it: letters cut apart and backwards, in a font with no Arabic style */
      const txt = 'كان يا ما كان', cap = document.createElement('div'); cap.className = 'bad-cap'; scr.append(cap);
      /* left to right in reading order (so it reads backwards), with a non-joiner after every letter so none of them connect */
      Array.from(txt).forEach(ch => { const s = document.createElement('span'); s.textContent = ch === ' ' ? '\u00a0\u00a0' : ch + '\u200c'; cap.append(s); });
      const rec = document.createElement('div'); rec.className = 'bad-bar'; f.append(rec);
      rec.innerHTML = '<i class="bad-wave"></i><i class="bad-head"></i><b>صوت</b><b class="bad-mot">حركة</b>';
      let lastWho = -1;
      root.TV2.onTime(tt => {
        const u = tt - at;
        f.style.opacity = clamp(u / .2);
        f.style.transform = `translateY(${(1 - out(u / .35)) * 60}px)`;
        /* choppy: the picture only moves 5 times a second */
        const q = Math.floor(Math.max(0, u) * 5) / 5, k = Math.floor(Math.max(0, u) / .45) % who.length;
        if (k !== lastWho) { im.src = '../../' + who[k] + '.svg'; lastWho = k; }
        const sk = [[1, 0, 0], [1.25, -9, 30], [.8, 7, -20], [1.1, 0, 10], [.9, -14, -30]][k];
        im.style.transform = `translateX(${sk[2]}px) scale(${sk[0]}) skewX(${sk[1]}deg)`;
        /* the words come late and jump about */
        const cv = clamp((u - .9) * 3);
        cap.style.opacity = cv > 0 ? 1 : 0;
        cap.style.transform = `translate(${(q * 97 % 3 - 1) * 14}px, ${(q * 53 % 3 - 1) * 10}px) rotate(${(q * 31 % 3 - 1) * 2.5}deg)`;
        /* the sound track and the motion track, side by side and out of step */
        rec.querySelector('.bad-head').style.left = (clamp(u / 3) * 100) + '%';
        rec.querySelector('.bad-mot').style.transform = `translateX(${-60 + clamp(u / 3) * 20}px)`;
      });
      /* the sound comes before the words appear: on purpose, this is the bad version */
      push({ motion: 'pop-in', start: at + .45, impact: at + .48, end: at + .7, label: 'الكلام المقلوب: الصوت قبل ما يطلع (غلط عن قصد)', sound: 27, strength: 'mid', why: 'النتيجة البشعة: صوت بمكان وحركة بمكان' });
      push({ motion: 'clip', start: at, impact: at + .2, end: at + .4, label: 'شاشة النتيجة البشعة بتطلع', desc: 'شاشة بتنزل', strength: 'soft' });
      /* a hand-drawn cross over it */
      marks.push({ rect: () => ({ x: 250, y: 740, w: 580, h: 480 }), host: host, kind: 'cross', at: at + 1.9, sound: 67, label: 'شطب النتيجة البشعة' });
    }

    /* ── tools: the five names land one after the other ────────────────── */
    function tools(host, l) {
      const col = document.createElement('div'); col.className = 'tool-col'; host.append(col);
      l.words.forEach((w, k) => {
        const chip = document.createElement('div'); chip.className = 'tool'; chip.textContent = w.w; col.append(chip);
        const tilt = [-3, 2.5, -1.5, 3, -2][k % 5];
        root.TV2.onTime(tt => {
          const u = (tt - w.at) / .32;
          chip.style.opacity = u > 0 ? 1 : 0;
          chip.style.transform = `translateY(${(1 - out(u)) * -40}px) scale(${u > 0 ? back(u) * .3 + .7 * out(u) : .7}) rotate(${tilt}deg)`;
        });
        push({ motion: 'stamp-in', start: w.at, impact: w.at + .2, end: w.at + .4, label: 'اسم أداة بينختم: ' + w.w, weight: 'mid', sound: [37, 21, 37, 21, 37][k], strength: k === 4 ? 'strong' : 'mid', why: 'كل أداة بتنزل وبتثبت' });
      });
      host.dataset.tools = '1';
    }

    /* ── pack: the five names go into one package, over the Paper Shaders «metaballs» ── */
    function pack(host, from, at, tl) {
      const glow = document.createElement('div'); glow.className = 'pack-glow'; host.append(glow);
      if (root.Shader) fx.push(root.Shader.mount(glow, 'metaballs', { palette: p, colors: [p.soft, '#f4e6d2', p.good], start: from }));
      const names = tl ? tl.words.map(w => w.w) : [];
      const boxEl = document.createElement('div'); boxEl.className = 'pack-box'; host.append(boxEl);
      boxEl.innerHTML = '<svg viewBox="0 0 300 260"><path class="pk-side" d="M30 90 L150 130 L150 250 L30 210Z"/><path class="pk-front" d="M150 130 L270 90 L270 210 L150 250Z"/><path class="pk-lid l" d="M30 90 L150 130 L120 60 L0 20Z"/><path class="pk-lid r" d="M150 130 L270 90 L300 20 L180 60Z"/></svg><span class="pk-label">باكج</span>';
      const lidL = boxEl.querySelector('.l'), lidR = boxEl.querySelector('.r'), lab = boxEl.querySelector('.pk-label');
      const start = [[-250, -300], [260, -300], [-300, -70], [300, -70], [0, -190]];
      const chips = names.map((n, k) => { const c = document.createElement('div'); c.className = 'tool mini'; c.textContent = n; host.append(c); return c; });
      root.TV2.onTime(tt => {
        glow.style.opacity = clamp((tt - from) / .5) * .75;
        boxEl.style.opacity = clamp((tt - from - .2) / .3);
        boxEl.style.transform = `translateY(${(1 - out((tt - from - .2) / .4)) * 80}px)`;
        chips.forEach((c, k) => {
          const t0 = at + k * .16, u = out((tt - t0) / .5), [x, y] = start[k];
          c.style.opacity = tt < from + .1 ? 0 : (u >= 1 ? 0 : 1);
          c.style.transform = `translate(${x * (1 - u)}px, ${y * (1 - u) + 40 * u}px) scale(${1 - .7 * u})`;
        });
        const shut = out((tt - at - 1.05) / .3);
        /* the flaps fold from open into the two halves of the top face */
        const L = (a, b2) => (a + (b2 - a) * shut).toFixed(1);
        lidL.setAttribute('d', `M30 90 L150 130 L${L(120, 150)} ${L(60, 50)} L${L(0, 90)} ${L(20, 70)}Z`);
        lidR.setAttribute('d', `M150 130 L270 90 L${L(300, 210)} ${L(20, 70)} L${L(180, 150)} ${L(60, 50)}Z`);
        lab.style.opacity = clamp((tt - at - 1.4) / .15);
        lab.style.transform = `translate(-50%, -50%) rotate(-6deg) scale(${tt > at + 1.4 ? back((tt - at - 1.4) / .3) : 1.6})`;
      });
      push({ motion: 'pack-box', start: from + .2, impact: from + .45, end: from + .6, label: 'العلبة بتنزل', desc: 'علبة بتنزل وبتخبط', strength: 'mid' });
      names.forEach((n, k) => push({ motion: 'shrink-away', start: at + k * .16, impact: at + k * .16 + .1, end: at + k * .16 + .5, label: n + ' بتفوت عالعلبة', strength: 'soft' }));
      push({ motion: 'pack-lid', start: at + 1.05, impact: at + 1.3, end: at + 1.35, label: 'العلبة بتتسكّر', sound: 1, strength: 'mid', why: 'كبسة: الغطا بيتسكّر' });
      push({ motion: 'stamp-in', start: at + 1.4, impact: at + 1.6, end: at + 1.7, label: 'ختم «باكج»', weight: 'box', why: 'ختم' });
    }

    /* ── good: the same little story, done with the tools ─────────────── */
    function good(host, at) {
      const { f, scr } = frame(host, 'clip-good');
      const im = document.createElement('img'); im.className = 'good-fig'; scr.append(im);
      im.src = '../../characters-girl/static/03-happy.svg';
      const cap = document.createElement('div'); cap.className = 'good-cap'; scr.append(cap);
      const sp = document.createElement('span'); cap.append(sp);
      units.push(root.TV2.cue(root.Motion.mount(sp, 'drop-in', { text: 'كان يا ما كان', start: at + .55 }), 'كان يا ما كان (صح)', { weight: 'big' }));
      root.TV2.onTime(tt => {
        const u = tt - at;
        f.style.opacity = clamp(u / .2);
        f.style.transform = `translateY(${(1 - out(u / .35)) * 60}px)`;
        im.style.transform = `translateY(${Math.sin(Math.max(0, u) * 3.2) * 6}px)`;
      });
      push({ motion: 'clip', start: at, impact: at + .2, end: at + .4, label: 'شاشة النتيجة الحلوة بتطلع', desc: 'شاشة بتنزل', strength: 'soft' });
      marks.push({ rect: () => ({ x: 760, y: 745, w: 105, h: 105 }), host: host, kind: 'check', at: at + 1.4, sound: 68, label: 'صح بخط الإيد' });
    }

    /* ── comment: «باكج» typed under the reel ─────────────────────────── */
    function comment(host, at) {
      const card = document.createElement('div'); card.className = 'cmt-card'; host.append(card);
      card.innerHTML = '<i class="cmt-av"></i><div class="cmt-body"><small>تعليق جديد</small><div class="cmt-text"><span></span><b class="cmt-caret"></b></div></div>';
      const txt = card.querySelector('.cmt-text span'), caret = card.querySelector('.cmt-caret'), word = 'باكج', T0 = at + .45, PER = .22;
      root.TV2.onTime(tt => {
        const u = tt - at;
        card.style.opacity = clamp(u / .15);
        card.style.transform = `translateY(${(1 - out(u / .35)) * 50}px) scale(${u > 0 ? .92 + .08 * back(u / .35) : .92})`;
        const n = Math.max(0, Math.min(word.length, Math.floor((tt - T0) / PER) + 1));
        txt.textContent = tt < T0 ? '' : word.slice(0, n);
        caret.style.opacity = Math.floor(tt * 2.5) % 2 ? .15 : 1;
      });
      push({ motion: 'comment-card', start: at, impact: at + .18, end: at + .4, label: 'خانة التعليق بتطلع', desc: 'فقاعة رسالة بتطلع', strength: 'soft' });
      push({ motion: 'comment-type', start: T0, impact: T0, end: T0 + PER * word.length, label: 'عم تنكتب «باكج» حرف حرف', sounds: [{ t: 0, sound: 9, strength: 'soft', len: PER * word.length }], why: 'تايبنج لآخر حرف' });
    }

    /* ── the closing card: one line, the name, the follow button, a heart ── */
    if (R.handle) {
      const sc = document.createElement('div'); sc.className = 'scene outro'; sc.id = 'Lend'; stage.append(sc);
      const col = document.createElement('div'); col.className = 'outro-col'; sc.append(col);
      if (R.closing) {
        const cap = document.createElement('div'); cap.className = 'cap-block outro-line'; col.append(cap);
        words(R.closing).forEach((w, k) => {
          const sp = document.createElement('span'); sp.className = 'w word'; cap.append(sp);
          units.push(root.TV2.cue(root.Motion.mount(sp, 'focus-in', { text: w.w, start: outroAt + .15 + k * .22 }), w.w, { weight: 'small', sound: 4 }));
        });
        const h = document.createElement('div'); h.className = 'outro-heart'; cap.append(h);
        root.TV2.cue(root.Elements.mount(h, 'icon-heart', { start: outroAt + .2 + words(R.closing).length * .22 - .5 }), 'قلب', { desc: 'قلب بيطلع', strength: 'soft' });
      }
      const n = document.createElement('div'); n.className = 'outro-name'; col.append(n); const s = document.createElement('span'); n.append(s);
      units.push(root.TV2.cue(root.Motion.mount(s, 'outro-lock', { text: R.handle, text2: R.follow || 'تابعني', start: outroAt + 1.1 }), 'بطاقة الختام: الاسم، زر المتابعة بيطلع وبينكبس'));
      const id = S.transitions[0];
      trs.push(root.TV2.cue(root.Transition.mount(stage, id, { from: '#L' + (lines.length - 1), to: sc, start: trAt(id, outroAt), ...me.transition }), 'انتقال', { role: 'cut', strength: 'soft', sound: S.cutSound }));
    }

    root.Motion.drive(units);
    root.Transition.drive(trs);
    if (fx.length) root.Shader.drive(fx);
    /* hand-drawn marks, measured where the words rest */
    const ghost = el => { let x = 0, y = 0, nd = el; while (nd && nd !== stage) { x += nd.offsetLeft; y += nd.offsetTop; nd = nd.offsetParent; }
      const g = document.createElement('div'); g.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${el.offsetWidth}px;height:${el.offsetHeight}px;visibility:hidden;pointer-events:none`; stage.append(g); return g; };
    const made = marks.map(m => {
      const where = m.rect ? { rect: m.rect() } : { target: ghost(m.el) };
      const s = root.Sketch.mount(m.host, m.kind, { ...where, start: m.at, color: m.kind === 'cross' ? '#b3261e' : p.accent, fill: p.soft, width: m.rect ? 10 : 6 });
      push({ motion: m.kind === 'box' ? 'sketch-box' : 'underline', start: m.at, impact: m.at + .1, end: m.at + .5, label: m.label || 'خط إيد حوالين الكلمة', sound: m.sound || 68, strength: 'soft', why: 'قلم بيرسم' });
      return s;
    });
    root.Sketch.drive(made);
  });

  /* ── her voice, if she records one: follows the reel's clock in the browser (export.mjs mixes it in) ── */
  const q = location.search;
  if (R.voice && !/[?&]render\b/.test(q) && !/[?&]t=/.test(q)) {
    const a = new Audio(R.voice); a.preload = 'auto';
    let last = -1, idle;
    root.addEventListener('hf-seek', e => {
      const tt = e.detail.time, dt = tt - last; last = tt;
      clearTimeout(idle); idle = setTimeout(() => a.pause(), 250);
      if (!(dt > 0 && dt < .25) || tt >= duration) { a.pause(); return; }
      if (a.paused) { a.currentTime = tt; a.play().catch(() => {}); }
      else if (Math.abs(a.currentTime - tt) > .2) a.currentTime = tt;
    });
  }
})(window);
