/* قالب 6 — كروت زجاج. عنوان على لوح زجاج، وبعدين كروت زجاج بتطلع وحدة ورا وحدة فوق ألوان عم تتحرك، وبالآخر دعوة.
 * بيمشي لأي قائمة قصيرة: أدوات، نصائح، أخبار الأسبوع.
 * title: العنوان وثانيته. cards: 2 لـ4 كروت، لكل كرت icon (من مكتبة العناصر) وtitle وsub وat.
 * orbs: ألوان الكرات يلي ورا الزجاج. هي يلي بتعطي الزجاج لونه، فخليها زاهية.
 * cta: الجملة الأخيرة وأيقونتها. example: true بتحط علامة «محتوى مثال».
 */
window.TEMPLATE = {
  id: 'glass-cards',
  name: 'كروت زجاج',
  duration: 10,
  identity: { palette: 'machine', font: 'alexandria', caption: 'readex-pro' },
  background: 'aurora',
  orbs: ['#8f7cf0', '#ff6fa8', '#3fc3ff'],
  title: { text: '3 أدوات AI مجانية', sub: 'جرّبها هالأسبوع', at: 0.2 },
  cards: [
    { icon: 'icon-image', title: 'للصور', sub: 'اسم الأداة: بتعمل صورة من جملة', at: 1.7 },
    { icon: 'icon-mic', title: 'للصوت', sub: 'اسم الأداة: بتقرا النص بصوت طبيعي', at: 3.4 },
    { icon: 'icon-file', title: 'للعروض', sub: 'اسم الأداة: عرض كامل بدقيقة', at: 5.1 }
  ],
  glow: 6.9,
  cta: { text: 'احفظ الريل لترجعله', icon: 'icon-save', at: 7.4 },
  example: true
};
