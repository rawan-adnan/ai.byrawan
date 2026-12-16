/*! Templates v2 runtime — one clock for a 1080×1920 template, no dependencies.
 *  TV2.boot(build)  → applies the identity from window.TEMPLATE, waits for the fonts, runs build(me), then plays.
 *  In a normal browser it plays and loops with controls under the reel.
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
  function cue(x, label) {
    [].concat(x).forEach(i => { if (i && i.cue) cues.push({ ...i.cue, label: label || '' }); });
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
      return cue(m, s.label);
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
    $('tv2-sound').onclick = () => { muted = !muted; $('tv2-sound').textContent = muted ? '🔇 الصوت' : '🔊 الصوت'; };
    r.oninput = () => state.go(+r.value, false);
    $('tv2-sheet').onclick = () => { box.style.display = box.style.display === 'block' ? 'none' : 'block'; if (box.style.display === 'block') box.innerHTML = sheet(); };
    return (t, playing) => { r.value = t; $('tv2-time').textContent = t.toFixed(1) + ' / ' + dur + ' ث'; $('tv2-play').textContent = playing ? '⏸ وقف' : '▶ شغّل'; };
  }

  /* the library sound for a motion: what sounds.json links to it, or the fallback for its kind */
  function soundOf(motion) {
    const own = (root.SOUND_MAP || {})[motion];
    if (own && own.length) return own[0];
    const f = (root.SOUND_FALLBACK || []).find(([p]) => motion.startsWith(p));
    return f ? f[1] : null;
  }
  /* the sound plan: every cue plays its sound on the frame it lands, at its grade's level
     (main sound full, secondary 6 dB lower), never twice within a few frames */
  const LEVEL = g => /^أساسي/.test(g) ? .9 : /^تانوي/.test(g) ? .45 : /صغير|الأوطى/.test(g) ? .32 : .6;
  const BASE = new URL('../../', location.href).href;
  let plan = [], pool = {}, muted = false, last = null;
  function buildPlan() {
    const out = [];
    cues.slice().sort((a, b) => a.impact - b.impact).forEach(c => {
      const s = soundOf(c.motion); if (!s) return;
      if (out.some(o => o.src === s.src && Math.abs(o.at - c.impact) < .09)) return;
      out.push({ at: Math.max(c.start, c.impact - .02), src: s.src, vol: LEVEL(String(s.grade)) });
    });
    out.forEach(o => { if (!pool[o.src]) { const a = new Audio(BASE + o.src); a.preload = 'auto'; pool[o.src] = a; } });
    plan = out;
  }
  function play(o) {
    const a = pool[o.src].cloneNode();
    /* the rules: each repeat a little different, ±3% pitch and ±1.5 dB */
    a.preservesPitch = false; a.playbackRate = 1 + (Math.random() - .5) * .06;
    a.volume = Math.min(1, o.vol * Math.pow(10, (Math.random() - .5) * 3 / 20));
    a.play().catch(() => {});
  }
  function hear(t) {
    if (!SOUND || muted) { last = t; return; }
    if (last != null && t > last && t - last < .5) plan.forEach(o => { if (o.at > last && o.at <= t) play(o); });
    last = t;
  }

  /* a cue sheet: when each motion lands, and which library sound plays with it */
  function sheet() {
    const rows = cues.slice().sort((a, b) => a.impact - b.impact).map(c => {
      const s = soundOf(c.motion);
      return `<tr><td>${c.impact.toFixed(2)}</td><td><b>${c.motion}</b>${c.label ? '<br><small>' + c.label + '</small>' : ''}</td><td>${s ? s.name + '<br><small>' + s.grade + '</small>' : '<small>بلا صوت</small>'}</td></tr>`;
    }).join('');
    return `<b>ورقة الأصوات</b><br><small>الصوت يلي عم يشتغل مع كل حركة، من مكتبة الأصوات (sounds.json). لتغييره: build-sound-map.py.</small><table><tr><th>ثانية</th><th>الحركة</th><th>الصوت</th></tr>${rows}</table>`;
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
    let t0 = 0, cur = 0, playing = true, ui = null;
    const state = {
      toggle() { playing = !playing; t0 = performance.now() - cur * 1000; },
      go(t, play) { cur = t; t0 = performance.now() - t * 1000; if (play) playing = true; last = null; seek(cur); ui && ui(cur, playing); }
    };
    ready.then(() => {
      if (!MINI) ui = controls(dur, state);
      buildPlan();
      /* browsers start sound only after a click: the first click on the page starts the reel again with sound */
      if (SOUND && !MINI) {
        const hint = document.createElement('div');
        hint.textContent = '🔈 كبسي بأي مكان لتسمعي الصوت';
        hint.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:99;background:#14131cdd;color:#fff;padding:10px 18px;border-radius:12px;font:500 16px system-ui,sans-serif;pointer-events:none';
        document.body.append(hint);
        addEventListener('pointerdown', () => { hint.remove(); Object.values(pool).forEach(a => a.load()); state.go(0, true); }, { once: true });
      }
      t0 = performance.now();
      const tick = now => {
        if (playing) { cur = ((now - t0) / 1000) % dur; seek(cur); hear(cur); ui && ui(cur, playing); }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }).catch(e => { document.body.insertAdjacentHTML('beforeend', `<pre style="color:#c00;position:fixed;top:0;left:0;z-index:999;background:#fff;padding:12px">${e && e.stack || e}</pre>`); throw e; });
    return ready;
  }
  root.TV2 = { boot, cue, between, onTime, chain, seek, cues, version: '0.1.0' };
})(window);
