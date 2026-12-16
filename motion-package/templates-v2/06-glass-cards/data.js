/* قالب 6 — كروت زجاج. بوكسين زجاج بس فوق دواير ملونة عم تتحرك ببطء: الزجاج بيغبّش حدود الدواير، فبيبين إنه زجاج.
 * title: البوكس الأول، جملة وحدة. card: البوكس التاني، أيقونة (من مكتبة العناصر) وعنوان وسطر.
 * circles: ألوان الدواير يلي ورا الزجاج. end: سطر الختام تحت البوكسين، بلا بوكس.
 * example: true بتحط علامة «محتوى مثال».
 */
window.TEMPLATE = {
  id: 'glass-cards',
  name: 'كروت زجاج',
  duration: 8,
  identity: { palette: 'rose', font: 'alexandria', caption: 'readex-pro' },
  circles: ['#ff6f9f', '#ffb066', '#b48cff'],
  title: { text: 'أداة اليوم', at: 0.3 },
  card: { icon: 'icon-image', title: 'اسم الأداة', sub: 'بتعمل صورة من جملة', at: 1.6 },
  end: { text: 'احفظ الريل لترجعله', at: 4.2 },
  example: true
};
