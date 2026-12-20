import { createClient } from '@supabase/supabase-js';

const runtimeConfig = typeof window === 'undefined' ? undefined : window.__CLOVER_CONFIG__;
const url = import.meta.env.VITE_SUPABASE_URL?.trim() || runtimeConfig?.supabaseUrl?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || runtimeConfig?.supabaseAnonKey?.trim();

export const supabaseConfigured = Boolean(url && anonKey);
export const supabase = supabaseConfigured ? createClient(url!, anonKey!) : null;
