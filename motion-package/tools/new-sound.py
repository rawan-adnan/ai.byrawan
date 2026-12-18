#!/usr/bin/env python3
"""Make a new sound from words, fitted to a motion (earshot, MIT, commit 7a7f7c5).

  tools/.venv-earshot/bin/python tools/new-sound.py "a soft paper page turning" page-turn
  tools/.venv-earshot/bin/python tools/new-sound.py "a quick whoosh" swipe --dur 0.6 --apex 0.25
  options: --dur seconds, --apex seconds (where the loudest moment lands: put it on the frame the motion hits),
           --takes 3 (three different takes to choose from), --soft / --hard, --bright / --dark

earshot renders a new take in code (no sound files are downloaded, every sound is ours to use). The file goes to
sounds-earshot/<name>.wav (48 kHz) with its measurements, and a line in sounds-earshot/pending.json.
It does NOT go into sounds.json: a new sound joins the library only after the package owner listens and approves it
(the same rule as every other sound). Then add it to sounds.json and run hear/build-measures.py.
"""
import argparse, json, pathlib, subprocess, sys, datetime
import numpy as np

PKG = pathlib.Path(__file__).resolve().parent.parent
OUT = PKG / 'sounds-earshot'
ap = argparse.ArgumentParser()
ap.add_argument('words'); ap.add_argument('name')
ap.add_argument('--dur', type=float); ap.add_argument('--apex', type=float); ap.add_argument('--takes', type=int, default=1)
ap.add_argument('--soft', action='store_true'); ap.add_argument('--hard', action='store_true')
ap.add_argument('--bright', action='store_true'); ap.add_argument('--dark', action='store_true')
a = ap.parse_args()
OUT.mkdir(exist_ok=True)
earshot = str(pathlib.Path(sys.executable).parent / 'earshot')

cmd = [earshot, 'make', a.words, '-o', str(OUT / (a.name + '.wav')), '--json']
if a.dur: cmd += ['--dur', str(a.dur)]
if a.takes > 1: cmd += ['--n', str(a.takes)]
if a.soft or a.hard: cmd += ['--hard', '-0.5' if a.soft else '0.5']
if a.bright or a.dark: cmd += ['--bright', '0.5' if a.bright else '-0.5']
r = subprocess.run(cmd, capture_output=True, text=True)
if r.returncode: sys.exit(r.stderr or r.stdout)
info = r.stdout

files = sorted(OUT.glob(a.name + '*.wav'))
def measure(p):
    import soundfile as sf
    x, sr = sf.read(str(p), always_2d=True); m = np.max(np.abs(x), axis=1)
    peak = float(m.max()) + 1e-9; rms = float(np.sqrt(np.mean(x ** 2))) + 1e-9
    return {'dur': round(len(x) / sr, 3), 'peak_at': round(int(np.argmax(m)) / sr, 3),
            'peak_db': round(20 * np.log10(peak), 1), 'rms_db': round(20 * np.log10(rms), 1)}

if a.apex is not None:
    # slide the sound so its loudest moment lands at --apex (pad silence in front, or trim the start)
    for p in files:
        m = measure(p); shift = a.apex - m['peak_at']
        f = f'adelay={int(shift * 1000)}:all=1' if shift > 0 else f'atrim=start={-shift},asetpts=PTS-STARTPTS'
        tmp = p.with_suffix('.tmp.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(p), '-af', f, '-ar', '48000', '-c:a', 'pcm_s24le', str(tmp)], check=True); tmp.replace(p)

pend = OUT / 'pending.json'
rows = json.loads(pend.read_text(encoding='utf8')) if pend.exists() else []
for p in files:
    row = {'file': 'sounds-earshot/' + p.name, 'asked': a.words, 'made': str(datetime.date.today()),
           'by': 'earshot 7a7f7c5', 'licence': 'MIT tool, sound generated in code', **measure(p), 'approved': False}
    rows = [x for x in rows if x['file'] != row['file']] + [row]
    print(json.dumps(row, ensure_ascii=False))
pend.write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding='utf8')
print(info.strip()[:600], file=sys.stderr)
