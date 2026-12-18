# README-agent — Motion Library for Coding Agents

> **DRAFT — not yet tested on a clean machine.** This file is the install
> contract: a user hands it to their coding agent, the agent follows it end
> to end, and the result is a working face+motion reel factory. Every
> command and version below is taken from a real working project
> (rawanalyze reel factory v1, 2026-12-13). Sections marked
> **[UNTESTED]** have not been verified outside that project.

You are a coding agent. Follow this file literally, in order. Do not skip
the verification steps, and do not declare success until every check in
"Success checks" passes with numbers you measured yourself.

## What you are building

A local pipeline that turns a phone selfie video into a 1080×1920 reel:
motion graphics on top, the speaker's face smaller below in a brand frame,
word-by-word RTL (Arabic) captions synced to the actual spoken words, and
sound effects fused to the motion events. Design lives in HTML/CSS/GSAP
templates (HyperFrames); content lives in one `data.json`. Changing the
hook or captions = editing data only.

Stack: HyperFrames (HTML→MP4) + GSAP + faster-whisper (local word
timestamps) + FFmpeg (cut/mix/master). No cloud rendering, no API keys.

## ⚠️ Rule zero: one approval, one sequential download path

Before downloading anything large (models, browsers, packages), ask the
user **once**, in a single message, listing everything you are about to
download and its approximate size. Then download through **one sequential
path** — never parallel chunk downloads. Parallel downloads from model
hubs generate one approval card per file/chunk in some agent environments
(we hit 24 approval cards in one install). If an approval prompt appears
midway, stop and report instead of letting prompts accumulate.

## Requirements

- Node.js ≥ 22 (verified on v24.22.1)
- FFmpeg + ffprobe on PATH (verified on 8.1.2)
- Python ≥ 3.10 with venv (verified on 3.12.3)
- ~2 GB free disk for packages + speech model **[UNTESTED estimate]**
- No GPU required. Reference machine: 4 CPUs, ~8 GB RAM, Linux.

Check first, install only what is missing:

```bash
node --version && ffmpeg -version | head -1 && python3 --version
```

## Install (pinned versions from the working project)

```bash
mkdir -p reel-factory && cd reel-factory
npm init -y
npm install hyperframes@0.10.41 gsap@3.15.1
npx hyperframes telemetry disable
npx hyperframes init composition -e blank
python3 -m venv .venv
.venv/bin/pip install faster-whisper==1.2.1
```

Then copy the library files into `reel-factory/`:

```
reel-factory/
├── README-agent.md      ← this file
├── template.html        ← design + motion (brand tokens at the top)
├── data.json            ← ALL content: scenes, captions, cues, tag
├── build.mjs            ← merges data.json into template.html
├── transcribe.py        ← faster-whisper, word timestamps
├── cue-sheet.md         ← sound plan, written before mixing
├── composition/         ← HyperFrames project (assets: face/voice/fonts/sfx)
├── work/                ← intermediate media
└── frames/              ← verification frames
```

The speech model (faster-whisper `small`, int8) downloads on first
transcription run. Include it in your Rule-zero message. Larger models
improve dialect accuracy but download slowly from Hugging Face without an
account (measured: 78 MB in 5 minutes for large-v3-turbo — impractical);
start with `small`.

## Pipeline (per reel)

1. **Cut face + voice** from the raw phone video with FFmpeg: face crop
   without stretching (reference: 640×700), voice with light EQ only
   (highpass 70 Hz, +1.5 dB at 3 kHz). Output to
   `composition/assets/face.mp4` and `voice.wav`. Remove shots where the
   speaker looks down/off-camera; keep the last take of any repeated line.
2. **Transcribe** a 16 kHz mono wav of the voice:

   ```bash
   .venv/bin/python transcribe.py small work/voice-16k.wav work/transcript.json
   ```

   Expect weak dialect accuracy from `small` (measured 13/29 words exact
   on Levantine Arabic; proper nouns worst). Word **timings** are usable.
   Adding proper nouns as an `initial_prompt` measurably helps. Correct
   the words against what was actually said; mark corrected words with
   `"corrected": true` in `data.json`. Never caption from a script the
   speaker may have improvised away from.
3. **Edit `data.json`**: scenes (kicker/title/hero/items/chips, pastel
   pair per scene), caption sentences as word lists with per-word start
   times `t`, sound cues (file, time, duration, volume), account tag.
4. **Write `cue-sheet.md` before mixing**: one row per sound — visual
   event, sound, start time, duration, level. Get the user's verdict on
   the cue sheet before building a full sound version.
5. **Build + check + render**:

   ```bash
   node build.mjs
   npx hyperframes check composition
   npx hyperframes render composition -o work/render-raw.mp4
   ```

   On constrained machines you may need `TMPDIR`, a cache dir, and an
   existing Chromium path (`HYPERFRAMES_BROWSER_PATH`) instead of
   downloading a browser — ask before downloading one (Rule zero).
   Reference render time: 2m12s for a 13.8 s reel on 4 CPUs.
6. **Master with FFmpeg**: two-pass loudnorm to −19 LUFS, true peak
   ≤ −1 dBTP. Voice stays largely original; effects ducked under speech;
   no music track.
