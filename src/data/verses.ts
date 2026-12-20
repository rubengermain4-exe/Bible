export type Verse = {
  id: string;
  reference: string;
  text: string;
  translation: string;
  book: string;
};

export const VERSES: Verse[] = [
  { id: 'ps-23-1', reference: 'Psaume 23:1', book: 'Psaume', translation: 'Louis Segond 1910', text: "L'Éternel est mon berger: je ne manquerai de rien." },
  { id: 'mt-11-28', reference: 'Matthieu 11:28', book: 'Matthieu', translation: 'Louis Segond 1910', text: 'Venez à moi, vous tous qui êtes fatigués et chargés, et je vous donnerai du repos.' },
  { id: 'ph-4-6', reference: 'Philippiens 4:6', book: 'Philippiens', translation: 'Louis Segond 1910', text: 'Ne vous inquiétez de rien; mais en toute chose faites connaître vos besoins à Dieu par des prières et des supplications, avec des actions de grâces.' },
  { id: 'ph-4-7', reference: 'Philippiens 4:7', book: 'Philippiens', translation: 'Louis Segond 1910', text: 'Et la paix de Dieu, qui surpasse toute intelligence, gardera vos cœurs et vos pensées en Jésus-Christ.' },
  { id: 'rm-8-28', reference: 'Romains 8:28', book: 'Romains', translation: 'Louis Segond 1910', text: 'Nous savons, du reste, que toutes choses concourent au bien de ceux qui aiment Dieu, de ceux qui sont appelés selon son dessein.' },
  { id: 'is-41-10', reference: 'Ésaïe 41:10', book: 'Ésaïe', translation: 'Louis Segond 1910', text: 'Ne crains rien, car je suis avec toi; ne promène pas des regards inquiets, car je suis ton Dieu; je te fortifie, je viens à ton secours, je te soutiens de ma droite triomphante.' },
  { id: 'ps-46-2', reference: 'Psaume 46:2', book: 'Psaume', translation: 'Louis Segond 1910', text: 'Dieu est pour nous un refuge et un appui, un secours qui ne manque jamais dans la détresse.' },
  { id: 'pr-3-5', reference: 'Proverbes 3:5', book: 'Proverbes', translation: 'Louis Segond 1910', text: "Confie-toi en l'Éternel de tout ton cœur, et ne t'appuie pas sur ta sagesse." },
  { id: 'jn-14-27', reference: 'Jean 14:27', book: 'Jean', translation: 'Louis Segond 1910', text: 'Je vous laisse la paix, je vous donne ma paix. Je ne vous donne pas comme le monde donne. Que votre cœur ne se trouble point, et ne s’alarme point.' },
  { id: '1co-13-13', reference: '1 Corinthiens 13:13', book: '1 Corinthiens', translation: 'Louis Segond 1910', text: "Maintenant donc ces trois choses demeurent: la foi, l'espérance, l'amour; mais la plus grande de ces choses, c'est l'amour." },
];

function normalize(value: string): string {
  return value.toLocaleLowerCase('fr').replaceAll('œ', 'oe').replaceAll('æ', 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function searchVerses(query: string): Verse[] {
  const needle = normalize(query.trim());
  if (!needle) return [];
  return VERSES.filter((verse) => normalize(`${verse.reference} ${verse.book} ${verse.text}`).includes(needle));
}

export function getVerseOfDay(date: Date = new Date()): Verse {
  const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  const index = ((dayNumber % VERSES.length) + VERSES.length) % VERSES.length;
  return VERSES[index]!;
}
