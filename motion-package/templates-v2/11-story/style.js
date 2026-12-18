/* حكاية — للقصص الشخصية: «صار معي»، تجربة، درس تعلمته.
 * خط رقعة للكلمات المهمة ومركزي للكلام، ورق دافي بضو قديم، والبنت بتعيش القصة جملة جملة. الإيقاع بطيء. */
window.STYLE = {
  id: 'story', name: 'حكاية',
  fits: 'قصص شخصية، «صار معي»، تجربة، درس تعلمته',
  identity: { palette: 'coffee', font: 'aref-ruqaa', caption: 'markazi-text' },
  background: ['paper-soft', 'light-leak'],
  character: { family: 'characters-girl', width: 600, bottom: 70 },
  motion: { word: 'rise-in', key: 'keyword-grow', box: 'keyword-grow' },
  marks: { key: 'underline', box: 'circle' },
  transitions: ['ink-spread'], cutSound: 109,
  pace: { lead: .5, gap: .8, speed: 1.25 }
};
