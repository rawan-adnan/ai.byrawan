/* مجموعات الأصوات لتاب المعاينة.
 * كل مجموعة فيها صوت لكل طريقة ظهور، وصوت للكلمة المهمة. الكلام العادي كلو بياخد نفس الصوت،
 * والكلمة المهمة بس بتاخد صوتها. الأرقام من sounds.json.
 * cut: قديش بينسمع من الصوت بالثواني، لحتى يضل قصير وهادي. */
window.SOUND_SETS = [
  { id: 'ui', name: 'واجهة', sounds: { typing: 9, pop: 2, drop: 72, key: 1 } },
  { id: 'paper', name: 'ورق ومكتب', sounds: { typing: 49, pop: 40, drop: 71, key: 62 } },
  { id: 'air', name: 'هوا', sounds: { typing: 9, pop: 105, drop: 118, key: 111 } },
  { id: 'material', name: 'مواد', sounds: { typing: 49, pop: 34, drop: 72, key: 33 } },
  { id: 'product', name: 'منتج', sounds: { typing: 9, pop: 89, drop: 101, key: 114 } }
];
window.SOUND_ROLES = {
  typing: { name: 'كتابة', cut: 0 },
  pop: { name: 'ظهور', cut: .45 },
  drop: { name: 'نزول', cut: .5 },
  key: { name: 'الكلمة المهمة', cut: .6 }
};
