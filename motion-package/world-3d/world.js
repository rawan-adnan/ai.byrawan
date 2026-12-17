/* عالم كلود — a small 3D toy world that shows how Claude works on the package.
 *
 * One idea: Claude splits the work into tasks, a little worker takes each task to its station,
 * they all work at the same time, bring the results back into one box, and Rawan approves it.
 *
 * No libraries: a tiny flat-shaded 3D renderer on a 2D canvas (orthographic camera, painter's order,
 * toon outline). The same file draws in the browser (index.html) and in Node (render.mjs), so the page
 * and the video are the same pixels. Everything is a function of time t (seconds), so any frame can be
 * drawn on its own: WORLD.draw(ctx, t).
 *
 *   import { WORLD } from './world.js';   WORLD.draw(ctx, 4.2);   // ctx of a 1080×1920 canvas
 */

/* ── look: the rawan palette (identity.json) + the characters' purple and mint ── */
const C = {
  bg: '#e7e2fa', bg2: '#d9d1f7', ink: '#171720', paper: '#fcfbf8', soft: '#cfc6f5', accent: '#776bb5',
  purple: '#8b7be0', mint: '#a8dcc0', mintDeep: '#6fbf98', skin: '#fde3d3', grass: '#dcefe4',
  side: '#b9aef0', under: '#8b7be0', claude: '#d97757', dark: '#2a2a3c',
};
const FONT = 'Beiruti';
const W = 1080, H = 1920, DURATION = 15;

/* ── stations: the real workstreams of the package ───────────────────────── */
const STATIONS = [
  { id: 'sounds', label: 'الأصوات', color: C.mint },
  { id: 'templates', label: 'القوالب', color: C.purple },
  { id: 'backgrounds', label: 'الخلفيات', color: C.mint },
  { id: 'characters', label: 'الشخصيات', color: C.purple },
  { id: 'dashboard', label: 'الداشبورد', color: C.mint },
  { id: 'plan', label: 'خطة الإنستغرام', color: C.purple },
];
const R_ISLAND = 7.3, R_STATION = 4.75, R_RING = 2.2, R_DROP = 1.5;
const YAW0 = 0.34;                                           // props face the viewer at the middle of the camera turn
const PROP_YAW = Math.atan2(-Math.sin(YAW0), -Math.cos(YAW0));
const CAM_DIR = [-Math.sin(YAW0), -Math.cos(YAW0)];         // ground direction toward the viewer
const PROP_RIGHT = [Math.cos(PROP_YAW), -Math.sin(PROP_YAW)];
/* where a worker stands at its station: beside the prop, on the side nearer the island centre */
function workSpot(i) {
  const a = angleOf(i), cx = Math.cos(a) * R_STATION, cz = Math.sin(a) * R_STATION;
  const opts = [1, -1].map(sg => [cx + PROP_RIGHT[0] * sg * 1.05 + CAM_DIR[0] * 0.45, cz + PROP_RIGHT[1] * sg * 1.05 + CAM_DIR[1] * 0.45]);
  opts.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
  return { pos: opts[0], prop: [cx, cz] };
}
const COORD_ANGLE = -1.91;                                   // Claude stands at the front of the box (towards the camera)
const angleOf = i => COORD_ANGLE + Math.PI / 6 + i * Math.PI / 3;   // stations sit around, Claude between two of them
const CLAUDE_R = 1.45, CLAUDE_POS = [Math.cos(COORD_ANGLE) * CLAUDE_R, Math.sin(COORD_ANGLE) * CLAUDE_R];
const faceCam = cam => Math.atan2(-cam.cy, -cam.sy);          // the angle that looks at the viewer

/* ── captions (Rawan speaking) ───────────────────────────────────────────── */
const CAPTIONS = [
  { from: 0.3, to: 1.7, text: 'كيف بيشتغل كلود؟', sub: 'عالباكج تبعي' },
  { from: 1.7, to: 3.1, text: 'بيقسّم الشغل لمهام' },
  { from: 3.1, to: 6.1, text: 'كل مهمة إلها حدا' },
  { from: 6.1, to: 9.4, text: 'كلن بيشتغلوا بنفس الوقت' },
  { from: 9.4, to: 12.3, text: 'وبيرجعوا بالنتيجة' },
  { from: 12.3, to: 15.0, text: 'وأنا بوافق', check: true },
];

/* ── easing ──────────────────────────────────────────────────────────────── */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeInOut = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeOutBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;

/* ── colour ──────────────────────────────────────────────────────────────── */
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function shade(hex, k) {
  const [r, g, b] = hexRgb(hex);
  const f = v => Math.round(clamp(v * k, 0, 255));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

/* ── 3×4 matrices ────────────────────────────────────────────────────────── */
const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const T = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
const S = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0];
const RY = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; };
const RX = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; };
const RZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; };
function mul(A, B) {
  const r = new Array(12);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) r[i * 4 + j] = A[i * 4] * B[j] + A[i * 4 + 1] * B[4 + j] + A[i * 4 + 2] * B[8 + j];
    r[i * 4 + 3] = A[i * 4] * B[3] + A[i * 4 + 1] * B[7] + A[i * 4 + 2] * B[11] + A[i * 4 + 3];
  }
  return r;
}
const M = (...ms) => ms.reduce((a, b) => mul(a, b), I());
const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];

