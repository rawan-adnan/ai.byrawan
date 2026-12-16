#!/usr/bin/env python3
"""Builds dashboard/data.js (the sounds list) from sounds.json.

Run from anywhere:  python3 motion-package/dashboard/build.py
The sounds page finds each file on its own when it opens, so new sound files
work without running this again. Run it only when sounds.json itself changes.
"""
import json, re, pathlib

PKG = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(__file__).resolve().parent / 'data.js'

sounds = json.loads((PKG / 'sounds.json').read_text(encoding='utf8'))['sounds']
names = {m['id']: m['name_ar'] for m in json.loads((PKG / 'gallery' / 'motions.json').read_text(encoding='utf8'))}

def group_label(g):
    g = re.sub(r'^مجموعة \d+:\s*', '', g)
    return g.replace(' المعتمدين', '')

data = {'sounds': [{
    'n': s['id'],
    'name': s['name'].replace('-', ' '),
    'group': group_label(s['group']),
    'order': int(re.match(r'مجموعة (\d+)', s['group']).group(1)),
    'use': s['use'] if s['use'] not in ('—', '') else '',
    'motions': [names[m] for m in s.get('movements', []) if m in names],
    'tags': [t for t in s.get('expresses', []) if re.search(r'[؀-ۿ]', t)],
    'file': s['file'],
} for s in sounds]}

OUT.write_text('/* Built by dashboard/build.py from sounds.json. Do not edit by hand. */\n'
               'window.DASH = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf8')
found = sum(1 for s in sounds if (PKG / s['file']).is_file() or (PKG / 'sounds' / s['file']).is_file())
print(f"{len(sounds)} sounds, {found} files in the repo -> {OUT}")
