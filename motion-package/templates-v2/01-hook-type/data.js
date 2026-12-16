/* قالب 1 — هوك الكلمة الضخمة. أول 3 لـ8 ثواني من الريل، الكلام نفسه هو الحركة.
 * beats: كل ضربة مشهد لحالها بلون. lines: سطور الضربة، لكل سطر نص وحركة (motion) وثانيتها (at) وحجمها (size).
 * كل كلمة إلها صوت حسب حركتها، وقوته حسب حجمها (190 وفوق قوي، 120 وفوق متوسط، أصغر خفيف). sound: رقم صوت من المكتبة لتغييره، strength لتغيير القوة.
 *   حركات بتنفع هون: slam، rise-in، drop-in، stamp-in، letters-fall، type-in، pop-in، morph-word (مع text2)، strike: ثانية الشطب (السطر نفسه بينشطب).
 * tone: لون الضربة: bg (لون الهوية)، night (غامق)، soft (فاتح)، accent (لون التمييز).
 * effect: مؤثر على الضربة من مكتبة الانتقالات (shake-hit، flash-hit، zoom-punch...) بثانيتو.
 * cut: الانتقال بين الضربات.
 */
window.TEMPLATE = {
  id: 'hook-type',
  name: 'هوك الكلمة الضخمة',
  duration: 8.4,
  identity: { palette: 'lemon', font: 'lalezar' },
  cut: ['whip-pass', 'flash-cut', 'zoom-through'],
  beats: [
    { from: 0, tone: 'bg', effect: { id: 'shake-hit', at: 0.95 },
      lines: [{ text: 'عم تكتب', motion: 'rise-in', at: 0.15, size: 130 },
              { text: 'برومبت طويل؟', motion: 'slam', at: 0.7, size: 190, key: true, sound: 1, strength: 'strong' }] },
    { from: 2.3, tone: 'night',
      lines: [{ text: 'وبيرجعلك جواب', motion: 'drop-in', at: 2.5, size: 120 },
              { text: 'مفيد', text2: 'عادي', motion: 'morph-word', at: 3.3, size: 260, key: true, sound: 123, strength: 'mid' }] },
    { from: 4.5, tone: 'soft',
      lines: [{ text: 'المشكلة', motion: 'stamp-in', at: 4.7, size: 150, key: true, sound: 37, strength: 'mid' },
              { text: 'بالأداة؟', motion: 'drop-in', at: 5.05, size: 190, strike: 5.7 }] },
    { from: 6.3, tone: 'accent', effect: { id: 'zoom-punch', at: 6.9 },
      lines: [{ text: 'المشكلة', motion: 'rise-in', at: 6.4, size: 120 },
              { text: 'بالطلب', motion: 'slam', at: 6.75, size: 280, key: true, sound: 7, strength: 'strong' },
              { text: 'خليك للآخر', motion: 'pop-in', at: 7.5, size: 70, arrow: true }] }
  ]
};
