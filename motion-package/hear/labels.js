/* What a sound can be, and which moment of the motion it fits.
   name: what the dashboard shows. say: the sentence the listening model (CLAP) compares the sound with.
   fits: the moments this sound suits. The picker (pick.js) goes from an element's description to a moment,
   then to the sounds whose label fits it. */
window.HEAR_LABELS = [
  { key: 'typing',   name: 'كتابة كيبورد',     say: 'typing on a computer keyboard',          fits: ['letters'] },
  { key: 'keypress', name: 'كبسة حرف',         say: 'a single key press on a keyboard',       fits: ['letters', 'button'] },
  { key: 'click',    name: 'كليك',             say: 'a mouse click',                          fits: ['button', 'appear'] },
  { key: 'pop',      name: 'بوب',              say: 'a short bubble pop',                     fits: ['appear'] },
  { key: 'snap',     name: 'فرقعة',            say: 'a finger snap',                          fits: ['appear'] },
  { key: 'plastic',  name: 'قطع بلاستيك',      say: 'small plastic pieces clicking',          fits: ['letters', 'appear'] },
  { key: 'knock',    name: 'طرقة خشب',         say: 'knocking on wood',                       fits: ['land', 'appear'] },
  { key: 'glass',    name: 'طرقة زجاج',        say: 'tapping on glass',                       fits: ['appear'] },
  { key: 'metal',    name: 'مفتاح معدن',       say: 'a metal switch clicking',                fits: ['button'] },
  { key: 'stamp',    name: 'ختم وخبطة',        say: 'a heavy stamp thud',                     fits: ['important', 'land'] },
  { key: 'impact',   name: 'ضربة عميقة',       say: 'a deep cinematic boom impact',           fits: ['important', 'reveal'] },
  { key: 'bookdrop', name: 'شي بينحط',         say: 'a book put down on a table',             fits: ['land', 'drop'] },
  { key: 'whoosh',   name: 'ووش',              say: 'a fast whoosh through the air',          fits: ['slide', 'cut', 'drop'] },
  { key: 'swipe',    name: 'سوايب ناعم',       say: 'a smooth swipe transition',              fits: ['slide', 'cut'] },
  { key: 'paper',    name: 'ورق بينزلق',       say: 'paper sliding on a desk',                fits: ['slide', 'drop'] },
  { key: 'rustle',   name: 'حفيف ورق',         say: 'paper rustling',                         fits: ['page', 'card'] },
  { key: 'page',     name: 'قلبة صفحة',        say: 'turning the page of a book',             fits: ['page'] },
  { key: 'pencil',   name: 'قلم بيكتب',        say: 'a pencil writing on paper',              fits: ['draw', 'letters'] },
  { key: 'marker',   name: 'قلم سبورة',        say: 'a marker writing on a whiteboard',       fits: ['draw'] },
  { key: 'drag',     name: 'سحب على طاولة',    say: 'an object dragged across a table',       fits: ['slide'] },
  { key: 'cloth',    name: 'قماش',             say: 'fabric rustling',                        fits: ['card', 'slide'] },
  { key: 'stretch',  name: 'مطاط بينشد',       say: 'rubber stretching',                      fits: ['grow'] },
  { key: 'zipper',   name: 'سحّاب',            say: 'a zipper',                               fits: ['open'] },
  { key: 'tear',     name: 'تمزيق',            say: 'tearing tape or paper',                  fits: ['open'] },
  { key: 'door',     name: 'باب منزلق',        say: 'a sliding door',                         fits: ['open', 'slide'] },
  { key: 'shutter',  name: 'كاميرا',           say: 'a camera shutter',                       fits: ['capture'] },
  { key: 'ding',     name: 'تنبيه',            say: 'a notification ding chime',              fits: ['notify'] },
  { key: 'sparkle',  name: 'لمعة',             say: 'a magical sparkle shimmer',              fits: ['shine', 'reveal'] },
  { key: 'riser',    name: 'صوت صاعد',         say: 'a rising build-up riser',                fits: ['build', 'reveal'] },
  { key: 'tick',     name: 'تكات عدّاد',       say: 'fast ticking of a counter',              fits: ['count'] },
  { key: 'glitch',   name: 'غليتش',            say: 'a digital glitch',                       fits: ['glitch'] },
  { key: 'chair',    name: 'كرسي بينسحب',      say: 'a chair scraping on the floor',          fits: [] },
  { key: 'tone',     name: 'نغمة موسيقية',     say: 'a short musical tone',                   fits: ['notify'] }
];

