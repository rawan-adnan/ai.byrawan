/* قالب 3 — قبل وبعد. نفس الطلب بطريقتين على خلفية وحدة هادية، بلونين بس: رمادي لـ«قبل» ولون الهوية لـ«بعد».
 * before / after: لكل جهة label (قبل/بعد) وtitle وprompt (السؤال) وanswer (الجواب) وverdict (حكم بكلمتين).
 * cut: ثانية النقلة من «قبل» لـ«بعد». outro: الجملة الأخيرة.
 * compare (اختياري): { items, values, unit } رقمين حقيقيين من مصدر، بيطلعوا مكان حكم «بعد».
 */
window.TEMPLATE = {
  id: 'before-after',
  name: 'قبل وبعد',
  duration: 11,
  identity: { palette: 'rawan', font: 'beiruti', caption: 'tajawal' },
  cut: 4.8,
  before: { label: 'قبل', title: 'برومبت عادي', prompt: 'اكتبلي بوست', answer: 'أكيد! إليك بوست رائع ومميز عن موضوعك…', verdict: 'جواب عام' },
  after: { label: 'بعد', title: 'برومبت واضح', prompt: 'بوست لكافيه بحلب، نبرة ودودة، 3 سطور', answer: 'قهوتك الصبحية ناطرتك عالزاوية', verdict: 'جواب بينفع' },
  outro: { text: 'الفرق كله بالتفاصيل', at: 8.6 }
};
