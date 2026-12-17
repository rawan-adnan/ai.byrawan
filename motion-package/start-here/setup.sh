#!/usr/bin/env bash
# Motion package setup: checks every tool the package needs and installs what is missing.
#
#   bash start-here/setup.sh            check, then install what is missing here (asks before downloading)
#   bash start-here/setup.sh --check    only check and report, install nothing
#   bash start-here/setup.sh --yes      install without asking (use after the person said yes to the download list)
#   bash start-here/setup.sh --test     smoke test: export 2 seconds of template 10 small, with sound, and check the file
#   bash start-here/setup.sh --with-python   also make start-here/.venv with the Python tools that rebuild sounds and characters
#
# Works on macOS and Linux, and on Windows inside Git Bash or WSL. It never installs system programs
# (Node, ffmpeg, Python) by itself: it prints the exact command for this computer instead.
set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PKG="$(dirname "$HERE")"
CHECK=0; YES=0; TEST=0; PY=0
for a in "$@"; do
  case "$a" in
    --check) CHECK=1 ;; --yes|-y) YES=1 ;; --test) TEST=1 ;; --with-python) PY=1 ;;
    -h|--help) sed -n '2,12p' "$0"; exit 0 ;;
    *) echo "unknown option: $a"; exit 1 ;;
  esac
done

ok()   { printf '  \033[32m✓\033[0m %s\n' "$*"; }
bad()  { printf '  \033[31m✗\033[0m %s\n' "$*"; }
note() { printf '  · %s\n' "$*"; }
have() { command -v "$1" >/dev/null 2>&1; }

OS="$(uname -s 2>/dev/null || echo unknown)"
hint() {  # how to install a system program on this computer
  case "$OS" in
    Darwin) echo "brew install $1" ;;
    Linux)  if have apt-get; then echo "sudo apt-get install -y $2"; elif have dnf; then echo "sudo dnf install -y $2"; elif have pacman; then echo "sudo pacman -S $2"; else echo "install $1 with your package manager"; fi ;;
    MINGW*|MSYS*|CYGWIN*) echo "winget install $3" ;;
    *) echo "install $1" ;;
  esac
}

echo "Motion package: $PKG"
echo
echo "1. System programs"
MISSING_SYS=0
if have node && node -e 'process.exit(+process.versions.node.split(".")[0] >= 18 ? 0 : 1)'; then ok "node $(node -v)"
else bad "Node.js 18 or newer is missing → $(hint node nodejs OpenJS.NodeJS.LTS)  (or https://nodejs.org)"; MISSING_SYS=1; fi
if have npm; then ok "npm $(npm -v)"; else bad "npm is missing (it comes with Node.js)"; MISSING_SYS=1; fi
if have ffmpeg && have ffprobe; then ok "$(ffmpeg -version | head -1 | cut -d' ' -f1-3)"
else bad "ffmpeg + ffprobe are missing → $(hint ffmpeg ffmpeg Gyan.FFmpeg)"; MISSING_SYS=1; fi
if have python3; then ok "$(python3 --version) (only needed to rebuild sounds and characters)"
else note "python3 not found (only needed to rebuild sounds and characters) → $(hint python python3 Python.Python.3.12)"; fi
if have rsvg-convert; then ok "rsvg-convert (silhouette characters only)"; else note "rsvg-convert not found (only for rebuilding characters-silhouette) → $(hint librsvg librsvg2-bin GNOME.librsvg)"; fi

echo
echo "2. Package files"
FILES_OK=1
for f in templates-v2/runtime.js templates-v2/sound-map.js hear/pick.js identity/identity.js gallery/motion.js elements/elements.js transitions/transitions.js backgrounds/backgrounds.js characters/characters.js sounds.json dashboard.html; do
  if [ -e "$PKG/$f" ]; then :; else bad "missing $f"; FILES_OK=0; fi
done
[ $FILES_OK = 1 ] && ok "libraries, templates and dashboard are in place ($(ls -d "$PKG"/templates-v2/[0-9][0-9]-* | wc -l | tr -d ' ') templates)"
if have node; then
  node -e '
    const fs=require("fs"),p=require("path"),pkg=process.argv[1];global.window={};
    eval(fs.readFileSync(p.join(pkg,"templates-v2/sound-map.js"),"utf8"));
    const L=window.SOUND_RULES.lib,ids=Object.keys(L),miss=ids.filter(i=>!fs.existsSync(p.join(pkg,L[i].src)));
    if(miss.length){console.log("  \x1b[31m✗\x1b[0m "+miss.length+" of "+ids.length+" sound files are missing, e.g. "+L[miss[0]].src);process.exit(1)}
    console.log("  \x1b[32m✓\x1b[0m all "+ids.length+" sound files the templates use are here")' "$PKG" || {
      FILES_OK=0
      [ -f "$PKG/ملفات-أصوات-الباكج-121.zip" ] && note "the sounds come in ملفات-أصوات-الباكج-121.zip: unzip it into $PKG/sounds/ (the paths inside match sounds.json)"
    }
fi

