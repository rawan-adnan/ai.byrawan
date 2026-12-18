/* سكربتك. غيّري الجمل بس، والقالب بيعمل الباقي.
 * *كلمة* = كلمة مهمة (خط تحتها). [كلمة] = أهم كلمة (مربع حواليها).
 * icon: أيقونة فوق الفكرة، من مكتبة العناصر (icon-idea، icon-target، icon-check، icon-question، icon-user، icon-file…).
 * mood: حركة المرشد: wave، think، excited، happy، shocked، sad. character: '' بلا مرشد.
 * voice: إذا عندك تسجيل صوتك، حطي الملف بمجلد القالب واكتبي اسمو هون ('voice.mp3'). بيشتغل مع الريل وبيدخل بالفيديو.
 * words: توقيت كلمات تسجيلك: الصقي هون كل محتوى ملف words.json يلي بيطلّعو tools/captions.py، والكلام بيطلع على صوتك بالضبط.
 */
window.REEL = {
  name: 'لوح الشرح',
  handle: 'ai.byrawan', follow: 'تابعني',
  voice: '',
  words: null,
  lines: [
    { say: 'كيف تكتب برومبت *واضح*؟', icon: 'icon-question', mood: 'think' },
    { say: 'أول شي: قلو *مين* هو', icon: 'icon-user', mood: 'wave' },
    { say: 'تاني شي: شو بدك *بالضبط*', icon: 'icon-target', mood: 'think' },
    { say: 'تالت شي: [شكل] الجواب', icon: 'icon-file', mood: 'excited' },
    { say: 'وهيك الجواب بيطلع أحسن بكتير', icon: 'icon-check', mood: 'happy' }
  ]
};
