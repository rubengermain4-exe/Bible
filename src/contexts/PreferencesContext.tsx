import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Theme } from '../lib/storage';
import { readPreferences, writePreferences } from '../lib/storage';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

type PreferencesValue = {
  theme: Theme;
  dailyGoalMinutes: number;
  syncError: string | null;
  setTheme: (theme: Theme) => void;
  setDailyGoalMinutes: (minutes: number) => void;
};

const PreferencesContext = createContext<PreferencesValue | null>(null);
const allowedGoals = [5, 10, 15, 20, 30];

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [theme, setThemeState] = useState<Theme>(() => readPreferences().theme);
  const [dailyGoalMinutes, setGoalState] = useState(() => readPreferences().dailyGoalMinutes);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writePreferences({ theme, dailyGoalMinutes });
  }, [theme, dailyGoalMinutes]);

  useEffect(() => {
    if (!user || !supabase) return;
    let current = true;
    void supabase.from('user_preferences')
      .select('theme, daily_goal_minutes')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!current) return;
        if (error) {
          setSyncError('Préférences distantes indisponibles. Vérifiez la migration Supabase et ses règles RLS.');
          return;
        }
        if (data) {
          setThemeState(data.theme === 'dark' ? 'dark' : 'light');
          if (allowedGoals.includes(data.daily_goal_minutes)) setGoalState(data.daily_goal_minutes);
        }
        setSyncError(null);
      });
    return () => { current = false; };
  }, [user?.id]);

  const save = (nextTheme: Theme, nextGoal: number) => {
    if (!user || !supabase) return;
    void supabase.from('user_preferences').upsert({
      user_id: user.id,
      theme: nextTheme,
      daily_goal_minutes: nextGoal,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' }).then(({ error }) => {
      setSyncError(error ? 'Impossible d’enregistrer la préférence sur Supabase.' : null);
    });
  };

  const value = useMemo<PreferencesValue>(() => ({
    theme,
    dailyGoalMinutes,
    syncError,
    setTheme(nextTheme) {
      setThemeState(nextTheme);
      save(nextTheme, dailyGoalMinutes);
    },
    setDailyGoalMinutes(minutes) {
      if (!allowedGoals.includes(minutes)) return;
      setGoalState(minutes);
      save(theme, minutes);
    },
  }), [theme, dailyGoalMinutes, syncError, user?.id]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesValue {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences doit être utilisé dans PreferencesProvider.');
  return context;
}
