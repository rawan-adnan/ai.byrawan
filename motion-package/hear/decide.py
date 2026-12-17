#!/usr/bin/env python3
"""Claude decides each sound's label, so nobody has to confirm 123 sounds by ear.

Two witnesses per sound:
  1. what the listening model (CLAP) heard: its three closest labels, in results.js (top)
  2. what the sound's own name says it is (sounds.json), read through NAME below
They agree → that label. They disagree → the model wins only when it is very sure (≥ .75),
otherwise the name wins, because whoever made the file named what it is. No name hint → the model.
Writes chosen / by / why into results.js. A label Rawan confirms on the page still wins over this.
Run: python3 motion-package/hear/decide.py
"""
import json, re, pathlib
H = pathlib.Path(__file__).resolve().parent
PKG = H.parent

# first match wins, so the more exact words come first
NAME = [
    ('كتابة-قلم', 'pencil'), ('قلم-سبورة', 'marker'), ('مسافة-كيبورد', 'keypress'), ('كتابة', 'typing'),
    ('تشايم-نجاح', 'ding'), ('عدّ', 'tick'), ('تكات', 'tick'), ('طقطقة', 'knock'),
    ('طرقة-زجاج', 'glass'), ('طرقة', 'knock'), ('طرقتين', 'knock'),
    ('كليك-بلاستيك', 'plastic'), ('أحرف', 'plastic'), ('دومينو', 'plastic'), ('نرد', 'plastic'),
    ('كبسة-قلم', 'click'), ('كليك', 'click'), ('كبسة', 'click'), ('كبستي', 'click'), ('نقرة', 'click'), ('نقرتي', 'click'),
    ('سناب', 'snap'), ('فرقعة', 'snap'), ('بوب', 'pop'),
    ('ختم', 'stamp'), ('كبّاسة', 'stamp'), ('خرّامة', 'stamp'), ('ثامب', 'impact'), ('نزول-منتج', 'impact'),
    ('زوم', 'whoosh'), ('دفش', 'whoosh'), ('رايزر', 'riser'), ('بناء-صاعد', 'riser'), ('ريفيرس', 'riser'),
    ('ووش', 'whoosh'), ('سويب', 'whoosh'), ('سوايب', 'swipe'), ('تنقل-مشهد', 'swipe'), ('سحب-انتقال', 'swipe'), ('سحب-صاعد', 'swipe'),
    ('شيمر', 'sparkle'), ('لمعة', 'sparkle'), ('توينكل', 'sparkle'),
    ('كاميرا-فيلم', 'shutter'), ('سحّاب', 'zipper'),
    ('فيلكرو', 'tear'), ('بينقشر', 'tear'), ('تمزيق', 'tear'), ('مقص', 'tear'), ('شريط-لاصق', 'tear'),
    ('قلبة-صفحة', 'page'), ('حفيف', 'rustle'), ('طي-جريدة', 'rustle'), ('ترتيب-أوراق', 'rustle'),
    ('حط-كتاب', 'bookdrop'), ('إغلاق-كتاب', 'bookdrop'),
    ('ورقة', 'paper'), ('ورق', 'paper'), ('ظرف', 'paper'),
    ('كرسي', 'chair'), ('قماش', 'cloth'), ('مطاط', 'stretch'), ('جلد', 'stretch'), ('شد-حبل', 'stretch'), ('تمدد', 'stretch'),
    ('باب', 'door'), ('ستارة', 'door'), ('مفتاح', 'metal'),
    ('درج', 'drag'), ('سحب', 'drag'), ('انزلاق-خشب', 'drag'), ('كرتون', 'drag'),
]
NAMES = {'typing': 'كتابة كيبورد'}  # only for the why line when a label has no Arabic below
AR = dict(re.findall(r"key: '(\w+)',\s*name: '([^']+)'", (H / 'labels.js').read_text(encoding='utf8')))

src = (H / 'results.js').read_text(encoding='utf8')
head, body = src.split('window.HEAR_RESULTS = ', 1)
res = json.loads(body.rstrip().rstrip(';'))
sounds = {str(s['id']): s for s in json.loads((PKG / 'sounds.json').read_text(encoding='utf8'))['sounds']}

tally = {'agree': 0, 'name': 0, 'heard': 0}
for sid, r in res['sounds'].items():
    name = sounds[sid]['name']
    hint = next((lab for w, lab in NAME if w in name), None)
    top = r.get('top') or []
    keys = [k for k, _ in top]
    if hint and hint in keys:
        r.update(chosen=hint, by='claude', why='agree'); tally['agree'] += 1
    elif hint and not (top and top[0][1] >= .75):
        r.update(chosen=hint, by='claude', why='name'); tally['name'] += 1
    elif top:
        r.update(chosen=top[0][0], by='claude', why='heard'); tally['heard'] += 1
    pass
for sid, r in res['sounds'].items():
    s = sounds[sid]
    r['use'] = '' if s.get('use') in (None, '—') else s['use']   # what the sound was made for, in words
    r['moves'] = s.get('movements', [])                          # the motion names it was made for
res['decided'] = 'كلود: اللي سمعه النموذج مع اسم الصوت (decide.py)'
(H / 'results.js').write_text(head + 'window.HEAR_RESULTS = ' + json.dumps(res, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf8')
print(tally)
for sid, r in res['sounds'].items():
    if r['why'] != 'agree': print(sid, sounds[sid]['name'], r['why'], r['chosen'], r['top'][0])
