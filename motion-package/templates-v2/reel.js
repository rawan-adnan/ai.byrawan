/*! Reel engine — one script in, one whole reel out, in the look of a ready template.
 *
 *  A template folder has three files:
 *    style.js  window.STYLE: the look (palette, fonts, background, character, how words move, transitions, pace).
 *              Fixed: this is what the buyer chose by choosing the template.
 *    data.js   window.REEL: the buyer's script. The only file they edit.
 *    index.html loads the libraries, style.js, data.js and this file.
 *
 *  data.js:
 *    window.REEL = {
 *      name: 'حكاية',                    // shown in lists
 *      handle: 'ai.byrawan', follow: 'تابعني',   // the closing card ('' for none)
 *      character: 'characters-girl',     // optional: another character family, or '' for none
 *      voice: 'voice.mp3',               // optional: the buyer's voice recording, in the template folder. Plays with the reel, and export.mjs mixes it in
 *      words: null,                      // optional: word times from tools/captions.py, [{ w, start, end }], to follow a voice
 *      lines: [
 *        { say: 'كنت مفكرة إنو الـAI *صعب*', mood: 'think' },
 *        { say: 'بس طلع [أسهل] مما بتتخيل', mood: 'happy', icon: 'icon-idea' },
 *        { say: 'اكتبلو هالجملة', prompt: 'اكتبلي كابشن لكافيه صغير' }
 *      ]
 *    };
 *  In a line: *word* is an important word (bigger, heavier sound), [word] is the one word that matters most (boxed or stamped).
 *  mood picks the character's pose: idle, wave, happy, excited, love, shy, think, sad, shocked, tired, cry, laugh.
 *  icon (any icon- element) pops above the line; prompt shows a prompt box being typed (for screen templates).
 *
 *  Timing: with words (a voice), every word appears on its own spoken time. Without, each word's time comes from its
 *  length and the template's pace, so a script alone already makes a reel.
 */
