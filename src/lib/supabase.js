import { createClient } from '@supabase/supabase-js';

const runtimeConfig = typeof window !== 'undefined' ? window.DOA_CONFIG : null;
const url = import.meta.env.VITE_SUPABASE_URL || runtimeConfig?.url;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || runtimeConfig?.anonKey;
export const hasSupabaseConfig = Boolean(url && key);
export const supabase = hasSupabaseConfig ? createClient(url, key) : null;
