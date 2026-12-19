/* شاشة AI — للأدوات والبرومبتات: تجربة أداة، «جرّبتلك»، برومبت.
 * غامق تقني بلون سايبر، الشاشة هي البطلة: مربع برومبت عم ينكتب وزر إرسال. بلا شخصية. الإيقاع سريع. */
window.STYLE = {
  id: 'screen', name: 'شاشة AI',
  sound: 'tech',   // the sound palette (sounds.json palettes): soft, story, tech, playful, cinematic
  fits: 'تجربة أداة، برومبت، «جرّبتلك»',
  identity: { palette: 'cyber', font: 'alexandria', caption: 'ibm-plex-sans-arabic' },
  background: ['grid-machine'],
  character: null,
  motion: { word: 'rise-in', key: 'pop-in', box: 'stamp-in' },
  marks: {},
  transitions: ['glitch-cut'], cutSound: 118,
  pace: { lead: .3, gap: .5, speed: .95 }
};