/* ── meshes (unit-ish, convex, any winding: normals are fixed outward per face) ── */
const cache = new Map();
function mesh(key, make) { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); }
const box = () => mesh('box', () => ({
  v: [[-.5, 0, -.5], [.5, 0, -.5], [.5, 0, .5], [-.5, 0, .5], [-.5, 1, -.5], [.5, 1, -.5], [.5, 1, .5], [-.5, 1, .5]],
  f: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]],
}));
/* cylinder / cone / frustum from y=0 to y=1, radius rb at the bottom and rt at the top */
const cyl = (n = 10, rb = 1, rt = 1) => mesh(`cyl${n}-${rb}-${rt}`, () => {
  const v = [], f = [], top = [], bot = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; v.push([Math.cos(a) * rb, 0, Math.sin(a) * rb]); bot.push(i); }
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; v.push([Math.cos(a) * rt, 1, Math.sin(a) * rt]); top.push(n + i); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(rt > 0.001 ? [i, j, n + j, n + i] : [i, j, n + i]); }
  f.push(bot); if (rt > 0.001) f.push(top);
  return { v, f };
});
const sphere = (seg = 9, rings = 6) => mesh(`sph${seg}-${rings}`, () => {
  const v = [[0, 1, 0]], f = [];
  for (let r = 1; r < rings; r++) {
    const p = r / rings * Math.PI;
    for (let s = 0; s < seg; s++) { const a = s / seg * Math.PI * 2; v.push([Math.sin(p) * Math.cos(a), Math.cos(p), Math.sin(p) * Math.sin(a)]); }
  }
  v.push([0, -1, 0]);
  const idx = (r, s) => 1 + (r - 1) * seg + (s % seg), last = v.length - 1;
  for (let s = 0; s < seg; s++) f.push([0, idx(1, s), idx(1, s + 1)]);
  for (let r = 1; r < rings - 1; r++) for (let s = 0; s < seg; s++) f.push([idx(r, s), idx(r, s + 1), idx(r + 1, s + 1), idx(r + 1, s)]);
  for (let s = 0; s < seg; s++) f.push([last, idx(rings - 1, s + 1), idx(rings - 1, s)]);
  return { v, f };
});

/* ── camera ──────────────────────────────────────────────────────────────── */
const LIGHT = (() => { const l = [-0.45, 1, 0.55], n = Math.hypot(...l); return l.map(x => x / n); })();
function camera(t) {
  const yaw = 0.18 + 0.32 * easeInOut(prog(t, 0, DURATION));   // a slow quarter-turn around the island
  const pitch = 0.66;
  const intro = easeOut(prog(t, 0, 1.6));
  return {
    yaw, pitch, cy: Math.cos(yaw), sy: Math.sin(yaw), cp: Math.cos(pitch), sp: Math.sin(pitch),
    scale: lerp(56, 64, intro) + 3 * prog(t, 11.5, DURATION), ox: W / 2, oy: 1010 + lerp(40, 0, intro),
  };
}
function view(cam, p) {
  const x1 = p[0] * cam.cy - p[2] * cam.sy, z1 = p[0] * cam.sy + p[2] * cam.cy;
  return { x: cam.ox + x1 * cam.scale, y: cam.oy - (p[1] * cam.cp + z1 * cam.sp) * cam.scale, d: -p[1] * cam.sp + z1 * cam.cp };
}

/* ── scene objects ───────────────────────────────────────────────────────── */
/* obj: { mesh, m, color, line?, layer?, after?(ctx,cam) } — layer 0 = island, 1 = ground decals, 2 = everything else */
function prepare(cam, o) {
  const wv = o.mesh.v.map(p => apply(o.m, p));
  const c = wv.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0]).map(x => x / wv.length);
  const pv = wv.map(p => view(cam, p));
  const fwd = [cam.sy * cam.cp, -cam.sp, cam.cy * cam.cp];   // camera forward in world
  const faces = [];
  for (const f of o.mesh.f) {
    const a = wv[f[0]], b = wv[f[1]], d = wv[f[2]];
    let n = [(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])];
    const len = Math.hypot(...n) || 1; n = n.map(x => x / len);
    const fc = f.reduce((s, i) => [s[0] + wv[i][0], s[1] + wv[i][1], s[2] + wv[i][2]], [0, 0, 0]).map(x => x / f.length);
    if ((fc[0] - c[0]) * n[0] + (fc[1] - c[1]) * n[1] + (fc[2] - c[2]) * n[2] < 0) n = n.map(x => -x);
    if (n[0] * fwd[0] + n[1] * fwd[1] + n[2] * fwd[2] >= -0.0001) continue;   // back face
    const lit = 0.66 + 0.42 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    faces.push({ pts: f.map(i => pv[i]), fill: shade(o.color, Math.min(lit, 1.08)), d: view(cam, fc).d });
  }
  faces.sort((p, q) => q.d - p.d);
  return { o, faces, d: view(cam, c).d + (o.bias || 0) };
}
function poly(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); }
function drawPrepared(ctx, cam, P) {
  const line = P.o.line !== false;
  ctx.lineJoin = 'round';
  if (line) {                                           // toon outline: thick ink strokes, then fills cover the inner half
    ctx.strokeStyle = C.ink; ctx.lineWidth = P.o.lineW || 5;
    for (const f of P.faces) { poly(ctx, f.pts); ctx.stroke(); }
  }
  ctx.lineWidth = 1.4;
  for (const f of P.faces) { poly(ctx, f.pts); ctx.fillStyle = f.fill; ctx.fill(); ctx.strokeStyle = f.fill; ctx.stroke(); }
  if (P.o.after) P.o.after(ctx, cam);
}

