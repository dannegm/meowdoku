import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

let _client = null;

// Null without the variables, so the game works the same without them.
export const supabase = () => {
    if (!SUPABASE_URL || !SUPABASE_KEY) return null;
    _client ??= createClient(SUPABASE_URL, SUPABASE_KEY, { db: { schema: 'purrdoku' } });
    return _client;
};
