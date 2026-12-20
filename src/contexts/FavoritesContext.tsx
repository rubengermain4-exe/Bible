import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { clearGuestFavoriteIds, readAccountFavoriteIds, readFavoriteIds, writeAccountFavoriteIds, writeFavoriteIds } from '../lib/storage';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

type FavoritesValue = {
  ids: string[];
  toggle: (verseId: string) => void;
  has: (verseId: string) => boolean;
  syncError: string | null;
};
const FavoritesContext = createContext<FavoritesValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<string[]>(() => readFavoriteIds());
  const [syncError, setSyncError] = useState<string | null>(null);

  // Merge local guest favorites with cloud favorites after sign-in; never discard either set.
  useEffect(() => {
    if (!user || !supabase) {
      setIds(readFavoriteIds());
      setSyncError(null);
      return;
    }
    let active = true;
    void (async () => {
      const { data, error } = await supabase
        .from('user_favorites')
        .select('verse_id')
        .eq('user_id', user.id);
      if (!active) return;
      if (error) {
        setSyncError('Favoris non synchronisés. Appliquez la migration Supabase user_favorites.');
        return;
      }
      const cloudIds = (data ?? []).map((row) => row.verse_id as string);
      const guestIds = readFavoriteIds();
      const localIds = [...new Set([...readAccountFavoriteIds(user.id), ...guestIds])];
      const merged = [...new Set([...cloudIds, ...localIds])];
      setIds(merged);
      writeAccountFavoriteIds(user.id, merged);
      clearGuestFavoriteIds();
      const missing = localIds.filter((id) => !cloudIds.includes(id));
      if (missing.length) {
        const { error: insertError } = await supabase
          .from('user_favorites')
          .upsert(missing.map((verse_id) => ({ user_id: user.id, verse_id })), { onConflict: 'user_id,verse_id', ignoreDuplicates: true });
        if (!active) return;
        if (insertError) setSyncError('Certains favoris locaux n’ont pas pu être synchronisés.');
        else setSyncError(null);
      } else {
        setSyncError(null);
      }
    })();
    return () => { active = false; };
  }, [user?.id]);

  const toggle = useCallback((verseId: string) => {
    setIds((current) => {
      const exists = current.includes(verseId);
      const next = exists ? current.filter((id) => id !== verseId) : [verseId, ...current];
      if (user) writeAccountFavoriteIds(user.id, next);
      else writeFavoriteIds(next);
      if (user && supabase) {
        const request = exists
          ? supabase.from('user_favorites').delete().eq('user_id', user.id).eq('verse_id', verseId)
          : supabase.from('user_favorites').upsert({ user_id: user.id, verse_id: verseId }, { onConflict: 'user_id,verse_id' });
        void request.then(({ error }) => setSyncError(error ? 'Un favori n’a pas pu être synchronisé.' : null));
      }
      return next;
    });
  }, [user?.id]);

  const value = { ids, toggle, has: (verseId: string) => ids.includes(verseId), syncError };
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesValue {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites doit être utilisé dans FavoritesProvider.');
  return context;
}
