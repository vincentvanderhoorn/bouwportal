import { createClient, SupabaseClient } from "@supabase/supabase-js";

// CRA stelt alleen env-variabelen met REACT_APP_-prefix beschikbaar in de browser.
const url = process.env.REACT_APP_SUPABASE_URL;
const anonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

// Of Supabase is geconfigureerd; zo niet, valt de app terug op de statische data.
export const supabaseGeconfigureerd = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = supabaseGeconfigureerd
  ? createClient(url as string, anonKey as string)
  : null;
