import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const inputDir = path.join(root, 'data', 'fraLSG_usfm');
const output = path.join(root, 'src', 'data', 'bible-lsg1910.json');
if (!fs.existsSync(inputDir)) {
  console.error('Dossier introuvable:', inputDir);
  console.error('Téléchargez fraLSG_usfm.zip depuis https://www.ebible.org/details.php?id=fraLSG, décompressez les fichiers .usfm dans data/fraLSG_usfm, puis relancez pnpm bible:import.');
  process.exit(1);
}

const files = fs.readdirSync(inputDir).filter((name) => name.toLowerCase().endsWith('.usfm'));
const books = [];
for (const file of files) {
  const source = fs.readFileSync(path.join(inputDir, file), 'utf8').replace(/^\uFEFF/, '');
  const id = source.match(/^\\id\s+([A-Z0-9]{3})/m)?.[1] ?? path.basename(file, '.usfm').slice(-3).toUpperCase();
  const title = source.match(/^\\h\s+(.+)$/m)?.[1]?.trim() ?? source.match(/^\\toc1\s+(.+)$/m)?.[1]?.trim() ?? id;
  const chapters = new Map();
  let currentChapter = 0;
  let currentVerse = null;
  const lines = source.split(/\r?\n/);
  for (const line of lines) {
    const chapterMatch = line.match(/^\\c\s+(\d+)/);
    if (chapterMatch) { currentChapter = Number(chapterMatch[1]); chapters.set(currentChapter, []); currentVerse = null; continue; }
    const verseMatch = line.match(/^\\v\s+(\d+[a-z]?)\s*(.*)$/);
    if (verseMatch && currentChapter) {
      currentVerse = { number: verseMatch[1], text: clean(verseMatch[2]) };
      chapters.get(currentChapter).push(currentVerse);
    } else if (currentVerse && line.trim() && !line.trim().startsWith('\\')) {
      currentVerse.text = `${currentVerse.text} ${clean(line)}`.trim();
    }
  }
  books.push({ id, name: title, chapters: [...chapters].map(([number, verses]) => ({ number, verses })) });
}
books.sort((a, b) => a.id.localeCompare(b.id));
const verseCount = books.reduce((sum, book) => sum + book.chapters.reduce((n, chapter) => n + chapter.verses.length, 0), 0);
if (books.length < 60 || verseCount < 20000) throw new Error(`Import incomplet : ${books.length} livres, ${verseCount} versets détectés. Vérifiez les fichiers USFM.`);
fs.writeFileSync(output, JSON.stringify({ translation: 'Louis Segond 1910', source: 'eBible.org — fraLSG (domaine public)', importedAt: new Date().toISOString(), books }, null, 2));
console.log(`Import terminé : ${books.length} livres, ${verseCount} versets.`);

function clean(value) {
  return value
    .replace(/\\(?:add|wj|nd|qt|f|x)\*?/g, '')
    .replace(/\\[a-z0-9]+\*?/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}
