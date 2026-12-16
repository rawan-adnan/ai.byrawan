/* قالب 10 — بطاقة الختام. آخر 3 لـ4 ثواني ثابتة لكل الريلز: اسم الحساب وزر المتابعة، وسطر صغير تحتهن.
 * handle: اسم الحساب. follow: نص الزر. img: صورة الحساب الرسمية (اختياري، مسار نسبي). line: السطر الصغير.
 */
window.TEMPLATE = {
  id: 'outro-card',
  name: 'بطاقة الختام',
  duration: 4,
  identity: { palette: 'rawan', font: 'beiruti', caption: 'tajawal' },
  handle: 'ai.byrawan',
  follow: 'تابعني',
  img: '',
  line: { text: 'كل يوم شي جديد عن الـAI', at: 1.5 }
};
