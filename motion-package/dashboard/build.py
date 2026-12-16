#!/usr/bin/env python3
"""Builds dashboard/data.js from the package's own files.

Run from anywhere:  python3 motion-package/dashboard/build.py
Run it again after sound files are added to the repo: a sound gets its play
button only when the file named in sounds.json is really there.
"""
import json, re, pathlib

PKG = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(__file__).resolve().parent / 'data.js'

sounds = json.loads((PKG / 'sounds.json').read_text(encoding='utf8'))['sounds']
by_num = {s['id']: s for s in sounds}

# motion -> sound number, from the catalog v1 and its appendix (first #N in the sound column)
links = {}
for md in ['كتالوج-مكتبة-Motion-v1.md', 'ملحق-الكتالوج-حركات-المعرض.md']:
    for line in (PKG / md).read_text(encoding='utf8').splitlines():
        m = re.match(r'^\|\s*`([a-z0-9-]+)`\s*\|(.*)$', line)
        if not m:
            continue
        mid, rest = m.group(1), m.group(2)
        n = re.search(r'#(\d+)', rest)
        if n:
            links[mid] = int(n.group(1))
# motions the catalog marks as waiting for a sound: take the number sounds.json gives them
for s in sounds:
    for mid in s.get('movements', []):
        if mid not in links and s['group'].startswith('مجموعة 9'):
            links[mid] = s['id']

motions = json.loads((PKG / 'gallery' / 'motions.json').read_text(encoding='utf8'))
for mo in motions:
    assert mo['id'] in links, 'no sound for ' + mo['id']
    assert links[mo['id']] in by_num, mo['id']

def group_label(g):
    g = re.sub(r'^مجموعة \d+:\s*', '', g)
    return g.replace(' المعتمدين', '')

data = {
    'sounds': [{
        'n': s['id'], 'name': s['name'],
        'group': group_label(s['group']),
        'order': int(re.match(r'مجموعة (\d+)', s['group']).group(1)),
        'use': s['use'] if s['use'] not in ('—', '') else '',
        'tags': [t for t in s.get('expresses', []) if re.search(r'[؀-ۿ]', t)],
        'motions': s.get('movements', []),
        'file': s['file'] if (PKG / s['file']).is_file() else None,
    } for s in sounds],
    'links': {mo['id']: links[mo['id']] for mo in motions},
    'silhouette': json.loads((PKG / 'characters-silhouette' / 'characters-silhouette.json').read_text(encoding='utf8'))['actions'],
    'painted': json.loads((PKG / 'characters-painted' / 'characters-painted.json').read_text(encoding='utf8'))['people'],
    'paintedStills': sorted(p.name for p in (PKG / 'characters-painted' / 'still-clear').glob('*.png')),
}

OUT.write_text('/* Built by dashboard/build.py from sounds.json, the catalog and its appendix. Do not edit by hand. */\n'
               'window.DASH = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf8')
ready = sum(1 for s in data['sounds'] if s['file'])
print(f"{len(data['sounds'])} sounds ({ready} with a file), {len(data['links'])} motion links -> {OUT}")
