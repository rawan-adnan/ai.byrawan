#!/usr/bin/env bash
# Extra tools of the motion package. None is needed to export templates; each adds one job (see tools/README.md).
#
#   bash tools/install.sh --check                 what is installed, install nothing
#   bash tools/install.sh rembg earshot           list what would download, ask once, then install those
#   bash tools/install.sh all                     the same for every tool
#   bash tools/install.sh --yes whisperx          install without asking (only after the person said yes to the list)
#
# Tools: rembg (cut out a person), whisperx (word timings for captions), earshot (new sounds from words),
#        ffmpeg-skill (Claude edits filmed video), anidoodle (hand-drawn art and drawing films, a Claude Code plugin),
#        ace-step (music from a description, big).
# Every version is pinned to the one checked on 2026-12-18. Python tools go in their own venv under tools/,
# so they never fight over packages. Nothing here installs system programs: it prints the command instead.
set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
YES=0; CHECK=0; WANT=()
for a in "$@"; do
  case "$a" in
    --yes|-y) YES=1 ;; --check) CHECK=1 ;; -h|--help) sed -n '2,14p' "$0"; exit 0 ;;
    all) WANT=(rembg whisperx earshot ffmpeg-skill anidoodle ace-step) ;;
    rembg|whisperx|earshot|ffmpeg-skill|anidoodle|ace-step) WANT+=("$a") ;;
    *) echo "unknown: $a (tools: rembg whisperx earshot ffmpeg-skill anidoodle ace-step, or all)"; exit 1 ;;
  esac
done

EARSHOT_SHA=7a7f7c5c70d4a763a1eca4b3666af7c77e313f97
ACE_SHA=2e59c9d00d62c86ddb3d3b779203a20663f001f7
ANIDOODLE_SHA=4c782c89199ed27ab6394b9b1a744eb61e9fc159
have() { command -v "$1" >/dev/null 2>&1; }
ok()  { printf '  \033[32m✓\033[0m %s\n' "$*"; }
no()  { printf '  \033[31m✗\033[0m %s\n' "$*"; }
PY=""; for p in python3.12 python3.11 python3; do have "$p" && "$p" -c 'import sys; exit(0 if (3,10)<=sys.version_info[:2]<(3,14) else 1)' 2>/dev/null && { PY="$p"; break; }; done

state() {
  case "$1" in
    rembg)    [ -x "$HERE/.venv-rembg/bin/rembg" ] ;;
    whisperx) [ -x "$HERE/.venv-whisperx/bin/python" ] && "$HERE/.venv-whisperx/bin/python" -c 'import whisperx' 2>/dev/null ;;
    earshot)  [ -x "$HERE/.venv-earshot/bin/earshot" ] ;;
    ffmpeg-skill) [ -d "$HOME/.claude/skills/ffmpeg-skill" ] || [ -d "$HOME/.claude/skills/ffmpeg" ] ;;
    anidoodle) have claude && claude plugin list 2>/dev/null | grep -q anidoodle ;;
    ace-step) [ -d "$HERE/ace-step/.venv" ] ;;
  esac
}
size() {
  case "$1" in
    rembg)    echo "rembg 2.0.93 + onnxruntime (~250 MB). First cut downloads the BiRefNet portrait model (~1 GB, from rembg's GitHub releases)" ;;
    whisperx) echo "whisperx 3.8.6 + PyTorch (~1–3 GB, more with an NVIDIA card). First run downloads Whisper small (~0.5 GB) and the Arabic alignment model (~1.2 GB) from Hugging Face" ;;
    earshot)  echo "earshot (GitHub commit ${EARSHOT_SHA:0:7}) + numpy, scipy, numba (~150 MB). No models: sounds are made in code" ;;
    ffmpeg-skill) echo "ffmpeg-skill 4.40.26 from npm (a few MB), installed as a Claude Code skill in ~/.claude. Needs ffmpeg (already needed by the package)" ;;
    anidoodle) echo "anidoodle (GitHub commit ${ANIDOODLE_SHA:0:7}) as a Claude Code plugin (~10 MB). Its optional sound pack is separate and not installed" ;;
    ace-step) echo "ACE-Step 1.5 (GitHub commit ${ACE_SHA:0:7}) with uv (~5 GB of packages). First run downloads its models (~5–10 GB). Wants an NVIDIA card or an Apple Silicon Mac; slow on CPU" ;;
  esac
}

