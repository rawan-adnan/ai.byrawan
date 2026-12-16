/* قالب 7 — خبر AI بـ30 ثانية. شاشة وحدة: كلمة «خبر»، عنوان الخبر بسطرين، مصدره وتاريخه، وجملة وحدة عن ليش بيهمك.
 * headline: سطرين بالكتير. source: المصدر والتاريخ، لازم يكونوا حقيقيين (قاعدة المكتبة).
 * why: السؤال الصغير، answer: الجواب بجملة. example: true بتحط علامة «محتوى مثال».
 * المدة هون قصيرة للمعاينة؛ بالريل الحقيقي بتمدّ duration والتوقيتات على طول كلامك.
 */
window.TEMPLATE = {
  id: 'ai-news',
  name: 'خبر AI بـ30 ثانية',
  duration: 8,
  identity: { palette: 'rawan', font: 'beiruti', caption: 'tajawal' },
  kicker: { text: 'خبر AI', at: 0.2 },
  headline: { lines: ['عنوان الخبر هون', 'بسطرين بالكتير'], at: 0.6 },
  source: { text: 'المصدر · التاريخ', at: 1.6 },
  why: { text: 'ليش بيهمك؟', at: 3.2 },
  answer: { text: 'جملة وحدة عن شو بيغيّر عليك', at: 3.8 },
  example: true
};
