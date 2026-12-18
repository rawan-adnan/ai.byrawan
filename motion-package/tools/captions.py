#!/usr/bin/env python3
"""Captions with the time of every word, from the real voice (WhisperX 3.8.6, BSD-2-Clause).

  tools/.venv-whisperx/bin/python tools/captions.py voice.wav words.json
  tools/.venv-whisperx/bin/python tools/captions.py voice.wav words.json --text corrected.txt
  options: --model small|medium|large-v3 (default small), --names "كلود، ميلو" (names it must spell right),
           --device cpu|cuda (default: cuda when there is one)

Without --text: Whisper writes what it hears, then the Arabic alignment model (wav2vec2-xlsr-53-arabic) puts
an exact start and end on every word. With --text: the words come from the corrected text (what was really
said, one line per sentence) and only their timings come from the voice. That is the safe way for dialect:
correct the words by hand, then let WhisperX time them.

Output words.json: {"language": "ar", "words": [{"word", "start", "end", "score"}...], "segments": [...]}
Times are seconds from the start of the file. A word the aligner could not place keeps the neighbour's time
(interpolated) and has "guessed": true. Never caption from a script that was not said.
"""
import argparse, json, sys, pathlib

ap = argparse.ArgumentParser()
ap.add_argument('audio'); ap.add_argument('out')
ap.add_argument('--text'); ap.add_argument('--model', default='small'); ap.add_argument('--names', default='')
ap.add_argument('--device'); ap.add_argument('--batch', type=int, default=8)
a = ap.parse_args()

import torch, whisperx  # noqa: E402  (imported late so --help works without them)
dev = a.device or ('cuda' if torch.cuda.is_available() else 'cpu')
audio = whisperx.load_audio(a.audio)
dur = len(audio) / 16000

if a.text:
    lines = [l.strip() for l in pathlib.Path(a.text).read_text(encoding='utf8').splitlines() if l.strip()]
    # one segment per line, spread over the file by length; the aligner then finds the real timings inside
    total = sum(len(l) for l in lines) or 1; t = 0.0; segs = []
    for l in lines:
        d = dur * len(l) / total; segs.append({'text': l, 'start': t, 'end': min(dur, t + d)}); t += d
    result = {'segments': segs, 'language': 'ar'}
else:
    opts = {'initial_prompt': a.names} if a.names else None
    model = whisperx.load_model(a.model, dev, compute_type='float16' if dev == 'cuda' else 'int8',
                                language='ar', asr_options=opts, vad_method='silero')
    result = model.transcribe(audio, batch_size=a.batch, language='ar')

align_model, meta = whisperx.load_align_model(language_code='ar', device=dev)
done = whisperx.align(result['segments'], align_model, meta, audio, dev, return_char_alignments=False)

words = []
for w in done.get('word_segments', []):
    item = {'word': w.get('word', '').strip(), 'start': w.get('start'), 'end': w.get('end'), 'score': w.get('score')}
    if item['start'] is None:
        item['guessed'] = True
    words.append(item)
# fill a missing time from the word before it, so every word has one
for i, w in enumerate(words):
    if w['start'] is None:
        prev = words[i - 1]['end'] if i else 0.0
        w['start'] = w['end'] = prev
for w in words:
    w['start'] = round(float(w['start']), 3); w['end'] = round(float(w['end']), 3)
    if w['score'] is not None: w['score'] = round(float(w['score']), 3)

pathlib.Path(a.out).write_text(json.dumps({'language': 'ar', 'source': 'text' if a.text else 'whisper-' + a.model,
    'words': words, 'segments': [{'text': s['text'], 'start': round(s['start'], 3), 'end': round(s['end'], 3)} for s in done['segments']]},
    ensure_ascii=False, indent=1), encoding='utf8')
print(f'{len(words)} words, {sum(1 for w in words if w.get("guessed"))} guessed -> {a.out}', file=sys.stderr)