echo "Motion package extra tools: $HERE"
for t in rembg whisperx earshot ffmpeg-skill anidoodle ace-step; do if state "$t"; then ok "$t"; else no "$t  (not installed)"; fi; done
[ $CHECK = 1 ] && exit 0
[ ${#WANT[@]} = 0 ] && { echo; echo "Name the tools to install, or all. See tools/README.md for what each does."; exit 0; }

echo; echo "System programs:"
need_py=0; for t in "${WANT[@]}"; do case "$t" in rembg|whisperx|earshot) need_py=1 ;; esac; done
[ $need_py = 1 ] && { if [ -n "$PY" ]; then ok "$($PY --version)"; else no "Python 3.10–3.13 is missing: install it first (macOS: brew install python@3.12)"; exit 1; fi; }
have ffmpeg && ok "ffmpeg" || { no "ffmpeg is missing (macOS: brew install ffmpeg)"; exit 1; }
for t in "${WANT[@]}"; do
  case "$t" in
    earshot|anidoodle|ace-step) have git || { no "git is missing (macOS: xcode-select --install)"; exit 1; } ;;
  esac
  case "$t" in
    ffmpeg-skill) have npx || { no "Node.js (npx) is missing"; exit 1; } ;;
    anidoodle) have claude || { no "the claude command (Claude Code) is missing: in Claude Code type /plugin marketplace add alexgreensh/anidoodle then /plugin install anidoodle@alexgreensh-anidoodle"; exit 1; } ;;
    ace-step) have uv || { no "uv is missing: macOS brew install uv, or see https://docs.astral.sh/uv/"; exit 1; } ;;
  esac
done

# Rule zero of this package: one message, everything that will download, one yes, then one download at a time.
echo; echo "This will download, one after the other:"
for t in "${WANT[@]}"; do state "$t" && continue; echo "  - $t: $(size "$t")"; done
if [ $YES = 0 ]; then
  printf "Install these? [y/N] "; read -r r; case "$r" in y|Y|yes|نعم|اي|إي) ;; *) echo "Nothing installed."; exit 0 ;; esac
fi

venv() { [ -x "$HERE/.venv-$1/bin/python" ] || "$PY" -m venv "$HERE/.venv-$1"; "$HERE/.venv-$1/bin/python" -m pip install -q --upgrade pip; }
for t in "${WANT[@]}"; do
  state "$t" && { ok "$t already installed"; continue; }
  echo; echo "== $t"
  case "$t" in
    rembg)    venv rembg && "$HERE/.venv-rembg/bin/pip" install -q "rembg[cpu,cli]==2.0.93" ;;
    whisperx) venv whisperx && "$HERE/.venv-whisperx/bin/pip" install -q "whisperx==3.8.6" ;;
    earshot)  venv earshot && "$HERE/.venv-earshot/bin/pip" install -q "earshot @ git+https://github.com/Leonxlnx/earshot@$EARSHOT_SHA" ;;
    ffmpeg-skill) npx -y ffmpeg-skill@4.40.26 && npx -y ffmpeg-skill@4.40.26 doctor ;;
    anidoodle) claude plugin marketplace add alexgreensh/anidoodle && claude plugin install anidoodle@alexgreensh-anidoodle ;;
    ace-step) [ -d "$HERE/ace-step/.git" ] || git clone -q https://github.com/ACE-Music/ACE-Step-1.5 "$HERE/ace-step"
              git -C "$HERE/ace-step" fetch -q --depth 1 origin "$ACE_SHA" 2>/dev/null; git -C "$HERE/ace-step" checkout -q "$ACE_SHA" && (cd "$HERE/ace-step" && uv sync) ;;
  esac
  if state "$t"; then ok "$t ready"; else no "$t did not finish: read the lines above"; fi
done
echo; echo "How to use each one: tools/README.md"
