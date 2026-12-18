#!/usr/bin/env node
/* Export a template from templates-v2 to an MP4 with its sounds, or to one still frame.
 *
 *   node start-here/export.mjs --list
 *   node start-here/export.mjs 10-outro-card                      → start-here/out/10-outro-card.mp4
 *   node start-here/export.mjs 01-hook-type --out my-reel.mp4
 *   node start-here/export.mjs 08-top-5 --seconds 3 --scale 0.5   → a short, small test
 *   node start-here/export.mjs 01-hook-type --still 2.4            → one PNG at second 2.4 (to check RTL and margins)
 *   node start-here/export.mjs --serve                              → open the dashboard and templates in your browser
 *   options: --from S  --fps 30  --no-sound  --keep-frames
 *
 * How it works: it serves the package folder on 127.0.0.1, opens the template with ?render in headless
 * Chromium (Playwright), moves the template's own clock frame by frame (the hf-seek event every library
 * listens to), screenshots the 1080×1920 stage, and hands the frames to ffmpeg. The sounds come from the
 * template's own plan (the same one it plays in the browser) and are mixed with ffmpeg (lib/sound.mjs).
 * Nothing in the package is changed. Needs: Node 18+, ffmpeg, and `bash start-here/setup.sh` once.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { patchRuntime, mixPlan, run } from './lib/sound.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const TPL = path.join(PKG, 'templates-v2');

/* ── arguments ─────────────────────────────────────────────────────────── */
const argv = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (!a.startsWith('--')) { pos.push(a); continue; }
  const k = a.slice(2);
  if (['list', 'no-sound', 'keep-frames', 'help', 'serve'].includes(k)) opt[k] = true; else opt[k] = argv[++i];
}
const templates = () => fs.readdirSync(TPL).filter(d => /^\d\d-/.test(d) && fs.existsSync(path.join(TPL, d, 'index.html'))).sort();
if (opt.help || (!pos.length && !opt.list && !opt.serve)) {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 12).map(l => l.replace(/^ \*\/? ?/, '')).join('\n'));
  process.exit(pos.length || opt.help ? 0 : 1);
}
if (opt.list) {
  for (const d of templates()) {
    const m = fs.readFileSync(path.join(TPL, d, 'data.js'), 'utf8');
    const name = (m.match(/name:\s*'([^']+)'/) || [])[1] || '', dur = (m.match(/duration:\s*([\d.]+)/) || [])[1] || '?';
    console.log(`${d.padEnd(22)} ${dur.padStart(5)} s   ${name}`);
  }
  process.exit(0);
}
/* ── a tiny static server for the package folder ───────────────────────── */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8' };
const server = http.createServer((req, res) => {
  let p;
  try { p = path.normalize(path.join(PKG, decodeURIComponent(new URL(req.url, 'http://x').pathname))); } catch (e) { res.writeHead(400).end(); return; }
  if (!p.startsWith(PKG)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) { res.writeHead(404).end(); return; }
  let body = fs.readFileSync(p);
  /* export time only: open a read-only door to the template's sound plan (see lib/sound.mjs) */
  if (p === path.join(TPL, 'runtime.js')) { const s = patchRuntime(body.toString()); if (s) body = Buffer.from(s); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(body);
});
await new Promise(r => server.listen(+(opt.port || 0), '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

if (opt.serve) {
  const port = server.address().port;
  console.log(`Serving the motion package (Ctrl+C to stop):\n  dashboard   ${BASE}/dashboard.html\n  templates   ${BASE}/templates-v2/\n  one template ${BASE}/templates-v2/01-hook-type/`);
  await new Promise(() => {});
}
let id = pos[0];
const match = templates().find(d => d === id || d.startsWith(id + '-') || d.endsWith('-' + id) || d.slice(0, 2) === String(id).padStart(2, '0'));
if (!match) { console.error(`No template "${id}". Run with --list to see them.`); process.exit(1); }
id = match;
const FPS = +(opt.fps || 30), SCALE = +(opt.scale || 1), FROM = +(opt.from || 0);
const STILL = opt.still != null ? +opt.still : null;
const OUTDIR = path.join(HERE, 'out');
const OUT = path.resolve(opt.out || path.join(OUTDIR, STILL != null ? `${id}-${STILL}s.png` : `${id}.mp4`));
fs.mkdirSync(path.dirname(OUT), { recursive: true });

/* ── Playwright, from start-here/node_modules (setup.sh installs it) ───── */
let chromium;
try { ({ chromium } = createRequire(path.join(HERE, 'package.json'))('playwright')); }
catch (e) { console.error('Playwright is not installed here. Run: bash start-here/setup.sh'); process.exit(2); }

const launch = { headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--font-render-hinting=none',
  /* WebGL on the CPU, so the live backgrounds (shaders/) render the same on any machine, with or without a graphics card */
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] };
if (process.env.CHROME_PATH) launch.executablePath = process.env.CHROME_PATH;
let browser;
try { browser = await chromium.launch(launch); }
catch (e) {
  console.error('Chromium did not start. Run: bash start-here/setup.sh  (or set CHROME_PATH to a Chrome/Chromium you have).\n' + e.message.split('\n')[0]);
  server.close(); process.exit(2);
}
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: SCALE });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('requestfailed', r => errors.push('failed to load ' + r.url().replace(BASE, '')));
page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url().replace(BASE, '')}`); });

const url = `${BASE}/templates-v2/${encodeURIComponent(id)}/index.html?render`;
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => window.TV2 && window.TV2.ready, null, { timeout: 30000 });
await page.evaluate(() => window.TV2.ready);
await page.evaluate(() => document.fonts && document.fonts.ready);
const info = await page.evaluate(() => ({ duration: (window.TEMPLATE || {}).duration || 10, name: (window.TEMPLATE || {}).name || '' }));

/* move every clock to second t: the template's own (hf-seek), plus any SMIL SVG, then wait two frames */
const seek = t => page.evaluate(t => new Promise(r => {
  window.TV2.seek(t);
  document.querySelectorAll('svg').forEach(s => { try { if (s.pauseAnimations) { s.pauseAnimations(); s.setCurrentTime(t); } } catch (e) {} });
  requestAnimationFrame(() => requestAnimationFrame(r));
}), t);
const stage = await page.$('#stage');
const shot = type => stage.screenshot({ type, ...(type === 'jpeg' ? { quality: 95 } : {}), animations: 'allow' });

const done = async code => { await browser.close(); server.close(); process.exit(code); };

if (STILL != null) {
  await seek(STILL);
  fs.writeFileSync(OUT, await shot('png'));
  report({ still: true });
  await done(errors.length ? 3 : 0);
}

const total = Math.max(0, info.duration - FROM), SECS = Math.min(total, opt.seconds != null ? +opt.seconds : total);
const N = Math.max(1, Math.round(SECS * FPS));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tv2-export-'));
const silent = path.join(tmp, 'video.mp4'), wav = path.join(tmp, 'sound.wav');
console.log(`${id} (${info.name}): ${SECS.toFixed(2)} s, ${N} frames at ${FPS} fps, ${Math.round(1080 * SCALE)}×${Math.round(1920 * SCALE)}`);

/* frames → ffmpeg (h264, yuv420p, phone friendly) */
const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const ffDone = new Promise((res, rej) => { ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg (video) exited ' + c))); ff.on('error', rej); });
const keep = opt['keep-frames'] ? path.join(OUTDIR, id + '-frames') : null;
if (keep) fs.mkdirSync(keep, { recursive: true });
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  await seek(FROM + i / FPS);
  const img = await shot('jpeg');
  if (keep) fs.writeFileSync(path.join(keep, String(i).padStart(4, '0') + '.jpg'), img);
  if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % FPS === 0) process.stdout.write(`\r  frame ${i + 1}/${N}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
