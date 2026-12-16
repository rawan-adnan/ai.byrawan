/* قالب 3 — قبل وبعد. نفس الشي مرتين: «قبل» عادي، و«بعد» واو. خط بيمسح من «قبل» لـ«بعد»،
 * بيرجع يوقف بالنص لتنشاف الصورتين جنب بعض، وبالآخر «بعد» كاملة مع جملة وحدة.
 * before / after: media = مسار صورة أو فيديو حقيقي (مثلا صورة قبل وبعد التعديل بالـAI). إذا فاضي، بيبين بوستر مثال مبني بالكود.
 * poster: نص البوستر المثال. character: رسمة «بعد» من مكتبة الشخصيات.
 * line: الجملة الأخيرة. example: true بتحط علامة «محتوى مثال».
 */
window.TEMPLATE = {
  id: 'before-after',
  name: 'قبل وبعد',
  duration: 8,
  identity: { palette: 'rawan', font: 'lalezar', caption: 'tajawal' },
  before: { label: 'قبل', media: '', poster: 'قهوة الصبح' },
  after: { label: 'بعد', media: '', poster: 'قهوة الصبح', character: 'characters-driver/static/02-sip.svg' },
  wipe: 1.6,
  split: 4.4,
  line: { text: 'من عادي… لواو', at: 6.2 },
  example: true
};