/* the moments, and the words that point to each one: an element's description is matched against them.
   Arabic words, and the motion names the templates use. weak: a verb that says how, not what; a noun
   in the same description wins over it ("حرف عم يطلع" is a letter, not any element appearing). */
window.HEAR_MOMENTS = {
  letters:   { name: 'حرف عم يطلع',        words: ['حرف', 'أحرف', 'احرف', 'كتابة', 'تايب', 'typing', 'type', 'letters', 'prompt'] },
  important: { name: 'الكلمة المهمة',      words: ['مهم', 'مهمة', 'خلاصة', 'key', 'important', 'slam', 'press-land', 'conclusion', 'outro-lock'] },
  appear:    { name: 'عنصر عم يظهر',       weak: true, words: ['ظهور', 'يظهر', 'بيظهر', 'تظهر', 'يطلع', 'بيطلع', 'تطلع', 'pop', 'zoom', 'grow', 'rise', 'appear', 'in'] },
  button:    { name: 'زر عم ينضغط',        words: ['زر', 'كبسة', 'ضغط', 'button', 'tap', 'touch', 'click'] },
  slide:     { name: 'شي عم ينزلق',        weak: true, words: ['انزلاق', 'بينزلق', 'ينزلق', 'تنزلق', 'دفش', 'بيندفش', 'من اليمين', 'من اليسار', 'slide', 'push', 'swipe'] },
  drop:      { name: 'شي نازل من فوق',     weak: true, words: ['نزول', 'نازل', 'نازلة', 'من فوق', 'بينزل', 'ينزل', 'تنزل', 'drop', 'fall'] },
  land:      { name: 'شي عم يثبت بمكانو',  weak: true, words: ['يثبت', 'بيثبت', 'هبوط', 'land', 'stack', 'stamp'] },
  cut:       { name: 'انتقال مشهد',        words: ['انتقال', 'مشهد', 'cut', 'transition', 'scene'] },
  draw:      { name: 'خط عم ينرسم',        words: ['خط', 'تحت', 'دائرة', 'شطب', 'underline', 'circle', 'strike', 'marker', 'draw'] },
  count:     { name: 'رقم عم يعد',         words: ['عدّاد', 'عداد', 'رقم', 'أرقام', 'يعد', 'عد', 'count', 'bar', 'number'] },
  page:      { name: 'صفحة عم تنقلب',      words: ['صفحة', 'قلبة', 'تنقلب', 'page', 'flip'] },
  card:      { name: 'كرت عم يتحرك',       words: ['كرت', 'كروت', 'card', 'glass'] },
  shine:     { name: 'لمعة',               words: ['لمعة', 'لمعان', 'sparkle', 'shine', 'shimmer'] },
  reveal:    { name: 'كشف كبير',           words: ['كشف', 'reveal', 'product'] },
  notify:    { name: 'إشعار أو نجاح',      words: ['إشعار', 'اشعار', 'تنبيه', 'نجاح', 'notify', 'success', 'done'] },
  open:      { name: 'شي عم ينفتح',        weak: true, words: ['فتح', 'بينفتح', 'open', 'unzip'] },
  grow:      { name: 'شي عم يتمدد',        weak: true, words: ['تمدد', 'بيتمدد', 'stretch'] },
  build:     { name: 'شي عم يبني',         words: ['بناء', 'صاعد', 'build', 'riser'] },
  capture:   { name: 'لقطة',               words: ['لقطة', 'صورة', 'capture', 'photo', 'shot'] },
  glitch:    { name: 'غليتش',              words: ['غليتش', 'glitch'] }
};
