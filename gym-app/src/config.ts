// Öffentliche Verbindungsdaten des Supabase-Projekts „hantel“.
// Der publishable Key ist für Apps gedacht und darf im Client stehen; geschützt sind die Daten durch
// Row Level Security (jede Tabelle erlaubt nur Zugriff auf Zeilen mit user_id = auth.uid()).
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://tdzqbpwahjntclirygaf.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_UCetPXjZG6APwupA7Dv_1g_JYe1Z1Jf';
