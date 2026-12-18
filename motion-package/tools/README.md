# أدوات إضافية للباكج

من كلود، 2026-12-18، بطلب روان. ستّ أدوات بتزيد شغلات ما كانت بالباكج. ولا وحدة منهن لازمة لتصدير القوالب:
كل وحدة بتنزّل لحالها لما بدك ياها.

```bash
bash tools/install.sh --check              # شو منزّل وشو لأ
bash tools/install.sh rembg earshot         # بيعرض شو رح ينزل وقديش حجمه، بيسأل مرة وحدة، وبعدين بينزّل
bash tools/install.sh all                   # الستة
```

**قاعدة صفر للباكج بتنطبق هون:** قبل أي تنزيل، كلود بيسأل صاحب الجهاز مرة وحدة برسالة وحدة فيها كل شي رح ينزل
وحجمه (السكربت بيطبع القائمة)، وبعدين بينزّل وحدة ورا التانية. كل أداة بايثون بتنحط بـvenv لحالها تحت `tools/`
مشان ما تتخانق مكتباتهن.

| الأداة | شو بتعمل بالريل | الحجم | الرخصة | انجرّبت؟ |
|---|---|---|---|---|
| rembg | بتقصّك من الصورة أو الفيديو: كلام وراكِ، ستيكرات، أغلفة | ~250 MB + موديل ~1 GB | MIT (والموديل BiRefNet MIT) | ✓ بالصور |
| WhisperX | وقت كل كلمة بالضبط لكابشن ريلز الوجه | ~1–3 GB + موديلات ~1.7 GB | BSD-2 | ✗ موديلاته من Hugging Face، مسكّر هون |
| earshot | صوت جديد من وصف بالكلام، بالطول وبالمكان يلي بدك ياه | ~150 MB، بلا موديلات | MIT | ✓ |
| ffmpeg-skill | كلود بيعدّل الفيديو يلي صوّرتيه: سكتات، ألوان، كابشن، قص عمودي | بضع MB | MIT | ✓ قص السكتات |
| anidoodle | رسومات يدوية بـ32 ستايل وفيديو للرسمة وهي عم تنرسم | ~10 MB | Apache-2.0 | ✗ لازم تجربة عربي |
| ACE-Step 1.5 | موسيقى خلفية من وصف، على جهازك | ~5 GB + موديلات 5–10 GB | MIT (الكود والموديل) | ✗ بدها كرت شاشة |

النسخ مثبّتة على يلي انفحص يوم 2026-12-18: rembg 2.0.93، whisperx 3.8.6، earshot commit `7a7f7c5`،
ffmpeg-skill 4.40.26، anidoodle commit `4c782c8`، ACE-Step 1.5 commit `2e59c9d`.

---

## rembg: قص الشخص من الخلفية

```bash
tools/.venv-rembg/bin/python tools/cutout.py face.jpg face.png
tools/.venv-rembg/bin/python tools/cutout.py clip.mp4 clip-cut.webm        # فيديو: WebM شفاف
```

- الموديل الافتراضي `birefnet-portrait` للناس. للأغراض: `--model birefnet-general`. أخف وأقل دقة: `--model u2net_human_seg`.
- `--edges` بيعطي شعر أنعم وبياخد وقت أكتر.
- **كلام ورا الشخص:** الفيديو الأصلي تحت، الكلام فوقه، والنسخة المقصوصة فوق الكلام. هيك الكلام بيبيّن ورا راسك.
- الفيديو بينقص فريم فريم (حوالي ثانية للفريم عالكمبيوتر العادي): قصّي بس الثواني يلي بدك ياهن.
- **ممنوع** `bria-rmbg` لأنه مش للاستعمال التجاري (السكربت بيرفضه)، وممنوع موديلات الكلاود يلي بتطلب حساب.
- انجرّب هون على صورة: الموديل نزل (973 MB) والقص طلع شفاف ونضيف.

## WhisperX: كابشن كلمة كلمة

```bash
tools/.venv-whisperx/bin/python tools/captions.py voice-16k.wav words.json --names "كلود، ميلو"
tools/.venv-whisperx/bin/python tools/captions.py voice-16k.wav words.json --text corrected.txt
```

- بيستعمل faster-whisper جوّاه، وبيزيد موديل محاذاة عربي (`jonatasgrosman/wav2vec2-large-xlsr-53-arabic`) بيحط
  بداية ونهاية دقيقة لكل كلمة. هاد أحسن من `transcribe.py` تبع `README-agent.md` لتوقيت الكلمة.
- **الطريق الآمن للهجة:** صلّحي الكلمات بإيدك بملف نص (سطر لكل جملة، متل ما انقالت فعلًا)، وبعدين `--text`: الكلمات
  من الملف، والوقت من الصوت. ما منكتب كابشن من سكربت ما انقال.
