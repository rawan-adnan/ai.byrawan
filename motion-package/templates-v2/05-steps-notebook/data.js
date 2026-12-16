/* قالب 5 — خطوات عالدفتر. شرح بخطوات مرقمة على ورق دفتر، وكأنها عم تنكتب بالقلم.
 * title: العنوان، وunderline بيخط تحته. steps: 2 لـ5 خطوات، لكل وحدة عنوان (text) ومثال صغير (note) ووقت (at).
 * mark: كلمة من خطوة بتنعلّم بقلم التحديد (step رقم الخطوة من 0، at ثانيتها).
 * guide: الشخص المرسوم بيأشّر عالخطوات (false بتشيله). save: دعوة الحفظ بالآخر.
 */
window.TEMPLATE = {
  id: 'steps-notebook',
  name: 'خطوات عالدفتر',
  duration: 13,
  identity: { palette: 'coffee', font: 'playpen-sans-arabic' },
  background: 'notebook-lines',
  title: { text: '٣ خطوات لبرومبت مرتب', at: 0.3, underline: 1.6 },
  steps: [
    { n: '١', text: 'قولي مين هو', note: '«انت مصمم محترف…»', at: 2.4 },
    { n: '٢', text: 'وضّحي شو بدك بالضبط', note: '«بوست لكافيه، ٣ سطور»', at: 4.6 },
    { n: '٣', text: 'حدّدي شكل الجواب', note: '«بنقاط، وبلهجة سورية»', at: 6.8 }
  ],
  mark: { step: 1, at: 8.6 },
  guide: true,
  save: { text: 'احفظيها لترجعيلها', at: 9.8 }
};
