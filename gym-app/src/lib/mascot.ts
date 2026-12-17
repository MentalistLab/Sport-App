// Statische require-Aufrufe: Metro braucht feste Pfade.
export const MOODS = {
  neutral: require('../../assets/mascot/neutral.webp'),
  smirk: require('../../assets/mascot/smirk.webp'),
  proud: require('../../assets/mascot/proud.webp'),
  celebrate: require('../../assets/mascot/celebrate.webp'),
  laugh: require('../../assets/mascot/laugh.webp'),
  annoyed: require('../../assets/mascot/annoyed.webp'),
  angry: require('../../assets/mascot/angry.webp'),
  tired: require('../../assets/mascot/tired.webp'),
  sleep: require('../../assets/mascot/sleep.webp'),
  sad: require('../../assets/mascot/sad.webp'),
  exhausted: require('../../assets/mascot/exhausted.webp'),
  shocked: require('../../assets/mascot/shocked.webp'),
  wink: require('../../assets/mascot/wink.webp'),
  wave: require('../../assets/mascot/wave.webp'),
  point: require('../../assets/mascot/point.webp'),
  thumbsup: require('../../assets/mascot/thumbsup.webp'),
  trophy: require('../../assets/mascot/trophy.webp'),
  run: require('../../assets/mascot/run.webp'),
  pushup: require('../../assets/mascot/pushup.webp'),
  squat: require('../../assets/mascot/squat.webp'),
  jump: require('../../assets/mascot/jump.webp'),
  drink: require('../../assets/mascot/drink.webp'),
  couch: require('../../assets/mascot/couch.webp'),
  stretch: require('../../assets/mascot/stretch.webp'),
  watch: require('../../assets/mascot/watch.webp'),
} as const;

export type Mood = keyof typeof MOODS;

export const LINES: Partial<Record<Mood, string[]>> = {
  neutral: ['Na? Ich wiege 20 kg. Mein Ego wiegt mehr.', 'Heb mich auf. Ich beiße nicht. Ich drücke nur.', 'Kurze Frage: Warum liege ich hier noch rum?'],
  wave: ['Hey, schön dich zu sehen! Bereit?'],
  point: ['Du. Ja, du. Heute ist Trainingstag.'],
  proud: ['Du wirst stärker. Ich spür’s. Ich bin ja dabei.', 'Konstanz schlägt Motivation. Du hast beides.'],
  celebrate: ['Workout geschafft. Ich hab kaum geschwitzt. (Gelogen.)', 'Boom. Das war sauber.'],
  trophy: ['Neuer Bestwert! Der Pokal gehört dir. Ich halte ihn nur kurz.'],
  annoyed: ['Ich warte. Ich bin schwer zu übersehen.', 'Das Sofa führt gerade 3:0.'],
  sad: ['Dein Streak ist weg. Ich bin nicht enttäuscht. Doch, bin ich.'],
  tired: ['Es ist spät. Training morgen, versprochen?', 'Muskeln wachsen im Schlaf. Ich geh mit gutem Beispiel voran.'],
  exhausted: ['Letzter Satz. Mein Wasser ist leer. Meine Würde auch.'],
  couch: ['Ruhetag. Ich plane ihn mit Chips.'],
  thumbsup: ['Saubere Technik. Weiter so.'],
  drink: ['Trinkpause. Danach geht’s weiter.'],
  watch: ['Pausenzeit läuft. Ich schau auf die Uhr.'],
};

export const pickLine = (m: Mood) => {
  const a = LINES[m] ?? LINES.neutral!;
  return a[Math.floor(Math.random() * a.length)];
};
