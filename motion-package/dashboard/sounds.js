/* صفحة الأصوات: الصوت بيشتغل بس إذا ملفو موجود بالريبو، والصفحة بتلاقيه لحالها. */
(function () {
  'use strict';
  const S = [...window.DASH.sounds].sort((a, b) => a.order - b.order || a.n - b.n);
  const $ = id => document.getElementById(id);
  const norm = s => String(s || '').toLowerCase().replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[-_#]/g, ' ').replace(/\s+/g, ' ').trim();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BG = ['#e7e2fa', '#e2f0e9', '#e1edf4', '#f7e6ec', '#f4efcf', '#f6e7dc', '#efecfa', '#e2f0e9', '#e7e2fa'];
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>'
  };
  const groups = [...new Map(S.map(s => [s.order, s.group])).entries()];
  const color = s => BG[(groups.findIndex(g => g[0] === s.order)) % BG.length];

  /* find each file: the path in sounds.json, or the same path under sounds/ */
  const src = new Map();
  function probe(s) {
    const tries = ['../' + s.file, '../sounds/' + s.file];
    (function next(i) {
      if (i >= tries.length) return;
      const a = new Audio(); a.preload = 'metadata';
      a.addEventListener('loadedmetadata', () => { src.set(s.n, tries[i]); if (cur === s) show(s); }, { once: true });
      a.addEventListener('error', () => next(i + 1), { once: true });
      a.src = tries[i];
    })(0);
  }

  const audio = new Audio(); let cur = null;
  audio.addEventListener('ended', () => setOn(false));
  audio.addEventListener('pause', () => setOn(false));
  audio.addEventListener('playing', () => setOn(true));
  function setOn(on) {
    $('big').classList.toggle('on', on);
    $('play').innerHTML = (on ? ICON.stop : ICON.play) + (on ? 'وقّف' : 'اسمعو');
  }

  function show(s) {
    $('big').style.background = color(s);
    $('big-n').textContent = s.n;
    let h = '<b>' + esc(s.name) + '</b>';
    if (s.use) h += esc(s.use);
    if (s.motions.length) h += (s.use ? '<br>' : '') + 'بيمشي مع: ' + s.motions.map(esc).join('، ');
    $('say').innerHTML = h;
    $('play').hidden = !src.has(s.n);
    if (cur !== s || audio.paused) setOn(false);
  }
  function pick(s, play) {
    const same = cur === s;
    cur = s;
    document.querySelectorAll('.c').forEach(c => c.setAttribute('aria-pressed', c._s === s));
    if (!same) audio.pause();
    show(s);
    if (play && src.has(s.n)) { audio.src = src.get(s.n); audio.currentTime = 0; audio.play().catch(() => {}); }
  }
  $('play').addEventListener('click', () => {
    if (!cur || !src.has(cur.n)) return;
    if (!audio.paused) { audio.pause(); return; }
    if (!audio.src.endsWith(src.get(cur.n).slice(2))) audio.src = src.get(cur.n);
    audio.currentTime = 0; audio.play().catch(() => {});
  });

  /* tiles */
  const g = $('g');
  S.forEach(s => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'c'; b._s = s;
    b.setAttribute('aria-pressed', 'false');
    b.dataset.g = s.order;
    b.dataset.q = norm([s.n, s.name, s.group, s.use, s.motions.join(' '), s.tags.join(' ')].join(' '));
    b.innerHTML = '<span class="st" style="background:' + color(s) + '"><span class="num">' + s.n + '</span></span>' + esc(s.name);
    b.addEventListener('click', () => pick(s, true));
    g.append(b); probe(s);
  });

  /* filter by group, and search */
  let grp = 'all';
  const f = $('f');
  [['all', 'الكل'], ...groups].forEach(([k, name]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = name; b.dataset.k = k;
    b.setAttribute('aria-pressed', k === 'all');
    b.addEventListener('click', () => { grp = String(k); f.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); filter(); });
    f.append(b);
  });
  $('q').addEventListener('input', filter);
  function filter() {
    const words = norm($('q').value).split(' ').filter(Boolean);
    let n = 0;
    g.querySelectorAll('.c').forEach(c => {
      const toks = c.dataset.q.split(' ');
      const ok = (grp === 'all' || c.dataset.g === grp) && words.every(w => /^\d+$/.test(w) ? toks.includes(w) : c.dataset.q.includes(w));
      c.hidden = !ok; if (ok) n++;
    });
    $('none').hidden = n > 0;
  }

  pick(S[0], false);
})();
