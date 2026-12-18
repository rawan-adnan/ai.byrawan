/* غلاف الداشبورد: كل تاب بيفتح معرض مكتبتو كما هو. المعرض بينحمّل أول مرة بينفتح تابو. */
(function () {
  'use strict';
  const TABS = [
    { id: 'templates', name: 'القوالب', src: 'dashboard/templates.html?v=15' },
    { id: 'motions', name: 'الحركات', src: 'gallery/index.html' },
    { id: 'sounds', name: 'الأصوات', src: 'dashboard/sounds.html' },
    { id: 'backgrounds', name: 'الخلفيات', src: 'backgrounds/index.html' },
    { id: 'live', name: 'خلفيات حيّة', src: 'shaders/index.html?v=2' },
    { id: 'transitions', name: 'الانتقالات', src: 'transitions/index.html' },
    { id: 'identity', name: 'الهوية', src: 'identity/index.html' },
    { id: 'elements', name: 'العناصر', src: 'elements/index.html' },
    { id: 'sketch', name: 'رسم بالإيد', src: 'sketch/index.html?v=2' },
    { id: 'characters', name: 'الشخصيات', src: 'characters-gallery.html' },
    { id: 'preview', name: 'المعاينة', src: 'dashboard/preview.html?v=7' },
    { id: 'hear', name: 'سمع الأصوات', src: 'hear/index.html?v=5' }
  ];
  const tabs = document.getElementById('tabs'), frames = document.getElementById('frames');
  const btn = {}, frame = {};

  TABS.forEach(t => {
    const b = document.createElement('button');
    b.type = 'button'; b.role = 'tab'; b.id = 'tab-' + t.id;
    b.setAttribute('aria-controls', 'pane-' + t.id);
    b.setAttribute('aria-selected', 'false');
    b.tabIndex = -1;
    b.textContent = t.name;
    b.addEventListener('click', () => go(t.id, true));
    tabs.append(b); btn[t.id] = b;
  });

  tabs.addEventListener('keydown', e => {
    const k = { ArrowLeft: 1, ArrowRight: -1, Home: 'first', End: 'last' }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    const i = TABS.findIndex(t => btn[t.id].getAttribute('aria-selected') === 'true');
    const j = k === 'first' ? 0 : k === 'last' ? TABS.length - 1 : (i + k + TABS.length) % TABS.length;
    go(TABS[j].id, true); btn[TABS[j].id].focus();
  });

  function go(id, push) {
    const t = TABS.find(x => x.id === id) || TABS[0];
    TABS.forEach(x => {
      const on = x.id === t.id;
      btn[x.id].setAttribute('aria-selected', on);
      btn[x.id].tabIndex = on ? 0 : -1;
      if (frame[x.id]) { frame[x.id].hidden = !on; if (!on) try { frame[x.id].contentWindow.postMessage({ tv2: 'stop' }, '*'); } catch (e) {} }
    });
    if (!frame[t.id]) {
      const f = document.createElement('iframe');
      f.id = 'pane-' + t.id; f.title = t.name; f.src = t.src;
      f.setAttribute('role', 'tabpanel'); f.setAttribute('aria-labelledby', 'tab-' + t.id);
      frames.append(f); frame[t.id] = f;
    }
    btn[t.id].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    document.title = t.name + ' · باكج الموشن';
    if (push && location.hash !== '#' + t.id) history.replaceState(null, '', '#' + t.id);
  }

  addEventListener('hashchange', () => go(location.hash.slice(1)));
  go(location.hash.slice(1));
})();
