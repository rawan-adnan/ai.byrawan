/*! Live backgrounds (خلفيات حيّة) — Paper Shaders under the package's own clock.
 *  Needs vendor/paper-shaders-0.0.84.js loaded first (Apache-2.0, LICENSE and NOTICE in vendor/).
 *
 *    const s = Shader.mount(el, 'mesh', { palette: 'rawan' });   s.seek(t)   s.dispose()
 *    Shader.drive([s1, s2])          // follows hf-seek, like Background.drive
 *
 *  el needs a size. Every frame is a function of t (seconds): the same t gives the same picture, so an export
 *  is the same every time. Colours come from an Identity palette (id or object: bg, ink, accent, soft, paper, good)
 *  or from opts.colors (an array that replaces the preset's colours). opts.speed multiplies the preset's speed.
 *  These are not loops: a shader keeps flowing for as long as the reel runs.
 */
(function (root) {
  'use strict';
  const P = root.PaperShaders;
  if (!P) { console.error('shaders.js: load vendor/paper-shaders-0.0.84.js first'); return; }
  const col = P.getShaderColorFromString;
  /* the noise texture is an image: WebGL can only take it once it has loaded, so shaders that need it get it then */
  const NOISE = P.getShaderNoiseTexture();
  const ready = NOISE.complete && NOISE.naturalWidth ? Promise.resolve() : new Promise(r => { NOISE.onload = r; NOISE.onerror = r; });

  /* the package's default palette, بنفسجي روان, used when Identity is not on the page */
  const RAWAN = { bg: '#e7e2fa', ink: '#171720', accent: '#776bb5', soft: '#cfc6f5', paper: '#fcfbf8', good: '#bcdccc' };

  const size = (fit, o = {}) => ({ u_fit: P.ShaderFitOptions[fit], u_scale: 1, u_rotation: 0, u_offsetX: 0, u_offsetY: 0, u_originX: .5, u_originY: .5, u_worldWidth: 0, u_worldHeight: 0, ...o });
  const many = a => ({ u_colors: a.map(col), u_colorsCount: a.length });
  const hex = (h, o) => h + Math.round(o * 255).toString(16).padStart(2, '0');

  /* speed: shader seconds per reel second. colors(c) builds the default colours from the palette */
  const defs = {};
  const def = (id, m) => { defs[id] = { id, text: 'dark', ...m }; };

  def('mesh', { ar: 'تدرّج حي', fam: 'تدرّج', mood: ['هادي', 'ناعم', 'حالم'], use: 'خلفية كلام هادية، أي ريل شرح أو قصة', shader: 'meshGradientFragmentShader', speed: .35,
    colors: c => [c.bg, c.soft, c.paper, c.good],
    u: (k, o) => ({ ...many(k), u_distortion: .8, u_swirl: .1, u_grainMixer: 0, u_grainOverlay: 0, ...size('cover', o) }) });
  def('mesh-swirl', { ar: 'تدرّج بيلفّ', fam: 'تدرّج', mood: ['حركة', 'حلم', 'فن'], use: 'افتتاحية أو انتقال بين فكرتين، أوضح من التدرّج الحي', shader: 'meshGradientFragmentShader', speed: .25,
    colors: c => [c.soft, c.bg, c.accent, c.paper],
    u: (k, o) => ({ ...many(k), u_distortion: 1, u_swirl: .8, u_grainMixer: 0, u_grainOverlay: 0, ...size('cover', o) }) });
  def('grain-blob', { ar: 'بقعة محبّبة', fam: 'حبيبات', mood: ['دافي', 'فني', 'ملمس'], use: 'غلاف أو هوك: بقعة لون ناعمة عليها حبيبات متل الطباعة', shader: 'grainGradientFragmentShader', speed: .5, back: c => c.bg,
    colors: c => [c.soft, c.accent, c.paper],
    u: (k, o, c) => ({ u_colorBack: col(o.back || c.bg), ...many(k), u_softness: .7, u_intensity: .3, u_noise: .35, u_shape: P.GrainGradientShapes.blob, u_noiseTexture: NOISE, ...size('cover', o) }) });
  def('grain-wave', { ar: 'موجة محبّبة', fam: 'حبيبات', mood: ['هادي', 'بحر', 'ملمس'], use: 'خلفية كلام فيها ملمس، موجة لون بطيئة', shader: 'grainGradientFragmentShader', speed: .4,
    colors: c => [c.soft, c.good, c.paper],
    u: (k, o, c) => ({ u_colorBack: col(o.back || c.bg), ...many(k), u_softness: .8, u_intensity: .25, u_noise: .3, u_shape: P.GrainGradientShapes.wave, u_noiseTexture: NOISE, ...size('cover', o) }) });
  def('metaballs', { ar: 'فقاعات بتلتحم', fam: 'أشكال', mood: ['لعب', 'سائل', 'مرح'], use: 'فكرتين عم يندمجوا، تعاون، «لما الأدوات بتشتغل سوا»', shader: 'metaballsFragmentShader', speed: .5,
    colors: c => [c.soft, c.accent, c.good, c.paper],
    u: (k, o, c) => ({ u_colorBack: col(o.back || c.bg), ...many(k), u_size: .75, u_count: 8, u_noiseTexture: NOISE, ...size('cover', o) }) });
  def('dot-orbit', { ar: 'نقاط بتدور', fam: 'أشكال', mood: ['مرح', 'تصميم', 'نشاط'], use: 'خلفية خفيفة لقائمة أو خطوات، نقاط ملونة كل وحدة بتدور بمكانها', shader: 'dotOrbitFragmentShader', speed: .6,
    colors: c => [c.soft, c.accent, c.good],
    u: (k, o, c) => ({ u_colorBack: col(o.back || c.paper), ...many(k), u_size: .55, u_sizeRange: .3, u_spreading: .7, u_stepsPerColor: 3, u_noiseTexture: NOISE, ...size('none', { u_scale: .45, ...o }) }) });
  def('marble', { ar: 'رخام', fam: 'سائل', mood: ['فخم', 'هادي', 'منتج'], use: 'عرض منتج أو جملة فخمة، عروق لون عم تمشي ببطء', shader: 'warpFragmentShader', speed: .2,
    colors: c => [c.bg, c.soft, c.paper, c.accent],
    u: (k, o) => ({ ...many(k), u_proportion: .45, u_softness: 1, u_distortion: .2, u_swirl: .7, u_swirlIterations: 10, u_shapeScale: .1, u_shape: P.WarpPatterns.checks, u_noiseTexture: NOISE, ...size('none', o) }) });
  def('swirl', { ar: 'دوّامة', fam: 'سائل', mood: ['حلم', 'دوخة', 'جرأة'], use: 'لحظة «فاتت براسي فكرة»، أو انتقال قوي', shader: 'swirlFragmentShader', speed: .25,
    colors: c => [c.paper, c.soft, c.accent],
    u: (k, o, c) => ({ u_colorBack: col(o.back || c.bg), ...many(k), u_bandCount: 4, u_twist: .15, u_center: .2, u_proportion: .5, u_softness: .5, u_noiseFrequency: .4, u_noise: .2, ...size('cover', o) }) });
  def('rays', { ar: 'أشعة كشف', fam: 'ضو', mood: ['كشف', 'درامي', 'واو'], use: 'لحظة كشف: اسم منتج أو رقم كبير بيطلع من الضو. خلفية غامقة، كلام فاتح', shader: 'godRaysFragmentShader', speed: .5, text: 'light',
    colors: c => [hex(c.soft, .45), hex(c.accent, .9), c.paper, c.soft],
    u: (k, o, c) => ({ u_colorBack: col(o.back || c.ink), u_colorBloom: col(o.bloom || c.accent), ...many(k), u_density: .3, u_spotty: .3, u_midIntensity: .4, u_midSize: .2, u_intensity: .8, u_bloom: .4, u_noiseTexture: NOISE, ...size('cover', { u_offsetY: -.55, ...o }) }) });
  def('smoke-ring', { ar: 'حلقة دخان', fam: 'ضو', mood: ['غموض', 'تركيز', 'هوية'], use: 'حلقة حوالين اسم أو لوغو أو كلمة وحدة بالنص', shader: 'smokeRingFragmentShader', speed: .5,
    colors: c => [c.accent, c.soft],
    u: (k, o, c) => ({ u_colorBack: col(o.back || c.bg), ...many(k), u_noiseScale: 3, u_noiseIterations: 8, u_radius: .25, u_thickness: .6, u_innerShape: .7, u_noiseTexture: NOISE, ...size('contain', { u_scale: .8, ...o }) }) });

  function palette(p) {
    if (p && typeof p === 'object') return { ...RAWAN, ...p };
    const I = root.Identity && root.Identity.palettes && root.Identity.palettes.find(x => x.id === p);
    return I ? { ...RAWAN, ...I } : RAWAN;
  }

  function mount(host, id, opts = {}) {
    const d = defs[id];
    if (!d) throw new Error('Shader: unknown id ' + id);
    const c = palette(opts.palette), k = opts.colors || d.colors(c);
    const extra = {};
    if (opts.scale != null) extra.u_scale = opts.scale;
    if (opts.rotation != null) extra.u_rotation = opts.rotation;
    if (opts.back) extra.back = opts.back;
    if (opts.bloom) extra.bloom = opts.bloom;
    const u = d.u(k, extra, c);
    delete u.back; delete u.bloom;
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;inset:0;z-index:-1;pointer-events:none';
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.prepend(box);
    const speed = d.speed * (opts.speed || 1), start = opts.start || 0, seed = (opts.seed || 0) * 37;
    /* speed 0: the shader never runs on its own; seek() sets the frame (milliseconds) and draws once */
    const hasNoise = 'u_noiseTexture' in u, loaded = NOISE.complete && NOISE.naturalWidth > 0;
    if (hasNoise && !loaded) delete u.u_noiseTexture;
    let m, last = 0;
    try {
      m = new P.ShaderMount(box, P[d.shader], u, { preserveDrawingBuffer: true, premultipliedAlpha: false }, 0, seed * 1000, opts.pixelRatio || 1);
    } catch (err) {
      /* no WebGL here: a still gradient of the same colours keeps the page usable, and says why in the console */
      console.warn('Shader ' + id + ': ' + err.message);
      box.style.background = `linear-gradient(160deg, ${k.slice(0, 4).map(x => x.slice(0, 7)).join(', ')})`;
      return { id, el: box, meta: d, failed: err.message, seek: () => {}, dispose: () => box.remove() };
    }
    const seek = t => { last = t; m.setFrame((seed + Math.max(0, t - start) * speed) * 1000); };
    if (hasNoise && !loaded) ready.then(() => { m.setUniforms({ u_noiseTexture: NOISE }); seek(last); });
    seek(0);
    return { id, el: box, meta: d, seek, dispose: () => { m.dispose(); box.remove(); } };
  }

  const drive = list => { const go = t => list.forEach(s => s.seek(t)); root.addEventListener('hf-seek', e => go(e.detail.time)); go(0); return go; };
  const meta = () => Object.values(defs).map(({ u, colors, ...m }) => m);
  root.Shader = { mount, drive, meta, defs, ready, version: '0.1.0', paper: '0.0.84' };
})(window);