/* soft round shadow on the ground */
function shadow(ctx, cam, x, z, r, a = 0.13) {
  const pts = [];
  for (let i = 0; i < 18; i++) { const k = i / 18 * Math.PI * 2; pts.push(view(cam, [x + Math.cos(k) * r, 0.01, z + Math.sin(k) * r])); }
  poly(ctx, pts); ctx.fillStyle = `rgba(23,23,32,${a})`; ctx.fill();
}

/* ── a little worker ─────────────────────────────────────────────────────── */
/* pos [x,z], face angle (0 = +x), walk phase, bob, color, carry colour/scale, card (task) */
function worker(list, w) {
  const { x, z, face, walk = 0, hop = 0, color, s = 1, carry, carryK = 1, card, cardK = 1 } = w;
  const base = M(T(x, hop, z), RY(-face), S(s));
  const swing = Math.sin(walk) * 0.55 * (w.walking ? 1 : 0);
  const bob = w.walking ? Math.abs(Math.sin(walk)) * 0.06 : 0;
  // legs
  for (const side of [-1, 1]) {
    list.push({ mesh: box(), color: C.ink, line: false, m: mul(base, M(T(0, 0.34, side * 0.14), RZ(swing * side), T(0, -0.34, 0), S(0.13, 0.36, 0.13))) });
  }
  // body and arms
  list.push({ mesh: cyl(9, 0.36, 0.27), color, m: mul(base, M(T(0, 0.3 + bob, 0), S(1, 0.62, 1))) });
  // head with a face
  const headY = 1.16 + bob;
  list.push({
    mesh: sphere(10, 7), color: C.skin, m: mul(base, M(T(0, headY, 0), S(0.31))), lineW: 4.5,
    after: (ctx, cam) => face2d(ctx, cam, base, headY, 0.31, w.happy),
  });
  // hair bun, like the characters
  list.push({ mesh: sphere(8, 5), color: C.ink, line: false, m: mul(base, M(T(-0.08, headY + 0.3, 0), S(0.14))) });
  if (carry) {
    const k = carryK;
    list.push({ mesh: box(), color: carry, m: mul(base, M(T(0.05, headY + 0.42, 0), S(0.42 * k))), lineW: 4 });
  }
  if (card) {
    list.push({ mesh: box(), color: C.paper, m: mul(base, M(T(0, headY + 0.55 + Math.sin(walk * 0.5) * 0.04, 0), RY(0.4), S(0.46 * cardK, 0.32 * cardK, 0.05))), lineW: 4,
      after: (ctx, cam) => { /* a colour stripe on the task card */
        const p = view(cam, apply(base, [0, headY + 0.55 + 0.2 * cardK, 0])); ctx.fillStyle = card;
        ctx.beginPath(); ctx.arc(p.x, p.y + 2, 5 * cardK * cam.scale / 45, 0, Math.PI * 2); ctx.fill(); } });
  }
}
/* two dot eyes and a smile on the front of the head, only when it faces the camera */
function face2d(ctx, cam, base, headY, r, happy) {
  const c = apply(base, [0, headY, 0]), f = apply(base, [1, headY, 0]), sd = apply(base, [0, headY, 1]);
  const dir = [f[0] - c[0], f[1] - c[1], f[2] - c[2]], side = [sd[0] - c[0], sd[1] - c[1], sd[2] - c[2]];
  const fwd = [cam.sy * cam.cp, -cam.sp, cam.cy * cam.cp];
  const facing = -(dir[0] * fwd[0] + dir[1] * fwd[1] + dir[2] * fwd[2]) / (Math.hypot(...dir) || 1);
  if (facing < 0.12) return;
  const at = (u, v, w) => view(cam, [c[0] + dir[0] * u + side[0] * v, c[1] + w, c[2] + dir[2] * u + side[2] * v]);
  ctx.fillStyle = C.ink;
  for (const sgn of [-1, 1]) {
    const e = at(r * 0.9, sgn * r * 0.36, r * 0.12);
    ctx.beginPath();
    if (happy) { ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.arc(e.x, e.y + 2, 4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else { ctx.arc(e.x, e.y, 3.6, 0, Math.PI * 2); ctx.fill(); }
  }
  const m1 = at(r * 0.92, -r * 0.2, -r * 0.22), m2 = at(r * 0.92, r * 0.2, -r * 0.22), mm = at(r * 0.98, 0, -r * 0.36);
  ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.quadraticCurveTo(mm.x, mm.y, m2.x, m2.y);
  ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.lineCap = 'round'; ctx.stroke();
  ctx.fillStyle = 'rgba(240,140,130,0.45)';                       // blush
  for (const sgn of [-1, 1]) { const b = at(r * 0.85, sgn * r * 0.55, -r * 0.12); ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill(); }
}

/* ── each worker's day ───────────────────────────────────────────────────── */
const TL = i => {
  const k = i * 0.12;
  return { card: 1.75 + k * 1.4, out: 3.15 + k, arrive: 5.35 + k, back: 9.35 + k, drop: 11.25 + k, home: 12.25 + k };
};
function workerState(i, t, cam) {
  const st = STATIONS[i], a = angleOf(i), tl = TL(i);
  const ring = [Math.cos(a) * R_RING, Math.sin(a) * R_RING];
  const spot = workSpot(i), work = spot.pos;
  const drop = [Math.cos(a) * R_DROP, Math.sin(a) * R_DROP];
  const appear = easeOutBack(prog(t, 0.55 + i * 0.07, 1.05 + i * 0.07));
  let x = ring[0], z = ring[1], face = faceCam(cam), walking = false, hop = 0, carry = null, carryK = 1, card = null, cardK = 1, happy = false;
  // before leaving: look at the viewer, then turn to Claude when the card comes
  if (t >= tl.card - 0.3) face = Math.atan2(CLAUDE_POS[1] - ring[1], CLAUDE_POS[0] - ring[0]);
  if (t >= tl.card + 0.45) { card = st.color; cardK = easeOutBack(prog(t, tl.card + 0.45, tl.card + 0.7)); }
  if (t >= tl.out) {
    const k = easeInOut(prog(t, tl.out, tl.arrive));
    x = lerp(ring[0], work[0], k); z = lerp(ring[1], work[1], k); face = a; walking = t < tl.arrive;
  }
  if (t >= tl.arrive) {
    card = t < tl.arrive + 0.25 ? st.color : null; cardK = 1 - prog(t, tl.arrive, tl.arrive + 0.25);
    face = Math.atan2(spot.prop[1] - work[1], spot.prop[0] - work[0]);
    hop = t < tl.back - 0.2 ? Math.max(0, Math.sin((t - tl.arrive) * 9 + i)) * 0.12 : 0;    // busy little hops
  }
  if (t >= tl.back) {
    const k = easeInOut(prog(t, tl.back, tl.drop));
    x = lerp(work[0], drop[0], k); z = lerp(work[1], drop[1], k); face = a + Math.PI; walking = t < tl.drop; hop = 0;
    carry = st.color; carryK = easeOutBack(prog(t, tl.back - 0.25, tl.back + 0.05));
  }
  if (t >= tl.drop) {
    carry = null;
    const k = easeInOut(prog(t, tl.drop + 0.35, tl.home));
    x = lerp(drop[0], ring[0], k); z = lerp(drop[1], ring[1], k); walking = t > tl.drop + 0.35 && t < tl.home;
    face = t < tl.home ? a : faceCam(cam);
  }
  if (t >= 13.05) { happy = true; hop = Math.max(0, Math.sin((t - 13.05 - i * 0.06) * 8)) * 0.35 * (1 - prog(t, 14.2, 14.9)); face = faceCam(cam); }
  return { x, z, face, walking, walk: t * 11 + i, hop, color: st.color, s: appear * 0.95, carry, carryK, card, cardK, happy, droppingK: prog(t, tl.drop - 0.05, tl.drop + 0.35) };
}

/* ── the package box in the middle ───────────────────────────────────────── */
function packageBox(list, t) {
  const pop = easeOutBack(prog(t, 0.35, 0.95));
  const s = 1.3 * pop;
  if (s <= 0.001) return;
  list.push({ mesh: box(), color: C.paper, m: M(T(0, 0, 0), RY(0.0), S(s, s * 0.82, s)) });
  // flaps open, then the lid closes
  const close = easeOutBack(prog(t, 12.25, 12.75));
  const lidY = lerp(s * 0.82 + 1.6, s * 0.82, close);
  if (t >= 12.0) {
    const appear = prog(t, 12.0, 12.25);
    list.push({ mesh: box(), color: C.purple, m: M(T(0, lidY, 0), S(s * 1.07 * appear, 0.18, s * 1.07 * appear)) });
    if (t >= 12.75) {
      const rk = easeOutBack(prog(t, 12.75, 13.05));
      list.push({ mesh: box(), color: C.mint, line: true, lineW: 3.5, m: M(T(0, s * 0.82 + 0.181, 0), S(s * 1.08 * rk, 0.03, 0.26)) , bias: -0.05});
      list.push({ mesh: box(), color: C.mint, line: true, lineW: 3.5, m: M(T(0, s * 0.82 + 0.182, 0), S(0.26, 0.03, s * 1.08 * rk)), bias: -0.06 });
    }
  }
  // results that already landed peek out of the open box
  for (let i = 0; i < STATIONS.length; i++) {
    const tl = TL(i);
    if (t < tl.drop || t > 12.3) continue;
    const a = angleOf(i), k = easeOut(prog(t, tl.drop, tl.drop + 0.35));
    const r = lerp(R_DROP - 0.25, 0.32, k);
    list.push({ mesh: box(), color: STATIONS[i].color, lineW: 3.5, m: M(T(Math.cos(a) * r, lerp(2.5, s * 0.82 - 0.18, k), Math.sin(a) * r), RY(a), S(0.4)) });
  }
}

/* ── Claude, handing out the tasks ───────────────────────────────────────── */
function claude(list, t, cam) {
  const [x, z] = CLAUDE_POS;
  const appear = easeOutBack(prog(t, 0.45, 0.95));
  if (appear <= 0) return;
  // turns toward the worker who is getting a card
  let face = faceCam(cam);
  for (let i = 0; i < STATIONS.length; i++) { const tl = TL(i); if (t >= tl.card - 0.2 && t < tl.card + 0.5) face = angleOf(i); }
  const hop = t > 13.05 ? Math.max(0, Math.sin((t - 13.0) * 8)) * 0.3 * (1 - prog(t, 14.2, 14.9)) : 0;
  worker(list, { x, z, face, color: C.claude, s: 1.18 * appear, hop, happy: t > 13.05 });
  // the flying task cards
  for (let i = 0; i < STATIONS.length; i++) {
    const tl = TL(i), k = prog(t, tl.card, tl.card + 0.5);
    if (k <= 0 || k >= 1) continue;
    const ws = workerState(i, t, cam), e = easeInOut(k);
    const px = lerp(x, ws.x, e), pz = lerp(z, ws.z, e), py = 1.9 + Math.sin(e * Math.PI) * 1.4;
    list.push({ mesh: box(), color: C.paper, lineW: 4, m: M(T(px, py, pz), RY(e * 6), S(0.46, 0.32, 0.05)) });
  }
}

/* ── stations ────────────────────────────────────────────────────────────── */
function stationProps(list, i, t) {
  const st = STATIONS[i], a = angleOf(i), tl = TL(i);
  const cx = Math.cos(a) * R_STATION, cz = Math.sin(a) * R_STATION;
  const pop = easeOutBack(prog(t, 0.7 + i * 0.08, 1.2 + i * 0.08));
  if (pop <= 0) return;
  const working = prog(t, tl.arrive, tl.arrive + 0.3) * (1 - prog(t, tl.back - 0.1, tl.back + 0.25));
  const wt = t - tl.arrive;
  const done = t >= tl.back;
  const B = M(T(cx, 0, cz), RY(PROP_YAW), S(pop));                    // local: +z points to the viewer
  const add = (m, color, o = {}) => list.push({ mesh: o.mesh || box(), color, m: mul(B, m), ...o });
  // platform disc
  add(S(1.45, 0.16, 1.45), st.color, { mesh: cyl(12), layer: 1, lineW: 4 });
  switch (st.id) {
    case 'sounds': {            // a speaker, and bars that dance while someone works there
      add(M(T(0, 0.16, -0.25), S(0.95, 1.35, 0.75)), C.dark);
      for (const [y, r] of [[0.55, 0.22], [1.07, 0.14]]) add(M(T(0, 0.16 + y, 0.13), RX(Math.PI / 2), S(r, 0.05, r)), C.mint, { mesh: cyl(10), lineW: 3 });
      for (let b = 0; b < 4; b++) {
        const h = 0.25 + (working > 0 ? (0.35 + 0.35 * Math.abs(Math.sin(wt * 7 + b * 1.3))) * working : 0) + (done ? 0.3 + b % 2 * 0.25 : 0);
        add(M(T(0.75 + b * 0.0, 0.16, -0.55 + b * 0.32), S(0.16, h, 0.16)), b % 2 ? C.purple : C.mint, { lineW: 3.5 });
      }
      break;
    }
    case 'templates': {         // phone-shaped template cards stand up one by one
      for (let k = 0; k < 3; k++) {
        const up = done ? 1 : easeOutBack(prog(t, tl.arrive + 0.4 + k * 0.7, tl.arrive + 0.75 + k * 0.7));
        if (up <= 0) continue;
        add(M(T(-0.62 + k * 0.62, 0.16, -0.25 + Math.abs(k - 1) * 0.18), RY((k - 1) * -0.35), S(0.5, 0.95 * up, 0.07)), C.paper, { lineW: 4 });
        add(M(T(-0.62 + k * 0.62, 0.16 + 0.68 * up, -0.2 + Math.abs(k - 1) * 0.18), RY((k - 1) * -0.35), S(0.36, 0.12 * up, 0.04)), k === 1 ? C.purple : C.mint, { lineW: 3 });
      }
      add(M(T(0.95, 0.16, 0.35), S(0.18, 0.5, 0.18)), C.purple, { mesh: cyl(8) });
      break;
    }
    case 'backgrounds': {       // colour tiles slide onto an easel, one per change
      add(M(T(0, 0.16, -0.35), RX(-0.18), S(1.25, 1.45, 0.08)), C.dark);
      const cols = [C.soft, C.mint, C.purple];
      let shown = done ? 3 : 0;
      for (let k = 0; k < 3; k++) if (t >= tl.arrive + 0.5 + k * 0.9) shown = Math.max(shown, k + 1);
      if (shown) {
        const k = shown - 1, sl = done ? 1 : easeOut(prog(t, tl.arrive + 0.5 + k * 0.9, tl.arrive + 0.85 + k * 0.9));
        add(M(T(0, 0.38, -0.27), RX(-0.18), S(1.05 * sl, 1.15, 0.05)), cols[k], { lineW: 3 });
      }
      add(M(T(0.85, 0.16, 0.3), S(0.22, 0.32, 0.22)), C.paper, { mesh: cyl(10) });
      add(M(T(0.85, 0.48, 0.3), S(0.2, 0.04, 0.2)), C.purple, { mesh: cyl(10), lineW: 3 });
      break;
    }
    case 'characters': {        // three little characters pop up on a stage
      add(M(T(0, 0.16, -0.2), S(1.6, 0.22, 0.75)), C.paper);
      const heads = [C.skin, C.paper, C.skin], bodies = [C.purple, C.paper, C.mint];
      for (let k = 0; k < 3; k++) {
        const up = done ? 1 : easeOutBack(prog(t, tl.arrive + 0.35 + k * 0.75, tl.arrive + 0.7 + k * 0.75));
        if (up <= 0) continue;
        const px = -0.52 + k * 0.52, base = M(T(px, 0.38, -0.2), S(up));
        add(mul(base, S(0.17, 0.32, 0.17)), bodies[k], { mesh: cyl(8, 1, 0.75), lineW: 3.5 });
        add(mul(base, M(T(0, 0.48, 0), S(0.17))), heads[k], { mesh: sphere(8, 6), lineW: 3.5 });
      }
      break;
    }
    case 'dashboard': {         // a big screen whose bars grow
      add(M(T(0, 0.16, -0.3), S(0.14, 0.7, 0.14)), C.dark, { mesh: cyl(8) });
      add(M(T(0, 0.8, -0.3), RX(-0.12), S(1.55, 1.0, 0.1)), C.dark);
      add(M(T(0, 0.88, -0.24), RX(-0.12), S(1.38, 0.84, 0.03)), C.paper, { line: false });
      for (let b = 0; b < 4; b++) {
        const g = done ? 1 : easeOut(prog(t, tl.arrive + 0.3 + b * 0.5, tl.arrive + 1.2 + b * 0.5));
        const h = (0.18 + b * 0.13) * g;
        if (h > 0.01) add(M(T(-0.48 + b * 0.32, 0.96, -0.2 + 0.0), RX(-0.12), S(0.18, h, 0.03)), b === 3 ? C.purple : C.mint, { lineW: 3 });
      }
      break;
    }
    case 'plan': {              // a week board: posts fill in one by one
      add(M(T(0, 0.16, -0.35), S(1.45, 1.5, 0.1)), C.paper);
      const n = done ? 9 : Math.floor(clamp((t - tl.arrive - 0.3) / 0.38, 0, 9));
      for (let k = 0; k < 9; k++) {
        const row = Math.floor(k / 3), col = k % 3;
        const on = k < n, pk = done ? 1 : easeOutBack(prog(t, tl.arrive + 0.3 + k * 0.38, tl.arrive + 0.55 + k * 0.38));
        const sz = on ? 0.34 * pk : 0.3;
        add(M(T(-0.42 + col * 0.42, 0.33 + (2 - row) * 0.42 + (0.34 - sz) / 2, -0.29), S(sz, sz, 0.04)), on ? (k % 2 ? C.purple : C.mint) : C.soft, { line: on, lineW: 3 });
      }
      break;
    }
  }
}

/* ── the island ──────────────────────────────────────────────────────────── */
function island(list, t) {
  const rise = easeOutBack(prog(t, 0, 0.9));
  const y = lerp(-3, 0, rise);
  const R = R_ISLAND;
  list.push({ mesh: cyl(11, R * 0.72, 0), color: C.under, layer: 0, m: M(T(0, y - 0.85, 0), RX(Math.PI), RY(0.2), S(1, 9, 1)), lineW: 6 });
  list.push({ mesh: cyl(13, R * 0.97, R * 0.72), color: C.side, layer: 0, m: M(T(0, y - 0.85, 0), RX(Math.PI), S(1, 0.9, 1)), lineW: 6 });
  list.push({ mesh: cyl(14, R, R), color: C.side, layer: 0, m: M(T(0, y - 0.9, 0), S(1, 0.9, 1)), lineW: 6 });
  list.push({ mesh: cyl(14, R + 0.02, R + 0.02), color: C.grass, layer: 0, m: M(T(0, y - 0.02, 0), S(1, 0.02, 1)), line: false });
  return y;
}
function paths(ctx, cam, t) {                                 // pale paths from the box to each station
  const k = easeOut(prog(t, 0.6, 1.4));
  if (k <= 0) return;
  for (let i = 0; i < STATIONS.length; i++) {
    const a = angleOf(i), w = 0.36, r0 = 1.0, r1 = lerp(r0, R_STATION - 1.2, k);
    const nx = -Math.sin(a) * w, nz = Math.cos(a) * w;
    const p = [[r0, 1], [r1, 1], [r1, -1], [r0, -1]].map(([r, s]) => view(cam, [Math.cos(a) * r + nx * s, 0.01, Math.sin(a) * r + nz * s]));
    poly(ctx, p); ctx.fillStyle = C.paper; ctx.fill();
    // dashes
    ctx.strokeStyle = C.soft; ctx.lineWidth = 5; ctx.setLineDash([10, 14]); ctx.beginPath();
    const s0 = view(cam, [Math.cos(a) * r0, 0.02, Math.sin(a) * r0]), s1 = view(cam, [Math.cos(a) * r1, 0.02, Math.sin(a) * r1]);
    ctx.moveTo(s0.x, s0.y); ctx.lineTo(s1.x, s1.y); ctx.stroke(); ctx.setLineDash([]);
  }
}
function trees(list, t) {                                     // a few round trees on the rim
  const spots = [0, 1, 2, 3, 4, 5].map(k => [COORD_ANGLE + k * Math.PI / 3, 6.35 - (k % 2) * 0.25]);
  spots.forEach(([a, r], k) => {
    const g = easeOutBack(prog(t, 0.8 + k * 0.06, 1.3 + k * 0.06));
    if (g <= 0) return;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    list.push({ mesh: cyl(7), color: '#c9a27c', lineW: 4, m: M(T(x, 0, z), S(0.14 * g, 0.55 * g, 0.14 * g)) });
    list.push({ mesh: sphere(8, 6), color: k % 2 ? C.mint : C.mintDeep, lineW: 4.5, m: M(T(x, 0.95 * g, z), S(0.55 * g)) });
  });
}

/* ── 2D layers: background, labels, captions ─────────────────────────────── */
function background(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.bg); g.addColorStop(1, C.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(119,107,181,0.10)';
  for (let y = 60; y < H; y += 72) for (let x = (y / 72) % 2 ? 36 : 72, i = 0; x < W; x += 72, i++) { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }
}
function pill(ctx, x, y, text, k, color) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = `800 36px ${FONT}`; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 58, h = 62;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(w / 2 - 22, 0, 8, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.fillText(text, -6, 3);
  // little pointer
  ctx.beginPath(); ctx.moveTo(-10, h / 2 - 1); ctx.lineTo(0, h / 2 + 12); ctx.lineTo(10, h / 2 - 1); ctx.closePath();
  ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  ctx.fillRect(-12, h / 2 - 6, 24, 4);
  ctx.restore();
}
function labels(ctx, cam, t) {
  STATIONS.forEach((st, i) => {
    const a = angleOf(i), tl = TL(i);
    const k = easeOutBack(prog(t, tl.arrive - 0.15, tl.arrive + 0.2));
    const p = view(cam, [Math.cos(a) * R_STATION, 2.45, Math.sin(a) * R_STATION]);
    pill(ctx, p.x, p.y, st.label, k, st.color);
  });
  const kc = easeOutBack(prog(t, 0.9, 1.25)) * (1 - prog(t, 3.0, 3.3));
  const pc = view(cam, [CLAUDE_POS[0], 2.55, CLAUDE_POS[1]]);
  pill(ctx, pc.x, pc.y, 'كلود', kc, C.claude);
  const kb = easeOutBack(prog(t, 9.6, 9.95)) * (1 - prog(t, 12.6, 12.9));   // the box gets its name when the results come back
  const pb = view(cam, [0, 2.3, 0]);
  pill(ctx, pb.x, pb.y - 40, 'الباكج', kb, C.purple);
}
function approval(ctx, cam, t) {                             // Rawan's approval, a stamp over the box
  const k = easeOutBack(prog(t, 13.0, 13.35));
  if (k <= 0) return;
  const p = view(cam, [0, 2.6, 0]);
  ctx.save(); ctx.translate(p.x, p.y - 30); ctx.scale(k, k); ctx.rotate(-0.12 * (1 - k) - 0.06);
  ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fillStyle = C.purple; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-32, 2); ctx.lineTo(-8, 26); ctx.lineTo(36, -24);
  ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.paper; ctx.stroke();
  ctx.restore();
  // sparkles
  const sk = prog(t, 13.1, 13.9);
  if (sk > 0 && sk < 1) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * Math.PI * 2, r1 = 95 + sk * 60, r2 = r1 + 22 * (1 - sk);
      ctx.beginPath(); ctx.moveTo(p.x + Math.cos(an) * r1, p.y - 30 + Math.sin(an) * r1); ctx.lineTo(p.x + Math.cos(an) * r2, p.y - 30 + Math.sin(an) * r2); ctx.stroke();
    }
  }
}
function caption(ctx, t) {
  for (const c of CAPTIONS) {
    if (t < c.from - 0.1 || t >= c.to + 0.001) continue;              // starts a touch early so no frame is empty
    const kin = easeOutBack(prog(t, c.from - 0.1, c.from + 0.25)), kout = c.to >= DURATION ? 1 : 1 - easeInOut(prog(t, c.to - 0.2, c.to));
    const k = Math.min(kin, 1.2) * kout;
    if (k <= 0.001) continue;
    ctx.save(); ctx.translate(W / 2, 300 + (1 - kout) * -20); ctx.globalAlpha = clamp(kout * 1.4); ctx.scale(0.85 + 0.15 * kin, 0.85 + 0.15 * kin);
    ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `900 96px ${FONT}`; ctx.fillStyle = C.ink;
    let tw = ctx.measureText(c.text).width;
    if (tw > 940) { ctx.font = `900 ${Math.floor(96 * 940 / tw)}px ${FONT}`; tw = 940; }
    if (c.check) {                                    // the ✓ sits after the last word (to its left)
      ctx.fillText(c.text, 48, 0);
      const x = 48 - tw / 2 - 64;
      ctx.beginPath(); ctx.arc(x, 4, 44, 0, Math.PI * 2); ctx.fillStyle = C.purple; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 19, 5); ctx.lineTo(x - 5, 19); ctx.lineTo(x + 21, -11); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.paper; ctx.stroke();
    } else ctx.fillText(c.text, 0, 0);
    if (c.sub) { ctx.font = `700 52px ${FONT}`; ctx.fillStyle = C.accent; ctx.fillText(c.sub, 0, 96); }
    ctx.restore();
  }
}
function signature(ctx, t) {
  const k = prog(t, 0.4, 1.0);
  ctx.save(); ctx.globalAlpha = 0.7 * k; ctx.fillStyle = C.ink; ctx.font = `700 40px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
  ctx.fillText('ai.byrawan', W / 2, 1790); ctx.restore();
}

/* ── one frame ───────────────────────────────────────────────────────────── */
function draw(ctx, t) {
  t = clamp(t, 0, DURATION);
  const cam = camera(t);
  ctx.save();
  background(ctx);
  const list = [];
  const iy = island(list, t);
  // island first (fixed order: sides, underside, top)
  const islandObjs = list.splice(0);
  islandObjs.map(o => prepare(cam, o)).sort((a, b) => b.d - a.d).forEach(P => drawPrepared(ctx, cam, P));
  if (iy > -0.05) {
    paths(ctx, cam, t);
    for (let i = 0; i < STATIONS.length; i++) stationProps(list, i, t);
    trees(list, t);
    packageBox(list, t);
    claude(list, t, cam);
    const ws = STATIONS.map((_, i) => workerState(i, t, cam));
    ws.forEach(w => { if (w.s > 0.01) worker(list, w); });
    // ground decals (platforms) under everything else
    const ground = list.filter(o => o.layer === 1), rest = list.filter(o => o.layer !== 1);
    ground.map(o => prepare(cam, o)).sort((a, b) => b.d - a.d).forEach(P => drawPrepared(ctx, cam, P));
    // shadows
    ws.forEach(w => { if (w.s > 0.01) shadow(ctx, cam, w.x, w.z, 0.45 * w.s, 0.14 - w.hop * 0.15); });
    shadow(ctx, cam, CLAUDE_POS[0], CLAUDE_POS[1], 0.5, 0.14);
    shadow(ctx, cam, 0, 0, 1.05, 0.1);
    rest.map(o => prepare(cam, o)).sort((a, b) => b.d - a.d).forEach(P => drawPrepared(ctx, cam, P));
    labels(ctx, cam, t);
    approval(ctx, cam, t);
  }
  caption(ctx, t);
  signature(ctx, t);
  ctx.restore();
}

export const WORLD = { name: 'عالم كلود', width: W, height: H, duration: DURATION, fps: 30, draw, stations: STATIONS, captions: CAPTIONS };
