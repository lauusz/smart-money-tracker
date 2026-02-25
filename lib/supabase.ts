import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Check your .env file.');
} else {
  if (!supabaseAnonKey.startsWith('ey')) {
    console.warn('WARNING: NEXT_PUBLIC_SUPABASE_ANON_KEY does not look like a valid JWT (should start with "ey..."). Check your Supabase project settings.');
  }
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
);
