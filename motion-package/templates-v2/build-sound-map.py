"""Builds sound-map.js: the sound rule the templates play by, with the files it needs measured.

Rule v2 (2026-12-19), measured on Rawan's own published reels (5 reels, ai.byrawan) — it replaces the 2026-12-16 rule below:
  * few sounds: her reels have 3-6 sounds in 40-50 s. Ordinary words are silent, small words are silent;
  * a new element or an important word coming in → one soft short tone (#124, about 1.4 kHz);
  * an idea turning into another (morph) → a quiet rising airy sweep (#128), well under the voice;
  * a scene cut → a short rising whoosh (#129); the outro card → quick rising tones (#126);
  * a chat bubble → #125, a check mark → #127, a button → a real click (#130), typing → real keystrokes (#131),
    a counter → light ticks (#132);
  * no paper, pencils or desk foley, no booms or stamps: those moments stay silent;
  * every old library id is mapped to one of these or to silence in REMAP, so templates that name an old sound
    follow the new rule too. ?snd=old in a template's address plays the old rule, to compare.
  The new files are CC0 (sounds/cc0/, sources in sounds.json).

The 2026-12-16 rule (kept for reference):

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

WORD = None   # an ordinary word coming in: silent
CUT = 129     # ووش-قطع-مشهد: a short rising whoosh on a scene cut
KEY_DEFAULT = 124  # نغمة-عنصر-جديد: an important word or a new element
KEY = {        # rule v2: what an important moment plays, as a job; the template's palette picks the sound
    'type-in': 'typing', 'ui-prompt': 'typing', 'ui-typing': 'typing',
    'morph-word': 'swell',
    'outro-lock': 'outro', 'conclusion-press': 'outro',
    'count-up': 'counter', 'bar-grow': 'counter',
    'touch-tap': 'press', 'button': 'press',
}
# every old sound id → the job it now plays (resolved through the template's palette), or 0 = silent
# (code-generated sounds, foley, booms, stamps, small-word ticks)
REMAP = {**{i: 0 for i in range(1, 124)},
         1: 'press', 7: 'press', 11: 'press', 19: 'press', 39: 'press',   # presses and clicks
         8: 'outro', 12: 'outro', 20: 'outro', 97: 'outro',                # outro / success patterns
         9: 'typing', 49: 'typing',                                         # typing
         27: 'element', 89: 'element', 90: 'element', 37: 'element', 101: 'element', 29: 'element', 14: 'element',
         88: 'cut', 96: 'cut', 103: 'cut', 105: 'cut', 106: 'cut', 109: 'cut', 118: 'cut', 121: 'cut', 95: 'cut',
         123: 'swell', 6: 'swell', 99: 'swell',
         122: 'counter', 10: 'counter'}
PALETTES = json.loads((pkg / 'sounds.json').read_text(encoding='utf-8')).get('palettes', {})
HOLD = {9, 49, 67, 68, 122, 131, 132}   # only typing lasts as long as its motion; every other sound is a short touch (Rawan: the rest was far too much)
LEVEL = {'word': -40, 'key': -34, 'cut': -42}   # loudness each kind aims for (RMS dB), so a word stays quiet
TAIL = {'word': .1, 'key': .14, 'cut': .16}     # how long a sound rings after its peak before it fades
FULL = {7, 8, 12, 18, 20, 124, 125, 126, 127, 128, 129}
WHOLE = {124, 125, 126, 127, 128, 129}   # rule v2 tones and sweeps: start at their real onset (no cut build-up), the peak lands on the frame   # a short pattern (two presses, ticks into a press): played whole, at most 0.8 s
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
    kind = 'cut' if 'ووش' in lib[i]['name'] or i in (CUT, 105) else 'key'
    whole = i in WHOLE or lib[i].get('job') in ('element', 'bubble', 'check', 'error', 'swell', 'cut', 'sting', 'sparkle', 'riser', 'hit', 'pop')
    onset, peak, rms, dur, pdb, attack, end = measure(i, i in HOLD or whole)
    if i in (124, 125, 126, 127) or lib[i].get('job') in ('element', 'bubble', 'check', 'error', 'pop', 'press', 'toggle'): peak = onset   # a tone starts on the frame, not its loudest note
    f = lib[i]['file']
    out[i] = {'name': lib[i]['name'], 'src': f if f.startswith('sounds-claude/') else 'sounds/' + f,
              'onset': onset, 'peak': peak, 'tail': TAIL[kind], 'hold': i in HOLD,
              'full': round(min(.8, dur - onset), 3) if i in FULL else (round(min(3.0, dur - onset), 3) if whole and i > 132 else 0),
              'job': lib[i].get('job', ''),
              # measured: loudness of the part that plays (RMS dB), its loudest point (peak dB), how fast it hits (attack ms), file length
              'end': end, 'rms': round(float(rms), 1), 'pdb': round(float(pdb), 1), 'attack': int(attack), 'dur': round(dur, 2), 'kind': kind}

rules = {'v': 2, 'word': WORD, 'cut': CUT, 'keyDefault': KEY_DEFAULT, 'key': KEY, 'remap': REMAP, 'palettes': PALETTES, 'lib': out}
js = ('/* generated by build-sound-map.py — do not edit by hand. The rule is written at the top of that file. */\n'
      'window.SOUND_RULES = ' + json.dumps(rules, ensure_ascii=False) + ';\n')
(here / 'sound-map.js').write_text(js, encoding='utf-8')
print(f'{len(out)} sounds: word #{WORD}, cut #{CUT}, {len(KEY)} motions with their own sound')
for i in [124, 125, 126, 127, 128, 129, 130, 131, 132]:
    s = out[i]; print(i, s['name'], s['onset'], s['peak'], s['end'], s['rms'], s['dur'])
