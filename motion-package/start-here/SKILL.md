---
name: start-here
description: >-
  ابدأ من هون. أول شي بيقراه كلود لما يشتغل بباكج الموشن (motion-package): بيجهّز الأدوات بأمر واحد
  (Node وPlaywright Chromium وffmpeg، وبايثون للبناء من جديد)، بيعمل تجربة تصدير صغيرة، بيشرح وين كل شي،
  وبيحط قواعد التصميم والأصوات يلي الباكج مبني عليها، وبيصدّر أي قالب لـMP4 مع أصواته.
  Use it whenever someone opens, buys or gets this motion package, or asks to set it up, install what it needs,
  make a reel from a template, export or render a template to MP4, or add a template, background, character or
  sound. Arabic triggers: «ابدأ»، «جهّز الباكج»، «شغّل الباكج»، «نزّل يلي بيلزم»، «طلّعلي فيديو من القالب»،
  «صدّر القالب»، «اعملي ريل من القالب».
---

# ابدأ من هون — باكج الموشن

هاد الباكج مكتبة موشن جاهزة لريلز عمودية 1080×1920 بالعربي: قوالب جاهزة (كل قالب ستايل كامل لنوع محتوى، بتحط سكربتك وبيطلع الريل)، ومكتبات حركات وانتقالات وعناصر وخلفيات
وشخصيات وهوية (خطوط وألوان)، و517 صوت مقاسين (منهن 427 CC0 جديد، كل واحد معروف لأي لحظة)، وداشبورد بيعرض كلشي. كلشي HTML وJS بلا مكتبات برّا، والتصدير
لفيديو بيصير بمتصفح Chromium بلا واجهة وffmpeg.

كل المسارات تحت نسبية لفولدر `motion-package/` (جذر الباكج). شغّل الأوامر من هونيك.

## 1. أول شي: جهّز وجرّب (لا تتخطاه)

1. **افحص بلا ما تنزّل شي:**
   ```bash
   bash start-here/setup.sh --check
   ```
   بيفحص: Node 18+، npm، ffmpeg وffprobe، ملفات الباكج وإنه كل الأصوات يلي بتستعملها القوالب موجودة،
   Playwright، وإنه Chromium بيشتغل. بايثون وrsvg-convert اختياريين (بس لإعادة بناء الأصوات والشخصيات).
2. **إذا في برنامج نظام ناقص** (Node أو ffmpeg): السكربت بيطبع أمر التنزيل المناسب لهالكمبيوتر
   (brew أو apt أو winget). هاد تنزيل على جهاز الشخص: اسأله قبل ما تشغّله.
3. **قاعدة صفر للتنزيلات:** قبل أي تنزيل كبير، اسأل الشخص **مرة وحدة** برسالة وحدة فيها كل شي رح ينزل وحجمه
   التقريبي، ونزّل بعدها بطريق واحد ورا بعض، مش بالتوازي. القائمة بيطبعها السكربت:
   - playwright 1.63.0 من npm (حوالي 10 MB) جوا `start-here/node_modules`
   - Chromium headless shell لـPlaywright (حوالي 100–150 MB)
   - (اختياري، بس مع `--with-python`) بيئة بايثون `start-here/.venv` فيها numpy وscipy وcairosvg وPillow وplaywright
   بعد موافقته:
   ```bash
   bash start-here/setup.sh --yes            # أو --yes --with-python إذا بدهن يعيدوا بناء أصوات أو شخصيات
   ```
   إذا عندهن Chrome أو Chromium أصلًا وما بدهن ينزّلوا: `CHROME_PATH=/path/to/chrome bash start-here/setup.sh`.
4. **التجربة الصغيرة:**
   ```bash
   bash start-here/setup.sh --test
   ```
   بتصدّر ثانيتين من القالب 10 (بطاقة الختام) بنص الحجم مع أصواته لـ`start-here/out/smoke-test.mp4`، وبتفحص
   المقاس والمدة وإنه في صوت مش ساكت، وبتطلّع فريم `start-here/out/smoke-test.png`. **افتح الصورة وشوفها**
   (الكلام عاليمين، مش مقصوص، مش لازق بالحافة). ما تقول «جاهز» إلا إذا التجربة نجحت والصورة سليمة.

