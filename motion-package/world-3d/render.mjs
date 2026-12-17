#!/usr/bin/env node
/* Render the world to a vertical MP4 (1080×1920, 30 fps) or one PNG, without a browser.
 *
 *   node world-3d/render.mjs                         → world-3d/out/claude-world.mp4
 *   node world-3d/render.mjs --still 7.5             → world-3d/out/claude-world-7.5s.png
 *   node world-3d/render.mjs --out ~/Desktop/reel.mp4 --scale 0.5
 *
 * It draws the same world.js the page draws, on @napi-rs/canvas (Skia, MIT, prebuilt, no browser), and
 * hands the frames to ffmpeg. Needs once: `npm install --prefix world-3d @napi-rs/canvas` and ffmpeg.
 * Run it from the motion-package folder. The video has no sound yet (see README).
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2), opt = {};
for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;

let canvasLib;
try { canvasLib = createRequire(path.join(HERE, 'render.mjs'))('@napi-rs/canvas'); }
catch (e) { console.error('Missing @napi-rs/canvas. Run once: npm install --prefix world-3d @napi-rs/canvas'); process.exit(2); }
const { createCanvas, GlobalFonts } = canvasLib;
const FONTS = path.join(HERE, '..', 'identity', 'fonts', 'beiruti');
GlobalFonts.registerFromPath(path.join(FONTS, 'beiruti-arabic-wght-normal.woff2'), 'Beiruti');
GlobalFonts.registerFromPath(path.join(FONTS, 'beiruti-latin-wght-normal.woff2'), 'Beiruti');
const { WORLD } = await import('./world.js');

const SCALE = +(opt.scale || 1), FPS = +(opt.fps || WORLD.fps);
const w = Math.round(WORLD.width * SCALE / 2) * 2, h = Math.round(WORLD.height * SCALE / 2) * 2;
const canvas = createCanvas(w, h), ctx = canvas.getContext('2d');
const frame = t => { ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); WORLD.draw(ctx, t); };
const OUTDIR = path.join(HERE, 'out');

if (opt.still != null) {
  const t = +opt.still, out = path.resolve(opt.out || path.join(OUTDIR, `claude-world-${t}s.png`));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  frame(t); fs.writeFileSync(out, canvas.toBuffer('image/png'));
  console.log('✓ ' + out); process.exit(0);
}

const out = path.resolve(opt.out || path.join(OUTDIR, 'claude-world.mp4'));
fs.mkdirSync(path.dirname(out), { recursive: true });
const N = Math.round(WORLD.duration * FPS);
console.log(`${WORLD.name}: ${WORLD.duration} s, ${N} frames at ${FPS} fps, ${w}×${h}`);
const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', String(FPS), '-i', '-',
  '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-map', '0:v', '-map', '1:a', '-shortest',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out],
  { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise((res, rej) => { ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg exited ' + c))); ff.on('error', rej); });
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  frame(i / FPS);
  const buf = Buffer.from(ctx.getImageData(0, 0, w, h).data.buffer);
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % FPS === 0) process.stdout.write(`\r  frame ${i + 1}/${N}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
ff.stdin.end(); await done;
console.log(`\r  ${N} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s            \n✓ ${out}\n  silent track for now (no sound plan yet)`);
