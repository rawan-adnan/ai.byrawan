/* سمع الأصوات: the listening model (CLAP, run in the browser by transformers.js) labels each sound,
   and the labels confirmed here are what SoundPick (pick.js) chooses from.
   The model and its library load from the internet the first time this page listens, and the browser keeps them. */
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
const MODEL = 'Xenova/clap-htsat-unfused';
const SR = 48000, MAXS = 10;

const $ = id => document.getElementById(id);
const L = window.HEAR_LABELS, M = window.HEAR_MEASURES, SHIP = (window.HEAR_RESULTS || {}).sounds || {};
const byKey = Object.fromEntries(L.map(l => [l.key, l]));
const bySay = Object.fromEntries(L.map(l => [l.say, l.key]));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
const store = (k, v) => v === undefined ? JSON.parse(localStorage.getItem(k) || '{}') : localStorage.setItem(k, JSON.stringify(v));

/* heard: what the model said on this browser; confirmed: Rawan's choices on this browser. Both start from the shipped file. */
let heard = Object.assign({}, Object.fromEntries(Object.entries(SHIP).filter(([, r]) => r.top).map(([id, r]) => [id, r.top])), store('hear-heard-2'));
let confirmed = Object.assign({}, Object.fromEntries(Object.entries(SHIP).filter(([, r]) => r.confirmed).map(([id, r]) => [id, r.confirmed])), store('hear-confirmed'));
store('hear-confirmed', confirmed);
const chosen = Object.fromEntries(Object.entries(SHIP).filter(([, r]) => r.chosen).map(([id, r]) => [id, r.chosen]));
let view = 'todo';

const sure = s => s >= .5 ? 'أكيد تقريبًا' : s >= .25 ? 'محتمل' : 'مش متأكد';
const say = msg => { $('state').textContent = msg || ''; };

/* ── the model ─────────────────────────────────────────────── */
let clf = null;
async function model() {
  if (clf) return clf;
  say('عم حمّل نموذج السمع، أول مرة بس…');
  const { pipeline, env } = await import(LIB);
  env.allowLocalModels = false;
  const seen = {};
  clf = await pipeline('zero-shot-audio-classification', MODEL, {
    progress_callback: p => {
      if (p.status !== 'progress' || !p.total) return;
      seen[p.file] = [p.loaded, p.total];
      const [a, b] = Object.values(seen).reduce((s, [x, y]) => [s[0] + x, s[1] + y], [0, 0]);
      say('عم حمّل نموذج السمع: ' + (a / 1048576).toFixed(0) + ' من ' + (b / 1048576).toFixed(0) + ' ميغا');
    }
  });
  say('');
  return clf;
}

/* a sound as the model wants it: one channel, 48 kHz, from where it really starts, at most 10 s */
async function decode(buf, from) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const a = await ctx.decodeAudioData(buf); ctx.close();
  const start = Math.min(from || 0, Math.max(0, a.duration - .05));
  const len = Math.max(.1, Math.min(MAXS, a.duration - start));
  const off = new OfflineAudioContext(1, Math.ceil(len * SR), SR);
  const s = off.createBufferSource(); s.buffer = a; s.connect(off.destination); s.start(0, start, len);
  return (await off.startRendering()).getChannelData(0);
}

async function listen(buf, from) {
  const c = await model(), x = await decode(buf, from);
  const r = await c(x, L.map(l => l.say), { hypothesis_template: '{}' });
  return [...r].sort((a, b) => b.score - a.score).slice(0, 3).map(o => [bySay[o.label], +o.score.toFixed(3)]);
}

/* ── the list ──────────────────────────────────────────────── */
function options(sel) {
  return '<option value="">غيّر التصنيف…</option>' + L.map(l => `<option value="${l.key}"${l.key === sel ? ' selected' : ''}>${esc(l.name)}</option>`).join('');
}

function draw() {
  const ids = Object.keys(M);
  const n = ids.filter(id => confirmed[id]).length;
  $('count').textContent = `كلود اختار تصنيف ${ids.filter(id => chosen[id]).length} صوت` + (n ? `، وتغيّر منهن ${n}` : '');
  const rows = ids.filter(id => view === 'done' ? confirmed[id] : !confirmed[id]).sort((a, b) => a - b);
  $('list').innerHTML = rows.map(id => {
    const m = M[id], h = heard[id], c = confirmed[id];
    const k = chosen[id];
    const gs = c ? `<b>${esc(byKey[c].name)}</b>`
      : k ? `<b>${esc(byKey[k].name)}</b>${h && h[0][0] !== k ? '<small> · النموذج سمع ' + esc(byKey[h[0][0]].name) + '</small>' : ''}`
      : h ? `<b>${esc(byKey[h[0][0]].name)}</b>، ${sure(h[0][1])}${h[1] ? '، أو ' + esc(byKey[h[1][0]].name) : ''}`
      : 'لسا ما انسمع';
    return `<div class="it${c ? ' done' : ''}" data-id="${id}">
      <button type="button" class="pl" data-play="${id}" aria-label="اسمع ${esc(m.name)}">${PLAY}</button>
      <div><div class="nm">${esc(m.name)}<small>${id}</small></div><div class="gs">${gs}</div></div>
      <div class="ac">${h && !c && !k ? `<button type="button" class="ok" data-ok="${id}">صح</button>` : ''}
        <select data-pick="${id}" aria-label="تصنيف ${esc(m.name)}">${options(c)}</select></div></div>`;
  }).join('') || `<p class="none">${view === 'done' ? 'لسا ما تغيّر ولا تصنيف.' : 'كل التصنيفات تغيّرت يدويًا.'}</p>`;
  if (new URLSearchParams(location.search).has('dump')) { $('dump').hidden = false; $('dump').textContent = JSON.stringify(heard); }
}

