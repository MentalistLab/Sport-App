export type Group = 'Brust' | 'Rücken' | 'Schultern' | 'Beine' | 'Arme' | 'Core' | 'Ganzkörper';
export type Kind = 'Kraft' | 'Calisthenics';
export type Exercise = { id: string; name: string; group: Group; kind: Kind; timed?: boolean };

export const GROUPS: Group[] = ['Brust', 'Rücken', 'Schultern', 'Beine', 'Arme', 'Core', 'Ganzkörper'];

export const EXERCISES: Exercise[] = [
  // Kraft
  { id: 'bankdruecken', name: 'Bankdrücken', group: 'Brust', kind: 'Kraft' },
  { id: 'schraegbank-kh', name: 'Schrägbankdrücken Kurzhantel', group: 'Brust', kind: 'Kraft' },
  { id: 'fliegende', name: 'Fliegende Kurzhantel', group: 'Brust', kind: 'Kraft' },
  { id: 'kabelzug-brust', name: 'Kabelzug Brust', group: 'Brust', kind: 'Kraft' },
  { id: 'kreuzheben', name: 'Kreuzheben', group: 'Rücken', kind: 'Kraft' },
  { id: 'rudern-lh', name: 'Langhantelrudern', group: 'Rücken', kind: 'Kraft' },
  { id: 'rudern-kh', name: 'Einarmiges Kurzhantelrudern', group: 'Rücken', kind: 'Kraft' },
  { id: 'latzug', name: 'Latzug', group: 'Rücken', kind: 'Kraft' },
  { id: 'rudern-kabel', name: 'Rudern am Kabel', group: 'Rücken', kind: 'Kraft' },
  { id: 'schulterdruecken', name: 'Schulterdrücken', group: 'Schultern', kind: 'Kraft' },
  { id: 'seitheben', name: 'Seitheben', group: 'Schultern', kind: 'Kraft' },
  { id: 'face-pulls', name: 'Face Pulls', group: 'Schultern', kind: 'Kraft' },
  { id: 'kniebeuge', name: 'Kniebeuge', group: 'Beine', kind: 'Kraft' },
  { id: 'beinpresse', name: 'Beinpresse', group: 'Beine', kind: 'Kraft' },
  { id: 'rum-kreuzheben', name: 'Rumänisches Kreuzheben', group: 'Beine', kind: 'Kraft' },
  { id: 'ausfallschritte', name: 'Ausfallschritte', group: 'Beine', kind: 'Kraft' },
  { id: 'wadenheben', name: 'Wadenheben', group: 'Beine', kind: 'Kraft' },
  { id: 'hip-thrust', name: 'Hip Thrust', group: 'Beine', kind: 'Kraft' },
  { id: 'bizeps-curl', name: 'Bizeps Curl', group: 'Arme', kind: 'Kraft' },
  { id: 'hammer-curl', name: 'Hammer Curl', group: 'Arme', kind: 'Kraft' },
  { id: 'trizeps-druecken', name: 'Trizepsdrücken am Kabel', group: 'Arme', kind: 'Kraft' },
  { id: 'skull-crusher', name: 'Skull Crusher', group: 'Arme', kind: 'Kraft' },
  { id: 'kabel-crunch', name: 'Kabel Crunch', group: 'Core', kind: 'Kraft' },
  // Calisthenics
  { id: 'liegestuetze', name: 'Liegestütze', group: 'Brust', kind: 'Calisthenics' },
  { id: 'dips', name: 'Dips', group: 'Brust', kind: 'Calisthenics' },
  { id: 'archer-pushup', name: 'Archer Liegestütze', group: 'Brust', kind: 'Calisthenics' },
  { id: 'pseudo-planche', name: 'Pseudo Planche Push-ups', group: 'Brust', kind: 'Calisthenics' },
  { id: 'klimmzuege', name: 'Klimmzüge', group: 'Rücken', kind: 'Calisthenics' },
  { id: 'chin-ups', name: 'Chin-ups', group: 'Rücken', kind: 'Calisthenics' },
  { id: 'australian-pullup', name: 'Australian Pull-ups', group: 'Rücken', kind: 'Calisthenics' },
  { id: 'muscle-up', name: 'Muscle-up', group: 'Rücken', kind: 'Calisthenics' },
  { id: 'pike-pushup', name: 'Pike Push-ups', group: 'Schultern', kind: 'Calisthenics' },
  { id: 'handstand-pushup', name: 'Handstand Push-ups', group: 'Schultern', kind: 'Calisthenics' },
  { id: 'handstand', name: 'Handstand halten', group: 'Schultern', kind: 'Calisthenics', timed: true },
  { id: 'pistol-squat', name: 'Pistol Squat', group: 'Beine', kind: 'Calisthenics' },
  { id: 'bulgarian', name: 'Bulgarian Split Squat', group: 'Beine', kind: 'Calisthenics' },
  { id: 'luftkniebeuge', name: 'Kniebeuge (Körpergewicht)', group: 'Beine', kind: 'Calisthenics' },
  { id: 'nordic-curl', name: 'Nordic Curl', group: 'Beine', kind: 'Calisthenics' },
  { id: 'bizeps-ringe', name: 'Ring Curls', group: 'Arme', kind: 'Calisthenics' },
  { id: 'diamond-pushup', name: 'Diamond Push-ups', group: 'Arme', kind: 'Calisthenics' },
  { id: 'plank', name: 'Plank', group: 'Core', kind: 'Calisthenics', timed: true },
  { id: 'l-sit', name: 'L-Sit', group: 'Core', kind: 'Calisthenics', timed: true },
  { id: 'hanging-leg-raise', name: 'Hanging Leg Raises', group: 'Core', kind: 'Calisthenics' },
  { id: 'toes-to-bar', name: 'Toes to Bar', group: 'Core', kind: 'Calisthenics' },
  { id: 'front-lever', name: 'Front Lever halten', group: 'Core', kind: 'Calisthenics', timed: true },
  { id: 'burpees', name: 'Burpees', group: 'Ganzkörper', kind: 'Calisthenics' },
];

export const byId = (id: string) => EXERCISES.find((e) => e.id === id);

export type Template = { id: string; name: string; sub: string; exercises: string[] };
export const TEMPLATES: Template[] = [
  { id: 'push', name: 'Push', sub: 'Brust · Schultern · Trizeps', exercises: ['bankdruecken', 'schulterdruecken', 'schraegbank-kh', 'seitheben', 'trizeps-druecken'] },
  { id: 'pull', name: 'Pull', sub: 'Rücken · Bizeps', exercises: ['kreuzheben', 'latzug', 'rudern-kh', 'face-pulls', 'bizeps-curl'] },
  { id: 'legs', name: 'Beine', sub: 'Quads · Beinbeuger · Waden', exercises: ['kniebeuge', 'rum-kreuzheben', 'beinpresse', 'ausfallschritte', 'wadenheben'] },
  { id: 'cali', name: 'Calisthenics', sub: 'Klimmzug · Dips · Core', exercises: ['klimmzuege', 'dips', 'pike-pushup', 'hanging-leg-raise', 'plank'] },
];
