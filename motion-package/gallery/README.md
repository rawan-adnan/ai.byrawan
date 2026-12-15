# معرض مكتبة Motion

من كلود، 2026-12-15. 61 حركة: 29 من «كتالوج مكتبة Motion v1» بنفس الـid، و32 زيادة. **ولا حركة معتمدة لسا، الحكم لروان.**

- `index.html`: المعرض الحي، ملف واحد بيفتح بالمتصفح
- `motion.js`: كود الحركات، بلا مكتبات خارجية
- `motions.json`: لكل حركة: id، أولوية، معنى، نوع، مدة، `t_impact`
- `previews/`: فيديو لكل حركة باسم الـid، بلا صوت

## المطابقة مع الكتالوج

| عائلة | موجود | ناقص |
|---|---|---|
| دخول | `drop-in` (P0)، `push-in-right` (P0)، `push-in-left` (P0)، `rise-in` (P0)، `zoom-in-from-dot` (P0)، `letters-fall` (P1)، `letters-rise` (P1)، `scatter-gather` (P1)، `stack-in` (P0)، `type-in` (P1) | `pop-in` (P1)، `slide-paper-in` (P2) |
| خروج | `shrink-away` (P0)، `fade-dim` (P0)، `fly-by` (P2) | `push-out` (P1)، `fold-away` (P2) |
| تأكيد وتركيز | `press-land` (P0)، `keyword-grow` (P0)، `dot-track` (P0)، `stamp-in` (P1) | `highlight-knock` (P1)، `staple-fix` (P2)، `sparkle-detail` (P2) |
| تحوّل | `stretch-release` (P1)، `flip-turn` (P0)، `morph-word` (P1)، `count-up` (P0)، `bar-grow` (P1) | `drawer-reveal` (P2)، `envelope-reveal` (P2) |
| تتابع وبناء | `word-by-word` (P0)، `verb-cascade` (P0)، `list-build` (P0)، `focus-shift` (P0) | `paper-shuffle-sort` (P2) |
| انتقال مشهد | `scene-rise` (P0)، `conclusion-press` (P0)، `outro-lock` (P0) | `page-turn` (P1)، `swipe-premium` (P1)، `curtain-reveal` (P2)، `whip-pass` (P2) |
| كاميرا | ولا شي | `camera-push` (P1)، `camera-drift` (P2)، `hover-float` (P2) |

## الناقص (17)

| id | أولوية | الحركة |
|---|---|---|
| `pop-in` | P1 | عنصر بيطلع فجأة بحجمه الكامل |
| `push-out` | P1 | عنصر بينزاح برا الشاشة بدفشة |
| `highlight-knock` | P1 | طقطقة تمييز على عنصر موجود أصلًا |
| `page-turn` | P1 | قلبة صفحة بين فكرتين |
| `swipe-premium` | P1 | سوايب ناعم بين لقطتين |
| `camera-push` | P1 | الكاميرا بتقرب على العنصر بهدوء |
| `slide-paper-in` | P2 | كلمة بتنزل وبتنزلق لمكانها متل ورقة |
| `fold-away` | P2 | ورقة أو بطاقة بتنطوى وبتتخزن |
| `staple-fix` | P2 | تثبيت عنصر بمكانه نهائيًا |
| `sparkle-detail` | P2 | لمعة سريعة على تفصيل واحد |
| `drawer-reveal` | P2 | درج بيفتح وبيطلع منه المحتوى |
| `envelope-reveal` | P2 | ظرف بينفتح وبتطلع النتيجة |
| `paper-shuffle-sort` | P2 | أوراق أو بطاقات بتترتب من فوضى لنظام |
| `curtain-reveal` | P2 | ستارة بتنسحب وبيبين المشهد |
| `whip-pass` | P2 | مرور خاطف بياخدنا للمشهد التالي |
| `camera-drift` | P2 | انزياح بطيء بيخلي المشهد عايش بلا حدث |
| `hover-float` | P2 | عنصر بيطفو وبيتحرك حركة صغيرة مستمرة |

