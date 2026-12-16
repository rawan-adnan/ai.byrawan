# داشبورد باكج الموشن

`../dashboard.html` بيعرض الباكج كله من مكان واحد. بيقرا من كود المكتبات نفسها (`gallery/motion.js`، `backgrounds/backgrounds.js`، `transitions/transitions.js`، `elements/elements.js`، `characters/characters.js`، `identity/identity.js` و`identity/fonts.css`)، فأي تعديل عليهن بيبين هون لحاله.

- `dashboard.js` و`dashboard.css`: الصفحة
- `templates.js`: القوالب العشرة. لما يجهز فيديو معاينة لقالب، حط مسارو بـ`video`
- `data.js`: الأصوات وربط كل حركة بصوتها، مبني من `sounds.json` والكتالوج والملحق. لا تعدّله بالإيد
- `build.py`: بيبني `data.js`. شغّله كل ما انضافت ملفات أصوات أو تغيّر `sounds.json`: `python3 motion-package/dashboard/build.py`. الصوت بياخد زر تشغيل بس إذا ملفه موجود فعلًا بالريبو
