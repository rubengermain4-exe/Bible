export type Theme = 'light' | 'dark';

export type SavedPreferences = {
  theme: Theme;
  dailyGoalMinutes: number;
};

const PREFERENCES_KEY = 'clover-bible-preferences-v1';
const FAVORITES_KEY = 'clover-bible-favorites-v1';
const accountFavoritesKey = (userId: string) => `clover-bible-favorites-v1:${userId}`;

export function readPreferences(): SavedPreferences {
  const fallback: SavedPreferences = { theme: 'light', dailyGoalMinutes: 15 };
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return fallback;
    const value = JSON.parse(raw) as Partial<SavedPreferences>;
    const allowedGoals = [5, 10, 15, 20, 30];
    return {
      theme: value.theme === 'dark' ? 'dark' : 'light',
      dailyGoalMinutes: allowedGoals.includes(value.dailyGoalMinutes ?? -1) ? value.dailyGoalMinutes! : fallback.dailyGoalMinutes,
    };
  } catch {
    return fallback;
  }
}

export function writePreferences(preferences: SavedPreferences): void {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  } catch {
    // L'application reste utilisable si le navigateur bloque le stockage local.
  }
}

export function readFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function writeFavoriteIds(ids: string[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // Les favoris restent affichés pendant cette session si le stockage est indisponible.
  }
}

export function readAccountFavoriteIds(userId: string): string[] {
  try {
    const raw = localStorage.getItem(accountFavoritesKey(userId));
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch { return []; }
}

export function writeAccountFavoriteIds(userId: string, ids: string[]): void {
  try { localStorage.setItem(accountFavoritesKey(userId), JSON.stringify(ids)); } catch { /* Le cache local est facultatif. */ }
}

export function clearGuestFavoriteIds(): void {
  try { localStorage.removeItem(FAVORITES_KEY); } catch { /* Le stockage local est facultatif. */ }
}
