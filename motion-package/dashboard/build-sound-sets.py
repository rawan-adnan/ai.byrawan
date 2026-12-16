#!/usr/bin/env python3
"""Builds dashboard/sound-sets.js: the sound kits of the preview tab, with each file's measurements.

Run:  python3 motion-package/dashboard/build-sound-sets.py   (needs ffmpeg and numpy)

The rule: one kit is one family. Every sound in it comes from the same source or material,
so they sound like one set. Ordinary words all share the kit's sound for their motion;
only the important word gets the kit's heavier sound. Everything plays short and quiet:
each sound starts where it really starts (the silence before it is skipped), is cut short,
and its level is set from its measured loudness so the kit sits at one volume.
"""
import json, os, subprocess, pathlib
import numpy as np

PKG = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(__file__).resolve().parent / 'sound-sets.js'
SR = 22050

# role: (target loudness in dB RMS, how long it plays in seconds)
ROLES = {
    'typing': {'name': 'كتابة', 'target': -40, 'cut': 0},     # cut 0: as long as the word types
    'pop': {'name': 'ظهور', 'target': -32, 'cut': .25},
    'drop': {'name': 'نزول من فوق', 'target': -32, 'cut': .35},
    'key': {'name': 'الكلمة المهمة', 'target': -25, 'cut': .55},
}

# tick: True means the typing sound is a short tick played once per letter
KITS = [
    {'id': 'ui', 'name': 'واجهة', 'about': 'كلهن من نفس الأصوات المولّدة لهوية الريلز (المجموعتين 1 و2): نضاف، ناعمين، ونفس اللمعة',
     'typing': (9, False, 'الكتابة نفسها يلي اعتمدتيها'),
     'pop': (2, None, 'كليك صغير من نفس العيلة، أخف شي'),
     'drop': (15, None, 'نفس الكليك بس قبله سحبة صغيرة لفوق، بيناسب كلمة جاية'),
     'key': (1, None, 'كبسة الزر الأساسية: نفس العيلة بس أتقل وأوطى')},
    {'id': 'paper', 'name': 'ورق', 'about': 'كلهن ورق وقلم على مكتب: نفس الخامة ونفس اللمعة تقريبًا',
     'typing': (67, False, 'قلم رصاص عم يكتب على ورق'),
     'pop': (72, None, 'ورقة صغيرة بتنزلق، قصيرة'),
     'drop': (56, None, 'ظرف بينزلق على المكتب، نفس الورق بس أطول شوي'),
     'key': (62, None, 'كبّاسة على ورق: أتقل، وبتثبّت الكلمة')},
    {'id': 'air', 'name': 'هوا ناعم', 'about': 'كلهن ووش هوا من نفس العيلة (المجموعة 8): ما فيهن خبط، بس نفَس',
     'typing': (105, True, 'نفس الووش الناعم، مقصوص صغير مع كل حرف'),
     'pop': (105, None, 'ووش ناعم قصير'),
     'drop': (106, None, 'نفس الووش بس أطول شوي، بيناسب النزول'),
     'key': (109, None, 'نفس الهوا بس أعمق وأبطأ، بيعطي وزن للكلمة')},
    {'id': 'wood', 'name': 'خشب ومكتب', 'about': 'كلهن طرقات على أشيا صلبة: خشب وكرتون وكتاب وختم',
     'typing': (33, True, 'طرقة خشب صغيرة مع كل حرف'),
     'pop': (38, None, 'طرقة كرتون خفيفة'),
     'drop': (69, None, 'كتاب بينحط عالمكتب: بينزل وبيثبت'),
     'key': (37, None, 'ختم مطاطي: أتقل طرقة بالعيلة')},
    {'id': 'product', 'name': 'منتج', 'about': 'كلهن من أصوات الإعلان الناعمة (المجموعة 7): بوب ونزول وضربة، نفس الطابع',
     'typing': (89, True, 'بوب صغير مقصوص مع كل حرف'),
     'pop': (89, None, 'بوب منتج بيطلع'),
     'drop': (101, None, 'منتج بينزل بنعومة'),
     'key': (102, None, 'ضربة عميقة: نفس العيلة بس أتقل بكتير')},
]

sounds = {s['id']: s for s in json.loads((PKG / 'sounds.json').read_text(encoding='utf8'))['sounds']}

def path(s):
    p = PKG / 'sounds' / s['file']
    return (p, 'sounds/' + s['file']) if p.is_file() else (PKG / s['file'], s['file'])

def measure(n):
    s = sounds[n]; p, rel = path(s)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    peak = float(np.max(np.abs(x))) + 1e-9
    h = int(SR * .005); k = len(x) // h
    env = np.sqrt(np.mean(x[:k * h].reshape(k, h) ** 2, axis=1)) + 1e-9
    db = 20 * np.log10(env / peak)
    on = np.where(db > -30)[0]
    a, b = (int(on[0]), int(on[-1])) if len(on) else (0, k - 1)
    pk = a + int(np.argmax(env[a:b + 1]))
    seg = x[a * h:(b + 1) * h]
    rms = float(np.sqrt(np.mean(seg ** 2))) + 1e-9
    sp = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))); fr = np.fft.rfftfreq(len(seg), 1 / SR)
    return {'n': n, 'name': s['name'].replace('-', ' '), 'src': rel,
            'onset': round(a * .005, 3), 'active': round((b - a + 1) * .005, 2), 'attack': int((pk - a) * 5),
            'rms': round(20 * np.log10(rms), 1), 'peak': round(20 * np.log10(peak), 1),
            'bright': int((sp * fr).sum() / (sp.sum() + 1e-9))}

out = []
for kit in KITS:
    k = {'id': kit['id'], 'name': kit['name'], 'about': kit['about'], 'sounds': {}}
    for role, r in ROLES.items():
        n, tick, why = kit[role]
        m = measure(n)
        target = r['target'] - (8 if tick else 0)
        m['gain'] = round(min(1, max(.02, 10 ** ((target - m['rms']) / 20))), 3)
        m['cut'] = .06 if tick else (min(r['cut'], m['active']) if r['cut'] else 0)
        m['tick'] = bool(tick); m['why'] = why
        k['sounds'][role] = m
    out.append(k)

OUT.write_text('/* Built by dashboard/build-sound-sets.py — do not edit by hand. The rule is written at the top of that file. */\n'
               'window.SOUND_ROLES = ' + json.dumps({r: v['name'] for r, v in ROLES.items()}, ensure_ascii=False) + ';\n'
               'window.SOUND_SETS = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n', encoding='utf8')
for k in out:
    print(k['name'])
    for r, m in k['sounds'].items():
        print(f"  {r:7} #{m['n']:<3} {m['name']:<22} rms {m['rms']:>6} pk {m['peak']:>5} atk {m['attack']:>4}ms act {m['active']:>5}s on {m['onset']}s bright {m['bright']:>5}Hz gain {m['gain']}")
