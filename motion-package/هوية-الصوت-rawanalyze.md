# هوية الصوت، rawanalyze

معتمدة من روان (11 أكتوبر 2026) بعد ما جربنا 5 نسخ على ريل "4 موديلات من Claude". هي المرجع لأي ريل أو فيديو جديد. روان قالت رح تضيف أصوات كمان لاحقا، فالقائمة مفتوحة للإضافة.

---

## القرار بجملة وحدة

الصوت عملي وتقني وخفيف، متل أصوات واجهات التطبيقات: **كبسة، كليك، سحب**، وبالتنقل بين السلايدات صوت **حيوي وممتع**. فيديو شرح تعليمي، مو فيلم.

## ممنوع (روان رفضتها كلها)

- صدى (reverb) بأي شكل، وأي ضربات واطية أو sub (بتعطي إحساس رعب)
- سويش (whoosh) على النصوص أو العناصر. أول نسخ كان فيها سويش لكل نص وروان ما حبتها
- أصوات قطرات ماء أو فقاعات مائية (نزلات صوت chirp)
- نغمات موسيقية على العناصر (شيمر، أجراس، ميلودي) وأصوات كرتونية
- أي صوت بأول الفيديو قبل أول عنصر. السكون بالبداية مقصود
- المبالغة. الصوت قليل وخفيف

## الخريطة: شو الصوت لكل عنصر

| العنصر | الصوت |
|---|---|
| بطاقة بتنزل | كبسة زر (طقة خشبية قصيرة وبعدها نقرة إفلات خفيفة) |
| فقاعة، زر، مربع | نفس الكبسة، بدرجات متقاربة (مو نغمات) |
| عنصر بيختفي | نقرة إفلات وحدة خفيفة |
| شيب أو مكعب أو بيل | كليك واضح وقصير |
| عمود أو شريط بيكبر | سحب سلايدر: نقرات سريعة متتابعة بترتفع شوي، وبتخلص بكبسة |
| قيمة ظهرت ($0.30 مثلا) | نقرة صغيرة وحدة |
| تمييز عنصر (مثل Sonnet المعتمد) | نقرتين سريعتين |
| لحظة الخلاصة ("الأنسب") | كبستين قويتين |
| زر "تابع" و"احفظ" | كبسة زر |
| النصوص والخطوط والمحاور | بدون صوت |
| التنقل بين سلايد وسلايد | طقة سناب قصيرة وبعدها 3 نغمات عالية سريعة (ماريمبا). **4 نغمات** بين الغامق والفاتح. كل تنقل بيبلش بنغمة أعلى شوي من اللي قبلو (دو، ري، مي، صول، لا، دو) |

## التوقيت

- الصوت بيبلش مع أول حركة العنصر بالفريم (فرق أقل من ربع ثانية). التوقيتات بتنطلع من تحليل الفيديو نفسو (فرق الفريمات بمنطقة كل عنصر)، مو تخمين.
- بتنزل كل بداية تنقل بنفس لحظة بداية الانتقال البصري.

## الماستر

- ستيريو 48kHz، بدون صدى. بان خفيف حسب مكان العنصر (يمين أو يسار).
- الصوت العام حوالي **-19 LUFS**، والقمة حوالي **-1 dBFS**. لازم limiter بخيار `level=disabled` (بدونو بيرفع الصوت لحاله وبيشوه).
- الفيديو بينسخ بدون إعادة ترميز، والصوت AAC 192k. التحقق: كل بداية حركة إلها صوت بنفس التوقيت، وطول الصوت = طول الفيديو.
- هالريل بيتجاهل أي موسيقى. إذا روان بدها موسيقى بتضيفها من إنستغرام فوق المؤثرات.

## ملاحظة عن ريل روان بصوتها (rawanalyze-reel-01)

فيه تعليق صوتي، وصوت التنقلات فيه سويش لامع قصير (حوالي 0.4 ثانية) بيبلش مع الانتقال بالضبط. ما قدرنا نفصل المؤثرات الصغيرة عن الصوت. صوت التنقل الحالي (نغمات حيوية) هو الي روان اختارتو بعد النسخ، مو سويش الريل.

## الكود (يولّد الأصوات، Python وnumpy)

الدوال التالية هي المعتمدة. المؤثرات بتتحط على خط زمني (`place(sound, الوقت بالثواني, الشدة, البان)`)، وبعدين بنطبّع الشدة ونركّب على الفيديو بـffmpeg.

