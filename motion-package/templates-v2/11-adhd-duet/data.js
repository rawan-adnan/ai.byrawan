/* ريل الـADHD: «Claude Duet هو أعظم اختراع طلع للي عندو ADHD». قالب حكاية (11-story)، والسكربت بس هون.
 * *كلمة* = كلمة مهمة (أكبر وصوتها أتقل). [كلمة] = أهم كلمة بالجملة (بتندار عليها دايرة بخط الإيد).
 * الجمل الطويلة متقسمة على شاشتين لتنقرى بسرعة، والكلام نفسو متل السكربت حرف حرف.
 * mood: شو حاسة البنت بهالجملة: idle، wave، happy، excited، love، shy، think، sad، tired، sleepy، cry، laugh.
 * icon: أيقونة فوق الجملة من مكتبة العناصر.
 * voice: لما تسجّلي صوتك، حطي الملف بهالمجلد واكتبي اسمو هون ('voice.mp3').
 * words: الصقي هون محتوى words.json يلي بيطلّعو tools/captions.py من تسجيلك، فبتطلع كل كلمة على صوتها.
 */
window.REEL = {
  name: 'ريل الـADHD',
  handle: 'ai.byrawan', follow: 'تابعني',
  voice: '',
  words: null,
  lines: [
    { say: 'Claude Duet هو أعظم [اختراع] طلع للي عندو *ADHD*', mood: 'excited', icon: 'icon-spark' },
    { say: 'لأنو مخ الـADHD ما [بيسكّر،]', mood: 'tired' },
    { say: 'كل دقيقة في فكرة *جديدة،* وكل فكرة [بتضيع]', mood: 'cry', icon: 'icon-idea' },
    { say: 'بـClaude Duet بترمي كل الي *براسك*', mood: 'think', icon: 'icon-send' },
    { say: 'برسالة [وحدة،] متل ما هو', mood: 'shy' },
    { say: 'وهو *بيرتبو،* وكل فكرة بيفتحلها [تاسك] لحالها', mood: 'happy', icon: 'icon-check' },
    { say: 'والشي الي إلو *موعد،*', mood: 'think', icon: 'icon-bell' },
    { say: 'بيذكرك فيه قبل ما [يفوت]', mood: 'happy' },
    { say: 'والشغلات الي *بتتكرر،* بتعملها schedule،', mood: 'think', icon: 'icon-clock' },
    { say: 'وهو بيعملها [لحالو]', mood: 'sleepy' },
    { say: 'يعني إنت *بتفكر،* وهو [بيرتب] وبيتابع', mood: 'love', icon: 'icon-idea' },
    { say: 'وبس والله', mood: 'laugh' },
    { say: 'تابعني لتعرف أكتر عن *كلود*', mood: 'wave', icon: 'icon-follow' }
  ]
};
