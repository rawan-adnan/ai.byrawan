/*! caption-layout.js: بيرتّب كلام الريل متل الفيديو، مش متل وورد.
 *  من كلود، 2026-12-19، بطلب روان. أي ريل بيقدر يستعملو، وما بيغيّر شي بالريلز التانية إلا إذا استعملوه.
 *
 *  القواعد:
 *   1. سطور قصيرة: كلمتين لأربعة بالسطر (حوالي 14 حرف)، والسطور قريبة من بعض بالطول.
 *   2. السطر بينكسر عند معنى: بعد الفاصلة، أو قبل كلمة بتبلّش بـ«و»، مش لما تخلص المسافة.
 *   3. ما في كلمة قصيرة لحالها بسطر (إلا الكلمة المهمة)، والكلمة الصغيرة يلي بتتّكي عالجاية (ما، في، كل، الي…) ما بتسكّر سطر.
 *   4. الكلمة المهمة ([كلمة] بالسكربت) أكبر بلون التمييز، وبتاخد سطر لحالها إذا كانت بأول الجملة أو آخرها.
 *   5. الكلام بالنص، والفاصلة بآخر السطر بتنشال (الكسرة نفسها بتعمل شغلها). الكلمات نفسها ما بتتغيّر.
 *   6. «Claude Duet» وأي اسم إنجليزي من كلمتين بيضلو سوا.
 *
 *  الاستعمال:
 *    CaptionLayout.lines('لأنو مخ الـADHD ما [بيسكّر،]')  → [[{w,key,en}, …], …]  (سطور من كلمات)
 *    CaptionLayout.render(el, say, { target: 14 })         → بيعبّي el بسطور، كل كلمة <span class="w">
 *    CaptionLayout.breaks([{w, key}, …])                    → كم كلمة بكل سطر، لمحرك عندو كلماتو (متل reel.js)
 *  وبعدين حرّكي الكلمات (.w) متل ما بدك: كلمة كلمة، أو سطر سطر (.cl-line).
 */
(function (root) {
  'use strict';
  const clean = w => w.replace(/[*\[\]]/g, '');
  const len = w => clean(w).replace(/[\u064B-\u0652\u0640]/g, '').length;   // tashkeel and tatweel don't take width

  function tokens(say) {
    const raw = say.replace(/\s+/g, ' ').trim().split(' ');
    const out = [];
    raw.forEach(w => {
      const p = out[out.length - 1];
      // two Latin words in a row (a name like Claude Duet, also فبـClaude Duet) stay one token, or right-to-left swaps them
      if (p && /^[*\[]?[A-Za-z][A-Za-z0-9.]*[*\]]?[،,]?$/.test(w) && /[A-Za-z0-9]$/.test(clean(p.raw))) { p.raw += ' ' + w; return; }
      out.push({ raw: w });
    });
    return out.map(t => ({ w: clean(t.raw), key: /\[[^\]]+\]/.test(t.raw), soft: /\*[^*]+\*/.test(t.raw), en: /^[A-Za-z]/.test(clean(t.raw)) }));
  }

  /* best line breaks by cost (like a typesetter, but for a phone screen) */
  function lines(say, opts = {}) { return group(tokens(say), breaks(tokens(say), opts)); }
  const group = (T, sizes) => { const out = []; let i = 0; sizes.forEach(k => { out.push(T.slice(i, i + k)); i += k; }); return finish(out); };
  function finish(out) {
    // a comma at the end of a line is dropped on screen; the break says it
    out.forEach((line, li) => line.forEach((x, xi) => { x.shown = xi === line.length - 1 ? x.w.replace(/[،,]$/, '') : x.w; }));
    return out;
  }
  /* breaks(words): words = [{ w, key }] in reading order → how many words go on each line, e.g. [2, 3, 3] */
  function breaks(T, { target = 14, maxWords = 4, keyScale = 1 } = {}) {
    const n = T.length;
    const L = T.map(t => len(t.w) * (t.key ? keyScale : 1));   // a bigger key word takes more room
    const cost = (i, j) => {                 // one line with tokens i..j-1
      const words = j - i; let c = 0;
      const width = L.slice(i, j).reduce((a, b) => a + b, 0) + (words - 1) * 0.6;
      if (words > maxWords) c += 400;
      if (width > target * 1.45 && words > 1) c += 300;
      c += Math.pow(width - target, 2) * 0.8;
      const last = T[j - 1], next = T[j];
      if (j < n) {
        if (/[،,]$/.test(last.w)) c -= 40;                         // a comma is a good place to break
        if (next && /^و/.test(next.w) && next.w.length > 2) c -= 25;  // so is just before «و…»
        if (next && /^(بس|يعني|لأنو|لما|إذا|متل|قبل)$/.test(next.w)) c -= 15;
      }
      if (j < n && /^(ما|مش|في|عن|من|على|عـ|الي|اللي|يلي|للي|كل|هو|هي|إنت|لـ|بـ|مع|و|أو|بس)$/.test(last.w)) c += 45;  // a small word that leans on the next one doesn't end a line
      if (j < n && last.key) c -= 20;
      if (next && /^(لها|له|لك|لي|لنا|فيه|فيها|إياه)$/.test(next.w)) c += 45;      // a word that leans on the one before doesn't start a line                                // the key word likes to end its line
      if (words === 1 && !T[i].key && L[i] < 5) c += 90;            // no short word alone
      if (words === 1 && T[i].key && (i === 0 || j === n)) c -= 30;  // the key word may stand alone at an edge
      return c;
    };
    const best = [0], from = [0];
    for (let j = 1; j <= n; j++) {
      best[j] = Infinity;
      for (let i = Math.max(0, j - maxWords - 1); i < j; i++) { const c = best[i] + cost(i, j); if (c < best[j]) { best[j] = c; from[j] = i; } }
    }
    const sizes = []; for (let j = n; j > 0; j = from[j]) sizes.unshift(j - from[j]);
    return sizes;
  }

  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function wordHTML(t) {
    const s = esc(t.shown);
    // a Latin part inside an Arabic word (الـADHD) keeps its own direction
    const inner = t.en ? `<span class="en">${s}</span>` : s.replace(/([A-Za-z][A-Za-z0-9 .]*)/g, '<span class="en">$1</span>');
    return `<span class="w${t.key ? ' k' : ''}">${inner}</span>`;
  }
  function render(el, say, opts = {}) {
    el.classList.add('cl');
    el.innerHTML = lines(say, opts).map(line => `<div class="cl-line">${line.map(wordHTML).join(' ')}</div>`).join('');
    return el;
  }

  if (root.document) { const css = document.createElement('style');
  css.textContent = `.cl{direction:rtl;text-align:center}
.cl .cl-line{display:block;white-space:nowrap}
.cl .w{display:inline-block;margin:0 .12em}
.cl .w.k{font-size:1.3em;line-height:1}
.cl .en{direction:ltr;unicode-bidi:isolate}`;
  document.head.append(css); }

  root.CaptionLayout = { lines, breaks, render, tokens };
})(typeof window !== 'undefined' ? window : globalThis);
