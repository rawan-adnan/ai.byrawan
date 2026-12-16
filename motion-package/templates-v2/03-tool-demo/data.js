/* قالب 3 — تجربة أداة. شاشة موبايل بتوري التجربة خطوة خطوة، وبالآخر تقييمك ورأيك.
 * screen: مسار تسجيل الشاشة الحقيقي. إذا فاضي، الشاشة بتنبنى من عناصر الواجهة (steps).
 * steps: كل خطوة عنصر من مكتبة العناصر (ui-prompt، ui-progress، ui-card، ui-chat، touch-tap...) بوقتها وموقعها جوا الشاشة.
 * rating: تقييمك الحقيقي من 5 (قاعدة المكتبة: ما في تقييم مخترع). verdict: رأيك بجملة.
 * example: true بتحط علامة «محتوى مثال» لحتى ما ينفهم الرقم كأنو حقيقي.
 */
window.TEMPLATE = {
  id: 'tool-demo',
  name: 'تجربة أداة',
  duration: 12,
  identity: { palette: 'sky', font: 'alexandria', caption: 'readex-pro' },
  background: 'glass-panels',
  kicker: 'جرّبتلك',
  title: 'أداة بتعمل عرض تقديمي من جملة',
  tool: 'اسم الأداة',
  screen: '',
  steps: [
    { id: 'ui-prompt', at: 1.6, top: 110, text: 'اعملي عرض عن القهوة بـ٥ شرايح' },
    { id: 'ui-progress', at: 4.0, end: 6.0, top: 430, text: 'عم يحضّر الشرايح', value: 100 },
    { id: 'ui-card', at: 6.0, top: 430, text: 'عرض «القهوة»', text2: '٥ شرايح جاهزين بعناوين وصور' },
    { id: 'touch-tap', at: 7.1, top: 0, full: true, to: [0.5, 0.56] }
  ],
  rating: { value: 4, at: 8.4 },
  verdict: { text: 'تستاهل؟ إي، للعروض السريعة', at: 9.3 },
  example: true
};