إذا ما عندك terminal (مثلًا كلود بلا تنفيذ أوامر): قول للشخص إنه التجهيز والتصدير بدهن Claude Code أو أي
بيئة بتشغّل أوامر، وإنه فيه يفتح الداشبورد بالمتصفح بلا تجهيز (القسم 3).

## 2. وين كل شي

| المكان | شو فيه |
|---|---|
| `dashboard.html` | الداشبورد: تاب لكل مكتبة (القوالب، الحركات، الأصوات، الخلفيات، الخلفيات الحيّة، الانتقالات، الهوية، العناصر، الرسم بالإيد، الشخصيات، المعاينة). شرحه بـ`dashboard/README.md` |
| `templates-v2/` | القوالب الجاهزة `11-story` (حكاية) و`12-explain` (لوح الشرح) و`13-screen` (شاشة AI): كل واحد فيه `style.js` (الستايل الثابت) و`data.js` (سكربت الشخص)، ومحركهن `reel.js`. الفولدرات `01` لـ`10` قطع مشاهد أقدم وما عادت بالباكج. كل قالب فولدر `NN-اسم/` فيه `index.html` و`data.js`. `runtime.js` ساعة القالب وقواعد الصوت، `sound-map.js` قياسات الأصوات، `README.md` و`بريف-القوالب.md` شرح القوالب وقواعدها |
| `gallery/motion.js` | مكتبة الحركات (Motion). قائمتها `gallery/motions.json` |
| `transitions/transitions.js` | الانتقالات والمؤثرات بين المشاهد |
| `elements/elements.js` | العناصر: برومبت، شات، شريط تقدم، موبايل، أيقونات… |
| `backgrounds/backgrounds.js` | 38 خلفية متحركة (26 معتمدة + 12 مشهد ناطرين رأي صاحبة الباكج). معلوماتها بـ`backgrounds/backgrounds.json` |
| `identity/` | الخطوط (OFL كلها بـ`identity/fonts/`) ومجموعات الألوان، `identity.js` |
| `characters/` و`characters-*/` و`characters-gallery.html` | الشخصيات. كل عائلة فيها README وملفات SVG وفولدر `source/` لإعادة البناء |
| `sounds.json` و`sounds/` و`sounds-claude/` | الأصوات (550، منهن 33 قديم متقاعد؛ الجداد CC0 بـ`sounds/cc0/<اللحظة>/` وكل واحد إلو `job` و`feel` و`use`، والستايلات بـ`palettes`): الملفات وبياناتها. `REGISTRY.md` اسم كل صوت ومصدره ورخصته، `مكتبة-الأصوات.md` وين بينستعمل كل صوت |
| `hear/` | «سمع الأصوات»: نموذج سمع (CLAP) بيصنّف كل صوت، وصاحبة الباكج بتأكد، و`SoundPick` بيختار صوت من وصف الحركة. شرحه بـ`hear/README.md` |
| `ملفات-أصوات-الباكج-121.zip` | نفس الأصوات مضغوطة. إذا `sounds/` ناقص فكّه جواته |
| `shaders/` | 10 خلفيات حيّة بتتنفس (Paper Shaders، Apache-2.0): تدرّجات، حبيبات، فقاعات، رخام، أشعة كشف. `Shader.mount`، شرحها بـ`shaders/README.md` |
| `sketch/` | 10 علامات بخط الإيد بترسم حالها فوق الكلام (Rough.js، MIT): دايرة، خط تحت، تظليل، سهم، صح وغلط. `Sketch.mount`، شرحها بـ`sketch/README.md` |
| `skills/emil-kowalski/` | 8 مهارات حركة لكلود (MIT): التوقيت والمنحنيات وترتيب الدخول. اقرأ `skills/README.md` قبل ما تبني حركة جديدة |
| `tools/` | أدوات إضافية، كل وحدة بتنزل لحالها بـ`bash tools/install.sh`: rembg (قص الشخص)، WhisperX (وقت كل كلمة للكابشن)، earshot (صوت جديد من وصف)، ffmpeg-skill (تعديل التصوير)، anidoodle (رسم يدوي)، ACE-Step (موسيقى). شرحها بـ`tools/README.md` |
| `start-here/` | هاد السكل: `setup.sh` و`export.mjs` و`lib/sound.mjs` و`package.json` و`requirements.txt` |

