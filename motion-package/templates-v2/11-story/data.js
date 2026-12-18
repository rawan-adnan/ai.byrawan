/* سكربتك. غيّري الجمل بس، والقالب بيعمل الباقي.
 * *كلمة* = كلمة مهمة (أكبر وصوتها أتقل). [كلمة] = أهم كلمة بالجملة (بتندار عليها دايرة بخط الإيد).
 * mood: شو حاسس الشخص بهالجملة: idle، wave، happy، excited، love، shy، think، sad، tired، cry.
 * words: إذا عندك تسجيل صوتك، طلّعي توقيت الكلمات بـ tools/captions.py وحطيه هون، والكلام بيمشي على صوتك.
 * character: '' بلا شخصية، أو اسم مجلد شخصية تانية (characters-blob، characters-cat، characters-bun). */
window.REEL = {
  name: 'حكاية',
  handle: 'ai.byrawan', follow: 'تابعني',
  words: null,
  lines: [
    { say: 'كنت مفكرة إنو الـAI *صعب* ومش إلي', mood: 'think' },
    { say: 'كل ما فتحتو كنت سكّرو بعد دقيقة', mood: 'tired' },
    { say: 'لحد ما بيوم سألتو سؤال *بسيط*', mood: 'shy' },
    { say: 'وجاوبني متل [صاحبة] بتعرفني', mood: 'happy' },
    { say: 'ومن وقتها صار جزء من يومي', mood: 'excited' }
  ]
};
