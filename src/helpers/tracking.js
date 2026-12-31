import { settings } from '@/services/settings';

// The client is loaded only when needed, away from the game's bundle.
const client = async () => (await import('@/helpers/supabase')).supabase();

const visitorId = () => {
    const stored = settings.get('visitor');
    if (stored) return stored;
    const id = crypto.randomUUID();
    settings.set('visitor', id);
    return id;
};

// Never gets in the way of the player: offline or without a database, the visit is just lost.
export const trackVisit = async code => {
    if (!code) return;
    try {
        const db = await client();
        await db?.from('visits').insert({
            code,
            visitor: visitorId(),
            device: window.matchMedia('(pointer: coarse)').matches ? 'mobile' : 'desktop',
        });
    } catch {
        // best-effort: ignore
    }
};

// Null when the key is wrong.
export const fetchStats = async key => {
    const db = await client();
    if (!db) throw new Error('Faltan las variables de Supabase.');
    const { data, error } = await db.rpc('stats', {
        p_key: key,
        p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    if (error) throw new Error(error.message);
    return data;
};