(function (root) {
  'use strict';
  const S = root.STYLE, R = root.REEL;
  if (!S || !R) { document.body.insertAdjacentHTML('beforeend', '<pre style="color:#c00">style.js or data.js is missing</pre>'); return; }

  /* ── the script, read into lines of words ─────────────────────────────── */
  function words(say) {
    const out = [];
    String(say).replace(/\[([^\]]+)\]|\*([^*]+)\*|(\S+)/g, (m, box, key, w) => {
      if (box) box.split(/\s+/).forEach(x => out.push({ w: x, kind: 'box' }));
      else if (key) key.split(/\s+/).forEach(x => out.push({ w: x, kind: 'key' }));
      else out.push({ w, kind: 'word' });
      return m;
    });
    /* English words in a row stay one piece ("Claude Duet"), or the right-to-left row would swap them */
    return out.reduce((a, w) => {
      const p = a[a.length - 1];
      if (p && p.kind === w.kind && /[A-Za-z0-9]$/.test(p.w) && /^[A-Za-z]/.test(w.w)) p.w += ' ' + w.w; else a.push(w);
      return a;
    }, []);
  }
  const lines = R.lines.map(l => ({ ...l, words: words(l.say) }));

  /* ── timing ───────────────────────────────────────────────────────────── */
  const P = S.pace || {}, LEAD = P.lead ?? .4, GAP = P.gap ?? .55, K = P.speed ?? 1;
  /* words: the list itself, or the whole words.json that tools/captions.py writes ({ words: [...] }) */
  const said = Array.isArray(R.words) ? R.words : (R.words && R.words.words) || [];
  const spoken = said.length ? said.slice() : null;
  let t = LEAD;
  lines.forEach((l, li) => {
    l.words.forEach((w, wi) => {
      if (spoken && spoken.length) { const s = spoken.shift(); w.at = +s.start; w.end = +s.end; }
      else {
        w.at = t;
        const len = Array.from(w.w).length;
        t += Math.min(.75, Math.max(.24, .14 + .045 * len)) * K + (w.kind !== 'word' ? .18 : 0);
        w.end = t;
      }
    });
    l.start = Math.max(0, l.words[0].at - .12);
    l.extra = (l.prompt ? 2.6 : 0) + (l.icon ? .2 : 0);
    if (!spoken) t = l.words[l.words.length - 1].end + l.extra + GAP;
  });
  lines.forEach((l, i) => { l.end = i < lines.length - 1 ? lines[i + 1].start : l.words[l.words.length - 1].end + l.extra + GAP; });
  const outroAt = lines[lines.length - 1].end, OUTRO = R.handle ? 2.6 : 0;
  const duration = +(outroAt + OUTRO + .2).toFixed(2);

  root.TEMPLATE = { id: S.id, name: R.name || S.name, duration, identity: S.identity, sound: S.sound || 'soft', reel: true };

  /* ── characters: a mood, in any family, finds its nearest pose ─────────── */
  const POSES = {
    'characters-girl': { idle: '01-idle', wave: '02-wave', happy: '03-happy', excited: '04-excited', love: '05-love', shy: '06-shy', think: '07-think', tired: '10-backache', sleepy: '11-sleepy', sad: '12-cry', cry: '12-cry', shocked: '04-excited', laugh: '03-happy' },
    'characters-blob': { idle: '01-rest', love: '02-love', wave: '03-wave', think: '04-think', sad: '05-sad', shocked: '06-shocked', excited: '07-excited', happy: '07-excited', shy: '08-shy', tired: '09-sleepy', sleepy: '09-sleepy', laugh: '10-laugh', cry: '05-sad' },
    'characters-cat': { idle: '01-rest', think: '02-side-eye', happy: '10-purr', love: '10-purr', excited: '07-zoomies', sad: '06-sigh', tired: '06-sigh', shocked: '08-judge', laugh: '03-slow-blink', wave: '09-stretch', shy: '05-ignore', cry: '06-sigh' },
    'characters-bun': { idle: '01-smug', happy: '09-giggle', laugh: '09-giggle', excited: '07-victory', think: '05-unimpressed', sad: '08-bored', tired: '08-bored', shocked: '03-eye-roll', wave: '02-hair-flip', love: '04-wink', shy: '06-shrug', cry: '08-bored' },
    'characters-silhouette/static/white': { idle: '01-stand', wave: '02-wave', think: '04-think', happy: '08-celebrate', excited: '08-celebrate', love: '05-idea', shocked: '07-confused', sad: '12-tired', tired: '12-tired', laugh: '08-celebrate', shy: '07-confused', cry: '12-tired' },
    'characters-silhouette/static/black': { idle: '01-stand', wave: '02-wave', think: '04-think', happy: '08-celebrate', excited: '08-celebrate', love: '05-idea', shocked: '07-confused', sad: '12-tired', tired: '12-tired', laugh: '08-celebrate', shy: '07-confused', cry: '12-tired' }
  };
  const family = R.character === '' ? null : (R.character || (S.character && S.character.family) || null);
  const poseSrc = mood => {
    const map = POSES[family] || {}, f = map[mood] || map.idle || Object.values(map)[0];
    const dir = family.includes('/static/') ? family : family + '/static';
    return '../../' + dir + '/' + f + '.svg';
  };

  /* ── build ────────────────────────────────────────────────────────────── */
  root.TV2.boot((me) => {
    const stage = document.getElementById('stage'), units = [], trs = [], marks = [], fx = [];
    const p = me.palette, useTr = !!(S.transitions && S.transitions.length && root.Transition);
    /* a transition starts early enough that its cut lands on the first frame of the new line */
    const trAt = (id, at) => { const d = root.Transition.defs[id] || {}; return at - (d.dur || 1) * (d.cut ?? .45); };
    /* background: one library background for the whole reel, plus an optional overlay */
    if (S.background && root.Background) {
      const bg = document.createElement('div'); bg.className = 'layer'; bg.id = 'bg'; stage.append(bg);
      const layers = [].concat(S.background).map(id => root.Background.mount(bg, id, me.background));
      root.Background.drive(layers);
    }
    /* character: one figure that changes pose with each line */
    let fig = null;
    if (family) {
      fig = document.createElement('img'); fig.id = 'fig'; fig.alt = ''; stage.append(fig);
      const c = S.character || {};
      Object.assign(fig.style, { position: 'absolute', zIndex: 3, width: (c.width || 520) + 'px', left: c.left != null ? c.left + 'px' : '', right: c.right != null ? c.right + 'px' : '', bottom: (c.bottom ?? 120) + 'px', transformOrigin: '50% 100%' });
      if (c.left == null && c.right == null) { fig.style.left = '50%'; fig.style.marginLeft = -(c.width || 520) / 2 + 'px'; }
      lines.forEach(l => { const im = new Image(); im.src = poseSrc(l.mood || 'idle'); });
      let shown = '';
      root.TV2.onTime(tt => {
        const l = lines.find(x => tt >= x.start && tt < x.end) || (tt < lines[0].start ? null : lines[lines.length - 1]);
        if (!l || tt >= outroAt) { fig.style.opacity = tt >= outroAt ? Math.max(0, 1 - (tt - outroAt) / .3) : 0; return; }
        const src = poseSrc(l.mood || 'idle'); if (src !== shown) { fig.src = src; shown = src; }
        const u = Math.min(1, (tt - l.start) / .28), e = 1 - Math.pow(1 - u, 3);
        fig.style.opacity = tt < lines[0].start + .3 ? Math.min(1, (tt - lines[0].start) / .3) : 1;
        fig.style.transform = `scale(${.94 + .06 * e}) translateY(${(1 - e) * 14}px)`;
      });
      root.TV2.cues.push({ motion: 'character', start: lines[0].start, impact: lines[0].start + .15, end: lines[0].start + .4, label: 'الشخصية بتطلع', sound: 89, strength: 'soft', why: 'الشخصية بتبين' });
    }
    /* one scene per line */
    lines.forEach((l, i) => {
      const sc = document.createElement('div'); sc.className = 'scene line-scene'; sc.id = 'L' + i; stage.append(sc);
      /* with transitions, Transition.drive keeps exactly one scene on; without, each line shows only in its own time */
      if (!useTr) root.TV2.between(sc, l.start, i === lines.length - 1 ? outroAt : l.end);
      if (l.icon && root.Elements) {
        const ic = document.createElement('div'); ic.className = 'icon'; sc.append(ic);
        root.TV2.cue(root.Elements.mount(ic, l.icon, { start: l.start }), 'أيقونة');
      }
      const cap = document.createElement('div'); cap.className = 'cap-block'; sc.append(cap);
      /* video-style lines (caption-layout.js, Rawan's rule from 2026-12-19): short centred lines broken where the meaning
         breaks, not a paragraph that wraps when space runs out. STYLE.captions = 'flow' keeps the old wrapping. */
      let rowOf = null;
      if (root.CaptionLayout && S.captions !== 'flow') {
        const sizes = root.CaptionLayout.breaks(l.words.map(w => ({ w: w.w, key: w.kind !== 'word' })), { keyScale: 1.6, ...(S.captionLayout || {}) });
        rowOf = []; sizes.forEach((k, r) => { for (let n = 0; n < k; n++) rowOf.push(r); });
        cap.classList.add('cl-rows');
        const last = new Set(); sizes.reduce((i, k) => { last.add(i + k - 1); return i + k; }, 0);
        l.words.forEach((w, wi) => { if (last.has(wi) && wi < l.words.length - 1) w.w = w.w.replace(/[،,]$/, ''); });   // a comma at a line end: the break says it
      }
      const rows = [];
      const host = wi => { if (!rowOf) return cap; const r = rowOf[wi]; if (!rows[r]) { rows[r] = document.createElement('div'); rows[r].className = 'cl-row'; cap.append(rows[r]); } return rows[r]; };
      l.words.forEach((w, wi) => {
        const sp = document.createElement('span'); sp.className = 'w ' + w.kind; host(wi).append(sp);
        const motion = (S.motion || {})[w.kind] || 'rise-in';
        const m = root.Motion.mount(sp, motion, { text: w.w, start: w.at });
        units.push(root.TV2.cue(m, w.w, { weight: { word: 'small', key: 'big', box: 'box' }[w.kind] }));
        const mk = (S.marks || {})[w.kind];
        if (mk && root.Sketch) marks.push({ el: sp, host: sc, kind: mk, at: w.at + .35 });
      });
      if (l.prompt && root.Elements) {
        const pr = document.createElement('div'); pr.className = 'prompt'; sc.append(pr);
        root.TV2.cue(root.Elements.mount(pr, 'ui-prompt', { start: l.words[l.words.length - 1].end + .1, text: l.prompt }), 'البرومبت: المربع، الكتابة، زر الإرسال');
      }
      /* the move from the line before: the template's own transition */
      if (i && useTr) {
        const id = S.transitions[(i - 1) % S.transitions.length];
        trs.push(root.TV2.cue(root.Transition.mount(stage, id, { from: '#L' + (i - 1), to: sc, start: trAt(id, l.start), ...me.transition }), 'انتقال', { role: 'cut', strength: 'soft', ...(S.cutSound ? { sound: S.cutSound } : {}) }));
      }
    });
    /* the closing card */
    if (R.handle) {
      const sc = document.createElement('div'); sc.className = 'scene outro'; sc.id = 'Lend'; stage.append(sc);
      const n = document.createElement('div'); n.className = 'outro-name'; sc.append(n); const s = document.createElement('span'); n.append(s);
      if (!useTr) root.TV2.between(sc, outroAt, 1e9);
      units.push(root.TV2.cue(root.Motion.mount(s, 'outro-lock', { text: R.handle, text2: R.follow || 'تابعني', start: outroAt + .15 }), 'بطاقة الختام: الاسم، زر المتابعة بيطلع وبينكبس'));
      if (useTr)
        trs.push(root.TV2.cue(root.Transition.mount(stage, S.transitions[0], { from: '#L' + (lines.length - 1), to: sc, start: trAt(S.transitions[0], outroAt), ...me.transition }), 'انتقال', { role: 'cut', strength: 'soft', ...(S.cutSound ? { sound: S.cutSound } : {}) }));
    }
    root.Motion.drive(units);
    if (trs.length) root.Transition.drive(trs);
    /* hand-drawn marks need the words laid out first */
    if (marks.length && root.Sketch) {
      /* measure the word where it rests, not where its entrance animation has it now (offsets ignore transforms) */
      const ghost = el => { let x = 0, y = 0, n = el; while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
        const g = document.createElement('div'); g.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${el.offsetWidth}px;height:${el.offsetHeight}px;visibility:hidden;pointer-events:none`; stage.append(g); return g; };
      const made = marks.map(m => { const s = root.Sketch.mount(m.host, m.kind, { target: ghost(m.el), start: m.at, color: p.accent, fill: p.soft }); root.TV2.cues.push({ motion: m.kind === 'box' ? 'sketch-box' : 'underline', start: m.at, impact: m.at + .1, end: m.at + .5, label: 'خط إيد حوالين الكلمة', sound: 68, strength: 'soft', why: 'قلم بيرسم حوالين الكلمة' }); return s; });
      root.Sketch.drive(made);
    }
  });

  /* ── the buyer's voice: follows the reel's clock while it plays (not when rendering, in a silent preview or on a still) ── */
  const q = location.search;
  if (R.voice && !/[?&]render\b/.test(q) && !/[?&]t=/.test(q) && !(/[?&]mini\b/.test(q) && !/[?&]sound\b/.test(q))) {
    const a = new Audio(R.voice); a.preload = 'auto';
    let last = -1, idle;
    root.addEventListener('hf-seek', e => {
      const t = e.detail.time, dt = t - last; last = t;
      clearTimeout(idle); idle = setTimeout(() => a.pause(), 250);          // the clock stopped: stop the voice too
      if (!(dt > 0 && dt < .25) || t >= duration) { a.pause(); return; }     // a jump, the start, or the end
      if (a.paused) { a.currentTime = t; a.play().catch(() => {}); }
      else if (Math.abs(a.currentTime - t) > .2) a.currentTime = t;
    });
  }
})(window);
