/* قالب 1 — وجه + كابشن حركي. كل المحتوى هون، التصميم بـindex.html.
 * face: مسار فيديو الوجه (مقصوص عالقد، بلا صوت أو مع صوت). إذا فاضي بيبين مكانه رسمة بتحكي.
 * captions: من الكلام الفعلي. لكل جملة from (ثانية البداية) وwords: [كلمة، ثانيتها من from]. key = الكلمة الحاملة.
 * scenes: كل مشهد من from لـto، فيه kicker وtitle وkey (الكلمة يلي بتكبر)، وvisual من مكتبة العناصر.
 */
window.TEMPLATE = {
  id: 'face-captions',
  name: 'وجه + كابشن حركي',
  duration: 12,
  identity: { palette: 'rawan', font: 'beiruti', caption: 'tajawal' },
  background: 'dot-wave',
  tag: '@ai.byrawan',
  face: '',
  scenes: [
    { from: 0, to: 4.1, kicker: 'سؤال اليوم', title: 'شو يعني برومبت؟', key: 'برومبت؟', keyAt: 0.9,
      visual: { id: 'icon-question', at: 1.2, width: 300 } },
    { from: 4.1, to: 8.4, kicker: 'ببساطة', title: 'الطلب يلي بتكتبه للـAI', key: 'الطلب', keyAt: 4.9,
      visual: { id: 'ui-prompt', at: 5.2, width: 820, text: 'اكتبلي كابشن لكافيه صغير بحلب' } },
    { from: 8.4, to: 12, kicker: 'الخلاصة', title: 'وضّح أكتر، بيفهم أكتر', press: 9.0, items: ['وضوح', 'سياق', 'مثال'] }
  ],
  transition: 'blur-melt',
  captions: [
    { from: 0.3, to: 2.0, key: 2, words: [['شو', 0], ['يعني', 0.3], ['برومبت؟', 0.65]] },
    { from: 2.1, to: 3.9, key: 0, words: [['كلمة', 0], ['بتسمعها', 0.35], ['بكل', 0.9], ['مكان', 1.15]] },
    { from: 4.2, to: 6.0, key: 2, words: [['ببساطة', 0], ['هي', 0.55], ['الطلب', 0.8], ['يلي', 1.15], ['بتكتبه', 1.4]] },
    { from: 6.1, to: 8.2, key: 1, words: [['للذكاء', 0], ['الاصطناعي', 0.45], ['بأي', 1.0], ['أداة', 1.3]] },
    { from: 8.6, to: 10.2, key: 2, words: [['وكل', 0], ['ما', 0.25], ['وضّحت', 0.45], ['أكتر', 0.95]] },
    { from: 10.3, to: 11.9, key: 0, words: [['بيفهم', 0], ['عليك', 0.4], ['أحسن', 0.8]] }
  ]
};
