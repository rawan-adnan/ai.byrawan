"""Builds sound-map.js: the sound rule the templates play by, with the files it needs measured.

Rawan's rule (2026-12-16):
  * a sound plays only if it says what the element is doing at that moment. Typed text → typing,
    never a tick or a zoom. A button pressed → a button press, never a whoosh or a zoom.
    If no sound in the library fits the action, the moment stays silent;
  * so an ordinary word that just comes in has no sound (a click on a rising word does not fit it);
  * only a word that matters (its meaning or its place in the scene) gets its own sound,
    and that sound follows how the word moves: typed → typing, falls from above → drop,
    comes up from below → slide up, grows / pops → zoom, stamped → stamp, lands hard → press;
  * a scene cut gets one soft whoosh; decoration, backgrounds, icons and characters get none.

In a template, each TV2.cue(...) says its role: 'word' (the default), 'key', 'cut' or 'quiet',
and a key word may name its own sound id ({ role: 'key', sound: 7 }).

Run from anywhere:  python3 motion-package/templates-v2/build-sound-map.py
It needs ffmpeg and numpy to measure where each sound starts and peaks, so the peak lands on the frame.
"""
import json
import pathlib
import subprocess

import numpy as np

here = pathlib.Path(__file__).resolve().parent
pkg = here.parent
lib = {s['id']: s for s in json.loads((pkg / 'sounds.json').read_text(encoding='utf-8'))['sounds']}

WORD = None   # an ordinary word coming in: silent, no library sound says "a word came in"
CUT = 105     # ووش-ناعم-فرو-قصير: a short soft whoosh on a scene cut
KEY_DEFAULT = 1  # كبسة-زر-أساسية: an important word whose motion is not in the table
KEY = {        # an important word: its sound follows how it moves
    'type-in': 9, 'ui-prompt': 9, 'ui-typing': 9,            # typed
    'drop-in': 21, 'letters-fall': 21,                        # falls from above and lands
    'push-in-right': 22, 'push-in-left': 23,                  # pushed in from a side
    'rise-in': 31, 'letters-rise': 31,                        # comes up from below
    'pop-in': 27, 'zoom-in-from-dot': 27, 'keyword-grow': 27, 'zoom-punch': 27,  # grows / zoom in
    'shrink-away': 28,                                        # shrinks / zoom out
    'stamp-in': 37,                                           # stamped
    'slam': 1, 'press-land': 1,                               # lands hard
    'conclusion-press': 7, 'outro-lock': 8, 'morph-word': 123,
    'count-up': 122, 'bar-grow': 122,                         # a number counting
    'strike': 67, 'underline': 67, 'circle': 67, 'marker': 68,
    'page-turn': 52,                                          # a newspaper page
    'touch-tap': 1, 'button': 1,                              # a finger presses a button
}
HOLD = {9, 49, 67, 68, 122}   # only typing lasts as long as its motion; every other sound is a short touch (Rawan: the rest was far too much)
LEVEL = {'word': -40, 'key': -34, 'cut': -42}   # loudness each kind aims for (RMS dB), so a word stays quiet
TAIL = {'word': .1, 'key': .14, 'cut': .16}     # how long a sound rings after its peak before it fades
FULL = {7, 8, 12, 18, 20}   # a short pattern (two presses, ticks into a press): played whole, at most 0.8 s
CLICKS = {1, 7, 8}   # the button clicks Rawan liked keep their fuller level
LEAD = .1   # a long sound (a drag, a slide, a pen) is cut to its last tenth of a second before the peak


def path(f):
    return pkg / (f if f.startswith('sounds-claude/') else 'sounds/' + f)


def measure(i, hold=False):
    raw = subprocess.run(['ffmpeg', '-v', '0', '-i', str(path(lib[i]['file'])), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    a = np.abs(np.frombuffer(raw, np.float32))
    onset = float(np.argmax(a > a.max() * .1)) / 16000
    peak = float(a.argmax()) / 16000
    body = a[int(max(onset, peak - LEAD) * 16000):int((peak + .2) * 16000)]
    rms = 20 * np.log10(np.sqrt((body ** 2).mean()) + 1e-9)
    pdb = 20 * np.log10(a.max() + 1e-9)
    # where the sound is still active: the part a long motion repeats
    w = 160; e = np.array([a[i:i + w].max() for i in range(0, len(a), w)])
    end = (np.nonzero(e > a.max() * .08)[0].max() + 3) * w / 16000
    attack = (peak - onset) * 1000
    start = max(0, onset - .005) if hold else max(0, onset - .005, peak - LEAD)   # skip a long build-up: start just before the peak
    return round(start, 3), round(peak, 3), rms, len(a) / 16000, pdb, attack, round(float(end), 3)


out = {}
# every sound in the library is measured, so each template can pick the one that fits its own element
# (a newspaper gets paper, a notebook a pencil, glass a glass tap). Whooshes are kept lower than the rest.
for i in sorted(lib):
    if not path(lib[i]['file']).exists():
        continue
    kind = 'cut' if 'ووش' in lib[i]['name'] or i == CUT else 'key'
    onset, peak, rms, dur, pdb, attack, end = measure(i, i in HOLD)
    f = lib[i]['file']
    out[i] = {'name': lib[i]['name'], 'src': f if f.startswith('sounds-claude/') else 'sounds/' + f,
              'onset': onset, 'peak': peak, 'tail': TAIL[kind], 'hold': i in HOLD,
              'full': round(min(.8, dur - onset), 3) if i in FULL else 0,
              # measured: loudness of the part that plays (RMS dB), its loudest point (peak dB), how fast it hits (attack ms), file length
              'end': end, 'rms': round(float(rms), 1), 'pdb': round(float(pdb), 1), 'attack': int(attack), 'dur': round(dur, 2), 'kind': kind}

rules = {'word': WORD, 'cut': CUT, 'keyDefault': KEY_DEFAULT, 'key': KEY, 'lib': out}
js = ('/* generated by build-sound-map.py — do not edit by hand. The rule is written at the top of that file. */\n'
      'window.SOUND_RULES = ' + json.dumps(rules, ensure_ascii=False) + ';\n')
(here / 'sound-map.js').write_text(js, encoding='utf-8')
print(f'{len(out)} sounds: word #{WORD}, cut #{CUT}, {len(KEY)} motions with their own sound')
for i in [9, 67, 122, 89, 72, 69, 4, 95]:
    s = out[i]; print(i, s['name'], s['onset'], s['peak'], s['end'], s['rms'], s['dur'])
