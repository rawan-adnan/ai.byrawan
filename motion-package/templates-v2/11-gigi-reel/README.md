# ريل جيجي

ريل عمودي 1080×1920، حوالي 38 ثانية، بسكربت روان (18 كانون الأول 2026). مبني على ستايل قالب «حكاية» (`11-story`)
مع خمس مشاهد إلو: النتيجة البشعة، أسماء الأدوات، العلبة، النتيجة الحلوة، والكومنت.

## طلّعيه فيديو (من فولدر motion-package)

```bash
git pull && bash start-here/setup.sh --yes && node start-here/export.mjs 11-gigi-reel --out ~/Desktop/gigi-reel.mp4
```

- `setup.sh --yes` بينزّل Playwright وChromium مرة وحدة بس (حوالي 150 MB). إذا نزّلتيهن قبل، بيتخطاهن.
- صورة وحدة للفحص: `node start-here/export.mjs 11-gigi-reel --still 7.5`
- تشوفيه بالمتصفح مع أصواته وورقة الأصوات: `node start-here/export.mjs --serve` وافتحي `templates-v2/11-gigi-reel/`

## إذا سجّلتي صوتك

1. حطي التسجيل هون باسم `voice.wav`، واكتبي `voice: 'voice.wav'` بـ`data.js`.
2. وقّتي الكلمات على صوتك بـWhisper (WhisperX)، من النص نفسه:
   ```bash
   bash tools/install.sh whisperx     # مرة وحدة
   tools/.venv-whisperx/bin/python tools/captions.py templates-v2/11-gigi-reel/voice.wav templates-v2/11-gigi-reel/words.json --text templates-v2/11-gigi-reel/script.txt --names "جيجي، كلود"
   ```
3. الصقي كل محتوى `words.json` مكان `null` بـ`words` بـ`data.js`، وصدّري متل فوق. الصوت بيدخل بالفيديو.

`script.txt` = نفس جمل `data.js` كلمة كلمة، فكل كلمة بتطلع على صوتها. اتركي سكتة صغيرة بعد الجمل 2 و6 و7 و8،
لأنو بعدهن بيجي مشهد (النتيجة البشعة، العلبة، النتيجة الحلوة، الكومنت).

## شو أداة بالباكج اشتغلت فيه

| الأداة | وين بالريل |
|---|---|
| ساعة HyperFrames (`hf-seek`) و`runtime.js` | كل فريم طالع من الوقت، والتصدير فريم فريم |
| FFmpeg | بيعمل الفيديو من الفريمات وبيمزج الأصوات (`start-here/export.mjs`) |
| مكتبة الأصوات + قواعد الصوت | كل كلمة وكل عنصر إلو صوت (ورقة الأصوات بالمتصفح) |
| CLAP (`hear/`) | بيختار صوت الشاشتين والعلبة والكومنت والقلب من وصف الحركة (`desc`) |
| Rough.js (`sketch/`) | الدايرة والخط تحت الكلمات، الإكس الحمرا عالنتيجة البشعة، والصح عالحلوة |
| Paper Shaders (`shaders/`) | «فقاعات بتلتحم» ورا العلبة لما الأدوات بتنجمع |
| الشخصيات | جيجي (`characters-girl`)، ونتيجتها البشعة بتتنقل بين شخصيات تانية |
| الحركات والانتقالات والعناصر والخلفيات والهوية | الكلام، الانتقال بين الجمل، فقاعة الكومنت، الورق الدافي، الخطوط |
| Whisper (WhisperX) | جاهز لصوتك: بيوقّت كل كلمة عليه (فوق) |

ما انستعمل: rembg، لأنو ما في صورة شخص حقيقي لينقص.
