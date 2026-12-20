import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { readFavoriteIds, writeFavoriteIds } from '../lib/storage';

type FavoritesValue = { ids: string[]; toggle: (verseId: string) => void; has: (verseId: string) => boolean };
const FavoritesContext = createContext<FavoritesValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => readFavoriteIds());
  const toggle = useCallback((verseId: string) => {
    setIds((current) => {
      const next = current.includes(verseId) ? current.filter((id) => id !== verseId) : [verseId, ...current];
      writeFavoriteIds(next);
      return next;
    });
  }, []);
  const value = { ids, toggle, has: (verseId: string) => ids.includes(verseId) };
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesValue {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites doit être utilisé dans FavoritesProvider.');
  return context;
}