7. **Verify** (below), then deliver the file with measured numbers.

## Success checks — run all, report numbers

1. `npx hyperframes check composition` → 0 errors, text contrast passes.
2. Render the bundled example data → an MP4 exists; `ffprobe` shows
   1080×1920, 30 fps, AAC audio, expected duration ±0.1 s.
3. Extract frames at start/middle/end
   (`npx hyperframes snapshot composition --at 1.2,6.5,13.6 --no-end -o frames/snap`)
   and **look at them**: RTL caption order correct (first spoken word on
   the right, progression right→left, including a mixed Arabic/English/
   number line), comfortable margins, no text glued to an edge, face not
   stretched, tag legible.
4. Measure loudness/peak of the final file (FFmpeg `loudnorm` analysis or
   `ebur128`): report integrated LUFS and true peak; target −19 LUFS,
   peak ≤ −1 dBTP.
5. Reuse proof: change only the hook text in a copy of `data.json`,
   rebuild, snapshot one frame — the new hook renders with zero design
   edits.

If any check fails, fix and re-run; report failures honestly with the
exact error instead of working around them silently.

## Rules that must not break

- **Captions come from the actual spoken words**, word by word, with
  timings. Never invent or borrow words from a script.
- **RTL is verified in rendered frames**, never assumed from markup.
  Mixed-direction lines (Arabic + English/numbers) are the failure case.
- **Sound is part of the event**: every movement gets a sound graded by
  importance; it starts with the picture event or just after, peaks on
  the event, lasts no longer than the motion plus a short tail, and sits
  under speech. Silence only before the first element and during holds.
  Use only licensed sounds with a recorded source per file.
- **Pick sounds by what moves, not by file name**: `hear/` holds what a
  listening model (CLAP) heard in every package sound, the labels the
  owner confirmed, and each file's measurements. Load `hear/labels.js`,
  `measures.js`, `results.js`, `pick.js`, then
  `SoundPick.pick('زر عم ينضغط', { strength: 'mid', len: 0.4 })`.
  Labels were decided by Claude from hearing plus each file name (hear/decide.py); a hand change on the tab wins. Read
  `hear/README.md` first.
- **One continuity element** through the reel, changing function per
  scene; never repeat one move throughout.
- **Margins, alignment, contrast** are checked on phone-sized frames;
  one pastel per scene, broken only with ink/black.
- **Preview before full**: new motion or sound ships as a 12–15 s preview
  for the user's verdict first. You cannot hear your own mix — say so,
  and let the cue sheet + preview carry the sound decision.
- **Rule zero** on every large download, every time.

## Planned open-source layers [UNTESTED — do not install yet]

Hard rule set by the library owner (2026-12-14): every library/tool in
this package is open source and free to download and use in full — no
subscription, no paid account, no API keys. The layers below are part of
the package plan on paper only. **Do not install or experiment with them
until the user explicitly asks**; when asked, pin versions, verify each
license on its primary page, and apply Rule zero before any download.

- Local dialect transcription upgrade: larger Whisper model or the
  Arabic fine-tune, glossary + correction memory, WhisperX (BSD) for
  timing alignment after correction. Hosted/paid ASR stays out.
  (2026-12-18: the owner asked for it. WhisperX 3.8.6 is now `tools/captions.py`,
  installed with `bash tools/install.sh whisperx`; see `tools/README.md`.)
- Text behind/in front of speaker + scene depth: MediaPipe
  (Apache-2.0) + Depth Anything V2 **Small** (Apache-2.0; larger
  variants are non-commercial).
- Speech-aware cutting and voice cleanup: Silero VAD (MIT),
  DeepFilterNet (MIT/Apache).
- Numbers and product-screen templates: ECharts (Apache-2.0),
  Playwright (Apache-2.0).
- 3D and experimental motion: Three.js (MIT) particle/point fields,
  troika-three-text (MIT) for correctly shaped Arabic text in 3D,
  Paper Shaders (Apache-2.0, pin 0.0.77 or newer only: 0.0.47–0.0.76
  were PolyForm Shield, not open source; keep LICENSE and NOTICE when
  redistributing its code), PixiJS (MIT), GL Transitions (mostly MIT,
  two transitions BSD, check each file header), WebGL fluid (MIT,
  pre-rendered loop),
  Manim (MIT, Arabic shaping unverified).
- Fonts OFL only, sounds CC0 only, so redistribution stays clean.

Excluded by decision: Remotion, paid transcription services,
non-commercial-license libraries, paid editors (Rive/Lottie). GSAP is
free including commercial use with no subscription, but proprietary —
its keep/replace decision is pending with the owner.

CPU constraint: effects must be deterministic functions of time, at
half resolution when needed; no accumulated state simulation unless
pre-rendered.

## Known limitations (measured, v1)

- `small` Whisper dialect accuracy is weak; manual word correction is
  part of the workflow until a larger model is practical to download.
- Rendering is frame-capture bound on CPU (software GPU).
- **[UNTESTED]** Clean-machine install, macOS, and non-Arabic RTL
  languages. Report your environment and results back to the user.
