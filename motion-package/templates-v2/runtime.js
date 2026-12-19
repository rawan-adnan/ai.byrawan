/*! Templates v2 runtime — one clock for a 1080×1920 template, no dependencies.
 *  TV2.boot(build)  → applies the identity from window.TEMPLATE, waits for the fonts, runs build(me), then plays.
 *  In a normal browser it plays once with controls under the reel, and stops on its last frame.
 *  ?render  → no clock, no controls, no scaling: HyperFrames drives it with its own hf-seek events.
 *  ?t=3.2   → frozen at that second (for checking a frame).   ?mini → plays with no controls (for the overview page).
 *  Every library (Motion, Background, Transition, Elements, Characters) already listens to hf-seek,
 *  so the template only mounts things; this file only sends the time.
 */
(function (root) {
  'use strict';
  const q = new URLSearchParams(location.search);
  const RENDER = q.has('render'), MINI = q.has('mini'), FREEZE = q.has('t') ? +q.get('t') : null;
  /* sound plays in the page itself, and in a mini preview only when it asks for it (?mini&sound) */
  const SOUND = !RENDER && FREEZE == null && (!MINI || q.has('sound'));
  const cues = [], hooks = [];
  const seek = t => root.dispatchEvent(new CustomEvent('hf-seek', { detail: { time: t } }));
  root.addEventListener('hf-seek', e => hooks.forEach(f => f(e.detail.time)));

  /* keep a unit's timing for the sound sheet; returns what it was given */
  function cue(x, label, how) {
    const o = typeof how === 'string' ? { role: how } : (how || {});
    [].concat(x).forEach(i => { if (i && i.cue) cues.push({ ...i.cue, label: label || '', ...o }); });
    return x;
  }
  /* show an element only between two seconds (captions, lines, character poses) */
  function between(el, from, to) {
    el = typeof el === 'string' ? document.querySelector(el) : el;
    hooks.push(t => { el.style.visibility = t >= from && t < to ? '' : 'hidden'; });
    return el;
  }
  const onTime = f => hooks.push(f);
  /* one line of text that changes motion in place: e.g. typed in, then underlined.
     Each step is { motion, start, ... }; each one takes over the same spot at its start. */
  function chain(host, text, steps) {
    host = typeof host === 'string' ? document.querySelector(host) : host;
    host.style.display = 'inline-grid';
    return steps.map((s, i) => {
      const sp = document.createElement('span'); sp.style.gridArea = '1/1'; host.append(sp);
      const m = root.Motion.mount(sp, s.motion, { text, ...s });
      between(sp, i ? s.start : -1e9, steps[i + 1] ? steps[i + 1].start : 1e9);
      const { motion, start, text: _t, ...how } = s; return cue(m, s.label, how);
    });
  }

  function scaleStage(stage) {
    const wrap = document.createElement('div');
    wrap.id = 'tv2-wrap';
    stage.parentNode.insertBefore(wrap, stage); wrap.append(stage);
    const fit = () => {
      const bar = MINI ? 0 : 64, s = Math.min(innerWidth / 1080, (innerHeight - bar) / 1920);
      Object.assign(wrap.style, { width: 1080 * s + 'px', height: 1920 * s + 'px', position: 'relative', margin: '0 auto', overflow: 'hidden' });
      Object.assign(stage.style, { transform: `scale(${s})`, transformOrigin: '0 0', position: 'absolute', left: 0, top: 0 });
    };
    addEventListener('resize', fit); fit();
  }

  function controls(dur, state) {
    const css = document.createElement('style');
    css.textContent = `#tv2-bar{position:fixed;left:0;right:0;bottom:0;height:64px;display:flex;align-items:center;gap:12px;padding:0 16px;box-sizing:border-box;background:#14131c;color:#f4f1ea;font:500 15px/1 system-ui,sans-serif;direction:rtl;z-index:99}
#tv2-bar button{all:unset;cursor:pointer;padding:8px 12px;border-radius:10px;background:#2a2838;white-space:nowrap}#tv2-bar button:hover{background:#3b3850}
#tv2-bar input{flex:1;accent-color:#a99ce8;direction:ltr}#tv2-time{font-variant-numeric:tabular-nums;min-width:92px;text-align:center}
#tv2-cues{position:fixed;right:12px;bottom:76px;width:min(430px,92vw);max-height:60vh;overflow:auto;background:#fcfbf8;color:#171720;border-radius:14px;box-shadow:0 10px 40px #0006;padding:14px 16px;font:14px/1.5 system-ui,sans-serif;direction:rtl;display:none;z-index:99}
#tv2-cues table{width:100%;border-collapse:collapse}#tv2-cues td,#tv2-cues th{padding:4px 6px;border-bottom:1px solid #0001;text-align:right;vertical-align:top}#tv2-cues small{color:#666}`;
    document.head.append(css);
    const bar = document.createElement('div'); bar.id = 'tv2-bar';
    bar.innerHTML = `<button id="tv2-play">⏸ وقف</button><button id="tv2-again">↺ من الأول</button><input id="tv2-range" type="range" min="0" max="${dur}" step="0.01" value="0"><span id="tv2-time"></span><button id="tv2-sound">🔊 الصوت</button><button id="tv2-sheet">ورقة الأصوات</button><a href="../" style="color:#a99ce8;white-space:nowrap">كل القوالب</a>`;
    document.body.append(bar);
    const box = document.createElement('div'); box.id = 'tv2-cues'; document.body.append(box);
    const $ = id => document.getElementById(id), r = $('tv2-range');
    $('tv2-play').onclick = () => state.toggle();
    $('tv2-again').onclick = () => state.go(0, true);
    $('tv2-sound').onclick = () => { muted = !muted; if (muted) hush(); $('tv2-sound').textContent = muted ? '🔇 الصوت' : '🔊 الصوت'; };
    r.oninput = () => state.go(+r.value, false);
    $('tv2-sheet').onclick = () => { box.style.display = box.style.display === 'block' ? 'none' : 'block'; if (box.style.display === 'block') box.innerHTML = sheet(); };
    return (t, playing) => { r.value = t; $('tv2-time').textContent = t.toFixed(1) + ' / ' + dur + ' ث'; $('tv2-play').textContent = playing ? '⏸ وقف' : '▶ شغّل'; };
  }

  /* ── sound, by Rawan's rule ──────────────────────────────────────────────
     Every word and every element that appears has a sound that says how it appears, as strong
     as its motion, and as long as it: typing lasts (and repeats) until the last letter, a bar
     counting to 100 counts until it is full, a button pressed gets a button press, a chat that
     is typing gets typing. Each element is split into its real moments (the box comes up, the
     text is typed, the send button is pressed), read from its own timeline in the library code.
     A cue may name its own events: { sounds: [{ t, sound, strength, len }] }, t in seconds from
     its start, len for a sound that must last (it repeats its active part to cover it).
     A cue may instead describe itself: { desc: 'حرف عم يطلع' }; its sound then comes from the
     labels confirmed on the dashboard's «سمع الأصوات» tab (motion-package/hear/).                */
  const R = () => root.SOUND_RULES || { lib: {} };
  /* what each motion or element does, moment by moment: [t from start, sound, strength, len] */
  const MOMENTS = {
    'rise-in': [[.12, 31, 'soft']], 'drop-in': [[.3, 21, 'mid']], 'pop-in': [[.03, 27, 'mid']],
    'slam': [[.22, 1, 'strong']], 'stamp-in': [[.2, 37, 'mid']], 'press-land': [[.12, 1, 'mid']],
    'letters-rise': [[.1, 25, 'mid']], 'letters-fall': [[.3, 24, 'mid']], 'morph-word': [[.56, 123, 'mid']],
    'keyword-grow': [[.2, 27, 'mid']], 'zoom-in-from-dot': [[.3, 27, 'mid']], 'shrink-away': [[.1, 28, 'soft']],
    'push-in-right': [[.3, 22, 'mid']], 'push-in-left': [[.3, 23, 'mid']], 'conclusion-press': [[.2, 7, 'strong']],
    'strike': [[.08, 67, 'soft']], 'underline': [[.05, 67, 'soft']], 'marker': [[.05, 68, 'soft']],
    'type-in': [[0, 9, 'soft', 'all']],
    /* outro-lock: the name comes up, the follow button pops in, it is pressed twice, the tick draws */
    'outro-lock': [[.12, 31, 'soft'], [.4, 89, 'soft'], [.62, 1, 'mid'], [.8, 1, 'soft']],
    /* elements (seconds from their own code) */
    'ui-prompt': [[.05, 72, 'soft'], [.35, 9, 'soft', 1.55], [2.15, 1, 'mid']],   // box comes up, text typed, send pressed
    'ui-progress': [[.3, 122, 'soft', 1.3, 'fit']],                                  // the bar counts to 100 until full
    'ui-card': [[.3, 90, 'soft']],                                                   // a card opens
    'ui-chat': [[.1, 89, 'soft'], [.6, 9, 'soft', .9], [1.55, 89, 'soft']],          // question bubble, the AI typing, answer bubble
    'ui-phone': [[.25, 69, 'soft']],                                                 // the phone is set down
    'touch-tap': [[.35, 1, 'mid']],                                                  // a finger presses
    'mark-steps': [[.2, 89, 'soft'], [.45, 72, 'soft']],                             // the number badge pops, its title slides in
    'icon-save': [[.2, 89, 'soft']], 'icon-image': [[.2, 89, 'soft']], 'arrow-down': [[.2, 4, 'soft']],
    'page-turn': [[.05, 52, 'mid']]
  };
  /* how heavy a word is decides its sound, not only its level:
     small → a light short tick, mid → the sound of its own motion, big → a heavy landing (#101),
     box (a stamped / boxed important word) → a rubber stamp (#37), the loudest of all.
     big and box play their whole body, not a short touch. */
  const WEIGHT = { small: [4, 'soft'], mid: [null, 'mid'], big: [101, 'strong'], box: [37, 'max'] };
  const TARGET = { soft: -44, mid: -33, strong: -24, max: -18 };
  const gainOf = (s, st) => Math.min(1, Math.max(.02, Math.pow(10, (TARGET[st] - s.rms) / 20)));
  /* ── rule v2 (2026-12-19), measured on Rawan's own reels: few, soft sounds, well under the voice.
     Ordinary and small words are silent; an important word or a new element gets one soft tone (#124);
     an idea turning into another a quiet sweep (#128); a cut a short whoosh (#129); the outro rising tones (#126).
     Old ids named by templates are mapped through SOUND_RULES.remap (0 = silent). ?snd=old plays the old rule. */
  const V2 = () => R().v === 2 && q.get('snd') !== 'old';
  /* the template's sound style picks one sound per job from SOUND_RULES.palettes (soft = Rawan's reels, the default) */
  const feel2 = () => (root.TEMPLATE || {}).sound || (root.STYLE || {}).sound || 'soft';
  const J = job => { const P = R().palettes || {}; const v = (P[feel2()] || {})[job]; return v === undefined ? ((P.soft || {})[job] || 0) : v; };
  const JOB_OF = id => { if (id == null) return ''; const P = R().palettes || {}, f = P[feel2()] || {}, s = P.soft || {};
    for (const k in f) if (f[k] === id) return k; for (const k in s) if (s[k] === id) return k; return ((R().lib || {})[id] || {}).job || ''; };
  const LEVEL2 = { element: -27, bubble: -28, outro: -26, check: -28, swell: -36, cut: -29, press: -30, typing: -34, counter: -36,
                   land: -28, error: -28, sparkle: -32, hit: -26 };
  const gain2 = (s, id, st) => Math.min(1, Math.max(.02, Math.pow(10, ((LEVEL2[JOB_OF(id)] ?? -30) + (st === 'max' ? 2 : 0) - s.rms) / 20)));
  const SILENT2 = new Set(['character', 'icon-save', 'icon-image', 'arrow-down', 'ui-phone', 'page-turn', 'underline', 'strike', 'marker', 'circle', 'sketch-box']);
  const ELEMENT2 = { 'outro-lock': [{ t: .4, job: 'outro' }], 'conclusion-press': [{ t: .2, job: 'outro' }] };
  function remap2(id, motion) {
    if (id == null) return 0;
    if (typeof id === 'string') return J(id);
    if (motion === 'ui-chat' && id === 89) return J('bubble');
    if (id >= 124) return id;
    const m = (R().remap || {})[id];
    if (m === undefined) return id;
    return typeof m === 'string' ? J(m) : m;
  }
  function eventsOf(c) {
    if (!V2()) return eventsOld(c);
    if (c.role === 'quiet' || SILENT2.has(c.motion)) return [];
    const land = c.impact - c.start;
    if (c.weight) {
      if (c.weight !== 'big' && c.weight !== 'box') return [];
      const id = c.sound != null ? remap2(c.sound, c.motion) : J(c.weight === 'box' && J('land') ? 'land' : 'element');
      return id ? [{ t: land, sound: id, strength: c.weight === 'box' ? 'max' : 'strong', why: 'كلمة مهمة: صوت واحد' }] : [];
    }
    if (ELEMENT2[c.motion] && !c.sounds && c.sound == null) return ELEMENT2[c.motion].map(e => ({ t: e.t, sound: J(e.job) })).filter(e => e.sound);
    let ev = eventsOld(c);
    const textWord = !c.sounds && c.sound == null && (c.role || 'word') === 'word' && !/^(ui-|touch-|mark-|outro|count|bar-|morph)/.test(c.motion || '');
    if (textWord) return [];
    if (c.role === 'key' && !c.sounds && c.sound == null) {
      const k = (R().key || {})[c.motion];
      ev = [{ t: (ev[0] || {}).t ?? land, sound: k ? remap2(k, c.motion) : J('element') }];
    }
    return ev.map(e => ({ ...e, sound: remap2(e.sound, c.motion) })).filter(e => e.sound);
  }
  function eventsOld(c) {
    if (c.role === 'quiet') return [];
    let ev = c.sounds || (MOMENTS[c.motion] || []).map(([t, sound, strength, len, fit]) => ({ t, sound, strength, len, fit }));
    if (c.sound != null && !c.sounds) ev = ev.length ? ev.map((e, i) => i ? e : { ...e, sound: c.sound }) : [{ t: c.impact - c.start, sound: c.sound }];
    /* a cue that only says what it is ({ desc: 'زر عم ينضغط' }) gets its sound from the hearing labels (hear/pick.js) */
    if (!ev.length && c.desc && root.SoundPick) {
      const p = root.SoundPick.pick(c.desc, { strength: { soft: 'soft', strong: 'big', max: 'big' }[c.strength] || 'mid' });
      if (p) ev = [{ t: c.impact - c.start, sound: p.id, strength: c.strength || (p.moment === 'important' ? 'strong' : 'soft'), why: 'من وصفو: ' + c.desc }];
    }
    /* a scene cut with no sound named: a soft whoosh on the cut */
    if (!ev.length && c.role === 'cut') ev = [{ t: c.impact - c.start, sound: 105, strength: 'soft' }];
    if (c.strength && !c.sounds) ev = ev.map(e => ({ ...e, strength: c.strength }));
    if (c.weight && !c.sounds && ev.length) {
      const [snd, st] = WEIGHT[c.weight];
      ev = ev.map((e, i) => i ? e : { ...e, sound: c.sound ?? snd ?? e.sound, strength: c.strength || st, body: c.weight === 'big' || c.weight === 'box' });
    }
    return ev.map(e => ({ ...e, len: e.len === 'all' ? (c.end - c.start) : e.len }));
  }
  const BASE = new URL('../../', location.href).href;
  /* the hearing scripts load only when a cue describes itself instead of naming a sound */
  function descSounds() {
    if (root.SoundPick || !cues.some(c => c.desc)) return Promise.resolve();
    return ['labels.js', 'measures.js', 'results.js', 'pick.js'].reduce((p, f) => p.then(() => new Promise(r => {
      const s = document.createElement('script'); s.src = BASE + 'hear/' + f; s.onload = s.onerror = r; document.head.append(s);
    })), Promise.resolve());
  }
  let plan = [], bufs = {}, ctx = null, muted = false, last = null, voices = [];
  function buildPlan() {
    const out = [];
    cues.forEach(c => eventsOf(c).forEach(e => {
      const s = R().lib[e.sound]; if (!s) return;
      const st = e.strength || 'mid', hit = c.start + e.t;
      let at, len, off = s.onset, rate = e.rate || 1, loop = false;
      if (e.len) {
        /* it lasts as long as the motion: stretched a little to fit, or its active part repeats */
        const act = Math.max(.05, s.end - s.onset);
        if (e.fit) { rate = Math.min(1.25, Math.max(.75, act / e.len)); len = act / rate; at = hit + e.len - len; }
        else { at = hit; len = e.len; loop = len > act; }
      } else if (e.body) { at = Math.max(c.start, hit - (s.peak - s.onset)); len = Math.min(.6, Math.max(.2, s.end - s.onset)); }
      else if (s.full) { at = Math.max(c.start, hit - (s.peak - s.onset)); len = s.full; }
      else { at = Math.max(c.start, hit - (s.peak - s.onset)); len = (s.peak - s.onset) + s.tail; }
      out.push({ at, len, off, rate, loop, end: s.end, id: e.sound, vol: V2() ? gain2(s, e.sound, st) : gainOf(s, st), st, label: c.label, motion: c.motion, role: c.role, why: e.why || c.why || '' });
    }));
    plan = out.sort((a, b) => a.at - b.at).filter((o, i, A) => !A.some((p, j) => j < i && p.id === o.id && Math.abs(p.at - o.at) < .05));
    /* rule v2: room between sounds, like her reels (one sound every 8-12 s there; a template moves more, so about every 4 s).
       The sweep, the outro, typing and counting always play. A whoosh needs 6 s since the last whoosh and 1 s from any sound;
       any other sound needs 4 s since the last sound. */
    if (V2()) {
      const job = o => JOB_OF(o.id);
      const always = o => ['swell', 'outro', 'typing', 'counter', 'hit'].includes(job(o)) || o.loop;
      let lastAt = -1e9, lastCut = -1e9;
      plan = plan.filter(o => {
        if (always(o)) { if (!o.loop && !['typing', 'counter'].includes(job(o))) lastAt = o.at; return true; }
        if (job(o) === 'cut') { if (o.at - lastCut < 6 || o.at - lastAt < 1) return false; lastCut = lastAt = o.at; return true; }
        if (o.at - lastAt < 4) return false;
        lastAt = o.at; return true;
      });
    }
    plan.forEach(o => { if (!(o.id in bufs)) bufs[o.id] = null; });
  }
  async function load() {
    if (!ctx) ctx = new (root.AudioContext || root.webkitAudioContext)();
    await Promise.all(Object.keys(bufs).map(async id => {
      if (bufs[id]) return;
      try { const r = await fetch(BASE + R().lib[id].src); bufs[id] = await ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { bufs[id] = null; }
    }));
  }
  function play(o) {
    const b = bufs[o.id]; if (!ctx || !b) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), now = ctx.currentTime;
    src.buffer = b;
    /* the rules: each repeat a little different, ±3% pitch and ±1.5 dB */
    src.playbackRate.value = o.rate * (1 + (Math.random() - .5) * .06);
    if (o.loop) { src.loop = true; src.loopStart = o.off; src.loopEnd = Math.min(b.duration, o.end); }
    const v = o.vol * Math.pow(10, (Math.random() - .5) * 3 / 20), fade = Math.min(.08, o.len / 3);
    g.gain.setValueAtTime(v, now); g.gain.setValueAtTime(v, now + Math.max(.01, o.len - fade)); g.gain.linearRampToValueAtTime(0, now + o.len);
    src.connect(g).connect(ctx.destination); src.start(now, o.off, o.loop ? o.len + .02 : (o.len + .02) * src.playbackRate.value);
    voices.push(src); src.onended = () => { voices = voices.filter(x => x !== src); };
  }
  function hush() { voices.forEach(v => { try { v.stop(); } catch (e) {} }); voices = []; }
  function hear(t) {
    if (!SOUND || muted || !ctx) { last = t; return; }
    if (last != null && t > last && t - last < .5) plan.forEach(o => { if (o.at > last && o.at <= t) play(o); });
    last = t;
  }

  /* a cue sheet: when each motion lands, and which library sound plays with it */
  function sheet() {
    const L = R().lib, st = { soft: 'خفيفة', mid: 'متوسطة', strong: 'قوية', max: 'أقوى شي' };
    const rows = plan.map(o => { const s = L[o.id]; return `<tr><td>${o.at.toFixed(2)}<br><small>${o.len.toFixed(2)} ث</small></td><td><b>${o.label || o.motion}</b><br><small>${o.motion} · ${st[o.st]}${o.loop ? ' · بيتكرر' : ''}${o.rate !== 1 ? ' · ممطوط' : ''}</small></td><td>#${o.id} ${s.name}<br><small>${o.why ? o.why + '<br>' : ''}${s.rms} dB · قمة ${s.pdb} dB · ضربة ${s.attack} ms · ${s.dur} ث</small></td></tr>`; }).join('');
    const quiet = cues.filter(c => !eventsOf(c).length).map(c => c.label || c.motion).join('، ');
    return `<b>ورقة الأصوات</b><br><small>${V2() ? 'القاعدة الجديدة: أصوات قليلة وناعمة متل ريلز روان. الكلمات العادية ساكتة، الكلمة المهمة نغمة وحدة، التحويل سويب، القطع ووش. ?snd=old بيشغّل القديمة.' : 'كل كلمة وكل عنصر بيظهر إلو صوت بيعبّر عن طريقة ظهوره، بقوة حركته وطولها.'} الجدول بـruntime.js (MOMENTS) والقياسات من build-sound-map.py.</small><table><tr><th>ثانية</th><th>شو عم يصير</th><th>الصوت</th></tr>${rows}</table>${quiet ? '<small>بلا صوت: ' + quiet + '</small>' : ''}`;
  }

  function boot(build) {
    const T = root.TEMPLATE || {}, dur = T.duration || 10, stage = document.getElementById('stage');
    stage.dataset.duration = dur;
    const me = Identity.apply(stage, T.identity || {});
    const ready = me.ready.then(() => build(me, T)).then(() => seek(FREEZE ?? 0));
    root.__hf = root.__hf || {}; root.__hf.buildReady = root.__hf.buildReady || {}; root.__hf.buildReady.scene = ready;
    root.TV2.ready = ready;
    if (RENDER) return ready;
    scaleStage(stage);
    if (FREEZE != null) { document.body.classList.add('tv2-frozen'); return ready; }
    /* a template plays once and stops on its last frame. Only the silent overview (?mini with no sound) loops. */
    const LOOP = MINI && !SOUND;
    let t0 = 0, cur = 0, playing = true, ui = null;
    const tell = what => { try { parent !== root && parent.postMessage({ tv2: what }, '*'); } catch (e) {} };
    const state = {
      toggle() { if (!playing && cur >= dur - .01) return state.go(0, true); playing = !playing; t0 = performance.now() - cur * 1000; if (!playing) hush(); ui && ui(cur, playing); },
      go(t, play) { cur = t; t0 = performance.now() - t * 1000; if (play) playing = true; hush(); last = null; seek(cur); ui && ui(cur, playing); },
      stop() { playing = false; hush(); ui && ui(cur, playing); }
    };
    /* the dashboard can stop or restart the preview */
    addEventListener('message', e => { const m = e.data && e.data.tv2; if (m === 'stop') state.stop(); if (m === 'again') state.go(0, true); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) state.stop(); });
    ready.then(async () => {
      if (!MINI) ui = controls(dur, state);
      await descSounds();
      buildPlan();
      if (SOUND) {
        try { await load(); } catch (e) {}
        /* browsers start sound only after a click: in the page itself the first click starts the reel again with sound */
        if (ctx && ctx.state !== 'running') {
          try { await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 300))]); } catch (e) {}
        }
        if (ctx && ctx.state !== 'running' && !MINI) {
          const hint = document.createElement('div');
          hint.textContent = '🔈 كبسي بأي مكان لتسمعي الصوت';
          hint.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:99;background:#14131cdd;color:#fff;padding:10px 18px;border-radius:12px;font:500 16px system-ui,sans-serif;pointer-events:none';
          document.body.append(hint);
          addEventListener('pointerdown', () => { hint.remove(); ctx.resume().then(() => state.go(0, true)); }, { once: true });
        }
      }
      t0 = performance.now(); cur = 0; seek(0);
      const tick = now => {
        if (playing) {
          let t = Math.max(0, (now - t0) / 1000);
          if (t >= dur) { if (LOOP) { t0 = now; t = 0; } else { t = dur - .001; playing = false; tell('ended'); } }
          cur = t; seek(cur); hear(cur); ui && ui(cur, playing);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }).catch(e => { document.body.insertAdjacentHTML('beforeend', `<pre style="color:#c00;position:fixed;top:0;left:0;z-index:999;background:#fff;padding:12px">${e && e.stack || e}</pre>`); throw e; });
    return ready;
  }
  root.TV2 = { boot, cue, between, onTime, chain, seek, cues, version: '0.1.0' };
})(window);