## الزيادة (32)، مش بالكتالوج

بدها قرار: تنضاف للكتالوج أو تنشال.

| id | الحركة | المعنى |
|---|---|---|
| `slam` | خبطة تقيلة | قوة، صدمة، خلاصة |
| `zoom-cam` | تقريب عالكاميرا | تقريب، سرعة، تركيز |
| `flip-in` | قلبة لقدام | كشف، وجه تاني، تغيير |
| `focus-in` | وضوح تدريجي | وضوح، فهم، هدوء |
| `weight` | الكلمة بتتقل | أهمية، وزن، تأكيد |
| `press` | كبسة زر | كبسة، فعل، CTA |
| `heartbeat` | نبضة قلب | حياة، شعور، حب |
| `wave` | موجة بتمرق | حركة، استمرار، انسياب |
| `marker` | قلم تحديد | تمييز، مهم، تحديد |
| `underline` | خط مستقيم تحت | تأكيد، تمييز |
| `circle` | دايرة بالإيد | تمييز، اختيار، هون |
| `shake` | رجفة | خطر، غلط، رفض |
| `swing` | معلّقة وعم تتمرجح | انتظار، معلّق، تردد |
| `strike` | شطب | إلغاء، رفض، مش هيك |
| `lens` | عدسة بتفتش | بحث، فحص، تدقيق |
| `light-on` | ضو بيشعل | فكرة، تشغيل، إلهام |
| `frame-lock` | قفل الهدف | هدف، دقة، تحديد |
| `crack` | كسر | كسر، فشل، خربت |
| `hinge-fall` | انفكت ووقعت | سقوط، فشل، انهيار |
| `evaporate` | تبخّر | ضياع، نسيان، هدر |
| `cut` | قص | قص، اختصار، فصل |
| `erase` | مسح بالممحاة | مسح، حذف، من جديد |
| `explode` | انفجار | انفجار، انتشار، زيادة |
| `domino` | دومينو | تسلسل، نتيجة، انهيار |
| `swap-roll` | تبديل بدفشة | تبديل، تحديث، تالي |
| `merge` | اندماج | جمع، اندماج، سوا |
| `link` | خط ربط | ربط، اتصال، إرسال |
| `balance` | ميزان | مقارنة، أفضلية، فرق |
| `fan` | مروحة كروت | خيارات، تنوّع، عرض |
| `orbit` | مدار حوالين الفكرة | نظام، محور، سياق |
| `progress` | شريط تحميل | تحميل، تقدّم، وقت |
| `bars` | أعمدة بتكبر | نمو، زيادة، أرباح |

## لميلو: الأصوات

- الكود ما فيه ولا رقم صوت. الربط من الكتالوج شغلك
- كل وحدة بترجّع `cue`: ‏`start` و`impact` و`end` بالثواني. ذروة الصوت بتنزل على `impact`
- `Motion.countTicks` فيها توقيت تيكات `count-up` و`bar-grow`
- صوت العدّ وصوت تحوّل الكلمة ناطرين حكم روان، ومش بهالفولدر

## الاستعمال

```html
<span id="w"></span>
<script src="motion.js"></script>
<script>
  document.fonts.load('900 100px "Beiruti"', 'كلمة a').then(() => {
    Motion.drive([ Motion.mount('#w', 'drop-in', { text: 'نزلت', start: 1.2 }) ]);
  });
</script>
```

- المدخلات: `text`، `start`، `duration` أو `speed`، و`dir`. وحسب الحركة: `text2`، `items`، `key` (الكلمة الحاملة)، `times` (توقيت كل كلمة بالثواني من `start`)
- بلا `text`، الحركات الي نوعها `any` بتحرّك العنصر الموجود نفسه
- بتمشي مع `hf-seek` تبع HyperFrames. جذر المشهد بدو `data-no-timeline` إذا ما في GSAP
- الخط لازم يتحمّل قبل `mount`. الخط بالمعرض: Beiruti، رخصة OFL 1.1
