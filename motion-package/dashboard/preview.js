/* صفحة المعاينة: خط وألوان من الهوية، ثيم من الخلفيات، مجموعة أصوات، وكلامك فوقهن.
 * الكلام العادي كلو بيطلع بنفس الحركة ونفس الصوت، والكلمة المهمة (*بين نجمتين*) بتاخد صوتها. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const FO = Identity.fonts, PA = Identity.palettes, SETS = window.SOUND_SETS, ROLES = window.SOUND_ROLES;
  const TH = Background.meta().filter(m => m.kind === 'under');
  const MV = [['typing', 'كتابة'], ['pop', 'ظهور'], ['drop', 'نزول من فوق']];
  const KEY = { fonts: 'font', colors: 'palette', themes: 'theme', sets: 'set' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
  let S = { font: 'beiruti', palette: 'rawan', theme: '', set: 'ui', move: 'pop' }, tab = 'fonts';
  try {
    const q = JSON.parse(localStorage.getItem('dash-preview') || '0');
    if (q) {
      if (FO.some(f => f.id === q.font)) S.font = q.font;
      if (PA.some(p => p.id === q.palette)) S.palette = q.palette;
      if (q.theme === '' || TH.some(t => t.id === q.theme)) S.theme = q.theme;
      if (SETS.some(s => s.id === q.set)) S.set = q.set;
      if (MV.some(m => m[0] === q.move)) S.move = q.move;
      if (typeof q.text === 'string') $('t').value = q.text;
    }
  } catch (e) {}
  const raw = () => $('t').value.trim() || 'كل كلمة *إلها* معنى';
  const plain = () => raw().replace(/\*/g, '');
  const save = () => { try { localStorage.setItem('dash-preview', JSON.stringify({ ...S, text: $('t').value })); } catch (e) {} };

  /* sounds: each kit's measurements say where the sound really starts, how loud to play it and when to cut it */
  const cache = new Map(), live = new Set();
  function sound(m, len) {
    if (!m) return;
    const u = '../' + m.src;
    if (!cache.has(u)) { const a = new Audio(u); a.preload = 'auto'; cache.set(u, a); }
    const a = cache.get(u).cloneNode(), vol = m.gain; a.volume = vol; live.add(a);
    try { a.currentTime = m.onset; } catch (e) {}
    a.play().catch(() => {});
    const cut = len || m.cut;
    if (cut) {
      const t0 = performance.now(), end = cut * 1000, fade = Math.min(80, end * .4);
      const step = () => { if (a.paused) return live.delete(a); const t = performance.now() - t0; if (t >= end) { a.pause(); live.delete(a); return; } if (t > end - fade) a.volume = vol * Math.max(0, (end - t) / fade); requestAnimationFrame(step); };
      requestAnimationFrame(step);
    } else a.onended = () => live.delete(a);
  }
  const hush = () => { live.forEach(a => a.pause()); live.clear(); };
  const preload = set => Object.values(set.sounds).forEach(m => { const u = '../' + m.src; if (!cache.has(u)) { const a = new Audio(u); a.preload = 'auto'; cache.set(u, a); } });

  /* the stage */
  let bg = null, tok = 0, words = [], keyInk = '';
  async function show() {
    const my = ++tok, st = $('big'), me = Identity.apply(st, { palette: S.palette, font: S.font });
    st.style.fontWeight = me.font.weight;
    await me.ready; if (my !== tok) return;
    stop(); st.replaceChildren(); bg = null;
    if (S.theme) { try { bg = Background.mount(st, S.theme, me.background); } catch (e) { bg = null; } }
    const tx = document.createElement('div'), th = TH.find(t => t.id === S.theme), up = !!(th && th.fam === 'مشاهد');
    tx.className = 'tx' + (up ? ' up' : '');
    words = [];
    raw().split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { tx.append(part.includes('\n') ? '\n' : ' '); return; }
      const key = /^\*.+\*$/.test(part) || /\*/.test(part), w = document.createElement('span');
      w.className = 'w'; w.textContent = part.replace(/\*/g, ''); if (!w.textContent) return;
      if (key) w.dataset.key = '1';
      tx.append(w); words.push(w);
    });
    st.append(tx);
    const ink = bg ? readable(bg, me.palette, up) : me.palette.ink;
    tx.style.color = ink;
    keyInk = Identity.contrast(me.palette.accent, ink) > 1.5 && Identity.contrast(me.palette.accent, avgOf(bg, me.palette, up)) >= 3 ? me.palette.accent : ink;
    words.forEach(w => { if (w.dataset.key) w.style.color = keyInk; });
    fit(tx, st, me.font);
    save();
  }
  /* the colour behind the words: the theme's, or the palette's when there is no theme */
  function avgOf(b, p, up) {
    if (!b) return p.bg;
    b.seek(1);
    const k = b.canvas, g = k.getContext('2d'), w = k.width, h = k.height, y0 = up ? .18 : .35, y1 = up ? .42 : .65;
    let r = 0, gg = 0, bb = 0, n = 0;
    try {
      const d = g.getImageData(Math.round(w * .15), Math.round(h * y0), Math.max(1, Math.round(w * .7)), Math.max(1, Math.round(h * (y1 - y0)))).data;
      for (let i = 0; i < d.length; i += 4 * 37) { r += d[i]; gg += d[i + 1]; bb += d[i + 2]; n++; }
    } catch (e) { return p.bg; }
    if (!n) return p.bg;
    const hx = v => Math.round(v / n).toString(16).padStart(2, '0');
    return '#' + hx(r) + hx(gg) + hx(bb);
  }
  /* the theme can be darker or lighter than the palette: pick a palette colour that reads on it */
  function readable(b, p, up) {
    const avg = avgOf(b, p, up);
    const ok = [p.ink, p.paper, p.bg, p.on].find(c => Identity.contrast(c, avg) >= 4.5);
    return ok || (Identity.contrast('#fcfbf8', avg) > Identity.contrast('#171720', avg) ? '#fcfbf8' : '#171720');
  }
  function fit(tx, st, f) {
    const W = st.clientWidth, H = st.clientHeight;
    let s = W * .2 * f.size;
    tx.style.fontSize = s + 'px';
    for (let i = 0; i < 40 && (tx.scrollWidth > tx.clientWidth + 1 || tx.offsetHeight > H * .5); i++) { s *= .92; tx.style.fontSize = s + 'px'; }
  }
  let last = 0; const t0 = performance.now();
  (function tick(n) { requestAnimationFrame(tick); if (!bg || n - last < 33) return; last = n; bg.seek(still ? 1 : (n - t0) / 1000); })(0);

  /* play: the words come in one by one, each with the set's sound for that motion */
  let timers = [];
  function stop() { timers.forEach(clearTimeout); timers = []; hush(); $('big').classList.remove('run'); words.forEach(w => { w.getAnimations().forEach(a => a.cancel()); w.style.opacity = ''; }); }
  function play() {
    stop();
    const set = SETS.find(s => s.id === S.set) || SETS[0], st = $('big');
    if (!words.length) return;
    st.classList.add('run');
    let at = 250;
    words.forEach(w => {
      const key = !!w.dataset.key, len = S.move === 'typing' ? Math.min(1.2, .12 + w.textContent.length * .07) : .35;
      timers.push(setTimeout(() => {
        w.style.opacity = 1;
        if (S.move === 'typing') {
          w.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: len * 1000, easing: 'steps(' + Math.max(2, w.textContent.length) + ', end)', fill: 'backwards' });
          const ty = set.sounds.typing;
          if (ty.tick) { const n = w.textContent.length; for (let i = 0; i < n; i++) timers.push(setTimeout(() => sound(ty), i * len * 1000 / n)); } else sound(ty, len);
        } else if (S.move === 'drop') {
          w.animate([{ transform: 'translateY(-60%)', opacity: 0 }, { transform: 'translateY(4%)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.7,.3,1)' });
          if (!key) sound(set.sounds.drop);
        } else {
          w.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.04)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)' });
          if (!key) sound(set.sounds.pop);
        }
      }, at));
      if (key) timers.push(setTimeout(() => {
        w.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)', offset: .4 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
        sound(set.sounds.key);
      }, at + (S.move === 'typing' ? len * 1000 + 80 : 120)));
      at += S.move === 'typing' ? len * 1000 + 140 : key ? 620 : 380;
    });
    timers.push(setTimeout(() => $('big').classList.remove('run'), at + 400));
  }
  $('play').addEventListener('click', play);

  /* the choices */
  const g = $('g');
  function list() {
    g.className = tab;
    $('mv').hidden = tab !== 'sets';
    if (tab === 'fonts') {
      g.innerHTML = FO.map(f => `<button type="button" class="fc" data-id="${f.id}" aria-pressed="${f.id === S.font}"><span class="s" style="font-family:'${f.id}';font-weight:${f.text};font-size:${26 * f.size}px">${esc(plain())}</span><i>${esc(f.name)}</i></button>`).join('');
    } else if (tab === 'colors') {
      g.innerHTML = PA.map(p => `<button type="button" class="c pc" data-id="${p.id}" aria-pressed="${p.id === S.palette}"><span class="st" style="background:${p.bg}"><i style="background:${p.accent}"></i><i style="background:${p.soft}"></i></span>${esc(p.name)}</button>`).join('');
    } else if (tab === 'themes') {
      const p = Identity.apply(document.createElement('div'), { palette: S.palette, font: S.font });
      g.innerHTML = `<button type="button" class="c th" data-id="" aria-pressed="${S.theme === ''}"><span class="st" style="background:${p.palette.bg}"></span>سادة</button>` +
        TH.map(t => `<button type="button" class="c th" data-id="${t.id}" aria-pressed="${t.id === S.theme}"><span class="st"></span>${esc(t.ar)}</button>`).join('');
      requestAnimationFrame(() => g.querySelectorAll('.th[data-id]:not([data-id=""]) .st').forEach(s => {
        try { Background.mount(s, s.parentNode.dataset.id, p.background).seek(1); } catch (e) {}
      }));
    } else {
      $('mv').innerHTML = MV.map(([k, n]) => `<button type="button" data-mv="${k}" aria-pressed="${k === S.move}">${n}</button>`).join('');
      g.innerHTML = SETS.map(s => `<div class="set" role="button" tabindex="0" data-id="${s.id}" aria-pressed="${s.id === S.set}"><b>${esc(s.name)}</b><p>${esc(s.about)}</p>` +
        Object.entries(ROLES).map(([r, name]) => { const m = s.sounds[r]; return `<div class="r"><button type="button" data-set="${s.id}" data-role="${r}" aria-label="اسمع ${esc(name)}">${PLAY}</button><span><em>${esc(name)}</em>: ${esc(m.name)}<small>${esc(m.why)}. علوّ <bdi dir="ltr">${m.rms} dB</bdi>، قمة <bdi dir="ltr">${m.peak} dB</bdi>، ضربة <bdi dir="ltr">${m.attack} ms</bdi>، طول <bdi dir="ltr">${m.active} s</bdi>، لمعان <bdi dir="ltr">${m.bright} Hz</bdi></small></span></div>`; }).join('') + '</div>').join('');
    }
  }
  const mark = () => g.querySelectorAll('[data-id]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === S[KEY[tab]]));
  g.addEventListener('click', e => {
    const n = e.target.closest('[data-role]');
    if (n) { hush(); const m = SETS.find(s => s.id === n.dataset.set).sounds[n.dataset.role]; if (m.tick) for (let i = 0; i < 6; i++) setTimeout(() => sound(m), i * 90); else sound(m, m.cut || 1.2); return; }
    const b = e.target.closest('[data-id]'); if (!b) return;
    S[KEY[tab]] = b.dataset.id; mark();
    if (tab === 'sets') { preload(SETS.find(s => s.id === S.set)); save(); play(); } else show();
  });
  g.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('set')) { e.preventDefault(); e.target.click(); } });
  $('mv').addEventListener('click', e => {
    const b = e.target.closest('[data-mv]'); if (!b) return;
    S.move = b.dataset.mv; [...$('mv').children].forEach(x => x.setAttribute('aria-pressed', x === b)); save(); play();
  });
  $('f').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    tab = b.dataset.k; [...$('f').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    list(); g.scrollTop = 0;
    const on = g.querySelector('[aria-pressed=true]'); if (on && g.scrollHeight > g.clientHeight) g.scrollTop = on.offsetTop - g.offsetTop - 40;
  });
  let tt; $('t').addEventListener('input', () => { clearTimeout(tt); tt = setTimeout(() => { show(); if (tab === 'fonts') g.querySelectorAll('.fc .s').forEach(s => s.textContent = plain()); }, 200); });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(show, 200); });

  preload(SETS.find(s => s.id === S.set) || SETS[0]);
  list();
  document.fonts.ready.then(show);
})();
