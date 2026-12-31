import { isBotAgent } from '@/helpers/agents';
import { settings } from '@/services/settings';

// The client is loaded only when needed, away from the game's bundle.
const client = async () => (await import('@/helpers/supabase')).supabase();

// Stays with the browser, to tell unique players apart.
const trackId = () => {
    const stored = settings.get('trackId');
    if (stored) return stored;
    const id = crypto.randomUUID();
    settings.set('trackId', id);
    return id;
};

// What a visit without `t` is recorded as.
export const DIRECT = 'direct';

// Once per tab, so reloading (the update bubble does) is not another visit. Tracked links are
// recorded by their route, and the panel is not a visit.
export const trackArrival = () => {
    const { pathname, search } = window.location;
    const seen = sessionStorage.getItem('arrived');
    sessionStorage.setItem('arrived', '1');
    // Bots never reach the router, so their tracked links and panel visits are recorded here.
    if (navigator.webdriver || isBotAgent(navigator.userAgent)) {
        const code =
            (pathname === '/getbook' && 'gb') ||
            (pathname === '/qr' && new URLSearchParams(search).get('t'));
        if (!seen) trackVisit(code || DIRECT);
        return;
    }
    const own = ['/qr', '/getbook', '/stats'].includes(pathname);
    if (!seen && !own) trackVisit(DIRECT);
};

// Goes through api/visit.js, which adds where it comes from. Never gets in the way of the player:
// offline or without a database, the visit is just lost.
export const trackVisit = async code => {
    // Local work must not count.
    if (import.meta.env.DEV) return;
    try {
        await fetch('/api/visit', {
            method: 'POST',
            keepalive: true,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                code,
                visitor: trackId(),
                device: window.matchMedia('(pointer: coarse)').matches ? 'mobile' : 'desktop',
                automated: navigator.webdriver === true,
            }),
        });
    } catch {
        // best-effort: ignore
    }
};

const call = async (name, params) => {
    const db = await client();
    if (!db) throw new Error('Faltan las variables de Supabase.');
    const { data, error } = await db.rpc(name, params);
    if (error) throw new Error(error.message);
    return data;
};

// Both are null when the key is wrong.
export const fetchStats = key =>
    call('stats', { p_key: key, p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });

export const fetchVisits = (key, { kind, code, search, sort, dir, page, perPage }) =>
    call('visit_list', {
        p_key: key,
        p_kind: kind,
        p_code: code,
        p_search: search,
        p_sort: sort,
        p_dir: dir,
        p_page: page,
        p_per_page: perPage,
    });

export const fetchOwnVisitors = key => call('own_visitor_list', { p_key: key });

export const markVisitor = (key, visitor, mine) =>
    call('mark_visitor', { p_key: key, p_visitor: visitor, p_mine: mine });
