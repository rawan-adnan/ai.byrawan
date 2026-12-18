/* ريل جيجي — نفس ستايل قالب «حكاية» (11-story): رقعة للكلمات المهمة ومركزي للكلام، ورق دافي بضو قديم،
 * وجيجي (characters-girl) بتعيش القصة جملة جملة. الإيقاع أسرع شوي من الحكاية لأنو ريل قصير. */
window.STYLE = {
  id: 'gigi-reel', name: 'جيجي والأدوات',
  fits: 'قصص شخصية، «صار معي»، تجربة، درس تعلمته',
  identity: { palette: 'coffee', font: 'aref-ruqaa', caption: 'markazi-text' },
  background: ['paper-soft', 'light-leak'],
  character: { family: 'characters-girl', width: 600, bottom: 70 },
  motion: { word: 'focus-in', key: 'drop-in', box: 'drop-in' },
  marks: { key: 'underline', box: 'circle' },
  transitions: ['blur-melt'], cutSound: 109,
  pace: { lead: .35, gap: .45, speed: .95 }
};
