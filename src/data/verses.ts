import bibleData from './bible-lsg1910.json';
import { BIBLE_BOOKS } from './bibleBooks';

export type Verse = {
  id: string;
  reference: string;
  text: string;
  translation: string;
  book: string;
};

type ImportedVerse = { number: string; text: string };
type ImportedChapter = { number: number; verses: ImportedVerse[] };
type ImportedBook = { id: string; name: string; chapters: ImportedChapter[] };
type ImportedBible = { translation: string; books: ImportedBook[] };

const bible = bibleData as ImportedBible;
const legacyIds: Record<string, string> = {
  'PSA-23-1': 'ps-23-1', 'MAT-11-28': 'mt-11-28', 'PHP-4-6': 'ph-4-6',
  'PHP-4-7': 'ph-4-7', 'ROM-8-28': 'rm-8-28', 'ISA-41-10': 'is-41-10',
  'PSA-46-2': 'ps-46-2', 'PRO-3-5': 'pr-3-5', 'JHN-14-27': 'jn-14-27',
  '1CO-13-13': '1co-13-13',
};

export const VERSES: Verse[] = bible.books.flatMap((book) => {
  const displayName = BIBLE_BOOKS.find((item) => item.id === book.id)?.name ?? book.name;
  const referenceName = book.id === 'PSA' ? 'Psaume' : displayName;
  return book.chapters.flatMap((chapter) => chapter.verses.map((verse) => {
    const canonicalId = `${book.id}-${chapter.number}-${verse.number}`;
    return {
      id: legacyIds[canonicalId] ?? canonicalId.toLowerCase(),
      reference: `${referenceName} ${chapter.number}:${verse.number}`,
      text: verse.text,
      translation: bible.translation,
      book: displayName,
    };
  }));
});

function normalize(value: string): string {
  return value.toLocaleLowerCase('fr').replaceAll('œ', 'oe').replaceAll('æ', 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function searchVerses(query: string): Verse[] {
  const needle = normalize(query.trim());
  if (!needle) return [];
  return VERSES.filter((verse) => normalize(`${verse.reference} ${verse.book} ${verse.text}`).includes(needle)).slice(0, 100);
}

export function getVerseOfDay(date: Date = new Date()): Verse {
  const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  const index = ((dayNumber % VERSES.length) + VERSES.length) % VERSES.length;
  return VERSES[index]!;
}
