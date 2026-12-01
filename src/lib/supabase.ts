import { createClient } from '@supabase/supabase-js';

const fallbackUrl = 'https://metdeabubziekmaooyzi.supabase.co';
const fallbackKey = 'sb_publishable_7rhBkvvnYi-ZRh-JutNrMA_GN0PXuu6';

const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const envKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

const supabaseUrl = envUrl && envUrl.startsWith('http') ? envUrl : fallbackUrl;
const supabaseKey = envKey && envKey.length > 0 ? envKey : fallbackKey;

export const supabase = createClient(supabaseUrl, supabaseKey);