echo
echo "3. Export tools (start-here/node_modules)"
PW_OK=0; BR_OK=0
if [ -d "$HERE/node_modules/playwright" ]; then ok "playwright $(node -p 'require(process.argv[1]).version' "$HERE/node_modules/playwright/package.json")"; PW_OK=1
else bad "playwright is not installed here"; fi
browser_ok() {
  ( cd "$HERE" && node --input-type=module -e '
    import { createRequire } from "node:module"; const { chromium } = createRequire(process.cwd() + "/package.json")("playwright");
    const o = { headless: true }; if (process.env.CHROME_PATH) o.executablePath = process.env.CHROME_PATH;
    const b = await chromium.launch(o); console.log(b.version()); await b.close();' ) 2>/dev/null
}
if [ $PW_OK = 1 ]; then
  if V="$(browser_ok)"; then ok "Chromium $V starts"; BR_OK=1; else bad "headless Chromium does not start yet"; fi
fi

PY_OK=1
if [ $PY = 1 ]; then
  echo; echo "4. Python tools (start-here/.venv)"
  if [ -x "$HERE/.venv/bin/python" ] && "$HERE/.venv/bin/python" -c 'import numpy, scipy, cairosvg, PIL' 2>/dev/null; then ok "numpy, scipy, cairosvg, Pillow"
  else bad "the Python tools are not installed yet"; PY_OK=0; fi
fi

if [ $CHECK = 1 ]; then
  echo
  if [ $MISSING_SYS = 0 ] && [ $FILES_OK = 1 ] && [ $BR_OK = 1 ] && [ $PY_OK = 1 ]; then echo "Everything is ready."; exit 0; fi
  echo "Not ready yet: run  bash start-here/setup.sh"; exit 1
fi

if [ $MISSING_SYS = 1 ]; then
  echo; echo "Install the missing system programs above first (they need the person's OK on their own computer), then run this again."; exit 1
fi

# ── downloads: listed once, one yes, one at a time (Rule zero) ─────────────
TODO=()
[ $PW_OK = 0 ] && TODO+=("npm: playwright 1.63.0 (about 10 MB) into start-here/node_modules")
[ $BR_OK = 0 ] && [ -z "${CHROME_PATH:-}" ] && TODO+=("Chromium headless shell for Playwright (about 100–150 MB) into Playwright's browser cache")
[ $PY = 1 ] && [ $PY_OK = 0 ] && TODO+=("Python venv start-here/.venv with numpy, scipy, cairosvg, Pillow, playwright (about 150 MB)")
if [ ${#TODO[@]} -gt 0 ]; then
  echo; echo "To finish, this will download:"; for t in "${TODO[@]}"; do echo "  - $t"; done
  if [ $YES = 0 ]; then
    if [ -t 0 ]; then read -r -p "Download these now? [y/N] " ans; case "$ans" in y|Y|yes|نعم|اي|إي) ;; *) echo "Nothing downloaded."; exit 1 ;; esac
    else echo; echo "Nothing downloaded. Ask the person once with the list above, then run: bash start-here/setup.sh --yes"; exit 1; fi
  fi
  if [ $PW_OK = 0 ]; then
    echo; echo "→ npm install"; ( cd "$HERE" && npm install --no-audit --no-fund ) || { bad "npm install failed"; exit 1; }
  fi
  if [ $BR_OK = 0 ] && [ -z "${CHROME_PATH:-}" ]; then
    echo; echo "→ npx playwright install chromium"
    ( cd "$HERE" && npx playwright install chromium ) || { bad "the Chromium download failed"; note "or set CHROME_PATH to a Chrome or Chromium you already have, then run this again"; exit 1; }
    if ! browser_ok >/dev/null; then
      bad "Chromium downloaded but does not start"
      [ "$OS" = Linux ] && note "on Linux it may need system libraries: sudo npx playwright install-deps chromium (ask the person first)"
      exit 1
    fi
    ok "Chromium starts"
  fi
  if [ $PY = 1 ] && [ $PY_OK = 0 ]; then
    echo; echo "→ python venv"
    python3 -m venv "$HERE/.venv" && "$HERE/.venv/bin/pip" install -q -r "$HERE/requirements.txt" || { bad "Python install failed"; exit 1; }
    ok "start-here/.venv ready (run rebuild scripts with start-here/.venv/bin/python)"
  fi
fi

if [ $FILES_OK = 0 ]; then echo; bad "some package files are missing (see 2. above)"; exit 1; fi

if [ $TEST = 1 ]; then
  echo; echo "Smoke test: 2 seconds of template 10 (بطاقة الختام) at half size, with its sounds"
  OUT="$HERE/out/smoke-test.mp4"; rm -f "$OUT"
  ( cd "$PKG" && node start-here/export.mjs 10-outro-card --seconds 2 --scale 0.5 --out "$OUT" ) || { bad "export failed"; exit 1; }
  W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$OUT")
  H=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$OUT")
  D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
  A=$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$OUT")
  PEAK=$(ffmpeg -hide_banner -i "$OUT" -af astats -f null - 2>&1 | grep 'Peak level dB' | tail -1 | awk '{print $NF}')
  echo "  size ${W}×${H}, ${D} s, audio ${A:-none}, peak ${PEAK} dB"
  PASS=1
  [ "$W" = 540 ] && [ "$H" = 960 ] || { bad "expected 540×960"; PASS=0; }
  awk -v d="$D" 'BEGIN{exit !(d>1.9 && d<2.1)}' || { bad "expected about 2 seconds"; PASS=0; }
  [ "$A" = aac ] || { bad "expected an AAC sound track"; PASS=0; }
  case "$PEAK" in -inf|"") bad "the sound track is silent"; PASS=0 ;; esac
  ( cd "$PKG" && node start-here/export.mjs 10-outro-card --still 1.5 --scale 0.5 --out "$HERE/out/smoke-test.png" >/dev/null ) && ok "still frame: start-here/out/smoke-test.png (look at it)"
  [ $PASS = 1 ] && { ok "smoke test passed: start-here/out/smoke-test.mp4"; exit 0; } || exit 1
fi

echo; echo "Ready. Next: bash start-here/setup.sh --test"
