/* داشبورد باكج الموشن: بيقرا من مكتبات الباكج نفسها، بلا مكتبات خارجية. */
(function () {
  'use strict';
  const D = window.DASH, TPL = window.DASH_TEMPLATES;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').toLowerCase().replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[-_#]/g, ' ').replace(/\s+/g, ' ').trim();
  const nice = s => String(s).replace(/-/g, ' ');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const groupBy = (list, key) => { const m = new Map(); list.forEach(x => { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return m; };

  /* pastel scenes, the same colours the galleries use */
  const C = {
    violet: { bg: '#e7e2fa', ink: '#171720', accent: '#776bb5', soft: '#cfc6f5', paper: '#fcfbf8', good: '#bcdccc', on: '#ffffff' },
    pink: { bg: '#f7e6ec', ink: '#171720', accent: '#a8446b', soft: '#efcbd8', paper: '#fcfbf8', good: '#bcdccc', on: '#ffffff' },
    mint: { bg: '#e2f0e9', ink: '#171720', accent: '#2f7d62', soft: '#bcdccc', paper: '#fcfbf8', good: '#e8dfa9', on: '#ffffff' },
    blue: { bg: '#e1edf4', ink: '#171720', accent: '#2b6f95', soft: '#b9d6e7', paper: '#fcfbf8', good: '#bcdccc', on: '#ffffff' },
    cream: { bg: '#f7f6f3', ink: '#171720', accent: '#776bb5', soft: '#f7e6ec', paper: '#ffffff', good: '#bcdccc', on: '#ffffff' },
    night: { bg: '#171720', ink: '#fcfbf8', accent: '#a99ce8', soft: '#4b4186', paper: '#2a2a3c', good: '#2f6b55', on: '#171720' }
  };
  const ROT = ['violet', 'mint', 'blue', 'pink', 'violet', 'cream', 'mint', 'night', 'blue', 'pink'];
  const paint = (e, p) => { for (const k in p) e.style.setProperty('--m-' + k, p[k]); e.style.background = p.bg; e.style.color = p.ink; };

  const ICON = {
    zoom: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"/></svg>'
  };

  /* ---------- live previews: every card plays once when it comes into view, a press plays it again ---------- */
  const live = new Map(), waiting = [];
  function start(cv) {
    const r = cv._mk(cv, false);
    const run = { ...r, t0: performance.now(), on: !still };
    if (!run.on) r.seek(r.rest);
    live.set(cv, run);
  }
  function replay(cv) {
    const run = live.get(cv);
    if (!run) return start(cv);
    if (cv._img) { cv._mk(cv, false); return; }
    run.t0 = performance.now(); run.on = true;
  }
  const io = new IntersectionObserver(es => es.forEach(x => {
    const cv = x.target;
    if (x.isIntersecting) { if (!live.has(cv)) start(cv); }
    else if (live.has(cv) && !cv._img) { live.delete(cv); cv.replaceChildren(); }
  }), { rootMargin: '80px' });
  let last = 0;
  function tick(n) {
    requestAnimationFrame(tick);
    if (n - last < 30) return; last = n;
    for (const run of live.values()) {
      if (!run.on || !run.seek) continue;
      const t = (n - run.t0) / 1000;
      if (t >= run.len) { run.seek(run.rest); run.on = false; } else run.seek(t);
    }
  }

  /* one card with a live preview */
  function card({ make, img, name, body = '', q = '', ph, kind = '', info = '' }) {
    const a = document.createElement('article');
    a.className = 'card'; a.dataset.q = norm(name + ' ' + q);
    a.innerHTML = `<div class="pv"${ph ? ` style="--ph:${ph}px;--phm:${Math.round(ph * .8)}px"` : ''}><div class="cv"></div><button class="zm" aria-label="كبّر ${esc(name)}">${ICON.zoom}</button></div><div class="tx"><h4>${esc(name)}</h4>${body}</div>`;
    const cv = a.querySelector('.cv');
    cv._mk = make; cv._img = !!img;
    a._zoom = { make, img, name, info, kind };
    a.querySelector('.pv').addEventListener('click', e => { if (e.target.closest('.zm')) openZoom(a._zoom); else replay(cv); });
    waiting.push(cv);
    return a;
  }

  /* ---------- makers, ported from each gallery ---------- */
  function motionMake(id, ix) {
    return (st, big) => {
      const m = Motion.defs[id];
      paint(st, C[ROT[ix % ROT.length]]);
      const W = st.clientWidth - (big ? 30 : 22), H = st.clientHeight, t = m.demo;
      const n = t.length * .47 + ({ link: (m.demo2 || '').length * .47 + 2.7, balance: (m.demo2 || '').length * .47 + 1.9, merge: (m.demo2 || '').length * .47 + 1.4, 'focus-shift': (m.demo2 || '').length * .47 + 1.5 }[id] || .7);
      const fix = { stack: 3.6, fan: 5, list: 5, 'stack-in': 3.6, 'list-build': 4.6, orbit: 12.5, 'verb-cascade': 6.6, 'scene-rise': 6, 'page-turn': 6, 'swipe-premium': 6, 'bar-grow': 5.4, bars: 5, 'conclusion-press': 9.2, 'camera-push': n + 2 }[id];
      const hi = { 'stack-in': 4.6, 'list-build': 4.2, fan: 4.4, 'verb-cascade': 4.8, bars: 5, 'conclusion-press': 4.6, 'outro-lock': 3.6, 'scene-rise': 3.7, 'page-turn': 3.7, 'swipe-premium': 3.7, 'bar-grow': 2.9, swing: 3.6, balance: 3.4, orbit: 5.4, 'letters-fall': 2.2 }[id] || 2;
      const fs = Math.max(9, Math.min(big ? 74 : 34, W / (fix || n), (H - 10) / hi));
      const h = document.createElement('span');
      h.style.cssText = `display:inline-block;font-size:${fs}px;margin-top:${{ swing: 1.3, bars: .6, 'outro-lock': -1.1, 'bar-grow': -.8, progress: -.5 }[id] || 0}em`;
      st.replaceChildren(h);
      const i = Motion.mount(h, id, { text: t, text2: m.demo2, start: m.phase === 'enter' ? .25 : .5 });
      return { seek: q => i.seek(q), len: i.end + .4, rest: m.phase === 'exit' ? 0 : i.end + .3 };
    };
  }
  function backgroundMake(id) {
    return (st, big) => {
      const m = Background.defs[id], over = m.kind === 'over';
      const base = { 'film-grain': '#edcdb6', 'film-scratches': '#b9d6e7', 'light-leak': '#171720', crt: '#171720' }[id] || '#e2f0e9';
      st.replaceChildren(); st.style.color = ''; st.style.background = over ? base : 'none';
      if (big) {
        const b = document.createElement('b'), t = 'كل كلمة إلها معنى';
        b.textContent = t; b.style.fontSize = Math.min(54, (st.clientWidth - 24) / (t.length * .48)) + 'px';
        const dark = m.fam === 'نيون' && !over ? true : over ? ['light-leak', 'crt'].includes(id) : m.text === 'light';
        b.style.color = dark ? '#fff' : '#24242e'; st.append(b);
      }
      const b = Background.mount(st, id, { scale: big ? Math.min(2, devicePixelRatio || 1) : 1 });
      return { seek: t => b.seek(t), len: b.loop, rest: 1 };
    };
  }
  const SCENES = [['violet', 'dot-wave', 'mint', 'waves'], ['pink', 'waves', 'blue', 'contour'], ['blue', 'contour', 'pink', 'dot-wave'], ['mint', 'dot-wave', 'night', 'dust'], ['cream', 'grid-cells', 'blue', 'waves'], ['violet', 'notebook-grid', 'mint', 'waves']];
  function transitionMake(id, ix) {
    return (st, big) => {
      const m = Transition.defs[id], eff = m.type === 'effect';
      const [pa, ba, pb, bb] = SCENES[ix % SCENES.length], A = C[pa], B = C[pb];
      st.style.background = ''; st.style.color = '';
      const mk = (t, p) => { const s = document.createElement('span'); s.className = 'sc'; s.style.background = p.bg; s.style.color = p.ink; const b = document.createElement('b'); b.textContent = t; b.style.fontSize = Math.min(big ? 58 : 27, (st.clientWidth - 16) / (t.length * .5)) + 'px'; s.append(b); return s; };
      const a = mk('قبل', A), b = eff ? null : mk('بعد', B);
      st.replaceChildren(...[a, b].filter(Boolean));
      const sc = { scale: big ? Math.min(2, devicePixelRatio || 1) : 1 }, k = p => ({ ...sc, bg: p.bg, accent: p.accent, soft: p.soft });
      Background.mount(a, ba, k(A)).seek(1); if (b) Background.mount(b, bb, k(B)).seek(1.3);
      const o = { start: eff ? .5 : .6, accent: B.accent, soft: A.accent };
      const i = Transition.mount(st, id, eff ? { on: a, ...o } : { from: a, to: b, ...o });
      return { seek: t => i.seek(t), len: i.end + .5, rest: eff ? 0 : i.end + .2 };
    };
  }
  function elementMake(id, ix) {
    return (st, big) => {
      const m = Elements.defs[id], [w, h] = m.box;
      paint(st, C[['violet', 'mint', 'blue', 'pink', 'cream', 'night'][ix % 6]]);
      const W = st.clientWidth, H = st.clientHeight, k = m.kind ? (big ? .62 : .54) : big ? .9 : .84, d = document.createElement('div');
      d.style.width = Math.min(W * k, H * (m.kind ? .66 : big ? .8 : .84) * w / h) + 'px';
      st.replaceChildren(d);
      const i = Elements.mount(d, id, { start: .2 });
      return { seek: q => i.seek(q), len: i.end + .3, rest: i.end + .3 };
    };
  }
  function characterMake(id, ix) {
    return (st, big) => {
      const c = C[['cream', 'violet', 'mint', 'blue', 'pink'][ix % 5]];
      paint(st, c); st.style.setProperty('--m-head', c.bg);
      st.style.background = `radial-gradient(circle,#17172022 ${big ? 1.3 : 1}px,transparent ${big ? 1.6 : 1.3}px) 0 0/${big ? 16 : 11}px ${big ? 16 : 11}px ${c.bg}`;
      const d = document.createElement('div');
      d.style.cssText = `width:${Math.min(st.clientWidth * (big ? .94 : .9), st.clientHeight * (big ? .9 : .94) * 620 / 960)}px`;
      st.replaceChildren(d);
      const i = Characters.mount(d, { action: id, hair: 'tuft', glasses: false, rough: !!big, draw: !!big });
      return { seek: t => i.seek(t), len: i.end + .2, rest: Math.max(0, i.end - .3) };
    };
  }
  function imageMake(src, bg, alt, cls) {
    return st => {
      st.style.background = bg;
      const im = new Image(); im.src = src; im.alt = alt; im.decoding = 'async'; im.loading = 'lazy'; if (cls) im.className = cls;
      st.replaceChildren(im);
      return { rest: 0, len: 0 };
    };
  }

  /* ---------- zoom ---------- */
  const dlg = $('#zoom'), zcv = $('#zoom-cv');
  let zrun = null;
  function openZoom(z) {
    $('#zoom-name').textContent = z.name;
    $('#zoom-text').innerHTML = z.info;
    $('.zstage', dlg).classList.toggle('sq', z.kind === 'element');
    bindPlays($('#zoom-text'));
    dlg.showModal();
    zcv._mk = z.make; zcv._img = !!z.img;
    requestAnimationFrame(() => playZoom());
  }
  function playZoom() {
    if (!dlg.open) return;
    live.delete(zcv);
    const r = zcv._mk(zcv, true);
    if (zcv._img) return;
    zrun = { ...r, t0: performance.now(), on: true };
    live.set(zcv, zrun);
  }
  $('.zstage', dlg).addEventListener('click', playZoom);
  $('#zoom-again').addEventListener('click', playZoom);
  $('#zoom-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { live.delete(zcv); zcv.replaceChildren(); zcv.removeAttribute('style'); stopSound(); });

  /* ---------- sound ---------- */
  const audio = new Audio(); let playing = null;
  function stopSound() { audio.pause(); if (playing) { playing.classList.remove('on'); playing.innerHTML = ICON.play; } playing = null; }
  audio.addEventListener('ended', stopSound);
  function bindPlays(root) {
    root.querySelectorAll('.play').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      if (playing === b) return stopSound();
      stopSound();
      audio.src = b.dataset.src; audio.currentTime = 0;
      audio.play().then(() => { playing = b; b.classList.add('on'); b.innerHTML = ICON.stop; }).catch(() => {});
    }));
  }
  const S = new Map(D.sounds.map(s => [s.n, s]));
  const playBtn = s => s.file ? `<button class="play" data-src="${esc(s.file)}" aria-label="اسمع الصوت ${s.n}">${ICON.play}</button>` : '';
  const soundLine = s => `<div class="sline"><span class="num">#${s.n}</span><span>${esc(nice(s.name))}</span>${playBtn(s)}</div>`;

  /* ---------- toast ---------- */
  let tt;
  function toast(t, code) { const el = $('#toast'); el.textContent = t + ' '; if (code) { const b = document.createElement('bdi'); b.dir = 'ltr'; b.textContent = code; el.append(b); } el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 1400); }

  /* ---------- groups ---------- */
  function group(title, items, cw) {
    const g = document.createElement('div'); g.className = 'grp';
    if (title) { const h = document.createElement('h3'); h.textContent = title; g.append(h); }
    const grid = document.createElement('div'); grid.className = 'grid'; if (cw) grid.style.setProperty('--cw', cw + 'px');
    items.forEach(x => grid.append(x)); g.append(grid);
    return g;
  }

  /* ---------- build ---------- */
  const M = Motion.meta(), BG = Background.meta(), TR = Transition.meta(), EL = Elements.meta(), CH = Characters.meta();
  const FO = Identity.fonts, PA = Identity.palettes;
  const trans = TR.filter(t => t.type !== 'effect'), effects = TR.filter(t => t.type === 'effect');
  const motionName = new Map(M.map(m => [m.id, m.ar]));
  const groupsOfCharacters = 3;

  /* head */
  const stats = [
    [TPL.length, 'قوالب', 'templates'],
    [M.length, 'حركة', 'motions'],
    [D.sounds.length, 'صوت', 'sounds'],
    [BG.length, 'خلفية', 'backgrounds'],
    [trans.length, 'انتقال', 'transitions'],
    [effects.length, 'مؤثر', 'transitions'],
    [FO.length, 'خط', 'identity'],
    [PA.length, 'لوحة ألوان', 'identity'],
    [EL.length, 'عنصر', 'elements'],
    [groupsOfCharacters, 'مجموعات شخصيات', 'characters']
  ];
  $('#stats').innerHTML = stats.map(([n, l, id]) => `<a class="stat" href="#${id}"><b>${n}</b><span>${l}</span></a>`).join('');

  /* 1. templates */
  $('#tpl-main').innerHTML = '';
  TPL.filter(t => t.preview).forEach(t => {
    const d = document.createElement('article'); d.className = 'tpl';
    d.innerHTML = `<div class="frame"></div><h3><i>${t.n}</i><span class="en">${esc(t.name)}</span></h3>`;
    if (t.video) {
      const make = st => { st.style.background = '#171720'; const v = document.createElement('video'); v.src = t.video; v.muted = true; v.playsInline = true; v.autoplay = !still; v.preload = 'metadata'; st.replaceChildren(v); return { rest: 0, len: 0 }; };
      const pv = document.createElement('div'); pv.className = 'pv';
      pv.innerHTML = `<div class="cv"></div><button class="zm" aria-label="كبّر ${esc(t.name)}">${ICON.zoom}</button>`;
      const cv = pv.firstChild; cv._mk = make; cv._img = true; make(cv);
      pv.addEventListener('click', e => { if (e.target.closest('.zm')) openZoom({ make, img: true, name: t.name, info: '' }); else { const v = cv.querySelector('video'); v.currentTime = 0; v.play().catch(() => {}); } });
      $('.frame', d).append(pv);
    }
    $('#tpl-main').append(d);
  });
  $('#tpl-rest').innerHTML = TPL.filter(t => !t.preview).map(t => `<div class="tpln"><h3><i>${t.n}</i><span${/[A-Za-z]/.test(t.name) ? ' class="en"' : ''}>${esc(t.name)}</span></h3></div>`).join('');

  /* 3. motions */
  const famOrder = ['دخول', 'خروج', 'تأكيد', 'تحوّل', 'تتابع', 'انتقال مشهد', 'كاميرا'];
  const byFam = groupBy(M, m => m.fam);
  const famKeys = [...famOrder.filter(f => byFam.has(f)), ...[...byFam.keys()].filter(f => !famOrder.includes(f))];
  let mi = 0;
  famKeys.forEach(f => {
    const cards = byFam.get(f).map(m => {
      const s = S.get(D.links[m.id]);
      const mean = m.mean.join('، ');
      const body = `<p>${esc(mean)}</p>${soundLine(s)}`;
      const c = card({ make: motionMake(m.id, mi++), name: m.ar, body, q: `${m.id} ${mean} ${f} ${s.n} ${s.name}`, ph: 170, info: `<p>${esc(mean)}</p><p>${esc(m.use)}</p>${soundLine(s)}` });
      bindPlays(c);
      return c;
    });
    $('#motions-list').append(group(f, cards, 236));
  });

  /* 4. sounds */
  const sg = groupBy([...D.sounds].sort((a, b) => a.order - b.order || a.n - b.n), s => s.group);
  sg.forEach((list, title) => {
    const items = list.map(s => {
      const d = document.createElement('article'); d.className = 'snd';
      const used = s.motions.filter(id => motionName.has(id));
      d.dataset.q = norm(`${s.n} ${s.name} ${s.use} ${s.tags.join(' ')} ${used.map(id => id + ' ' + motionName.get(id)).join(' ')} ${title}`);
      d.innerHTML = `<div class="hd"><span class="n">${s.n}</span><h4>${esc(nice(s.name))}</h4>${playBtn(s)}</div>${s.use ? `<p>${esc(s.use)}</p>` : ''}${used.length ? `<div class="chips">${used.map(id => `<span>${esc(motionName.get(id))}</span>`).join('')}</div>` : ''}`;
      bindPlays(d);
      return d;
    });
    $('#sounds-list').append(group(title, items, 260));
  });

  /* 5. backgrounds */
  groupBy(BG, b => b.kind === 'over' ? 'طبقة فوق المشهد' : b.fam).forEach((list, f) => {
    $('#backgrounds-list').append(group(f, list.map(b => card({ make: backgroundMake(b.id), name: b.ar, q: b.id, ph: 190, info: `<p>${esc(b.use)}</p>` })), 200));
  });
  const order = (a, b) => (a === 'طبقة فوق المشهد') - (b === 'طبقة فوق المشهد');
  [...$('#backgrounds-list').children].sort((a, b) => order(a.firstChild.textContent, b.firstChild.textContent)).forEach(g => $('#backgrounds-list').append(g));

  /* 6. transitions and effects */
  let ti = 0;
  $('#transitions-list').append(group('الانتقالات', trans.map(t => card({ make: transitionMake(t.id, ti++), name: t.ar, q: t.id, ph: 190, info: `<p>${esc(t.use.replace(/\.? ?at بتحدد.*$/, ''))}</p>` })), 200));
  $('#transitions-list').append(group('المؤثرات', effects.map(t => card({ make: transitionMake(t.id, ti++), name: t.ar, q: t.id, ph: 190, info: `<p>${esc(t.use.replace(/\.? ?at بتحدد.*$/, ''))}</p>` })), 200));

  /* 7. identity: fonts */
  const calm = f => f.variable ? Math.max(f.min, Math.min(500, f.weight)) : f.min;
  groupBy(FO, f => f.group).forEach((list, g) => {
    const items = list.map(f => {
      const d = document.createElement('article'); d.className = 'font';
      const st = `font-family:'${f.id}';font-weight:${calm(f)}`;
      d.innerHTML = `<div class="ar" style="${st};font-size:calc(30px * ${f.size})">كل كلمة إلها معنى</div><div class="lt" style="${st};font-size:calc(22px * ${f.size})">Every word has a meaning</div><h4>${esc(f.name)}</h4>`;
      return d;
    });
    $('#fonts-list').append(group(g, items, 280));
  });
  /* palettes: a press copies the colour */
  PA.forEach(p => {
    const d = document.createElement('article'); d.className = 'pc';
    const cols = [p.bg, p.ink, p.accent, p.soft];
    d.innerHTML = `<div class="sw">${cols.map(c => `<button style="background:${c}" data-c="${c}" title="${c}" aria-label="انسخ ${c}"></button>`).join('')}</div><h4>${esc(p.name)}</h4>`;
    $('#palettes-list').append(d);
  });
  $('#palettes-list').addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const c = b.dataset.c, done = () => toast('انتسخ', c);
    const fallback = () => { const t = document.createElement('textarea'); t.value = c; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { document.execCommand('copy'); done(); } catch (x) { toast('', c); } t.remove(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(c).then(done, fallback); else fallback();
  });

  /* 8. elements */
  let ei = 0;
  groupBy(EL, e => e.fam).forEach((list, f) => {
    $('#elements-list').append(group(f, list.map(e => card({ make: elementMake(e.id, ei++), name: e.ar, q: `${e.id} ${e.mean.join(' ')} ${e.use} ${f}`, ph: 150, kind: 'element', info: `<p>${esc(e.use.replace(/\. (from|to|text|side|value|values|items|pick|حط media).*$/, ''))}</p>` })), 180));
  });

  /* 9. characters: the three groups */
  let ci = 0;
  $('#characters-list').append(group('مرسومة بالقلم', CH.map(c => card({ make: characterMake(c.id, ci++), name: c.ar, q: c.id, ph: 230, info: `<p>${esc(c.use.replace(/\. (x|text) .*$|\. مع صوت.*$|\. phone:.*$/, '').replace(/\. text.*$/, ''))}</p>` })), 180));
  $('#characters-list').append(group('ظل', D.silhouette.map(a => card({ make: imageMake(`characters-silhouette/moving/black/${a.id}.svg`, '#f7f6f3', a.name_ar), img: true, name: a.name_ar, q: a.id, ph: 230 })), 180));
  $('#characters-list').append(group('مرسومة', D.painted.map((p, i) => card({ make: imageMake(`characters-painted/still-clear/${D.paintedStills[i]}`, p.background, p.name_ar, 'bust'), img: true, name: p.name_ar, q: p.id, ph: 240 })), 170));

  /* ---------- search ---------- */
  document.querySelectorAll('.q').forEach(inp => {
    const sec = document.getElementById(inp.dataset.for);
    let tm;
    inp.addEventListener('input', () => {
      clearTimeout(tm);
      tm = setTimeout(() => {
        const words = norm(inp.value).split(' ').filter(Boolean);
        let any = false;
        sec.querySelectorAll('.grp').forEach(g => {
          let n = 0;
          g.querySelectorAll('[data-q]').forEach(x => { const q = x.dataset.q, toks = q.split(' '); const ok = words.every(w => /^\d+$/.test(w) ? toks.includes(w) : q.includes(w)); x.hidden = !ok; if (ok) n++; });
          g.hidden = !n; if (n) any = true;
        });
        $('.none', sec).hidden = any;
      }, 120);
    });
  });

  /* nav highlight */
  const links = [...document.querySelectorAll('.nav a')];
  const so = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + x.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('.sec').forEach(s => so.observe(s));

  /* go once the letters are loaded, so the first frame is drawn with the right font */
  Promise.all([600, 700].map(w => document.fonts.load(w + ' 40px beiruti', 'كلمة a1'))).catch(() => {}).finally(() => { waiting.forEach(cv => io.observe(cv)); requestAnimationFrame(tick); });
})();