الملفات المرجعية الطويلة (اقرأ يلي بتحتاجه بس):
- `مواصفات-المنتج.md`: شو الباكج ولمين وهيكله بتلات طبقات.
- `قواعد-صوت-الحركة-rawanalyze.md`، قسمها الأول «القاعدة الجديدة» (19 كانون الأول 2026): **هي المرجع الأحدث للأصوات وبتربح على أي قاعدة تانية.** أصوات قليلة وناعمة متل ريلز روان، والكلمات العادية ساكتة.
- `templates-v2/بريف-القوالب.md`: القوالب العشرة وقاعدة الأصوات القديمة.
- `قواعد-صوت-الحركة-rawanalyze.md` و`هوية-الصوت-rawanalyze.md`: كيف بينختار الصوت، والممنوع.
- `كتالوج-مكتبة-Motion-v1.md` و`ملحق-الكتالوج-حركات-المعرض.md`: كل حركة ومعناها وصوتها.
- `كتالوج-القوالب.md`: القوالب القديمة وقالب «وجه + موشن + كابشن» المعتمد.
- `README-agent.md`: خط إنتاج ريل الوجه (HyperFrames + faster-whisper + FFmpeg) للكابشن من الكلام الحقيقي. مسودة ما انجرّبت على جهاز نضيف، وما بيلزم لتصدير القوالب.

## 3. شوف بالمتصفح

```bash
node start-here/export.mjs --serve            # بيطبع رابط الداشبورد والقوالب على 127.0.0.1
```
افتح `dashboard.html` من الرابط. كل قالب بيشتغل مرة وبيوقف، وتحت في أزرار: وقف، من الأول، الصوت، و**ورقة
الأصوات** (كل صوت إيمتى بيبلش وقديش وليش). `?t=3.2` بآخر رابط القالب بيوقفه على هالثانية. فتح الملفات
بـ`file://` مباشرة ممكن يمنع الأصوات، فاستعمل `--serve`.

## 4. اعمل ريل من قالب

1. اختار القالب حسب **نوع المحتوى**: قصة شخصية ← `11-story` (حكاية)، شرح أو خطوات ← `12-explain` (لوح الشرح)،
   تجربة أداة أو برومبت ← `13-screen` (شاشة AI). كل قالب ستايل كامل: خط وألوان وخلفية وشخصية وحركة وصوت.
2. انسخ فولدر القالب جنبه باسم جديد، مثلًا `templates-v2/11-story` ← `templates-v2/11-my-story`
   (المسارات نسبية فبيضل شغال).
3. **عدّل `data.js` بس:** جمل السكربت (`lines`)، `*كلمة*` للمهمة و`[كلمة]` للأهم، ومود الشخصية والأيقونة.
   إذا في تسجيل صوت: حط الملف بفولدر القالب واكتب اسمه بـ`voice`، وطلّع توقيت الكلمات بـ`tools/captions.py`
   والصق ملف `words.json` كلو بـ`words`، فبتطلع كل كلمة على صوتها، والصوت بيدخل بالفيديو. فوق `data.js` شرح كل حقل.
   ما تعدّل `style.js` ولا `index.html`: هدول الستايل يلي اختاره الشخص لما اختار القالب.
4. افحص فريمات قبل الفيديو الكامل:
   ```bash
   node start-here/export.mjs 11-my-story --still 1.5
   ```
   طلّع فريم بالبداية والنص والآخر **وشوفهن**: الكلام عاليمين وأول كلمة عاليمين، الجمل المخلوطة عربي مع
   إنجليزي وأرقام مترتبة صح، هوامش مريحة، تباين كافي، ما في شي مقصوص.
5. صدّر:
   ```bash
   node start-here/export.mjs 11-my-story                  # → start-here/out/11-my-story.mp4
   node start-here/export.mjs 11-my-story --out ~/Desktop/reel.mp4
   ```
   خيارات: `--seconds N` و`--from S` لمقطع، `--scale 0.5` لنسخة صغيرة سريعة، `--fps 30`، `--no-sound`،
   `--keep-frames` ليحفظ الفريمات. `CHROME_PATH` لمتصفح عندك.
