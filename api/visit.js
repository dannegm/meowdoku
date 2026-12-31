// Records a visit, adding what only the server sees: the country and city Vercel puts in the
// request headers, and the browser and system read from the user agent. Bots are recorded, flagged as
// such, and the IP is not stored.
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT = /bot\b|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse/i;

// The first that matches wins: in-app browsers and Edge also call themselves Chrome or Safari.
const BROWSERS = [
    ['Instagram', /Instagram/],
    ['Facebook', /FBAN|FBAV/],
    ['TikTok', /musical_ly|BytedanceWebview/i],
    ['Edge', /Edg(e|A|iOS)?\//],
    ['Opera', /OPR\//],
    ['Samsung Internet', /SamsungBrowser/],
    ['Firefox', /Firefox|FxiOS/],
    ['Chrome', /Chrome|CriOS/],
    ['Safari', /Safari/],
];
const SYSTEMS = [
    ['iOS', /iPhone|iPad|iPod/],
    ['Android', /Android/],
    ['Windows', /Windows/],
    ['macOS', /Mac OS X/],
    ['Linux', /Linux/],
];

const match = (list, agent) => list.find(([, pattern]) => pattern.test(agent))?.[0] ?? 'Otro';

// Vercel sends the city URL-encoded.
const cityOf = value => {
    try {
        return value ? decodeURIComponent(value).slice(0, 80) : null;
    } catch {
        return null;
    }
};

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).end();

    const { code, visitor, device, automated } = req.body ?? {};
    const valid =
        /^[a-z0-9-]{1,16}$/.test(code) &&
        UUID.test(visitor) &&
        ['mobile', 'desktop'].includes(device);
    if (!valid) return res.status(400).end();

    const agent = req.headers['user-agent'] ?? '';
    const isBot = automated === true || BOT.test(agent);
    const response = await fetch(`${SUPABASE_URL}/rest/v1/visits`, {
        method: 'POST',
        headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            'Content-Type': 'application/json',
            'Content-Profile': 'purrdoku',
            Prefer: 'return=minimal',
        },
        body: JSON.stringify({
            code,
            visitor,
            device,
            country: req.headers['x-vercel-ip-country']?.slice(0, 2) ?? null,
            city: cityOf(req.headers['x-vercel-ip-city']),
            browser: match(BROWSERS, agent),
            os: match(SYSTEMS, agent),
            is_bot: isBot,
            // To tell which bot it was; not kept for people.
            ...(isBot && { agent: agent.slice(0, 300) }),
        }),
    });

    if (!response.ok) console.error('[visit]', response.status, await response.text());
    return res.status(response.ok ? 204 : 502).end();
}
