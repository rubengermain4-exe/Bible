import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

type AuthResult = { error: string | null };
type Profile = { id: string; display_name: string; avatar_url: string | null; updated_at?: string };
type AuthContextValue = {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  profileLoading: boolean;
  loading: boolean;
  configured: boolean;
  recoveryMode: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signUp: (email: string, password: string, displayName: string) => Promise<AuthResult>;
  resetPassword: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  updateProfile: (displayName: string) => Promise<AuthResult>;
  clearRecoveryMode: () => void;
  signOut: () => Promise<AuthResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [profileLoading, setProfileLoading] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(
    () => typeof window !== 'undefined' && window.location.hash.includes('type=recovery'),
  );

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true);
      if (event === 'SIGNED_OUT') {
        setProfile(null);
        setRecoveryMode(false);
      }
      setLoading(false);
    });

    void (async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!mounted) return;
        if (error) console.error('Supabase session could not be restored:', error.message);
        setSession(data.session);
      } catch (error: unknown) {
        if (!mounted) return;
        console.error('Supabase session restoration failed:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !session?.user) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    const activeUser = session.user;
    let current = true;
    setProfileLoading(true);
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, display_name, avatar_url, updated_at')
          .eq('id', activeUser.id)
          .maybeSingle();

        if (!current) return;
        if (error) {
          console.error('Unable to load Clover profile:', error.message);
          setProfile(null);
          setProfileLoading(false);
          return;
        }

        if (data) {
          const metadataName = String(activeUser.user_metadata?.display_name ?? activeUser.user_metadata?.full_name ?? activeUser.user_metadata?.name ?? '').trim();
          const metadataAvatar = String(activeUser.user_metadata?.avatar_url ?? activeUser.user_metadata?.picture ?? '').trim();
          if ((!data.display_name && metadataName) || (!data.avatar_url && metadataAvatar)) {
            const { data: refreshed, error: refreshError } = await supabase.from('profiles')
              .upsert({ id: activeUser.id, display_name: data.display_name || metadataName, avatar_url: data.avatar_url || metadataAvatar || null }, { onConflict: 'id' })
              .select('id, display_name, avatar_url, updated_at')
              .single();
            if (!current) return;
            if (refreshError) console.warn('Could not enrich Clover profile from provider metadata:', refreshError.message);
            setProfile((refreshed ?? data) as Profile);
          } else {
            setProfile(data as Profile);
          }
          setProfileLoading(false);
          return;
        }

        // Repair profiles for accounts created before the profile trigger was installed.
        const fallbackName = String(activeUser.user_metadata?.display_name ?? activeUser.user_metadata?.full_name ?? activeUser.user_metadata?.name ?? '');
        const { data: created, error: createError } = await supabase
          .from('profiles')
          .upsert({ id: activeUser.id, display_name: fallbackName, avatar_url: String(activeUser.user_metadata?.avatar_url ?? activeUser.user_metadata?.picture ?? '') || null }, { onConflict: 'id' })
          .select('id, display_name, avatar_url, updated_at')
          .single();

        if (!current) return;
        if (createError) console.error('Unable to initialize Clover profile:', createError.message);
        setProfile(created ? created as Profile : null);
        setProfileLoading(false);
      } catch (error: unknown) {
        if (!current) return;
        console.error('Profile loading failed:', error);
        setProfileLoading(false);
      }
    })();

    return () => { current = false; };
  }, [session?.user?.id]);

  const value = useMemo<AuthContextValue>(() => ({
    user: session?.user ?? null,
    session,
    profile,
    profileLoading,
    loading,
    configured: Boolean(supabase),
    recoveryMode,
    async signIn(email, password) {
      if (!supabase) return { error: 'Supabase n’est pas configuré.' };
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error: error?.message ?? null };
    },
    async signInWithGoogle() {
      if (!supabase) return { error: 'Supabase n’est pas configuré.' };
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth`,
          queryParams: { prompt: 'select_account' },
        },
      });
      return { error: error?.message ?? null };
    },
    async signUp(email, password, displayName) {
      if (!supabase) return { error: 'Supabase n’est pas configuré.' };
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } },
      });
      return { error: error?.message ?? null };
    },
    async resetPassword(email) {
      if (!supabase) return { error: 'Supabase n’est pas configuré.' };
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`,
      });
      return { error: error?.message ?? null };
    },
    async updatePassword(password) {
      if (!supabase) return { error: 'Supabase n’est pas configuré.' };
      const { error } = await supabase.auth.updateUser({ password });
      if (!error) setRecoveryMode(false);
      return { error: error?.message ?? null };
    },
    async updateProfile(displayName) {
      if (!supabase || !session?.user) return { error: 'Vous devez être connecté pour modifier votre profil.' };
      const trimmed = displayName.trim();
      if (trimmed.length < 2 || trimmed.length > 60) return { error: 'Le nom doit contenir entre 2 et 60 caractères.' };

      const { data, error } = await supabase.from('profiles')
        .upsert({ id: session.user.id, display_name: trimmed, updated_at: new Date().toISOString() }, { onConflict: 'id' })
        .select('id, display_name, avatar_url, updated_at')
        .single();
      if (error) return { error: error.message };

      const { error: metadataError } = await supabase.auth.updateUser({ data: { display_name: trimmed } });
      setProfile(data as Profile);
      if (metadataError) console.warn('Profile saved, but auth metadata could not be refreshed:', metadataError.message);
      return { error: null };
    },
    clearRecoveryMode() {
      setRecoveryMode(false);
    },
    async signOut() {
      if (!supabase) return { error: 'Supabase n’est pas configuré.' };
      const { error } = await supabase.auth.signOut();
      return { error: error?.message ?? null };
    },
  }), [session, profile, profileLoading, loading, recoveryMode]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans AuthProvider.');
  return context;
}