6. افحص الملف: `ffprobe` (1080×1920، 30 fps، صوت AAC، المدة صح)، والسكربت بيقول قديش صوت انمزج وإذا الصفحة
   طلّعت أخطاء. **إنت ما بتسمع:** قول هالشي، وخلّي ورقة الأصوات والمعاينة يحكموا، والقرار بالسمع للشخص.

كيف بيشتغل التصدير: بيفتح القالب بـ`?render` بـChromium بلا واجهة، بيحرّك ساعة القالب نفسها فريم فريم
(حدث `hf-seek` يلي كل المكتبات بتسمعه)، بيصوّر المسرح 1080×1920، وffmpeg بيعمل الفيديو. الأصوات من خطة
القالب نفسها (نفس يلي بيشغّلها بالمتصفح، ومعها الأصوات الموصوفة بـ`desc` من `hear/`)، بتنمزج بـffmpeg فوق سكون بطول الفيديو. ما بيتغير ولا ملف بالباكج.

## 5. القواعد (صاحبة الباكج حطتهن، وكل شغل جديد لازم يمشي عليهن)

### التصميم
- **البساطة أول شي:** كل قالب بيوصّل فكرة وحدة بأبسط شكل. ألوان قليلة، عناصر قليلة، وما في عنصر زيادة.
- القالب = **ستايل كامل لنوع محتوى** (روان، 2026-12-18): خط وألوان بتركب عليه، خلفية وشخصية مناسبة، حركة وصوت، وتحته لأي محتوى بيناسب. هو للناس يلي ما بتعرف تختار هويتها، فبيحطوا سكربتهن وبيطلع الريل.
- التصميم بـ`index.html` والمحتوى كله بـ`data.js`. ريل جديد = تعديل `data.js` بس.
- عمودي 1080×1920. RTL: أول كلمة عاليمين، والانفحاص بفريم حقيقي مش من الكود.
- الخلفيات بسيطة، عناصرها وألوانها قليلة، ولوب بلا قطعة. أي خلفية جديدة بتنحط `approved: false` بـ`backgrounds.json` لحد ما صاحبة الباكج توافق.
- الشخصيات أصلية: فكرة المرجع مسموحة، نسخه لأ.
- القالب بيشتغل مرة وبيوقف بآخره، وبالداشبورد في زر شغّل ووقف.

### الصدق بالمحتوى
- الكابشن من الكلام الفعلي كلمة كلمة، مش من سكربت.
- الأرقام والتقييمات حقيقية ومن مصدر. محتوى المثال عليه `example: true` (بيطلع علامة «محتوى مثال»)، وبينشال بس لما الرقم حقيقي.

### الأصوات (بريف القوالب، 2026-12-16، هو الأحدث وبيغلب على الملفات الأقدم)
- **كل كلمة وكل عنصر بيظهر إلو صوت بيعبّر عن طريقة ظهوره.** بلا صوت بس: الخلفية، حركات الشخصية، والهزة يلي بتيجي مع خبطة إلها صوتها.
- الصوت هو الحدث نفسه: كلام عم ينكتب ← تايبنج **لآخر حرف** (بيتكرر إذا الجملة أطول من الصوت). زر ← كبسة زر. شريط لـ100 ← صوت العدّ #122 ممطوط ليتعبّى. شات عم يكتب ← تايبنج. طلوع من تحت ← طلوع، نزول ← نزول، فجأة ← زوم أو بوب، ختم ← ختم، خبطة ← كبسة، خط بينرسم ← قلم.
- العنصر المركّب بيتقسم للحظاته الحقيقية من كوده (البرومبت: المربع بيطلع، الكلام بينكتب، زر الإرسال بينكبس). الجدول `MOMENTS` بـ`templates-v2/runtime.js`.
- **وزن الكلمة بيقرر صوتها:** صغيرة ← تكة خفيفة #4. وسط ← صوت حركتها. كبيرة ← نزول تقيل #101 بجسمه كامل. مهمة بمربع أو مختومة ← ختم #37، أعلى شي بالقالب. الكلمة يلي بتطلع حرف حرف: بوب لكل حرف، كل واحد أعلى بشوي. بالكود: `weight: 'small' | 'mid' | 'big' | 'box'`.
- **العلو من القياس مش من الإحساس:** الأهداف soft −44، mid −33، strong −24، max −18 dB RMS، والـgain بيطلع من قياس كل ملف (`build-sound-map.py`).
- الصوت ما بيسبق الصورة أبدًا، ذروته على فريم الحركة، وذيله ما بيطول أكتر من 0.15 ث بعد الحركة. كل تكرار مختلف شوي: ±3% نغمة و±1.5 dB.
- التنقل بين المشاهد: ووش ناعم بنفس نوع القطع. (الووش ممنوع على النصوص والعناصر.)
- **اختار الصوت من شو عم يتحرك، مش من اسم الملف:** بدل رقم صوت، العنصر فيه يوصف حالو: `TV2.cue(..., { desc: 'زر عم ينضغط' })`، والصوت بيجي من `hear/` (`SoundPick`). التصنيف يلي أكدته صاحبة الباكج بيربح، والباقي تخمين النموذج. إذا `hear/results.js` لسا ما فيه تصنيفات، الوصف ما بيلاقي صوت والعنصر بيضل ساكت: حط رقم صوت (`sound: 1`) لحد ما تتأكد التصنيفات.
- نوّع من الـ123 حسب مادة القالب (خبر: شارة وخبطة وقلم وورق، دفتر: قلم رصاص وقلم تحديد، زجاج: طرقة زجاج، شاشة: تايبنج وكبسة وبوب). مجموعة الأصوات (kit) = عائلة مادة وحدة، والكلمة المهمة أتقل وأوطى.
- ممنوع (هوية الصوت): صدى أو reverb، ضربات sub واطية، قطرات مي أو فقاعات، نغمات موسيقية وأصوات كرتونية على العناصر، أي صوت قبل أول عنصر، والمبالغة.
- قبل أي مكس: ورقة أصوات (cue sheet) والشخص بيوافق عليها. إنت ما بتسمع، فقول هالشي.

