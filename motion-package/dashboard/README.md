# داشبورد باكج الموشن

`motion-package/dashboard.html` صفحة وحدة فيها تاب لكل مكتبة. كل تاب بيفتح معرض المكتبة نفسو كما هو:

| التاب | الصفحة |
|---|---|
| القوالب | `dashboard/templates.html` |
| الحركات | `gallery/index.html` |
| الأصوات | `dashboard/sounds.html` |
| الخلفيات | `backgrounds/index.html` |
| الانتقالات | `transitions/index.html` |
| الهوية | `identity/index.html` |
| العناصر | `elements/index.html` |
| الشخصيات | `characters-gallery.html` |

- رابط تاب معيّن: `dashboard.html#sounds` (أو `#motions`، `#characters`…).
- الأصوات: صفحة الأصوات بتلاقي ملف كل صوت لحالها، يا بالمسار يلي بـ `sounds.json` يا تحت `sounds/` بنفس المسار. إذا تغيّر `sounds.json` شغّل `python3 motion-package/dashboard/build.py`.
- القوالب: القوالب الستة المعتمدة من `templates-v2/`، كل بوكس بيفرجي قالبو واقف على لقطة منو، والكبسة بتشغّلو بالمعاينة. فيديو الرندر بيطلع مكانه لحالو بس ينحط بالمسار المكتوب بـ `dashboard/templates.js`.
- بلا مكتبات خارجية، وكل المسارات نسبية.
