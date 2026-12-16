/* صفحة المعاينة: خط وألوان من الهوية، ثيم من الخلفيات، وكلامك فوقهن. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const FO = Identity.fonts, PA = Identity.palettes;
  const TH = Background.meta().filter(m => m.kind === 'under');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let S = { font: 'beiruti', palette: 'rawan', theme: '' }, tab = 'fonts';
  try { const q = JSON.parse(localStorage.getItem('dash-preview') || '0'); if (q) { if (FO.some(f => f.id === q.font)) S.font = q.font; if (PA.some(p => p.id === q.palette)) S.palette = q.palette; if (q.theme === '' || TH.some(t => t.id === q.theme)) S.theme = q.theme; if (typeof q.text === 'string') $('t').value = q.text; } } catch (e) {}
  const text = () => $('t').value.trim() || 'كل كلمة إلها معنى';
  const save = () => { try { localStorage.setItem('dash-preview', JSON.stringify({ ...S, text: $('t').value })); } catch (e) {} };

  /* the stage */
  let bg = null, tok = 0;
  async function show() {
    const my = ++tok, st = $('big'), me = Identity.apply(st, { palette: S.palette, font: S.font });
    st.style.fontWeight = me.font.weight;
    await me.ready; if (my !== tok) return;
    st.replaceChildren(); bg = null;
    if (S.theme) { try { bg = Background.mount(st, S.theme, me.background); } catch (e) { bg = null; } }
    const tx = document.createElement('div'), th = TH.find(t => t.id === S.theme);
    tx.className = 'tx' + (th && th.fam === 'مشاهد' ? ' up' : ''); tx.textContent = text(); st.append(tx);
    fit(tx, st, me.font);
    save();
  }
  function fit(tx, st, f) {
    const W = st.clientWidth, H = st.clientHeight;
    let s = W * .2 * f.size;
    tx.style.fontSize = s + 'px';
    for (let i = 0; i < 40 && (tx.scrollWidth > tx.clientWidth + 1 || tx.offsetHeight > H * .5); i++) { s *= .92; tx.style.fontSize = s + 'px'; }
  }
  let last = 0; const t0 = performance.now();
  (function tick(n) { requestAnimationFrame(tick); if (!bg || n - last < 33) return; last = n; bg.seek(still ? 1 : (n - t0) / 1000); })(0);

  /* the choices */
  const g = $('g');
  function list() {
    g.className = tab;
    if (tab === 'fonts') {
      g.innerHTML = FO.map(f => `<button type="button" class="fc" data-id="${f.id}" aria-pressed="${f.id === S.font}"><span class="s" style="font-family:'${f.id}';font-weight:${f.text};font-size:${26 * f.size}px">${esc(text())}</span><i>${esc(f.name)}</i></button>`).join('');
    } else if (tab === 'colors') {
      g.innerHTML = PA.map(p => `<button type="button" class="c pc" data-id="${p.id}" aria-pressed="${p.id === S.palette}"><span class="st" style="background:${p.bg}"><i style="background:${p.accent}"></i><i style="background:${p.soft}"></i></span>${esc(p.name)}</button>`).join('');
    } else {
      const p = Identity.apply(document.createElement('div'), { palette: S.palette, font: S.font });
      g.innerHTML = `<button type="button" class="c th" data-id="" aria-pressed="${S.theme === ''}"><span class="st" style="background:${p.palette.bg}"></span>سادة</button>` +
        TH.map(t => `<button type="button" class="c th" data-id="${t.id}" aria-pressed="${t.id === S.theme}"><span class="st"></span>${esc(t.ar)}</button>`).join('');
      requestAnimationFrame(() => g.querySelectorAll('.th[data-id]:not([data-id=""]) .st').forEach(s => {
        try { Background.mount(s, s.parentNode.dataset.id, p.background).seek(1); } catch (e) {}
      }));
    }
  }
  const mark = () => g.querySelectorAll('[data-id]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === S[{ fonts: 'font', colors: 'palette', themes: 'theme' }[tab]]));
  g.addEventListener('click', e => {
    const b = e.target.closest('[data-id]'); if (!b) return;
    S[{ fonts: 'font', colors: 'palette', themes: 'theme' }[tab]] = b.dataset.id;
    mark(); show();
  });
  $('f').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    tab = b.dataset.k; [...$('f').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    list(); g.scrollTop = 0;
    const on = g.querySelector('[aria-pressed=true]'); if (on && g.scrollHeight > g.clientHeight) g.scrollTop = on.offsetTop - g.offsetTop - 40;
  });
  let tt; $('t').addEventListener('input', () => { clearTimeout(tt); tt = setTimeout(() => { show(); if (tab === 'fonts') g.querySelectorAll('.fc .s').forEach(s => s.textContent = text()); }, 200); });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(show, 200); });

  list();
  document.fonts.ready.then(show);
})();
