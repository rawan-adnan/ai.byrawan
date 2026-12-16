/* قالب 6 — مشهد بشخصية. موقف بيصير مع الكل، وشخصية من مكتبة الشخصيات بتردّ عليه بتعابيرها.
 * character: مجلد الشخصية (characters-cat، characters-girl، characters-blob، characters-bun، characters-driver).
 * poses: أي وضعية بأي ثانية. الأسماء متل أسماء الملفات بمجلد moving/ تبع الشخصية.
 * setup: جملة الموقف فوق. chat: السؤال وجواب الـAI. punch: الضربة. tip: الحل بالآخر.
 */
window.TEMPLATE = {
  id: 'character-skit',
  name: 'مشهد بشخصية',
  duration: 11,
  identity: { palette: 'desert', font: 'marhey', caption: 'tajawal' },
  background: 'paper-soft',
  character: 'characters-cat',
  poses: [
    { at: 0, pose: '01-rest' },
    { at: 3.0, pose: '02-side-eye' },
    { at: 4.7, pose: '08-judge' },
    { at: 6.5, pose: '04-annoyed' },
    { at: 8.9, pose: '03-slow-blink' }
  ],
  setup: { text: 'لما تسأل الـAI سؤال بسيط', at: 0.3 },
  chat: { text: 'شو أحسن وقت للنشر؟', text2: 'سؤال رائع! يعتمد ذلك على عدة عوامل مهمة، أولها…', at: 1.1 },
  punch: { text: 'جاوب وبس', at: 6.6, until: 8.6 },
  tip: { text: 'الحل: قوله «جاوب بسطر»', at: 8.8 }
};
