/* قالب 4 — قبل وبعد. نفس الطلب بطريقتين، والفرق بيبين بالجواب وبرقم.
 * before / after: لكل جهة label وtitle وprompt (السؤال) وanswer (الجواب).
 * before.verdict: حكم قصير بيختم على الجهة الأولى.
 * compare: رقمين حقيقيين مع مصدرهم (قاعدة المكتبة: الأرقام من مصدر). example: true بتحط علامة «محتوى مثال».
 * outro: الجملة الأخيرة، بتثبت بكبسة الخلاصة.
 */
window.TEMPLATE = {
  id: 'before-after',
  name: 'قبل وبعد',
  duration: 12,
  identity: { palette: 'mint', font: 'rubik', caption: 'readex-pro' },
  cut: { id: 'neon-wipe', at: 5.0 },
  before: { label: 'قبل', title: 'برومبت عادي', prompt: 'اكتبلي بوست', answer: 'أكيد! إليك بوست رائع ومميز عن موضوعك…', verdict: 'جواب عام وما بيفيد', verdictAt: 3.4 },
  after: { label: 'بعد', title: 'برومبت واضح', prompt: 'بوست لكافيه بحلب، نبرة ودودة، ٣ سطور', answer: 'قهوتك الصبحية ناطرتك عالزاوية', at: 5.4 },
  compare: { at: 8.4, items: ['قبل', 'بعد'], values: [5, 2], unit: ' محاولات', source: 'مثال: حطي هون مصدر الرقم' },
  outro: { text: 'الفرق كله بالتفاصيل', at: 10.3 },
  example: true
};