```python
import numpy as np, json
from scipy.signal import lfilter, fftconvolve, butter, sosfilt
from scipy.io import wavfile

SR = 48000
DUR = 68.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
cues = []  # for the cue sheet

NOTE = dict(C4=261.63, E4=329.63, G4=392.0, C5=523.25, D5=587.33, E5=659.25, G5=783.99,
            A5=880.0, C6=1046.5, D6=1174.66, E6=1318.5, G6=1568.0, C7=2093.0)

def t_arr(d): return np.arange(int(SR * d)) / SR

def fade(x, a=0.003, r=0.01):
    n = len(x); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    x = x.copy(); x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr); return x

def glide_sine(f0, f1, d, decay=None, harm=(1.0, 0.0, 0.0)):
    t = t_arr(d)
    f = f0 * (f1 / f0) ** (t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = harm[0] * np.sin(ph) + harm[1] * np.sin(2 * ph) + harm[2] * np.sin(3 * ph)
    env = np.exp(-t / (decay or d / 4))
    return fade(y * env)

def noise_band(d, f0, f1, q=2.0, block=256):
    """noise through band-pass whose centre glides f0->f1 (log)."""
    n = int(SR * d); x = rng.standard_normal(n); y = np.zeros(n)
    zi = np.zeros(2)
    for s in range(0, n, block):
        e = min(n, s + block); fc = f0 * (f1 / f0) ** ((s + block / 2) / n)
        fc = min(fc, SR * 0.45); w0 = 2 * np.pi * fc / SR; al = np.sin(w0) / (2 * q)
        b = np.array([al, 0, -al]); a = np.array([1 + al, -2 * np.cos(w0), 1 - al])
        y[s:e], zi = lfilter(b / a[0], a / a[0], x[s:e], zi=zi)
    return y / (np.max(np.abs(y)) + 1e-9)

def lp(x, fc):
    return sosfilt(butter(2, fc, 'low', fs=SR, output='sos'), x)

def hp(x, fc):
    return sosfilt(butter(2, fc, 'high', fs=SR, output='sos'), x)

def place(sig, t, gain=1.0, pan=0.0, name='', kind=''):
    i = int(round(t * SR))
    if i < 0:
        sig = sig[-i:]; i = 0
    n = min(len(sig), N - i)
    if n <= 0: return
    pl = np.cos((pan + 1) * np.pi / 4); pr = np.sin((pan + 1) * np.pi / 4)
    L[i:i + n] += sig[:n] * gain * pl * 1.414
    R[i:i + n] += sig[:n] * gain * pr * 1.414
    cues.append(dict(t=round(t, 2), kind=kind, name=name, gain=gain))

# ---------------- sound families: press / click / drag + cheerful transition ----------------
def _v(note):
    return (note / 523.25) ** 0.10

def _env_noise(d, lo, hi, tau):
    n = int(SR * d); x = rng.standard_normal(n)
    x = hp(lp(x, hi), lo)
    return x * np.exp(-np.arange(n) / SR / tau)

def tap(f=520, d=0.07, hard=1.0):
    """wooden key / button press: short body + click, no tail"""
    t = t_arr(d)
    body = np.sin(2 * np.pi * f * (1 - 0.18 * (t / d)) * t) * np.exp(-t / 0.012)
    click = _env_noise(d, 1500, 6000, 0.003) * 0.7 * hard
    return fade(body * 0.9 + click, 0.0004, 0.006)

def click(f=2600, d=0.03, gain=1.0):
    t = t_arr(d)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.004) * 0.5 + _env_noise(d, 2500, 9000, 0.0022) * 0.9
    return fade(y * gain, 0.0003, 0.004)

def press_release(f=520, gap=0.07):
    """mouse/button: press then lighter release"""
    out = np.zeros(int(SR * (gap + 0.05)))
    a = tap(f, 0.07, 1.0); out[:len(a)] += a
    b = click(3000, 0.025, 0.45); s = int(gap * SR); out[s:s + len(b)] += b
    return out

def bloop(note, d=0.22):                    # bubble element appears = firm press
    return press_release(560 * _v(note) * 1.15, 0.06)

def blup(note, d=0.18):                     # element goes away = single soft release click
    return click(2300 * _v(note), 0.025, 0.55)

def tok(note, d=0.14):                      # chip / pill = crisp click
    return click(2900 * _v(note), 0.03, 1.0) + tap(700 * _v(note), 0.04, 0.3)[:int(0.03 * SR)].mean() * 0

def pluck(note, d=0.6):
    return np.zeros(10)

def thock(f=170, d=0.12):                   # card lands = press
    return press_release(430, 0.085)

def ratchet(d=0.3, f0=1700, f1=3000, step=0.016):
    """drag a slider: quick detent clicks, rising, ends with a release click"""
    n = int(SR * (d + 0.05)); y = np.zeros(n)
    k = 0; t0 = 0.0
    while t0 < d:
        f = f0 + (f1 - f0) * (t0 / d); amp = 0.35 + 0.45 * (t0 / d)
        c = click(f, 0.02, amp); s = int(t0 * SR); y[s:s + len(c)] += c[:n - s]
        t0 += step
    r = tap(520, 0.06, 0.8); s = int(d * SR); y[s:s + len(r)] += r[:n - s] * 0.9
    return y

def swish(d=0.28, lo=500, hi=4000, up=True, q=1.4):
    return np.zeros(10)

def text_in(d=0.3): return np.zeros(10)
def text_out(d=0.3): return np.zeros(10)
def draw(d=0.45, lo=300, hi=1800): return np.zeros(10)
def sparkle(d=0.9, base=2000, n=7): return np.zeros(10)

def ting(note=2093.0, d=0.5):               # value appears = tiny tick
    return click(2400, 0.025, 0.7)

def impact(d=0.8, f=95):                    # key moment = firm double press
    out = np.zeros(int(0.2 * SR)); a = tap(380, 0.08, 1.1); out[:len(a)] += a
    b = tap(520, 0.08, 1.0); s = int(0.09 * SR); out[s:s + len(b)] += b
    return out

def shimmer_chord(notes, d=1.2):            # highlight = double click
    out = np.zeros(int(0.2 * SR))
    for k in range(2):
        c = click(2200 + 700 * k, 0.03, 0.8); s = int(k * 0.07 * SR); out[s:s + len(c)] += c
    return out

_roots = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66]
_wi = [0]
def _marimba(f, d=0.28):
    t = t_arr(d)
    y = (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.02)) * np.exp(-t / 0.075)
    return fade(y, 0.001, 0.02)

def whoosh(d=0.42, big=False):
    """lively scene-change: snappy snare-ish snap + quick bright 3-note run (4 notes on the big dark/light swaps)"""
    r = _roots[min(_wi[0], len(_roots) - 1)]; _wi[0] += 1
    ratios = [1.0, 1.26, 1.5] + ([2.0] if big else [])
    step = 0.06
    n = int(SR * (0.2 + step * len(ratios))); y = np.zeros(n)
    snap = _env_noise(0.07, 1800, 9000, 0.02) * 0.9 + tap(450, 0.05, 0.6)[:int(0.07 * SR)].mean() * 0
    y[:len(snap)] += snap[:n]
    for k, q in enumerate(ratios):
        m = _marimba(r * q, 0.28); s = int(k * step * SR); e = min(n, s + len(m)); y[s:e] += m[:e - s] * (0.75 + 0.1 * k)
    return y

def panx(x): return float(np.clip((x / 216 - 0.5) * 1.1, -0.7, 0.7))   # x from video coords
```

