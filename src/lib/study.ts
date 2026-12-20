import type { Verse } from '../data/verses';

export type StudyNote = { id: string; verseId: string; reference: string; text: string; updatedAt: string };
export type HighlightColor = 'gold' | 'blue' | 'green' | 'rose';
export type StudyData = { notes: StudyNote[]; highlights: Record<string, HighlightColor>; minutesByDay: Record<string, number>; completedChapters: string[] };
const KEY = 'clover-bible-study-v1';
const empty: StudyData = { notes: [], highlights: {}, minutesByDay: {}, completedChapters: [] };
export function readStudyData(): StudyData {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<StudyData> | null;
    return { notes: Array.isArray(parsed?.notes) ? parsed!.notes! : [], highlights: parsed?.highlights && typeof parsed.highlights === 'object' ? parsed.highlights : {}, minutesByDay: parsed?.minutesByDay && typeof parsed.minutesByDay === 'object' ? parsed.minutesByDay : {}, completedChapters: Array.isArray(parsed?.completedChapters) ? parsed!.completedChapters! : [] };
  } catch { return { ...empty }; }
}
export function writeStudyData(data: StudyData): void { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* stockage local facultatif */ } }
export function saveStudyNote(verse: Verse, text: string): StudyNote[] {
  const data = readStudyData();
  const note: StudyNote = { id: crypto.randomUUID(), verseId: verse.id, reference: verse.reference, text: text.trim(), updatedAt: new Date().toISOString() };
  writeStudyData({ ...data, notes: [note, ...data.notes] });
  return [note, ...data.notes];
}
export function updateStudyNote(id: string, text: string): StudyNote[] { const d = readStudyData(); const notes = d.notes.map(n => n.id === id ? { ...n, text: text.trim(), updatedAt: new Date().toISOString() } : n); writeStudyData({ ...d, notes }); return notes; }
export function deleteStudyNote(id: string): StudyNote[] { const d = readStudyData(); const notes = d.notes.filter(n => n.id !== id); writeStudyData({ ...d, notes }); return notes; }
export function setVerseHighlight(verseId: string, color: HighlightColor | null): Record<string, HighlightColor> { const d = readStudyData(); const highlights = { ...d.highlights }; if (color) highlights[verseId] = color; else delete highlights[verseId]; writeStudyData({ ...d, highlights }); return highlights; }
export function addReadingMinute(date = new Date()): StudyData { const d = readStudyData(); const key = date.toLocaleDateString('en-CA'); d.minutesByDay[key] = (d.minutesByDay[key] || 0) + 1; writeStudyData(d); return d; }
export function markChapterRead(bookId: string, chapter: number, read: boolean): string[] { const d = readStudyData(); const key = `${bookId}:${chapter}`; const completedChapters = read ? [...new Set([...d.completedChapters, key])] : d.completedChapters.filter(x => x !== key); writeStudyData({ ...d, completedChapters }); return completedChapters; }
export function getStudyStats() {
  const d = readStudyData(); const today = new Date(); const key = (date: Date) => date.toLocaleDateString('en-CA');
  const todayMinutes = d.minutesByDay[key(today)] || 0;
  const totalMinutes = Object.values(d.minutesByDay).reduce((sum, n) => sum + n, 0);
  let streak = 0; const cursor = new Date(today); if (!d.minutesByDay[key(cursor)]) cursor.setDate(cursor.getDate() - 1);
  while (d.minutesByDay[key(cursor)] > 0) { streak++; cursor.setDate(cursor.getDate() - 1); }
  const week = Array.from({ length: 7 }, (_, i) => { const date = new Date(today); date.setDate(date.getDate() - (6 - i)); return { label: new Intl.DateTimeFormat('fr-FR', { weekday: 'short' }).format(date), minutes: d.minutesByDay[key(date)] || 0 }; });
  return { todayMinutes, totalMinutes, streak, chaptersRead: d.completedChapters.length, notes: d.notes.length, highlights: Object.keys(d.highlights).length, week };
}