const audio = new Audio();
$('list').addEventListener('click', e => {
  const p = e.target.closest('[data-play]'), ok = e.target.closest('[data-ok]');
  if (p) { const m = M[p.dataset.play]; audio.src = '../' + m.src; audio.currentTime = m.onset; audio.play().catch(() => {}); }
  if (ok) { confirmed[ok.dataset.ok] = heard[ok.dataset.ok][0][0]; store('hear-confirmed', confirmed); draw(); }
});
$('list').addEventListener('change', e => {
  const s = e.target.closest('[data-pick]'); if (!s || !s.value) return;
  confirmed[s.dataset.pick] = s.value; store('hear-confirmed', confirmed); draw();
});
$('show').addEventListener('click', e => {
  const b = e.target.closest('[data-v]'); if (!b) return;
  view = b.dataset.v; [...$('show').children].forEach(x => x.setAttribute('aria-pressed', x === b)); draw();
});

/* listen to every package sound, in order, keeping each answer as it comes */
$('all').onclick = async () => {
  const btn = $('all'); btn.disabled = true;
  try {
    await model();
    const ids = Object.keys(M);
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i], m = M[id];
      say(`عم إسمع ${i + 1} من ${ids.length}: ${m.name}`);
      try {
        const buf = await (await fetch('../' + m.src)).arrayBuffer();
        heard[id] = await listen(buf, m.onset);
        store('hear-heard-2', heard);
      } catch (err) { console.warn(id, err); }
      if (i % 5 === 4 || i === ids.length - 1) draw();
    }
    say('خلص السمع.');
  } catch (err) {
    say('ما قدر يحمّل نموذج السمع. لازم يكون في إنترنت أول مرة.'); console.error(err);
  }
  btn.disabled = false;
};

/* the file to keep: everything heard and confirmed, in the shape results.js holds */
function file() {
  const sounds = {};
  for (const id of Object.keys(M)) if (heard[id] || confirmed[id] || chosen[id]) sounds[id] = { ...(SHIP[id] || {}), top: heard[id] || [], confirmed: confirmed[id] || null };
  return { model: MODEL, made: new Date().toISOString().slice(0, 10), sounds };
}
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(file(), null, 1)], { type: 'application/json' }));
  a.download = 'sounds-labels.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('load').onclick = () => $('loadf').click();
$('loadf').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    for (const [id, r] of Object.entries(d.sounds || {})) { if (r.top && r.top.length) heard[id] = r.top; if (r.chosen && byKey[r.chosen]) chosen[id] = r.chosen; if (r.confirmed && byKey[r.confirmed]) confirmed[id] = r.confirmed; }
    store('hear-heard-2', heard); store('hear-confirmed', confirmed); draw(); say('رجع الملف.');
  } catch (err) { say('هالملف مو ملف تصنيفات.'); }
  e.target.value = '';
};

/* ── a sound from outside the package ──────────────────────── */
async function mine(f) {
  $('mine').innerHTML = '';
  try {
    const top = await listen(await f.arrayBuffer(), 0);
    say('');
    const fits = [...new Set(top.slice(0, 1).flatMap(([k]) => byKey[k].fits))].map(k => window.HEAR_MOMENTS[k].name);
    const alike = (() => { const ids = Object.keys(M).filter(id => (confirmed[id] || (heard[id] && heard[id][0][0])) === top[0][0]); return ids.slice(0, 4).map(id => M[id].name); })();
    $('mine').innerHTML = `<p><b>${esc(f.name)}</b>: ${top.map(([k, s], i) => (i ? 'أو ' : '') + '<b>' + esc(byKey[k].name) + '</b>' + (i ? '' : '، ' + sure(s))).join('، ')}.</p>`
      + (fits.length ? `<p>بيناسب: ${fits.map(esc).join('، ')}.</p>` : '')
      + (alike.length ? `<p>من نفس النوع بالباكج: ${alike.map(esc).join('، ')}.</p>` : '');
  } catch (err) { say(clf ? 'ما قدر يقرا هالملف كصوت.' : 'ما قدر يحمّل نموذج السمع. لازم يكون في إنترنت أول مرة.'); console.error(err); }
}
$('drop').onclick = () => $('file').click();
$('drop').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } };
$('file').onchange = e => { if (e.target.files[0]) mine(e.target.files[0]); e.target.value = ''; };
['dragenter', 'dragover'].forEach(t => $('drop').addEventListener(t, e => { e.preventDefault(); $('drop').classList.add('over'); }));
['dragleave', 'drop'].forEach(t => $('drop').addEventListener(t, e => { e.preventDefault(); $('drop').classList.remove('over'); }));
$('drop').addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) mine(f); });

draw();
