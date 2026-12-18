/* سكربتك. غيّري الجمل بس، والقالب بيعمل الباقي.
 * *كلمة* = كلمة مهمة (أكبر وصوتها أتقل). [كلمة] = أهم كلمة بالجملة (بتندار عليها دايرة بخط الإيد).
 * mood: شو حاسس الشخص بهالجملة: idle، wave، happy، excited، love، shy، think، sad، tired، cry.
 * voice: إذا عندك تسجيل صوتك، حطي الملف بمجلد القالب واكتبي اسمو هون ('voice.mp3'). بيشتغل مع الريل وبيدخل بالفيديو.
 * words: توقيت كلمات تسجيلك: الصقي هون كل محتوى ملف words.json يلي بيطلّعو tools/captions.py، والكلام بيطلع على صوتك بالضبط.
 * character: '' بلا شخصية، أو اسم مجلد شخصية تانية (characters-blob، characters-cat، characters-bun). */
window.REEL = {
  name: 'حكاية',
  handle: 'ai.byrawan', follow: 'تابعني',
  voice: '',
  words: null,
  lines: [
    { say: 'كنت مفكرة إنو الـAI *صعب* ومش إلي', mood: 'think' },
    { say: 'كل ما فتحتو كنت سكّرو بعد دقيقة', mood: 'tired' },
    { say: 'لحد ما بيوم سألتو سؤال *بسيط*', mood: 'shy' },
    { say: 'وجاوبني متل [صاحبة] بتعرفني', mood: 'happy' },
    { say: 'ومن وقتها صار جزء من يومي', mood: 'excited' }
  ]
};