نمط التحضير للريل الجديد: بنحدد كل عنصر ومنطقتو بالفيديو، وبنطلع توقيت بداية حركتو، وبنحط الصوت المناسب حسب الخريطة فوق، وبعدين ماستر وmux.

---

## ريل بتعليق صوتي: طريقة المزامنة (جربناها 11 أكتوبر 2026)

لما في صوت روان (ElevenLabs) والفيديو جاهز بدون صوت:

1. **الهوك:** بيجي من ملف الصوت القصير. الصوت الطويل بنشيل منو أول جملة (هي نفسها الهوك) وبنكمل من الجملة التانية.
2. **نفرّغ الصوت لنص** (Whisper small بدون إنترنت عبر sherpa-onnx، الموديل بينزل من GitHub releases) ونقسم الصوت عند السكتات وفجوات الكلمات، وبعدين كل جملة بتنربط بالعنصر اللي بيحكي عنو (بطاقة، عمود، زر).
3. **إذا الجملة أطول من الوقت بين عنصرين:** ما بنسرّع الصوت ولا بنقص منو. بنثبّت فريم ساكن قبل العنصر الجاي (تجميد 0.3 إلى 1.1 ثانية) فبيتأخر الباقي. هالطريقة غيّرت طول الريل من 68 لـ73.9 ثانية.
4. **السرعة:** الصوت متسرّع 4% فقط (بدون تغيير بالنبرة) لتقليل التجميد.
5. **المؤثرات** بتتعاد توقيتها على الخط الزمني الجديد، وبتنزل 9 ديسيبل تحت الصوت وبتخفت أكتر وقت الكلام.
6. **التحقق:** نطلع فريم عند بداية كل جملة ونتأكد إنو العنصر المحكي ظاهر.