### طريقة الشغل
- أفكار جديدة (قالب، خلفية، شخصية): ابعت الأفكار أول، وابني بس يلي بيختاره الشخص.
- معاينة قصيرة (12–15 ث) قبل النسخة الكاملة لأي حركة أو صوت جديد.
- ما تقول «خلص» بلا ما تفحص بنفسك: فريمات بتشوفها، أرقام من ffprobe، وأخطاء الصفحة صفر.
- بعد أي تعديل على صفحة بالداشبورد أو قالب، زيد رقم `?v=N` بالرابط يلي بيحمّلها، لحتى المتصفح ما يعرض النسخة القديمة.

### الرخص
- كلشي بالباكج مجاني ومفتوح المصدر: الخطوط OFL، والأصوات CC0 أو مولّدة أو بمصدر مسجل بـ`REGISTRY.md`. ما في أداة مدفوعة ولا مفتاح API. أي أداة جديدة لازم تكون مفتوحة ومجانية، ورخصتها منفحصة من صفحتها الأصلية.

## 6. إعادة البناء (بس إذا غيّرت أصوات أو شخصيات)

بدهن `bash start-here/setup.sh --yes --with-python`، وشغّلهن بـ`start-here/.venv/bin/python` (أو `python3` إذا المكتبات عندك):

| السكربت | إيمتى | بيحتاج |
|---|---|---|
| `templates-v2/build-sound-map.py` | غيّرت صوت أو قاعدة صوت بالقوالب | ffmpeg، numpy |
| `dashboard/build.py` | تغيّر `sounds.json` | بايثون بس |
| `dashboard/build-sound-sets.py` | غيّرت مجموعات الأصوات بتاب المعاينة | ffmpeg، numpy |
| `hear/build-measures.py` | تغيّرت ملفات الأصوات، لحتى `SoundPick` يقيسها | ffmpeg، numpy |
| `sounds-claude/generate.py` | بدك صوت العدّ أو المورف بطول تاني | numpy، scipy |
| `characters-*/source/*.py` | بدك تعيد رسم شخصية أو PNG أو فيديو معاينة | cairosvg، Pillow، ffmpeg (والسلويت rsvg-convert) |
| `characters-painted/source/bake.py` و`cast.py` | الشخصيات المرسومة | playwright بايثون + `python -m playwright install chromium` |

طريقة كل واحد مكتوبة بأول ملفه أو بـREADME فولدره.

