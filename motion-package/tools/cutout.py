#!/usr/bin/env python3
"""Cut a person (or a thing) out of a photo or a video (rembg 2.0.93, MIT; model BiRefNet portrait, MIT).

  tools/.venv-rembg/bin/python tools/cutout.py face.jpg face.png
  tools/.venv-rembg/bin/python tools/cutout.py clip.mp4 clip-cut.webm          # video: transparent WebM
  options: --model birefnet-portrait (people, default) | birefnet-general (things) | u2net_human_seg (lighter)
           --fps 30 (video), --edges (alpha matting: softer hair, slower)

Uses for reels: words behind the person (put the cut-out over the words, the original under them), stickers and
covers, a person over a moving background. The first run downloads the model (birefnet ~1 GB) into ~/.u2net.
Never use bria-rmbg: its licence is non-commercial. Cloud models in rembg need an account: not used here.
A video is cut frame by frame, so it is slow (about a second a frame on a laptop CPU): cut only the seconds you need.
"""
import argparse, pathlib, subprocess, sys, tempfile

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--model', default='birefnet-portrait'); ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--edges', action='store_true')
a = ap.parse_args()
if a.model.startswith('bria'):
    sys.exit('bria-rmbg is non-commercial: use birefnet-portrait or birefnet-general')

from PIL import Image  # noqa: E402
from rembg import new_session, remove  # noqa: E402
session = new_session(a.model)
cut = lambda im: remove(im, session=session, alpha_matting=a.edges)
src = pathlib.Path(a.src)

if src.suffix.lower() in ('.mp4', '.mov', '.m4v', '.webm', '.mkv'):
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d)
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(src), '-vf', f'fps={a.fps}', str(d / 'f%05d.png')], check=True)
        frames = sorted(d.glob('f*.png'))
        for i, f in enumerate(frames, 1):
            cut(Image.open(f)).save(d / ('c' + f.name[1:]))
            print(f'\r{i}/{len(frames)}', end='', file=sys.stderr)
        print(file=sys.stderr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(a.fps), '-i', str(d / 'c%05d.png'),
                        '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '30', a.out], check=True)
else:
    cut(Image.open(src)).save(a.out)
print('->', a.out, file=sys.stderr)
