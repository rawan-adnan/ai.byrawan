/* The sound side of an export: read the template's own sound plan, then mix it with ffmpeg.
 * The plan is the same one the template plays in the browser (runtime.js, buildPlan):
 * when each sound starts, how long it lasts, where in the file it starts, its speed, whether it loops,
 * and its level. The template's rules live there, not here; this file only turns the plan into a WAV.
 */
import { spawn } from 'node:child_process';
import path from 'node:path';

const NEEDLE = 'root.TV2 = { boot,';
/* runtime.js keeps its plan private. At export time only (the file on disk is not changed)
   we add one read-only door to it, so the video gets exactly the sounds the page plays. */
export function patchRuntime(src) {
  if (!src.includes(NEEDLE)) return null;
  return src.replace(NEEDLE, 'root.TV2 = { _plan: () => { buildPlan(); return plan.map(o => ({ ...o })); }, boot,');
}

/* a small seeded random, so each repeat differs a little (±3% pitch, ±1.5 dB) the same way every export */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function run(cmd, args, opts = {}) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], ...opts });
    let out = '', err = '';
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d);
    p.on('error', rej);
    p.on('close', code => code === 0 ? res({ out, err }) : rej(new Error(`${cmd} exited ${code}\n${err.slice(-1500)}`)));
  });
}

/* plan: [{ at, len, off, rate, loop, end, id, vol }] in seconds; lib: SOUND_RULES.lib; returns events mixed */
export async function mixPlan({ plan, lib, pkg, out, from = 0, seconds, seed = 7 }) {
  const R = 48000, rand = rng(seed), fil = [], labels = ['[0:a]'];
  /* input 0 is silence exactly as long as the video; every sound is laid over it */
  const args = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-t', String(seconds), '-i', `anullsrc=r=${R}:cl=stereo`];
  const evs = plan.filter(o => lib[o.id] && o.at + o.len > from && o.at < from + seconds);
  evs.forEach((o, k) => {
    args.push('-i', path.join(pkg, lib[o.id].src));
    const rate = o.rate * (1 + (rand() - .5) * .06);                 // ±3% pitch, like the page
    const vol = o.vol * Math.pow(10, (rand() - .5) * 3 / 20);        // ±1.5 dB
    const fade = Math.min(.08, o.len / 3), at = o.at - from;
    const f = [`aformat=sample_fmts=fltp:channel_layouts=stereo`];
    if (o.loop) {
      const act = Math.max(.05, o.end - o.off);
      f.push(`atrim=start=${o.off}:end=${o.off + act}`, 'asetpts=PTS-STARTPTS', `aresample=${R}`,
             `aloop=loop=-1:size=${Math.round(act * R)}`, `atrim=duration=${o.len + .02}`);
    } else {
      f.push(`atrim=start=${o.off}:duration=${(o.len + .02) * rate}`, 'asetpts=PTS-STARTPTS', `aresample=${R}`);
    }
    if (Math.abs(rate - 1) > 1e-4) f.push(`asetrate=${Math.round(R * rate)}`, `aresample=${R}`);
    f.push(`volume=${vol.toFixed(4)}`, `afade=t=out:st=${Math.max(0, o.len - fade).toFixed(3)}:d=${fade.toFixed(3)}`);
    if (at < 0) f.push(`atrim=start=${-at}`, 'asetpts=PTS-STARTPTS');
    else f.push(`adelay=${Math.round(at * 1000)}:all=1`);
    fil.push(`[${k + 1}:a]${f.join(',')}[a${k}]`); labels.push(`[a${k}]`);
  });
  if (!evs.length) {
    await run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', `anullsrc=r=${R}:cl=stereo`, '-t', String(seconds), out]);
    return 0;
  }
  fil.push(`${labels.join('')}amix=inputs=${labels.length}:duration=first:normalize=0:dropout_transition=0,alimiter=limit=0.89[mix]`);
  args.push('-filter_complex', fil.join(';'), '-map', '[mix]', '-t', String(seconds), '-ar', String(R), out);
  await run('ffmpeg', args);
  return evs.length;
}