- `--names` أسماء بدك ياها تنكتب صح (بتفيد مع اللهجة).
- الخرج `words.json`: `{"words": [{"word","start","end","score"}]}` بالثواني. الكلمة يلي ما لقالها وقت بتاخد وقت جارتها وعليها `"guessed": true`.
- بيشتغل عالمعالج العادي بس أبطأ. أول مرة بينزّل موديل Whisper small (~0.5 GB) وموديل المحاذاة (~1.2 GB).
- **ما انجرّب هون:** Hugging Face مسكّر من البيئة يلي اشتغلت فيها. السكربت مكتوب على كود WhisperX 3.8 نفسه
  (`load_model`، `transcribe`، `load_align_model`، `align`). أول تشغيل عندك هو التجربة.

## earshot: صوت جديد من وصف

```bash
tools/.venv-earshot/bin/python tools/new-sound.py "a soft paper page turning" page-turn
tools/.venv-earshot/bin/python tools/new-sound.py "a quick soft whoosh" swipe --dur 0.6 --apex 0.25
tools/.venv-earshot/bin/python tools/new-sound.py "a soft pop" pop --takes 3 --soft
```

- اكتبي الوصف بالإنكليزي. `--apex` بيحط أعلى لحظة بالصوت عالثانية يلي الحركة بتضرب فيها.
- `--takes 3` بيعطي تلات نسخ مختلفة تختاري منهن. `--soft`/`--hard`، `--bright`/`--dark`.
- الصوت بيطلع بـ`sounds-earshot/<name>.wav` (48 kHz، 24-bit) مع قياساته، وسطر بـ`sounds-earshot/pending.json`.
- **ما بيفوت عـ`sounds.json` لحاله.** متل كل صوت بالباكج: لازم صاحبة الباكج تسمعه وتوافق، وبعدين بينضاف
  لـ`sounds.json` وبينشغّل `python3 hear/build-measures.py`.
- كل صوت بينعمل بالكود وقت الطلب (من تسجيلات ملكية عامة تعلّم منها)، فما في ملفات صوت منزّلة وكل صوت إلك.
- earshot كمان بيسمع: `tools/.venv-earshot/bin/earshot describe file.wav` (بدها الإضافة `listen` وPyTorch).
- انجرّب هون: whoosh وpop طلعوا نضاف، والقمة انحطت عالثانية المطلوبة.

## ffmpeg-skill: كلود بيعدّل تصويرك

```bash
bash tools/install.sh ffmpeg-skill     # بيحطها كسكل لـClaude Code بـ~/.claude/skills/ffmpeg-skill
```

بعدها اطلبي من كلود بالكلام: «شيل السكتات من هالفيديو»، «اعملو عمودي 9:16»، «صلّح الإضاءة»، «حط كابشن». فيها
41 أداة، وبعد كل تعديل بتعطيكِ صفحة مراجعة فيها قبل وبعد. انجرّب هون: فيديو 4.5 ثانية فيه سكتة صار 3.36 ثانية.
قص السكتات بيمشي قبل WhisperX: قصّي أول، وبعدين طلّعي الكابشن من الصوت المقصوص.

## anidoodle: رسم يدوي بيرسم حالو

```bash
bash tools/install.sh anidoodle        # Claude Code plugin
```

32 ستايل (ألوان مائية، طباشير، قص ورق، قلم حبر…). كل رسمة بتطلع كمان كفيديو وهي عم تنرسم بترتيب الرسام.
بتفيد لريل «فكرة عم تنرسم»، أو شخصيات وخلفيات بستايل مرسوم. **لسا ما انجرّبت الكتابة العربية فيها:** أول ريل
فيها جرّبي كلمة عربي وشوفي الحروف موصولة قبل ما تعتمديها. صوتها الإضافي (عينات آلات) مش منزّل.

## ACE-Step 1.5: موسيقى من وصف

```bash
bash tools/install.sh ace-step
cd tools/ace-step && uv run acestep                 # واجهة بالمتصفح
cd tools/ace-step && uv run python cli.py           # أسئلة بالترمينال، وبتحفظ الإعداد بملف .toml
cd tools/ace-step && uv run python cli.py --config reel-music.toml
```

- اختاري **instrumental** (بلا كلام) والمدة بالثواني متل الريل. وصف متل: `soft lo-fi, warm piano, calm, 85 bpm`.
- على ماك Apple Silicon في سكربت `start_gradio_ui_macos.sh`. على كرت شاشة 6 GB وأقل: موديل `2B turbo` بلا LM.
- الكود والموديلات MIT، والموسيقى يلي بتطلع بتنستعمل تجاري (حسب صفحة الموديل).
- تقيلة: أول تشغيل بينزّل 5–10 GB موديلات. **ما انجرّبت هون** (ما في كرت شاشة، وHugging Face مسكّر).
- الموسيقى بتنحط تحت أصوات الحركة، أوطى منهن: قواعد `قواعد-صوت-الحركة-rawanalyze.md` بتضل هي المرجع.
