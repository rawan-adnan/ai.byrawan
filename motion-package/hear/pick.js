/* SoundPick: chooses a package sound from a plain description of what is moving.
   Needs labels.js, measures.js and results.js loaded first (results.js holds what the listening model heard,
   and which labels Rawan confirmed). Confirmations made on this browser's "سمع الأصوات" page count too.

   SoundPick.pick('حرف عم يطلع')                       → the best sound for a letter appearing
   SoundPick.pick('الكلمة المهمة', { strength: 'big' }) → a heavier sound
   SoundPick.pick('slide', { len: 1.2 })               → covers 1.2 s, repeating a short sound if it must
   It returns { id, name, src, onset, cut, loop, gain, moment, label, sure } or null.
   src is relative to motion-package/; pass { base: '../' } from a page one folder down.            */
(function () {
  'use strict';
  const LABELS = window.HEAR_LABELS || [], MOMENTS = window.HEAR_MOMENTS || {};
  const M = window.HEAR_MEASURES || {}, R = (window.HEAR_RESULTS || {}).sounds || {};
  const norm = s => String(s || '').toLowerCase().replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[_#]/g, ' ').trim();
  const LOUD = { soft: -30, mid: -24, big: -18 };

  function local() { try { return JSON.parse(localStorage.getItem('hear-confirmed') || '{}'); } catch (e) { return {}; } }

  /* what a sound is: Rawan's own confirmation first, then Claude's decision, then what the model heard */
  function labelOf(id, mine) {
    mine = mine || local();
    if (mine[id]) return { key: mine[id], sure: true, score: 1 };
    const r = R[id]; if (!r) return null;
    if (r.confirmed) return { key: r.confirmed, sure: true, score: 1 };
    if (r.chosen) return { key: r.chosen, sure: true, score: .9, by: 'claude' };   /* Claude's decision: hearing + name (decide.py) */
    return r.top && r.top.length ? { key: r.top[0][0], sure: false, score: r.top[0][1], second: r.top[1] } : null;
  }

  /* which moment a description talks about: the longest matching word wins, a noun over a verb */
  function momentOf(desc) {
    const d = ' ' + norm(desc).replace(/[-.,،]/g, ' ') + ' ';
    let best = null, bl = 0;
    for (const [k, m] of Object.entries(MOMENTS)) for (const w of m.words) {
      const n = norm(w);
      const hit = /^[a-z ]+$/.test(n) ? d.includes(' ' + n + ' ') || d.includes(' ' + n) : d.includes(n);
      const sc = n.length * (m.weak ? .4 : 1);
      if (hit && sc > bl) { best = k; bl = sc; }
    }
    return best;
  }

  function rank(desc, o) {
    o = o || {};
    const moment = o.moment || momentOf(desc); if (!moment) return [];
    const fit = new Set(LABELS.filter(l => l.fits.includes(moment)).map(l => l.key));
    /* how strong a moment is when nobody says: the important word is heavy, small repeated things are soft */
    const strength = o.strength || ({ important: 'big', letters: 'soft', appear: 'soft', cut: 'soft', draw: 'soft', count: 'soft', shine: 'soft' }[moment] || 'mid');
    const target = LOUD[strength] ?? LOUD.mid;
    const mine = local(), out = [];
    for (const id of Object.keys(M)) {
      const l = labelOf(id, mine); if (!l) continue;
      let w = 0;
      if (fit.has(l.key)) w = l.sure ? 1 : .4 + .6 * l.score;
      else if (!l.sure && l.second && fit.has(l.second[0])) w = .3 * l.second[1];
      /* a sound made for this very moment (its own use or motion names say so) fits it whatever its label */
      const own = R[id] ? [R[id].use, ...(R[id].moves || [])].filter(Boolean).map(momentOf) : [];
      if (own.includes(moment)) w = Math.max(w, .6) + .4;
      if (R[id] && (R[id].moves || []).includes(String(desc).trim())) w += 1;   /* made for exactly this motion */
      if (!w) continue;
      const m = M[id];
      w -= Math.abs(m.rms - target) / 30;                               /* loudness close to the motion's strength */
      if (strength === 'big' && m.bright < 2000) w += .15;              /* a heavy word likes a low sound */
      if (m.active > 2) w -= .25;                                       /* every moment is short: a long sound needs cutting */
      if (strength !== 'big' && m.active > 1) w -= .1;                  /* a light moment wants a short sound */
      out.push({ id: +id, w, l, m, moment, target });
    }
    return out.sort((a, b) => b.w - a.w);
  }

  function pick(desc, o) {
    o = o || {};
    const c = rank(desc, o)[0]; if (!c) return null;
    const len = o.len || 0, m = c.m;
    return {
      id: c.id, name: m.name, src: (o.base || '') + m.src, onset: m.onset,
      cut: len || Math.min(m.active, c.moment === 'important' ? .6 : .35),
      loop: !!len && len > m.active * 1.2,
      gain: Math.max(.02, Math.min(1, Math.pow(10, (c.target - 6 - m.rms) / 20))),
      moment: c.moment, label: c.l.key, sure: c.l.sure
    };
  }

  /* plays what pick() returned: starts where the sound starts, repeats it to cover cut if loop, fades out */
  function play(p) {
    if (!p) return;
    const a = new Audio(p.src); a.volume = p.gain; a.currentTime = p.onset; a.loop = p.loop;
    a.play().catch(() => {});
    setTimeout(() => { const t0 = a.volume; let i = 0; const f = setInterval(() => { a.volume = Math.max(0, t0 * (1 - ++i / 8)); if (i >= 8) { clearInterval(f); a.pause(); } }, 10); }, p.cut * 1000);
    return a;
  }

  window.SoundPick = { pick, play, rank, momentOf, labelOf };
})();