**تصنيف الأصوات (تاب «سمع الأصوات» بالداشبورد، `hear/index.html`):** النموذج بيشتغل جوا المتصفح، وأول مرة
بينزّل مكتبة transformers.js والنموذج `Xenova/clap-htsat-unfused` من الإنترنت (قاعدة صفر: قول للشخص قبل).
الأصوات يلي النموذج مش متأكد منها بتطلع أول. الشخص بيسمع وبيأكد، وبعدين «نزّل ملف التصنيفات» ومحتواه
بيروح لـ`hear/results.js`. بنفس التاب فيه يجرّب صوت من عنده ويعرف نوعه وشو بيشبهه بالباكج.

## 7. حدود معروفة

- التصدير بيصوّر فريم فريم، فبطيء شوي (تقريبًا ثانية أو أكتر لكل ثانية فيديو حسب الجهاز). `--scale 0.5` للتجارب.
- القالب 5 (مشهد بشخصية) فيه SVG متحرك لحاله (SMIL): التصدير بيوقّف ساعته على نفس الثانية، بس افحص فريماته. القالب 6 (كروت زجاج) معمول بـ`backdrop-filter`: افحص فريم منه.
- الأصوات بالفيديو بتنمزج من خطة القالب. إذا تغيّر شكل `runtime.js` لدرجة ما فيها تنقرى الخطة، التصدير بيكمّل بلا صوت وبيقول هالشي.
- ما انجرّب على Windows إلا عن طريق Git Bash أو WSL.

---

## English summary (for agents)

This is a motion-graphics package for vertical 1080×1920 Arabic (RTL) reels: 10 templates in `templates-v2/`,
libraries (Motion, Transition, Elements, Backgrounds, Characters, Identity), 123 measured sounds and a dashboard
(`dashboard.html`). Plain HTML/JS, no external libraries. Run every command from the `motion-package/` folder.

1. **Setup, always first:** `bash start-here/setup.sh --check`. Missing Node 18+ or ffmpeg: it prints the install
   command; ask the person before installing on their machine. **Rule zero:** list every download once with its size
   (playwright ~10 MB, Chromium headless shell ~100–150 MB, optional Python venv), get one yes, then
   `bash start-here/setup.sh --yes` (sequential, one path). `CHROME_PATH` uses an existing Chrome instead.
2. **Smoke test:** `bash start-here/setup.sh --test` exports 2 s of template 10 at half size with sound and checks size,
   duration and a non-silent AAC track; open `start-here/out/smoke-test.png` and look at it. Not ready until it passes.
3. **Browse:** `node start-here/export.mjs --serve` (file:// can block sounds).
4. **Make a reel:** copy a template folder, edit only its `data.js` (each file documents its fields; style comes from
   `identity`), check stills with `--still <s>` (RTL, first word on the right, margins, contrast), then
   `node start-here/export.mjs <id> [--out file.mp4] [--seconds N --from S --scale 0.5 --fps 30 --no-sound]`.
   You cannot hear the mix: say so, use the template's sound sheet, let the person judge by ear.
5. **Rules:** one idea per template, few colours, few elements; template = repeatable reel shape, style comes from
   identity; captions only from real speech; real numbers with a source (`example: true` for sample content).
   Sound: every word and element that appears gets a sound that says how it appears (typing lasts to the last
   letter, button = press, progress bar = #122 stretched, word weight small #4 / mid its motion sound / big #101 /
   boxed #37), loudness from measured dB targets (soft −44, mid −33, strong −24, max −18 dB RMS), never before the
   picture, peak on the motion frame, tail ≤ 0.15 s, ±3% pitch and ±1.5 dB per repeat, soft whoosh only on scene cuts.
   Pick sounds by what moves, not by file name: a cue may say `{ desc: 'زر عم ينضغط' }` and `hear/` (`SoundPick`,
   CLAP labels the owner confirmed) picks the sound; if `hear/results.js` has no labels yet, name a sound number instead.
   Banned: reverb, sub hits, water drops, musical tones on elements, any sound before the first element, overdoing it.
   Propose ideas before building; short preview before full; verify with frames and ffprobe before saying done;
   bump `?v=N` after changing a dashboard page; everything free and open source (OFL fonts, CC0/sourced sounds).
6. **Rebuild scripts** need `--with-python` (numpy, scipy, cairosvg, Pillow, playwright); see the table in section 6.
   The hearing tab (`hear/index.html`) downloads transformers.js and the CLAP model in the browser the first time: tell the person first.
