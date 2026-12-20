import { describe, expect, it } from 'vitest';
import { getVerseOfDay, searchVerses } from './verses';

describe('catalogue d’extraits bibliques', () => {
  it('renvoie un verset stable durant une même journée locale', () => {
    const morning = getVerseOfDay(new Date(2026, 11, 20, 8, 0));
    const evening = getVerseOfDay(new Date(2026, 11, 20, 21, 0));
    expect(morning.id).toBe(evening.id);
    expect(morning.reference).toBeTruthy();
  });

  it('recherche dans le texte et les références sans sensibilité aux accents', () => {
    expect(searchVerses('coeur').map((verse) => verse.id)).toContain('pr-3-5');
    expect(searchVerses('psaume 23')[0]?.reference).toBe('Psaume 23:1');
    expect(searchVerses('   ')).toEqual([]);
  });
});
