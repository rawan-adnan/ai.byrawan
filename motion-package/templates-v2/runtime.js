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
      return cue(m, s.label, { role: s.role || 'word', ...(s.sound ? { sound: s.sound } : {}) });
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
     Every ordinary word gets one and the same soft sound. Only a word that matters
     (its meaning or its place in the scene) gets its own sound, and that sound follows
     how the word moves: typed in → typing, falls from above → drop, comes up → slide up,
     grows / pops → zoom, stamped → stamp. Scene cuts get one soft whoosh. Decoration,
     backgrounds, icons, characters: no sound. The table lives in build-sound-map.py.
     Each cue has a role: 'word' (default), 'key', 'cut' or 'quiet'.                     */
  const R = () => root.SOUND_RULES || { lib: {}, key: {} };
  function soundFor(c) {
    const r = R(), role = c.role || 'word';
    if (role === 'quiet') return null;
    const id = c.sound || (role === 'cut' ? r.cut : role === 'key' ? (r.key[c.motion] ?? r.keyDefault) : r.word);
    const s = id == null ? null : r.lib[id]; return s ? { ...s, id, role } : null;
  }
  /* the sound is as strong as the motion: a small soft move gets a quiet sound, a big hit a loud one.
     Each cue says its strength ('soft', 'mid', 'strong'); the level comes from the sound's measured loudness. */
  const TARGET = { soft: -42, mid: -34, strong: -26 };
  function gainFor(s, c) {
    const t = TARGET[c.strength || (s.role === 'cut' ? 'soft' : 'mid')];
    return Math.min(1, Math.max(.02, Math.pow(10, (t - s.rms) / 20)));
  }
  const BASE = new URL('../../', location.href).href;
  let plan = [], bufs = {}, ctx = null, muted = false, last = null, voices = [];
  function buildPlan() {
    const out = [];
    cues.slice().sort((a, b) => a.impact - b.impact).forEach(c => {
      const s = soundFor(c); if (!s) return;
      /* the sound never comes before the picture; its peak sits on the frame the motion lands */
      let at, len;
      if (s.hold || c.hold) { at = c.start; len = Math.max(.25, (c.end - c.start) + .1); }
      else if (s.full) { at = Math.max(c.start, c.impact - (s.peak - s.onset)); len = s.full; }
      else { at = Math.max(c.start, c.impact - (s.peak - s.onset)); len = (s.peak - s.onset) + s.tail; }
      out.push({ at, len, id: s.id, role: s.role, vol: gainFor(s, c), hold: !!(s.hold || c.hold), off: (c.hold && !s.hold) ? Math.max(0, s.peak - .02) : s.onset, label: c.label, motion: c.motion });
    });
    /* budget: a word sound right on top of another sound is dropped; at most ~3 a second */
    plan = out.filter((o, i) => !(o.role === 'word' && out.some((p, j) => j !== i && Math.abs(p.at - o.at) < (p.role === 'word' ? .22 : .3) && (p.role !== 'word' || j < i))));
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
    const b = bufs[o.id], s = R().lib[o.id]; if (!ctx || !b) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), now = ctx.currentTime;
    src.buffer = b;
    /* a long motion with a short sound (typing a long line): the sound repeats to cover it */
    if (o.hold && o.len > b.duration - o.off) { src.loop = true; src.loopStart = o.off; src.loopEnd = b.duration; }
    /* the rules: each repeat a little different, ±3% pitch and ±1.5 dB */
    src.playbackRate.value = 1 + (Math.random() - .5) * .06;
    const v = o.vol * Math.pow(10, (Math.random() - .5) * 3 / 20);
    g.gain.setValueAtTime(v, now); g.gain.setValueAtTime(v, now + Math.max(.01, o.len - .08)); g.gain.linearRampToValueAtTime(0, now + o.len);
    src.connect(g).connect(ctx.destination); src.start(now, o.off, o.len + .02);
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
    const rows = cues.slice().sort((a, b) => a.impact - b.impact).map(c => {
      const s = soundFor(c), heard = plan.some(o => o.motion === c.motion && o.label === c.label);
      const why = { word: 'كلمة عادية، بلا صوت', key: 'كلمة مهمة: صوت حركتها', cut: 'تنقل مشهد', quiet: 'زينة، بلا صوت' }[c.role || 'word'];
      const st = { soft: 'خفيفة', mid: 'متوسطة', strong: 'قوية' }[c.strength || (c.role === 'cut' ? 'soft' : 'mid')];
      return `<tr><td>${c.impact.toFixed(2)}</td><td><b>${c.label || c.motion}</b><br><small>${c.motion}${s && heard ? ' · حركة ' + st : ''}</small></td><td>${s && heard ? '#' + s.id + ' ' + s.name + '<br><small>' + (c.why || why) + '<br>' + s.rms + ' dB · قمة ' + s.pdb + ' dB · ضربة ' + s.attack + ' ms · ' + s.dur + ' ث</small>' : '<small>بلا صوت<br>' + why + '</small>'}</td></tr>`;
    }).join('');
    return `<b>ورقة الأصوات</b><br><small>الصوت بس إذا بيعبّر عن يلي عم يصير بهاللحظة: كتابة ← تايبنج، زر ← كبسة زر، نزول ← نزول، تنقل ← ووش ناعم. غير هيك بلا صوت. الجدول: build-sound-map.py.</small><table><tr><th>ثانية</th><th>الحركة</th><th>الصوت</th></tr>${rows}</table>`;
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