ff.stdin.end(); await ffDone;
process.stdout.write(`\r  ${N} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s            \n`);

/* sounds: the template's own plan, mixed over silence exactly as long as the video */
let mixed = 0, planNote = '';
if (!opt['no-sound']) {
  /* cues that describe themselves ({ desc: 'زر عم ينضغط' }) take their sound from hear/ (SoundPick), which the page
     only loads when it plays; load it here too, in the same order runtime.js does */
  await page.evaluate(async () => {
    if (window.SoundPick || !(window.TV2.cues || []).some(c => c.desc)) return;
    for (const f of ['labels.js', 'measures.js', 'results.js', 'pick.js'])
      await new Promise(r => { const s = document.createElement('script'); s.src = new URL('../../hear/' + f, location.href).href; s.onload = s.onerror = r; document.head.append(s); });
  });
  const got = await page.evaluate(() => window.TV2._plan ? { plan: window.TV2._plan(), lib: (window.SOUND_RULES || {}).lib || {} } : null);
  if (!got) planNote = 'runtime.js changed shape, so its sound plan could not be read: exported without sound';
  else mixed = await mixPlan({ plan: got.plan, lib: got.lib, pkg: PKG, out: wav, from: FROM, seconds: N / FPS });
}
/* a reel template may carry the buyer's own voice (REEL.voice in data.js): lay it over the sounds, at full level */
const voice = await page.evaluate(() => (window.REEL || {}).voice || '');
let voiced = '';
if (voice && !opt['no-sound']) {
  const vf = path.join(TPL, id, voice);
  if (!fs.existsSync(vf)) errors.push('voice file not found: ' + voice);
  else {
    const base = planNote ? null : wav, both = path.join(tmp, 'voiced.wav');
    const ins = base ? ['-i', base] : ['-f', 'lavfi', '-t', String(N / FPS), '-i', 'anullsrc=r=48000:cl=stereo'];
    await run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...ins, '-ss', String(FROM), '-i', vf,
      '-filter_complex', `[1:a]aresample=48000,aformat=channel_layouts=stereo,apad[v];[0:a][v]amix=inputs=2:duration=first:normalize=0[a]`,
      '-map', '[a]', '-t', String(N / FPS), both]);
    fs.renameSync(both, wav); voiced = voice; planNote = '';
  }
}
if (opt['no-sound'] || (planNote && !voiced)) {
  await run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', silent, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
    '-shortest', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', OUT]);
} else {
  await run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', silent, '-i', wav,
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT]);
}
fs.rmSync(tmp, { recursive: true, force: true });
report({ mixed, planNote, voiced });
await done(errors.length ? 3 : 0);

function report({ still, mixed, planNote, voiced }) {
  console.log(`\n✓ ${path.relative(process.cwd(), OUT) || OUT}`);
  if (!still) console.log(`  sounds mixed: ${mixed}${planNote ? '  (' + planNote + ')' : ''}${voiced ? '  + voice ' + voiced : ''}`);
  if (errors.length) { console.log(`\n⚠ the page reported ${errors.length} problem(s):`); [...new Set(errors)].slice(0, 12).forEach(e => console.log('  - ' + e)); }
  else console.log('  page: no load or script errors');
  if (!still) console.log('  check it: ffprobe the file, and look at a few frames (e.g. --still 1.5) before calling it done.');
}
