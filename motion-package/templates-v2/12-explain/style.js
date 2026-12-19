/* لوح الشرح — للتعليمي: كيف تعمل شي، خطوات، نصايح.
 * خط واضح جدًا، خلفية فاضية تقريبًا، أيقونة فوق كل فكرة، وخطوط بخط الإيد تحت المهم. البلوب مرشد صغير بالزاوية. */
window.STYLE = {
  id: 'explain', name: 'لوح الشرح',
  sound: 'soft',   // the sound palette (sounds.json palettes): soft, story, tech, playful, cinematic
  fits: 'شرح، خطوات، نصايح، كيف تعمل شي',
  identity: { palette: 'clinic', font: 'readex-pro', caption: 'readex-pro' },
  background: [],
  character: { family: 'characters-blob', width: 300, left: 60, bottom: 110 },
  motion: { word: 'rise-in', key: 'pop-in', box: 'pop-in' },
  marks: { key: 'underline', box: 'box' },
  transitions: ['color-wipe'],
  pace: { lead: .4, gap: .65, speed: 1.05 }
};
