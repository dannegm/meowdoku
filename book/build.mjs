import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import QRCode from 'qrcode';

// Source of the printed book "Purrdoku". See book/README.md.
const REPO = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const BUILD = `${REPO}/book/out`;
const MOCKUPS = `${REPO}/book/mockups/project`;
const { colorDistance, oklchToHex } = await import(`${REPO}/src/helpers/color-distance.js`);
const LEVELS = JSON.parse(readFileSync(`${REPO}/book/puzzles.json`, 'utf8'));
const FAVICON = readFileSync(`${REPO}/public/favicon.svg`, 'utf8');
const regionSource = readFileSync(`${REPO}/src/constants/regions.js`, 'utf8');
const REGIONS = [...regionSource.matchAll(/l: ([\d.]+), c: ([\d.]+), h: ([\d.]+)/g)].map(m => ({ l: +m[1], c: +m[2], h: +m[3] }));
const { PALETTES } = await import(`${REPO}/src/constants/palettes.js`);
const { CATS } = await import(`${REPO}/src/constants/cats.js`);
const HEX = PALETTES.find(p => p.id === 'pastel').colors;

// Same color assignment as the app.
const DIST = REGIONS.map(a => REGIONS.map(b => colorDistance(a, b)));
const bestBy = (items, score) => items.reduce((best, item) => (score(item) > score(best) ? item : best));
const closest = (color, others) => Math.min(...others.map(o => DIST[color][o]));
const paint = (size, regions) => {
    const all = REGIONS.map((_, i) => i);
    const borders = new Map([...new Set(regions)].map(r => [r, new Set()]));
    regions.forEach((r, cell) => {
        [cell % size > 0 && cell - 1, cell % size < size - 1 && cell + 1, cell - size, cell + size].forEach(n => {
            if (n !== false && regions[n] !== undefined && regions[n] !== r) borders.get(r).add(regions[n]);
        });
    });
    const picked = [0];
    while (picked.length < borders.size) picked.push(bestBy(all.filter(i => !picked.includes(i)), i => closest(i, picked)));
    const colors = new Map();
    [...borders.keys()].sort((a, b) => borders.get(b).size - borders.get(a).size).forEach(r => {
        const painted = [...borders.get(r)].filter(o => colors.has(o)).map(o => colors.get(o));
        const color = painted.length ? bestBy(picked, i => closest(i, painted)) : picked[0];
        colors.set(r, color);
        picked.splice(picked.indexOf(color), 1);
    });
    return regions.map(r => colors.get(r));
};

const level = id => {
    const l = LEVELS[id - 1];
    const regions = paint(l.size, [...l.regions].map(c => parseInt(c, 16)));
    return { id, size: l.size, regions, cats: [...l.solution].map((c, row) => row * l.size + parseInt(c, 16)) };
};

const C_INK = '#4a2440', C_LIGHT = '#fff5e6';
const PATCHES = {
    left: 'M9 55C10 36 24 25 42 22c4 14-3 24-13 29S14 56 9 55Z',
    right: 'M91 55C90 36 76 25 58 22c-4 14 3 24 13 29s15 5 20 4Z',
    blaze: 'M50 23c4 14 6 27 15 37 11 4 17 11 15 18-8 9-18 13-30 13s-22-4-30-13c-2-7 4-14 15-18 9-10 11-23 15-37Z',
    mask: 'M50 38c8 9 27 16 27 32 0 13-13 20-27 20S23 83 23 70c0-16 19-23 27-32Z',
    chin: 'M22 80c10-4 20-5 30-1-2 7-5 11-8 12-9-1-17-5-22-11Z',
};
const cat = (size, extra = '', coat = 'naranja') => {
    const c = CATS.find(item => item.id === coat);
    const hex = oklchToHex;
    const fur = hex(c.fur);
    const darkAt = name => (c.patches?.find(([n]) => n === name)?.[1] ?? c.fur).l < 0.5;
    const blaze = c.patches?.some(([n]) => n === 'blaze');
    const darkMouth = !blaze && darkAt('mask');
    const eyes = [33, 67].map(x => `<ellipse cx="${x}" cy="56" rx="8" ry="9.5" fill="${c.iris ? hex(c.iris) : C_INK}"/>${c.iris ? `<ellipse cx="${x}" cy="56.5" rx="4.5" ry="7" fill="${C_INK}"/>` : ''}<circle cx="${x + 2.5}" cy="52.5" r="3" fill="#fff"/><circle cx="${x - 2}" cy="60" r="1.6" fill="#fff"/>`).join('');
    return `<svg width="${size}" height="${size}" aria-hidden="true" ${extra} viewBox="0 0 100 100" style="overflow:visible">
<g fill="${c.ears ? hex(c.ears) : fur}" stroke="${C_INK}" stroke-width="4.5" stroke-linejoin="round"><path d="${c.leftEar ?? 'M12 50 13 15q1-9 9-5l27 17Z'}"/><path d="M88 50 87 15q-1-9-9-5L51 27Z"/></g>
<g fill="#ff8fb1"><path d="M19 35 20 19l15 10Z"/><path d="M81 35 80 19 65 29Z"/></g>
<path d="M50 21c27 0 43 17 43 37 0 23-19 34-43 34S7 81 7 58c0-20 16-37 43-37Z" fill="${fur}" stroke="${C_INK}" stroke-width="4.5"/>
${(c.patches ?? []).map(([n, color]) => `<path d="${PATCHES[n]}" fill="${hex(color)}"/>`).join('')}
${c.stripes ? `<g stroke="${hex(c.stripes)}" stroke-width="5" stroke-linecap="round"><path d="M50 27v11M37 29l3 8M63 29l-3 8"/></g>` : ''}
${c.spots ? `<g fill="${hex(c.spots)}"><circle cx="50" cy="31" r="4"/><circle cx="36" cy="37" r="3"/><circle cx="64" cy="37" r="3"/><circle cx="17" cy="58" r="3"/><circle cx="83" cy="58" r="3"/></g>` : ''}
${!blaze && !darkMouth ? `<ellipse cx="50" cy="75" rx="21" ry="13" fill="${C_LIGHT}"/>` : ''}
<g fill="#ff6f91" opacity="0.55"><ellipse cx="20" cy="70" rx="8" ry="5"/><ellipse cx="80" cy="70" rx="8" ry="5"/></g>
${eyes}
<path d="M45 68.5q5-3 10 0-1 5-5 6-4-1-5-6Z" fill="#e8557f"/>
<path d="M50 74v3c-1 5-8 5-10 1m10-1c1 5 8 5 10 1" fill="none" stroke="${darkMouth ? C_LIGHT : C_INK}" stroke-width="3" stroke-linecap="round"/>
<g stroke="${C_INK}" stroke-width="2.5" stroke-linecap="round"><path d="M14 61 0 58M15 77 2 82M86 61l14-3M85 77l13 5"/></g>
</svg>`;
};

// Same look as the app: dark frame, rounded cells with gaps, and its X marks and cat.
const BOARD_BG = '#080514', BOARD_INK = '#1b0e2d';
const isDark = () => false;

const board = ({ size, regions, cats }, px, { solved = false, marks = [], placed = [], label, classic = false, spots } = {}) => {
    const colors = classic ? REGIONS.map(oklchToHex) : HEX;
    // The cover dresses each cat like the app: the coat that stands out most on its tile.
    // On the cover every cat has its own color.
    const worn = [];
    const coatFor = c => {
        if (!classic) return 'negro';
        const free = ['naranja', 'blanco', 'negro', 'siames', 'gris'].filter(id => !worn.includes(id));
        const contrast = id => colorDistance(CATS.find(item => item.id === id).fur, REGIONS[c]);
        const best = free.slice(0, 2).reduce((a, id) => (contrast(id) > contrast(a) ? id : a));
        worn.push(best);
        return best;
    };
    // Gap and radius follow the app's formulas, measured on its ~370px board.
    const scale = px / 370;
    const gap = Math.max(0.125, 0.5 - size * 0.025) * 16 * scale;
    const radius = Math.max(0.25, 1 - size * 0.06) * 16 * scale;
    const pad = 6 * scale;
    const cell = (px - pad * 2 - gap * (size - 1)) / size;
    const at = i => [pad + (i % size) * (cell + gap), pad + Math.floor(i / size) * (cell + gap)];
    const n = v => +v.toFixed(2);

    let body = `<rect width="${px}" height="${px}" rx="${n(radius + pad)}" fill="${BOARD_BG}"/>`;
    regions.forEach((c, i) => {
        const [x, y] = at(i);
        body += `<rect x="${n(x)}" y="${n(y)}" width="${n(cell)}" height="${n(cell)}" rx="${n(radius)}" fill="${colors[c]}"/>`;
    });
    for (const i of marks) {
        const [x, y] = at(i);
        const k = (cell * 0.6) / 24;
        body += `<path d="M6 6l12 12M18 6 6 18" transform="translate(${n(x + cell * 0.2)} ${n(y + cell * 0.2)}) scale(${n(k)})" stroke="${classic && REGIONS[regions[i]].l < 0.66 ? '#fff' : BOARD_INK}" stroke-opacity="0.8" stroke-width="6" stroke-linecap="round" fill="none"/>`;
    }
    for (const i of solved ? cats : placed) {
        const [x, y] = at(i);
        const coat = coatFor(regions[i]);
        spots?.push({ coat, x: x + cell / 2, y: y + cell / 2, r: cell * 0.42 });
        body += cat(n(cell * 0.83), `x="${n(x + cell * 0.085)}" y="${n(y + cell * 0.085)}"`, coat);
    }
    return `<svg width="${px}" height="${px}" viewBox="0 0 ${px} ${px}" role="img" aria-label="${label ?? `Tablero ${size} por ${size}`}" style="display:block">${body}</svg>`;
};

const INK = '#2a1b45', PAPER = '#fffaf3', NIGHT = '#22163a', ORANGE = '#ffac5f', MUTED = '#6b5d85';
const F = "font-family:Fredoka,sans-serif";

const page = (title, bg, color, inner, extra = '') => `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Fredoka:wght@500;600;700&family=Nunito:wght@500;600;700&display=swap">
<style>body{margin:0}</style>
</helmet>
<div style="width:816px;height:816px;box-sizing:border-box;position:relative;overflow:hidden;background:${bg};color:${color};font-family:Nunito,sans-serif;display:flex;flex-direction:column;${extra}">
${inner}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":816,"height":816}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;

const folio = (n, color = MUTED) => `<div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700;color:${color}"><span>purrdoku</span><span>${n}</span></div>`;
const h = (size, text, extra = '') => `<h1 style="margin:0;${F};font-weight:600;font-size:${size}px;line-height:1.05;${extra}">${text}</h1>`;

const files = {};
const COAT = { Pan: 'negro', Haku: 'blanco' };
// The cat and, beside it, its speech bubble, aligned at the top.
const guide = (name, text, { center = false, bg = '#f4e9da' } = {}) => {
    const align = center ? 'center' : 'flex-start';
    const tail = center ? 'left:50%;margin-left:-11px' : 'left:19px';
    return `<div style="display:flex;flex-direction:column;align-items:${align};gap:14px;color:${INK}"><div style="position:relative;background:${bg};border-radius:20px;padding:12px 20px;font-size:16px;line-height:1.45;max-width:520px;text-align:${center ? 'center' : 'left'}">${text}<span style="position:absolute;bottom:-11px;${tail};width:22px;height:12px;background:${bg};clip-path:polygon(0 0,100% 0,50% 100%)"></span></div><div style="display:flex;flex-direction:column;align-items:center;width:60px">${cat(56, '', COAT[name])}<span style="font-size:13px;font-weight:700">${name}</span></div></div>`;
};

// Pan and Haku side by side, each named like on the cover: handwritten, with a loopy arrow.
const duo = size => {
    const left = 300 - 9 - size;
    const [x, y] = [left - 10, 40 + size * 0.55];
    const arrow = `<path d="M${x - 96} ${y - 40}C${x - 94} ${y - 2} ${x - 40} ${y + 6} ${x - 44} ${y - 24}C${x - 48} ${y - 50} ${x - 76} ${y - 20} ${x - 56} ${y - 4}C${x - 40} ${y + 10} ${x - 18} ${y + 8} ${x} ${y}M${x} ${y}l-13.8 -2.4M${x} ${y}l-7.4 11.9" fill="none" stroke="#ff6f91" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const name = (label, center, turn) => `<span style="position:absolute;left:${center - 50}px;top:${y - 90}px;width:100px;text-align:center;font-family:Caveat,cursive;font-size:44px;font-weight:700;line-height:44px;color:#ff6f91;transform:rotate(${turn}deg)">${label}</span>`;
    return `<div style="position:relative;width:600px;height:${size + 40}px">
<div style="position:absolute;left:${left}px;top:40px;display:flex;gap:18px">${cat(size, '', 'negro')}${cat(size, '', 'blanco')}</div>
<svg width="600" height="${size + 40}" aria-hidden="true" style="position:absolute;left:0;top:0;overflow:visible">${arrow}<g transform="translate(600 0) scale(-1 1)">${arrow}</g></svg>
${name('Pan', x - 100, -11)}${name('Haku', 600 - x + 100, 9)}
</div>`;
};

// Cover
// A half-solved 5x5 from the daily pool, so it repeats none of the examples inside.
const DAILY = JSON.parse(readFileSync(`${REPO}/src/constants/daily-levels.json`, 'utf8'));
// Of all the daily 5x5 boards and pairs of cats, the one whose colors, cats and X marks spread the
// most over the whole grid.
const ruledOut = (regions, cats, found) => [...Array(25).keys()].filter(i => !cats.includes(i) && found.some(c => {
    const [r, k, rr, kk] = [Math.floor(c / 5), c % 5, Math.floor(i / 5), i % 5];
    return r === rr || k === kk || regions[i] === regions[c] || (Math.abs(rr - r) < 2 && Math.abs(kk - k) < 2);
}));
const options = DAILY.filter(item => item.size === 5).flatMap(entry => {
    const regions = paint(5, [...entry.regions].map(c => parseInt(c, 16)));
    const cats = [...entry.solution].map((c, row) => row * 5 + parseInt(c, 16));
    const smallest = Math.min(...[...new Set(regions)].map(c => regions.filter(x => x === c).length));
    return cats.flatMap((first, i) => cats.slice(i + 1).map(second => {
        const found = [first, second];
        const crossed = ruledOut(regions, cats, found);
        const quadrants = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([qr, qc]) =>
            [...crossed, ...found].filter(cell => (Math.floor(cell / 5) > 2 ? 1 : 0) === qr && (cell % 5 > 2 ? 1 : 0) === qc).length /
            ((qr ? 2 : 3) * (qc ? 2 : 3)));
        const apart = Math.abs(Math.floor(first / 5) - Math.floor(second / 5)) + Math.abs((first % 5) - (second % 5));
        const filled = (crossed.length + 2) / 25;
        // Even filling counts most; then far apart cats, balanced regions and room left to play.
        const score = -(Math.max(...quadrants) - Math.min(...quadrants)) * 10 + apart + smallest * 2 - Math.abs(filled - 0.6) * 30;
        return { size: 5, regions, cats, found, crossed, score };
    }));
});
const sample = options.reduce((best, item) => (item.score > best.score ? item : best));
const { found } = sample;
// Only some of the X marks, as in a game still under way.
const crossed = sample.crossed.filter((_, i) => i % 3 !== 1);
const at = c => `${Math.floor(c / 5)},${c % 5}`;
console.log('cover cats', found.map(at).join(' '), 'filled', crossed.length + 2);
const spots = [];
const mosaic = board(sample, 372, { placed: found, marks: crossed, classic: true, label: 'Tablero de muestra a medio resolver', spots });
// A name in each margin, with a loopy arrow to its cat. The board's top left corner on the cover:
const BOARD_AT = { x: 222, y: 236 };
const callouts = () => {
    const named = Object.entries(COAT)
        .map(([name, coat]) => ({ name, ...spots.find(spot => spot.coat === coat) }))
        .filter(spot => spot.r)
        .sort((a, b) => a.x - b.x);
    return named.map(({ name, x, y, r }, i) => {
        const side = i ? 1 : -1;
        // A cat on the top row is reached from above, so the arrow stays off the grid.
        const above = y < 100;
        // Half a cell plus some air, so the tip points at the square without touching it.
        const reach = r / 0.84 + 10;
        const target = above ? { x: BOARD_AT.x + x, y: BOARD_AT.y + y - reach } : { x: BOARD_AT.x + x + side * reach, y: BOARD_AT.y + y };
        const label = above ? { x: 704, y: target.y - 14 } : { x: i ? 706 : 110, y: Math.min(560, Math.max(280, target.y + (i ? 80 : -80))) };
        const from = { x: label.x - side * 6, y: label.y + (i ? -30 : 24) };
        const [dx, dy] = [target.x - from.x, target.y - from.y];
        const length = Math.hypot(dx, dy);
        // A point `t` of the way to the cat, `o` pixels off the straight line.
        const at = (t, o) => `${(from.x + dx * t - (dy / length) * o * side).toFixed(1)} ${(from.y + dy * t + (dx / length) * o * side).toFixed(1)}`;
        const near = (ax, ay) => `${(target.x + ax).toFixed(1)} ${(target.y + ay).toFixed(1)}`;
        const path = above ? `M${near(160, -18)}C${near(134, -28)} ${near(96, -36)} ${near(91, -20)}C${near(87, 0)} ${near(122, 0)} ${near(116, -22)}C${near(106, -42)} ${near(2, -46)} ${near(0, 0)}` : `M${at(0, 0)}C${at(0.25, -30)} ${at(0.66, -26)} ${at(0.58, 14)}C${at(0.5, 48)} ${at(0.28, 24)} ${at(0.46, -4)}C${at(0.64, -30)} ${at(0.84, -16)} ${at(1, 0)}`;
        const tail = (above ? near(2, -30) : at(0.84, -16)).split(' ').map(Number);
        // The top arrow's head leans a few degrees off its line.
        const angle = Math.atan2(target.y - tail[1], target.x - tail[0]) + (above ? (10 * Math.PI) / 180 : 0);
        const head = [-0.6, 0.6].map(turn => `M${target.x.toFixed(1)} ${target.y.toFixed(1)}l${(-16 * Math.cos(angle + turn)).toFixed(1)} ${(-16 * Math.sin(angle + turn)).toFixed(1)}`).join('');
        return `<svg width="816" height="816" viewBox="0 0 816 816" aria-hidden="true" style="position:absolute;left:0;top:0;pointer-events:none"><path d="${path}${head}" fill="none" stroke="#ff6f91" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span style="position:absolute;left:${label.x - 60}px;top:${label.y - 24}px;width:120px;text-align:center;font-family:Caveat,cursive;font-size:48px;font-weight:700;line-height:48px;color:#ff6f91;transform:rotate(${i ? 9 : -11}deg)">${name}</span>`;
    }).join('');
};
files['Main.dc.html'] = page('Portada', NIGHT, PAPER, `
<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">
${h(92, 'purrdoku', 'letter-spacing:-1px')}
<p style="margin:0;font-size:22px;color:#cfc4e6">Un sudoku, pero con gatos</p>
</div>
<div style="display:flex">${mosaic}</div>
<div style="display:flex;align-items:center;gap:14px;${F};font-size:26px;font-weight:600">
<span style="background:${ORANGE};color:${INK};padding:6px 20px;border-radius:999px">100 acertijos</span>
<span style="color:#cfc4e6">de 5×5 a 15×15</span>
</div>
<span style="${F};font-size:20px;font-weight:600">Daniel García</span>
${callouts()}`, 'align-items:center;justify-content:space-between;padding:52px 68px 44px');

// Instructions 1: rules
const demo = { size: 5, regions: level(1).regions, cats: level(1).cats };
const rule = (n, title, text) => `<div style="display:flex;gap:14px"><span style="flex:none;width:36px;height:36px;border-radius:999px;background:${ORANGE};display:flex;align-items:center;justify-content:center;${F};font-size:19px;font-weight:600">${n}</span><div style="display:flex;flex-direction:column;gap:2px"><span style="${F};font-size:21px;font-weight:600">${title}</span><span style="font-size:16px;line-height:1.4;color:${MUTED}">${text}</span></div></div>`;
files['Reglas.dc.html'] = page('Cómo se juega', PAPER, INK, `
${h(46, 'Cómo se juega')}
<p style="margin:0;font-size:18px;line-height:1.5">Acomoda los gatos en el tablero respetando cuatro reglas. Cada acertijo tiene una sola solución y se resuelve con lógica, sin adivinar.</p>
<div style="display:flex;gap:36px;flex:1;align-items:center">
<div style="display:flex;flex-direction:column;gap:22px;width:320px">
${rule(1, 'Un gato por fila', 'Ni más, ni menos.')}
${rule(2, 'Un gato por columna', 'Lo mismo hacia abajo.')}
${rule(3, 'Un gato por color', 'Cada región de color tiene exactamente uno.')}
${rule(4, 'Sin tocarse', 'Dos gatos no pueden estar juntos, ni en diagonal.')}
</div>
<div style="display:flex;flex-direction:column;gap:10px;align-items:center">${board(demo, 300, { solved: true, label: 'Ejemplo resuelto de 5 por 5' })}<span style="font-size:14px;color:${MUTED}">Un 5×5 resuelto</span></div>
</div>
${guide('Pan', 'Si dudas, no adivines. Siempre hay una jugada que sale por lógica.')}
${folio(6)}`, 'padding:52px 68px;gap:14px');

// Instructions 2: how to start
const around = c => { const s = demo.size, r = Math.floor(c / s), k = c % s, out = []; for (let i = 0; i < s * s; i++) { const rr = Math.floor(i / s), kk = i % s; if (i !== c && (rr === r || kk === k || demo.regions[i] === demo.regions[c] || (Math.abs(rr - r) < 2 && Math.abs(kk - k) < 2))) out.push(i); } return out; };
const alone = demo.cats.find(c => demo.regions.filter(r => r === demo.regions[c]).length === 1) ?? demo.cats[0];
const step = (title, text, svg) => `<div style="display:flex;flex-direction:column;gap:10px;width:204px"><div>${svg}</div><span style="${F};font-size:19px;font-weight:600">${title}</span><span style="font-size:15px;line-height:1.45;color:${MUTED}">${text}</span></div>`;
files['Estrategia.dc.html'] = page('Cómo empezar', PAPER, INK, `
${h(46, 'Cómo empezar')}
<p style="margin:0;font-size:18px;line-height:1.5">Usa un lápiz. Tacha con una X las casillas donde seguro no va un gato; los huecos que queden te dirán el siguiente paso.</p>
<div style="display:flex;justify-content:space-between;flex:1;align-items:center">
${step('1. Busca lo obvio', 'Un color con una sola casilla ya tiene a su gato.', board(demo, 204, { placed: [alone] }))}
${step('2. Tacha', 'Marca su fila, su columna, su color y las casillas que lo tocan.', board(demo, 204, { placed: [alone], marks: around(alone) }))}
${step('3. Repite', 'Cuando a un color, fila o columna solo le quede un hueco, ahí va un gato.', board(demo, 204, { solved: true }))}
</div>
${guide('Haku', '<strong>Truco para los grandes.</strong> Si todas las opciones de un color caen en una misma fila, el resto de esa fila se puede tachar.')}
${folio(7)}`, 'padding:52px 68px;gap:14px');

// Level dividers
const TIERS = [
    { file: 'Separador-nivel', name: 'Básico', bg: '#dcf2e3', ink: '#17663a', text: '18 acertijos, de 5×5 a 6×6', coat: 'naranja', guide: 'Pan', tip: 'Empieza por los colores más chiquitos.' },
    { file: 'Separador-facil', name: 'Fácil', bg: '#dcebfa', ink: '#1d5a94', text: '18 acertijos, de 7×7 a 8×8', coat: 'siames', guide: 'Haku', tip: 'Tacha primero, los gatos salen solos.' },
    { file: 'Separador-intermedio', name: 'Intermedio', bg: '#f6e7b8', ink: '#6d5000', text: '18 acertijos, de 9×9 a 10×10', coat: 'calico', guide: 'Pan', tip: 'Mira dos colores juntos cuando uno solo no diga nada.' },
    { file: 'Separador-dificil', name: 'Difícil', bg: '#fde3cc', ink: '#9a4606', text: '18 acertijos, de 11×11 a 12×12', coat: 'gris', guide: 'Haku', tip: 'Prueba con la vista. Si un gato dejara un color sin lugar, ahí no va.' },
    { file: 'Separador-experto', name: 'Experto', bg: '#f1dcf1', ink: '#7f1f7f', text: '28 acertijos, de 13×13 a 15×15', coat: 'bengala', guide: 'Pan', tip: 'Con calma y una siesta de por medio, todo sale.' },
];
TIERS.forEach((tier, index) => {
    files[`${tier.file}.dc.html`] = page(`Separador ${tier.name}`, tier.bg, tier.ink, `
<span style="font-size:20px;font-weight:700;letter-spacing:4px">NIVEL ${index + 1} DE 5</span>
${h(tier.name.length > 8 ? 104 : 120, tier.name)}
<p style="margin:0;font-size:24px">${tier.text}</p>
<div style="display:flex;gap:10px">${TIERS.map((_, i) => `<span style="width:44px;height:12px;border-radius:999px;background:${tier.ink};opacity:${i <= index ? 1 : 0.25}"></span>`).join('')}</div>
<div style="margin-top:56px;transform:translateY(64px)">${guide(tier.guide, tier.tip, { center: true, bg: '#fff' })}</div>`, 'align-items:center;justify-content:center;gap:12px;text-align:center;padding:40px 68px');
});

// Puzzle pages
const puzzle = (p, tier, bg, ink, folioNumber) => {
    const slots = [...new Set(p.regions)].sort((a, b) => a - b).map(c => `<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round" fill="none"><path d="M4 4.6c0-1.2 1.3-1.8 2.2-1.1L9.3 6a10.6 10.6 0 0 1 5.4 0l3.1-2.5c.9-.7 2.2-.1 2.2 1.1v8.6c0 4.3-3.6 7.3-8 7.3s-8-3-8-7.3Z" stroke="${INK}" stroke-opacity="0.4" stroke-width="4.5"/><path d="M4 4.6c0-1.2 1.3-1.8 2.2-1.1L9.3 6a10.6 10.6 0 0 1 5.4 0l3.1-2.5c.9-.7 2.2-.1 2.2 1.1v8.6c0 4.3-3.6 7.3-8 7.3s-8-3-8-7.3Z" stroke="${HEX[c]}" stroke-width="2.75"/></svg>`).join('');
    return page('Página de acertijo', PAPER, INK, `
<div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center">
<div>${h(44, `#${p.id}`)}</div>
<span style="${F};font-size:22px;font-weight:600;color:${MUTED}">${p.size}×${p.size}</span>
<span style="justify-self:end;background:${bg};color:${ink};border-radius:999px;padding:5px 16px;font-size:15px;font-weight:700">${tier}</span>
</div>
<div style="display:flex;justify-content:center;flex:1;align-items:center">${board(p, 560)}</div>
<div style="display:flex;justify-content:center;gap:8px" aria-label="Un gato por cada color">${slots}</div>
${folio(folioNumber)}`, 'padding:60px 68px 48px;gap:14px');
};
files['Acertijo.dc.html'] = puzzle(level(37), 'Intermedio', '#f6e7b8', '#6d5000', 87);
files['Acertijo-15.dc.html'] = puzzle(level(91), 'Experto', '#f1dcf1', '#7f1f7f', 199);

// Solutions divider
files['Separador-soluciones.dc.html'] = page('Separador de soluciones', NIGHT, PAPER, `
<div style="display:flex;gap:18px">${cat(110, '', 'negro')}${cat(110, '', 'blanco')}</div>
${h(96, 'Soluciones')}
<p style="margin:0;font-size:22px;color:#cfc4e6;max-width:460px;line-height:1.5">Última oportunidad para resolverlo<br>por tu cuenta.</p>`, 'align-items:center;justify-content:center;gap:24px;text-align:center');

// Solutions page 3x3
const grid = Array.from({ length: 9 }, (_, i) => level(i + 1)).map(l => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">${board(l, 170, { solved: true, label: `Solución ${l.id}` })}<span style="${F};font-size:15px;font-weight:600">#${l.id}</span></div>`).join('');
files['Soluciones.dc.html'] = page('Página de soluciones', PAPER, INK, `
${h(28, 'Soluciones 1 a 9')}
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));row-gap:14px;column-gap:24px;justify-items:center;flex:1;align-content:center">${grid}</div>
${folio(221)}`, 'padding:52px 68px 44px;gap:12px');

// From 11x11 up, four boards to a page.
const big = Array.from({ length: 4 }, (_, i) => level(91 + i)).map(l => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">${board(l, 280, { solved: true, label: `Solución ${l.id}` })}<span style="${F};font-size:15px;font-weight:600">#${l.id}</span></div>`).join('');
files['Soluciones-15.dc.html'] = page('Soluciones 15×15', PAPER, INK, `
${h(28, 'Soluciones 91 a 94')}
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));row-gap:18px;column-gap:24px;justify-items:center;flex:1;align-content:center">${big}</div>
${folio(236)}`, 'padding:52px 68px 44px;gap:12px');

const mid = Array.from({ length: 9 }, (_, i) => level(46 + i)).map(l => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">${board(l, 170, { solved: true, label: `Solución ${l.id}` })}<span style="${F};font-size:15px;font-weight:600">#${l.id}</span></div>`).join('');
files['Soluciones-10.dc.html'] = page('Soluciones 10×10', PAPER, INK, `
${h(28, 'Soluciones 46 a 54')}
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));row-gap:14px;column-gap:24px;justify-items:center;flex:1;align-content:center">${mid}</div>
${folio(226)}`, 'padding:52px 68px 44px;gap:12px');

// App invitation with QR
const qr = (await QRCode.toString('https://purrdoku.axolote.me/qr?t=b1', { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: INK, light: '#0000' } })).replace('<svg ', '<svg width="250" height="250" role="img" aria-label="Código QR de purrdoku.axolote.me" ');
files['App.dc.html'] = page('Juega en la app', ORANGE, INK, `
${h(56, 'Sigue jugando<br>en tu cel', 'text-align:center')}
<p style="margin:0;font-size:20px;line-height:1.5;text-align:center;max-width:520px">Un nivel nuevo cada día, pistas, rachas y estrellas.<br>Gratis y sin descargar nada de una tienda.<br>Ahí también puedes bajar la versión digital de este libro.</p>
<div style="background:${PAPER};border-radius:28px;padding:28px;display:flex">${qr}</div>
<span style="${F};font-size:28px;font-weight:600">purrdoku.axolote.me</span>`, 'align-items:center;justify-content:center;gap:26px;padding:68px');

// Last page of the free sample: buy the book.
const buyQr = (await QRCode.toString('https://purrdoku.axolote.me/getbook', { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: INK, light: '#0000' } })).replace('<svg ', '<svg width="220" height="220" role="img" aria-label="Código QR para comprar el libro" ');
files['Muestra-compra.dc.html'] = page('Muestra: compra el libro', ORANGE, INK, `
${h(52, 'El resto está<br>en el libro', 'text-align:center')}
<p style="margin:0;font-size:19px;line-height:1.5;text-align:center;max-width:540px;text-wrap:pretty">La versión completa tiene 100 niveles, de 5×5 a 15×15.<br>Escanea el código para comprarla.</p>
<div style="background:${PAPER};border-radius:28px;padding:26px;display:flex">${buyQr}</div>
<span style="${F};font-size:24px;font-weight:600">purrdoku.axolote.me/getbook</span>
${guide('Haku', 'Los mejores me los guardé para el libro.', { center: true, bg: '#fff' })}`, 'align-items:center;justify-content:center;gap:22px;padding:48px 68px');

// In the digital copy, the app page gives way to the printed book.
files['Digital-compra.dc.html'] = page('Digital: el libro impreso', ORANGE, INK, `
${h(52, 'También lo puedes<br>tener en tus manos', 'text-align:center')}
<p style="margin:0;font-size:19px;line-height:1.5;text-align:center;max-width:540px;text-wrap:pretty">Para rayarlo, dibujarlo, regalarlo o dejar que<br>tus michis duerman sobre él.</p>
<div style="background:${PAPER};border-radius:28px;padding:26px;display:flex">${buyQr}</div>
<span style="${F};font-size:24px;font-weight:600">purrdoku.axolote.me/getbook</span>
${guide('Pan', 'En papel puedo sentarme encima.', { center: true, bg: '#fff' })}`, 'align-items:center;justify-content:center;gap:22px;padding:48px 68px');

// Marks the puzzle pages of the free sample: one badge halfway down each side, on the same margin as the number and the folio.
const DEMO = '#f2557a';
const demoBadge = (side, turn) => `<span style="position:absolute;${side}:68px;top:50%;transform:translateY(-50%) rotate(${turn}deg);writing-mode:vertical-rl;background:${DEMO};color:#fff;border-radius:999px;padding:16px 6px;${F};font-size:16px;font-weight:600;line-height:1;letter-spacing:2px">demo</span>`;
const asDemo = html => html.replace('\n</div>\n</x-dc>', () => `\n${demoBadge('left', 180)}${demoBadge('right', 0)}\n</div>\n</x-dc>`);
files['Muestra-acertijo.dc.html'] = asDemo(files['Acertijo.dc.html']);

// The sample answers only its first six puzzles, one of each size: the rest come with the full copy.
const sampleSolutions = folioNumber => {
    const firstOfEachSize = [...new Set(LEVELS.map(entry => entry.size))].map(size => LEVELS.findIndex(entry => entry.size === size) + 1);
    const cells = firstOfEachSize.slice(0, 6).map(id => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">${board(level(id), 200, { solved: true, label: `Solución ${id}` })}<span style="${F};font-size:15px;font-weight:600">#${id}</span></div>`).join('');
    return page('Muestra: soluciones', PAPER, INK, `
${h(28, 'Soluciones')}
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));row-gap:18px;column-gap:24px;justify-items:center;flex:1;align-content:center">${cells}</div>
${guide('Pan', 'El resto de las soluciones está en la versión completa.', { center: true })}
${folio(folioNumber)}`, 'padding:52px 68px 44px;gap:12px');
};
files['Muestra-soluciones.dc.html'] = sampleSolutions(22);

// The sample's cover carries the same badge, lying down above the title.
files['Muestra-portada.dc.html'] = files['Main.dc.html'].replace('\n</div>\n</x-dc>', () => `\n<span style="position:absolute;left:50%;top:18px;transform:translateX(-50%);background:${DEMO};color:#fff;border-radius:999px;padding:6px 18px;${F};font-size:18px;font-weight:600;line-height:1;letter-spacing:2px">demo</span>\n</div>\n</x-dc>`);

// Credits
const credit = (role, name) => `<div style="display:flex;flex-direction:column;align-items:center;gap:2px"><span style="font-size:14px;font-weight:700;letter-spacing:2px;color:${MUTED}">${role}</span><span style="${F};font-size:24px;font-weight:600">${name}</span></div>`;
files['Creditos.dc.html'] = page('Créditos', PAPER, INK, `
<div style="display:flex">${duo(96)}</div>
${h(44, 'Créditos')}
${credit('IDEA, DISEÑO Y DESARROLLO', 'Daniel García (@dannegm)')}
${credit('TIPOGRAFÍAS', 'Fredoka, Nunito y Caveat (SIL Open Font License)')}
<p style="margin:0;font-size:14px;line-height:1.6;color:${MUTED};max-width:420px">Primera edición, 2026. Los gatos y los acertijos se crearon para Purrdoku. Ningún michi fue obligado a sentarse en una casilla.</p>`, 'align-items:center;justify-content:center;gap:24px;text-align:center;padding:68px');

// AI disclosure, on its own page after the credits: one left margin, labels in their own column.
const row = (title, text) => `<span style="font-size:13px;font-weight:700;letter-spacing:2px;line-height:28px;color:${MUTED}">${title}</span><p style="margin:0;font-size:17px;line-height:28px;text-wrap:pretty">${text}</p>`;
files['Uso-de-IA.dc.html'] = page('Uso de inteligencia artificial', PAPER, INK, `
<div style="display:flex;flex-direction:column;gap:20px">
${h(44, 'Sobre el uso de<br>inteligencia artificial', 'line-height:1.15')}
<p style="margin:0;font-size:20px;line-height:1.55;max-width:500px;text-wrap:pretty">Este libro es una colaboración entre su autor y una inteligencia artificial.</p>
</div>
<div style="display:grid;grid-template-columns:150px minmax(0,1fr);column-gap:28px;row-gap:28px">
${row('ACERTIJOS', 'El autor desarrolló la lógica junto con la IA. Un programa comprueba que cada tablero tenga una sola solución y se resuelva sin adivinar.')}
${row('TEXTOS', 'Buena parte son del autor. El resto se redactó o se pulió con ayuda de la IA.')}
${row('ILUSTRACIONES', 'Se hicieron con IA a partir de las ideas, las referencias y las correcciones del autor.')}
${row('DISEÑO', 'La IA armó las páginas siguiendo la dirección del autor.')}
</div>
<div style="display:flex;gap:10px">${cat(56, '', 'negro')}${cat(56, '', 'blanco')}</div>`, 'justify-content:space-between;padding:96px');

// Dedication: Krys between Pan (black, unimpressed) and Haku (white, winking and waving), after
// the couple's own drawing of them.
const fur = id => oklchToHex(CATS.find(item => item.id === id).fur);
// Head in a 100x100 box, scaled 1.5.
const michi = (x, coat) => {
    const dark = coat === 'negro';
    const skin = fur(coat);
    const face = dark
        // The app's own cat eyes, with level lids to look serious.
        ? `${[33, 67].map(cx => `<ellipse cx="${cx}" cy="56" rx="8" ry="9.5" fill="${oklchToHex(CATS.find(item => item.id === 'negro').iris)}"/><ellipse cx="${cx}" cy="56.5" rx="4.5" ry="7" fill="${C_INK}"/><circle cx="${cx + 2.5}" cy="58" r="2.6" fill="#fff"/><circle cx="${cx - 2}" cy="62" r="1.5" fill="#fff"/>`).join('')}
<g fill="${skin}"><path d="M23 43H43V51H23Z"/><path d="M57 43H77V51H57Z"/></g>
<path d="M24 51h18M58 51h18" stroke="#f4eee6" stroke-width="3.5" stroke-linecap="round"/>
<path d="M46 70h8l-4 4Z" fill="#e8557f"/><path d="M44 79h12" fill="none" stroke="#f4eee6" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M25 57q8-11 16 0" fill="none" stroke="${C_INK}" stroke-width="5" stroke-linecap="round"/>
<path d="M60 53l14 5-14 6" fill="none" stroke="${C_INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M46 66h8l-4 4Z" fill="#e8557f"/><path d="M41 74q9 3 18 0-1 13-9 13t-9-13Z" fill="#b23a5a" stroke="${C_INK}" stroke-width="3" stroke-linejoin="round"/>
<g fill="#ff6f91" opacity="0.5"><ellipse cx="20" cy="70" rx="8" ry="5"/><ellipse cx="80" cy="70" rx="8" ry="5"/></g>`;
    return `<g transform="translate(${x - 75} 188) scale(1.5)">
<g fill="${skin}" stroke="${C_INK}" stroke-width="3.5" stroke-linejoin="round"><path d="${CATS.find(item => item.id === coat).leftEar ?? 'M12 50 13 15q1-9 9-5l27 17Z'}"/><path d="M88 50 87 15q-1-9-9-5L51 27Z"/></g>
<g fill="#ff8fb1"><path d="M19 35 20 19l15 10Z"/><path d="M81 35 80 19 65 29Z"/></g>
<path d="M50 21c27 0 43 17 43 37 0 23-19 34-43 34S7 81 7 58c0-20 16-37 43-37Z" fill="${skin}" stroke="${C_INK}" stroke-width="3.5"/>
${face}
<path d="M14 62 0 59M15 76 2 81M86 62l14-3M85 76l13 5" stroke="${C_INK}" stroke-width="2" stroke-linecap="round"/>
</g>`;
};
const sitting = (x, coat, color, tail) => `
<path d="${tail}" fill="none" stroke="${C_INK}" stroke-width="30" stroke-linecap="round"/>
<path d="${tail}" fill="none" stroke="${color}" stroke-width="20" stroke-linecap="round"/>
<path d="M${x - 58} 378c-4-62 18-112 58-112s62 50 58 112q-58 14-116 0Z" fill="${color}" stroke="${C_INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M${x - 22} 380v-32M${x + 22} 380v-32" stroke="${coat === 'negro' ? C_LIGHT : C_INK}" stroke-opacity="0.45" stroke-width="4" stroke-linecap="round"/>
${michi(x, coat)}
${coat === 'blanco' ? `<g transform="translate(${x - 66} 322) rotate(-18)"><ellipse rx="22" ry="25" fill="${color}" stroke="${C_INK}" stroke-width="5"/><g fill="#ff8fb1"><ellipse cy="7" rx="10" ry="8"/><circle cx="-11" cy="-7" r="4.5"/><circle cy="-13" r="4.5"/><circle cx="11" cy="-7" r="4.5"/></g></g>` : ''}`;
const heart = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 8C-14-4-8-16 0-7 8-16 14-4 0 8Z" fill="#ff6f91"/>`;
const catPrint = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 4-13-15-5-8h10l8-7 1 19q0 11-14 11T-14 4Z" fill="#241d2b"/><circle cx="-5" cy="2" r="3" fill="#fff"/><circle cx="5" cy="2" r="3" fill="#fff"/></g>`;
const HAIR = '#2b2233', SKIN = '#f8d0b0';
const family = `<svg width="600" height="420" viewBox="0 0 600 420" role="img" aria-label="Krys riendo, con lentes redondos, chongos y suéter de gatitos, entre Pan y Haku">
<ellipse cx="300" cy="382" rx="280" ry="22" fill="#f1e4d3"/>
<g fill="${HAIR}" stroke="${C_INK}" stroke-width="6" stroke-linejoin="round">
<circle cx="230" cy="78" r="33"/><circle cx="370" cy="78" r="33"/>
<path d="M204 178C202 98 242 62 300 62s98 36 96 116c-2 58 18 96 8 140-22 14-42 4-48-18H244c-6 22-26 32-48 18-10-44 10-82 8-140Z"/>
</g>
<path d="M218 70q12-14 28-6M354 64q16-8 28 6" fill="none" stroke="#7a6a92" stroke-width="5" stroke-linecap="round"/>
<path d="M236 382c0-76 26-126 64-126s64 50 64 126Z" fill="#fff" stroke="${C_INK}" stroke-width="6" stroke-linejoin="round"/>
${catPrint(264, 340, 0.9)}${catPrint(342, 358, 0.9)}
<path d="M256 252q44 34 88 0l8 20q-16 18-36 22l10 52q-13 8-26 0l-8-50q-30-4-44-24Z" fill="#241d2b" stroke="${C_INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M222 176c0-48 34-80 78-80s78 32 78 80-34 78-78 78-78-30-78-78Z" fill="${SKIN}" stroke="${C_INK}" stroke-width="6"/>
<path d="M300 76c-52 0-84 34-80 108 36-10 66-40 80-84 14 44 44 74 80 84 4-74-28-108-80-108Z" fill="${HAIR}" stroke="${C_INK}" stroke-width="6" stroke-linejoin="round"/>
<path d="M246 176q17-20 34 0M320 176q17-20 34 0" fill="none" stroke="${C_INK}" stroke-width="6" stroke-linecap="round"/>
<g fill="none" stroke="${C_INK}" stroke-width="5" stroke-linecap="round"><circle cx="263" cy="175" r="28"/><circle cx="337" cy="175" r="28"/><path d="M291 171q9-8 18 0"/></g>
<g fill="#ff7f9c" opacity="0.6"><ellipse cx="248" cy="212" rx="14" ry="8"/><ellipse cx="352" cy="212" rx="14" ry="8"/></g>
<path d="M278 212h44c0 18-10 30-22 30s-22-12-22-30Z" fill="#8f2d4c" stroke="${C_INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M288 235q12-11 24 0-12 9-24 0Z" fill="#ff7f9c"/>
${sitting(118, 'negro', fur('negro'), 'M68 366C18 372 12 318 38 296')}
${sitting(482, 'blanco', fur('blanco'), 'M532 366c50 6 56-48 30-70')}
${heart(176, 72, 1.6)}${heart(442, 58, 2.2)}${heart(470, 120, 1.1)}
</svg>`;
files['Dedicatoria.dc.html'] = page('Dedicatoria', PAPER, INK, `
${family}
<div style="display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;max-width:560px">
<p style="margin:0;${F};font-size:28px;font-weight:600;line-height:1.35">Para Pan, el kuroneko.<br>Para Haku, el shironeko.</p>
<p style="margin:0;font-size:22px;line-height:1.5;color:${MUTED}">Y para <span style="margin-left:-3px;font-family:Caveat,cursive;font-size:32px;font-weight:700;line-height:1;color:#e8557f">Krys</span>, el amor de mi vida<br>y mamá de los gatitos.</p>
</div>`, 'align-items:center;justify-content:center;gap:36px;padding:68px');

const solo = (coat, label) => `<svg width="300" height="260" viewBox="0 160 300 240" role="img" aria-label="${label}"><ellipse cx="150" cy="374" rx="110" ry="14" fill="#f1e4d3"/>${sitting(150, coat, fur(coat), coat === 'negro' ? 'M100 360C50 366 44 312 70 290' : 'M200 360c50 6 56-48 30-70')}</svg>`;
// Everything on this page has a fixed place, so the doodled arrow can join the circled word to Pan.
const place = (x, y, w, inner, extra = '') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;text-align:center;${extra}">${inner}</div>`;
// The last stretch of the arrow: a gentle curve with one round curl in the middle, ending flat on the
// arrowhead. Sampled, so the loop stays even.
const curl = () => {
    const [from, bend, to] = [[392, 430], [388, 300], [312, 292]];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const along = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    const side = [along[1], -along[0]];
    return Array.from({ length: 90 }, (_, i) => {
        const u = (i + 1) / 90;
        const s = Math.min(1, Math.max(0, (u - 0.22) / 0.56));
        const turn = 2 * Math.PI * s * s * (3 - 2 * s);
        const point = [0, 1].map(k => (1 - u) ** 2 * from[k] + 2 * u * (1 - u) * bend[k] + u * u * to[k]
            + 25 * (Math.sin(turn) * along[k] + (1 - Math.cos(turn)) * side[k]));
        return `L${point[0].toFixed(1)} ${point[1].toFixed(1)}`;
    }).join('');
};
const friend = (x, coat, name, kind, trait) => `${place(x, 150, 300, solo(coat, name), 'height:260px')}
${place(x, 418, 300, name, `${F};font-size:34px;font-weight:600;line-height:40px`)}
${place(x, 464, 300, kind, `font-size:15px;font-weight:700;letter-spacing:2px;line-height:20px;color:${MUTED}`)}
${place(x, 496, 300, trait, 'font-size:16px;line-height:26px')}`;
files['Michis.dc.html'] = page('Conoce a Pan y Haku', PAPER, INK, `
${h(44, 'Conoce a Pan y Haku', 'text-align:center')}
${friend(68, 'negro', 'Pan', 'KURONEKO · 黒猫', 'Parece amargado, pero es muy cariñoso.<br>Comelón y explorador de alma libre.')}
${friend(448, 'blanco', 'Haku', 'SHIRONEKO · 白猫', 'Travieso, curioso y juguetón.<br>De grande quiere ser <span style="position:relative;margin:0 4px 0 6px;font-weight:700">Pan<svg width="816" height="816" viewBox="0 0 816 816" aria-hidden="true" style="position:absolute;left:calc(50% - 676px);top:calc(50% - 535px);pointer-events:none;overflow:visible"><g fill="none" stroke="#ff6f91" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M658 539C654 522 694 515 696 533C698 551 663 556 657 542C654 531 664 521 682 520"/><path d="M662 548C630 590 480 610 440 540C412 480 478 440 478 478C476 516 398 496 392 430' + curl() + '"/><path d="M330 278 312 292 330 306"/></g></svg></span>.')}
${place(68, 672, 680, 'Ellos te acompañan en todo el libro.', `font-size:18px;color:${MUTED}`)}
<div style="flex:1"></div>
${folio(5)}`, 'padding:68px;gap:18px');

files['Portadilla.dc.html'] = page('Portadilla', PAPER, INK, `
${h(72, 'purrdoku')}
<p style="margin:0;font-size:20px;color:${MUTED}">Un sudoku, pero con gatos</p>
<div style="display:flex;gap:18px;margin-top:28px">${cat(130, '', 'negro')}${cat(130, '', 'blanco')}</div>
<span style="${F};font-size:22px;font-weight:600;margin-top:40px">Daniel García</span>`, 'align-items:center;justify-content:center;gap:14px;text-align:center;padding:68px');

files['Legal.dc.html'] = page('Página legal', PAPER, INK, `
<p style="margin:0;font-weight:700">Purrdoku</p>
<p style="margin:0">© 2026 Daniel García. Todos los derechos reservados.</p>
<p style="margin:0">Ninguna parte de esta publicación puede reproducirse, almacenarse ni transmitirse en forma alguna sin permiso previo y por escrito del autor, salvo citas breves en reseñas.</p>
<p style="margin:0">Primera edición, 2026.<br>ISBN [pendiente]</p>
<p style="margin:0">Acertijos, ilustraciones y diseño originales.<br>Tipografías Fredoka, Nunito y Caveat, bajo SIL Open Font License.</p>
<p style="margin:0">purrdoku.axolote.me</p>`, 'justify-content:flex-end;gap:14px;padding:68px;font-size:14px;line-height:1.6');

const entry = (title, at, detail = '') => `<div style="display:flex;align-items:baseline;gap:10px"><span style="${F};font-size:21px;font-weight:600">${title}</span><span style="font-size:14px;color:${MUTED}">${detail}</span><span style="flex:1;border-bottom:2px dotted #c9bda9"></span><span style="font-size:18px;font-weight:700">${at}</span></div>`;
files['Indice.dc.html'] = page('Índice', PAPER, INK, `
${h(46, 'Índice')}
<div style="display:flex;flex-direction:column;gap:22px;flex:1;justify-content:center">
${entry('Conoce a Pan y Haku', 5)}
${entry('Cómo se juega', 6)}
${entry('Cómo empezar', 7)}
${entry('Básico', 9, '1 a 18')}
${entry('Fácil', 47, '19 a 36')}
${entry('Intermedio', 85, '37 a 54')}
${entry('Difícil', 123, '55 a 72')}
${entry('Experto', 161, '73 a 100')}
${entry('Soluciones', 219)}
</div>
${folio(4)}`, 'padding:68px;gap:20px');

files['Contraportada.dc.html'] = page('Contraportada', NIGHT, PAPER, `
${h(46, '¿Dónde va cada gato?')}
<p style="margin:0;font-size:19px;line-height:1.6;color:#cfc4e6">Cien acertijos para resolver con un lápiz y sin prisa. Acomoda un gato en cada fila, columna y color sin que se toquen. Empiezas en tableros de 5×5 y terminas en 15×15, con Pan y Haku dando consejos en el camino.</p>
<div style="display:flex;flex-direction:column;gap:6px;margin-top:40px;${F};font-size:30px;font-weight:600;line-height:1.3"><span>Para el café de la mañana.</span><span>Para el camino.</span><span style="color:${ORANGE}">Para no mirar el celular un rato.</span></div>
<div style="display:flex;justify-content:space-between;align-items:flex-end;flex:1">
<div style="display:flex;gap:8px">${cat(96, '', 'negro')}${cat(96, '', 'blanco')}</div>
<div aria-label="Espacio para el código de barras" style="width:192px;height:115px;background:#fff;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:13px;color:#777">Código de barras</div>
</div>`, 'padding:68px;gap:22px');

// Notes: the left page facing each puzzle, with a dot grid to write on.
const dots = Array.from({ length: 17 }, (_, row) => Array.from({ length: 28 }, (_, col) => `<circle cx="${16 + col * 24}" cy="${18 + row * 24}" r="1.6"/>`).join('')).join('');
files['Notas.dc.html'] = page('Notas', PAPER, INK, `
<div style="display:flex;justify-content:space-between;align-items:center">${h(34, 'Notas')}<div style="display:flex;align-items:center;gap:12px"><span style="${F};font-size:20px;font-weight:600">Nivel 37</span><span style="background:#f6e7b8;color:#6d5000;border-radius:999px;padding:5px 14px;font-size:14px;font-weight:700">Intermedio</span></div></div>
<div style="background:#fff;border-radius:20px;height:432px;flex:none"><svg width="680" height="432" viewBox="0 0 680 432" aria-label="Cuadrícula de puntos para apuntes" role="img" style="display:block"><g fill="#c9bda9">${dots}</g></svg></div>
<div style="flex:1;display:flex;align-items:flex-end">${guide('Haku', 'Anota aquí tus pistas, o dibuja un michi mientras piensas.')}</div>
${folio(86)}`, 'padding:56px 68px 48px;gap:18px');

const BOOK = [
    ['Main', 'Portada'], ['Portadilla', 'Portadilla'], ['Legal', 'Página legal'],
    ['Dedicatoria', 'Dedicatoria'], ['Indice', 'Índice'], ['Michis', 'Conoce a Pan y Haku'], ['Reglas', 'Cómo se juega'],
    ['Estrategia', 'Cómo empezar'], ['Separador-nivel', 'Separador Básico'], ['Separador-facil', 'Separador Fácil'],
    ['Separador-intermedio', 'Separador Intermedio'], ['Separador-dificil', 'Separador Difícil'],
    ['Separador-experto', 'Separador Experto'], ['Notas', 'Notas (página izquierda)'], ['Acertijo', 'Acertijo (página derecha)'], ['Acertijo-15', 'Acertijo 15×15'], ['Separador-soluciones', 'Separador de soluciones'],
    ['Soluciones', 'Soluciones 3×3'], ['Soluciones-10', 'Soluciones 3×3 (10×10)'], ['Soluciones-15', 'Soluciones 2×2 (15×15)'], ['App', 'Invitación a la app'], ['Creditos', 'Créditos'], ['Uso-de-IA', 'Uso de IA'], ['Contraportada', 'Contraportada'],
    ['Muestra-portada', 'Muestra: portada'],
    ['Muestra-acertijo', 'Muestra: página de acertijo'],
    ['Muestra-soluciones', 'Muestra: soluciones'],
    ['Muestra-compra', 'Muestra: compra el libro'],
    ['Digital-compra', 'Digital: el libro impreso'],
];
const order = BOOK.map(([name]) => `${name}.dc.html`);
const titles = BOOK.map(([, title]) => title);
// `width` in px at 96 per inch. Text reads top to bottom; heads and type shrink with the spine.
const spineArt = width => {
    const wide = width >= 45;
    const head = Math.round(wide ? width * 0.7 : width * 0.66);
    const text = (label, size, color, weight) => `<span style="${F};font-size:${size}px;font-weight:${weight};color:${color};writing-mode:vertical-rl;line-height:1;letter-spacing:1px">${label}</span>`;
    return `<div style="box-sizing:border-box;width:${width}px;height:816px;padding:44px 0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;background:${NIGHT}">
${cat(head, '', 'blanco')}
<div style="display:flex;flex-direction:column;align-items:center;gap:22px">${text('purrdoku', wide ? 30 : 15, PAPER, 600)}${text('100 acertijos', wide ? 14 : 9, ORANGE, 600)}</div>
<div style="display:flex;flex-direction:column;align-items:center;gap:14px">${wide ? text('Daniel García', 13, '#cfc4e6', 600) : ''}${cat(head, '', 'negro')}</div>
</div>`;
};
const SPINES = { 'con notas': 242 * 0.002252 * 96, 'sin notas': 134 * 0.002252 * 96 };
const bare = html => html.slice(html.indexOf('</helmet>') + 9, html.indexOf('</x-dc>')).trim();
const sheetPage = (title, width, inner) => page(title, PAPER, INK, '', '').replace(/<div style="width:816px;height:816px;[\s\S]*(?=\n<\/x-dc>)/, () => inner).replace('"width":816', `"width":${width}`);
files['Lomo.dc.html'] = sheetPage('Lomo', 816, `<div style="width:816px;height:816px;background:#e9e2d6;display:flex;justify-content:center;gap:160px;font-family:Nunito,sans-serif">
${Object.entries(SPINES).map(([name, width]) => `<div style="position:relative;width:${Math.round(width)}px">${spineArt(Math.round(width))}<span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) translateX(${Math.round(width / 2) + 44}px) rotate(-90deg);white-space:nowrap;font-size:15px;font-weight:700;color:${MUTED}">${name}</span></div>`).join('')}
</div>`);
const wrapWidth = 1632 + Math.round(SPINES['con notas']);
files['Portada-completa.dc.html'] = sheetPage('Portada completa', wrapWidth, `<div style="width:${wrapWidth}px;height:816px;display:flex">
${bare(files['Contraportada.dc.html']).replace(/<div aria-label="Espacio para el código de barras"[^>]*>Código de barras<\/div>/, '')}${spineArt(Math.round(SPINES['con notas']))}${bare(files['Main.dc.html'])}
</div>`);

const slot = i => [i % 4, Math.floor(i / 4)];
const boards = Object.fromEntries(order.map((file, i) => [file, { x: slot(i)[0] * 896, y: slot(i)[1] * 936, w: 816, h: 816, title: titles[i] }]));
mkdirSync(MOCKUPS, { recursive: true });
for (const [name, html] of Object.entries(files)) writeFileSync(`${MOCKUPS}/${name}`, html);
// The spine and the wrap go in their own row, below the pages.
const below = (Math.ceil(order.length / 4) + 0) * 936;
boards['Lomo.dc.html'] = { x: 0, y: below, w: 816, h: 816, title: 'Lomo' };
boards['Portada-completa.dc.html'] = { x: 896, y: below, w: wrapWidth, h: 816, title: 'Portada completa (con notas)' };
order.push('Lomo.dc.html', 'Portada-completa.dc.html');
// The same drawings, as files for the app's credits page.
const asset = (name, svg, [x, y, w, h]) => writeFileSync(`${REPO}/public/credits/${name}.svg`,
    svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/(<svg[^>]*>)/, `$1<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="28" fill="${PAPER}"/>`));
mkdirSync(`${REPO}/public/credits`, { recursive: true });
asset('family', family, [0, 0, 600, 420]);

// A local gallery of the boards, in book order, that opens straight from disk.
const gallery = order.map(file => {
    const { w, title } = boards[file];
    return `<figure><div class="frame" style="width:${w / 2}px"><iframe src="project/${file}" title="${title}" width="${w}" height="816" loading="lazy"></iframe></div><figcaption><a href="project/${file}">${title}</a></figcaption></figure>`;
}).join('\n');
writeFileSync(`${MOCKUPS}/../index.html`, `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Purrdoku: maquetas</title>
<style>body{margin:0;padding:32px;background:#e9e2d6;font-family:sans-serif;display:flex;flex-wrap:wrap;gap:24px}figure{margin:0}.frame{height:408px;overflow:hidden;background:#fff}iframe{border:0;transform:scale(.5);transform-origin:0 0}figcaption{padding-top:8px}</style></head>
<body>
${gallery}
</body></html>
`);
writeFileSync(`${MOCKUPS}/canvas.json`, JSON.stringify({ v: 3, createdOnFiles: { v: 1, at: '2026-12-29T18:00:00Z' }, title: 'Libro Purrdoku', launch: { view: 'canvas' }, pages: [], boards, order, notes: {}, designSystems: [] }));
console.log(Object.entries(files).map(([n, h]) => `${n} ${h.length}`).join('\n'));

// ---------------------------------------------------------------- Print files (PDF=1 node build.mjs)
if (process.env.PDF) {
    const { execFileSync } = await import('node:child_process');
    const OUT = BUILD;
    const TMP = `${BUILD}/.cache/`;
    mkdirSync(OUT, { recursive: true });
    mkdirSync(TMP, { recursive: true });

    // The page box inside a mockup document, and its background color.
    const box = html => html.slice(html.indexOf('</helmet>') + 9, html.indexOf('</x-dc>')).trim();
    const background = inner => inner.match(/background:(#[0-9a-fA-F]+)/)[1];
    const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Fredoka:wght@500;600;700&family=Nunito:wght@500;600;700&display=swap">';
    const doc = (size, body) => `<!doctype html><html lang="es"><head><meta charset="utf-8">${FONTS}<style>@page{size:${size};margin:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0}</style></head><body>${body}</body></html>`;
    const print = (name, size, body) => {
        const source = `${TMP}${name}.html`;
        writeFileSync(source, doc(size, body));
        execFileSync(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', `--user-data-dir=${TMP}chrome`, '--no-pdf-header-footer', '--virtual-time-budget=60000', `--print-to-pdf=${OUT}/${name}.pdf`, `file://${source}`], { stdio: 'ignore', timeout: 540000 });
    };

    // The front cover as an image, for the app's book page.
    const coverSource = `${TMP}cover.html`;
    writeFileSync(coverSource, doc('816px 816px', box(files['Main.dc.html'])));
    execFileSync(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', `--user-data-dir=${TMP}chrome`, '--hide-scrollbars', '--window-size=816,816', '--force-device-scale-factor=1.5', '--virtual-time-budget=60000', `--screenshot=${REPO}/public/credits/cover.png`, `file://${coverSource}`], { stdio: 'ignore', timeout: 540000 });

    // The two named cats, for the app's credits page.
    const duoSource = `${TMP}duo.html`;
    writeFileSync(duoSource, doc('600px 190px', `<div style="width:600px;height:190px;background:${PAPER};display:flex;align-items:center">${duo(130)}</div>`));
    execFileSync(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', `--user-data-dir=${TMP}chrome`, '--hide-scrollbars', '--window-size=600,190', '--force-device-scale-factor=2', '--virtual-time-budget=60000', `--screenshot=${REPO}/public/credits/duo.png`, `file://${duoSource}`], { stdio: 'ignore', timeout: 540000 });

    const RANGES = [[1, 18], [19, 36], [37, 54], [55, 72], [73, 100]];
    const blank = () => page('', '#ffffff', INK, '', '');
    const solutions = (first, last, per, size, columns, gap, folioNumber) => {
        const ids = Array.from({ length: Math.min(per, last - first + 1) }, (_, i) => first + i);
        const cells = ids.map(id => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">${board(level(id), size, { solved: true, label: `Solución ${id}` })}<span style="${F};font-size:15px;font-weight:600">#${id}</span></div>`).join('');
        return page('Soluciones', PAPER, INK, `
${h(28, `Soluciones ${ids[0]} a ${ids.at(-1)}`)}
<div style="display:grid;grid-template-columns:repeat(${columns},minmax(0,1fr));row-gap:${gap}px;column-gap:24px;justify-items:center;flex:1;align-content:center">${cells}</div>
${folio(folioNumber)}`, 'padding:52px 68px 44px;gap:12px');
    };
    const notes = (id, index, folioNumber) => {
        const tier = TIERS[index];
        const [name, tip] = id % 2 ? ['Haku', 'Anota aquí tus pistas, o dibuja un michi mientras piensas.'] : ['Pan', 'Aquí van tus apuntes. Yo superviso desde abajo.'];
        return files['Notas.dc.html']
            .replace('>Nivel 37<', `>Nivel ${id}<`)
            .replace('background:#f6e7b8;color:#6d5000', `background:${tier.bg};color:${tier.ink}`)
            .replace('>Intermedio</span>', `>${tier.name}</span>`)
            .replace(guide('Haku', 'Anota aquí tus pistas, o dibuja un michi mientras piensas.'), () => guide(name, tip))
            .replace('<span>purrdoku</span><span>86</span>', `<span>purrdoku</span><span>${folioNumber}</span>`);
    };

    for (const withNotes of [true, false]) {
        const front = ['Portadilla', 'Legal', 'Dedicatoria', 'Indice', 'Michis', 'Reglas', 'Estrategia'].map(name => files[`${name}.dc.html`]);
        front[1] = front[1].replace('<br>ISBN [pendiente]', '');
        const pages = [...front];
        if (withNotes) pages.push(blank());
        const starts = [];
        RANGES.forEach(([first, last], index) => {
            const tier = TIERS[index];
            starts.push(pages.length + 1);
            pages.push(files[`${tier.file}.dc.html`]);
            for (let id = first; id <= last; id++) {
                if (withNotes) pages.push(notes(id, index, pages.length + 1));
                pages.push(puzzle(level(id), tier.name, tier.bg, tier.ink, pages.length + 1));
            }
            // The back of the last puzzle, so the next divider opens on a right page.
            if (withNotes) pages.push(blank());
        });
        const solutionsStart = pages.length + 1;
        pages.push(files['Separador-soluciones.dc.html']);
        if (withNotes) pages.push(blank());
        for (let first = 1; first <= 54; first += 9) pages.push(solutions(first, 54, 9, 170, 3, 14, pages.length + 1));
        for (let first = 55; first <= 100; first += 4) pages.push(solutions(first, 100, 4, 280, 2, 18, pages.length + 1));
        pages.push(files['App.dc.html'], files['Creditos.dc.html'], files['Uso-de-IA.dc.html']);
        if (pages.length % 2) pages.push(blank());

        const numbers = [5, 6, 7, ...starts, solutionsStart];
        let entryIndex = 0;
        pages[3] = pages[3].replace(/(font-size:18px;font-weight:700">)\d+/g, (_, open) => open + numbers[entryIndex++]);

        const suffix = withNotes ? 'con-notas' : 'sin-notas';
        // 0.125in bleed on the top, bottom and outer edge: left pages bleed to the left.
        // Every page sits 6px into the sheet: that moves it off the spine, centered in KDP's safe area.
        const body = pages.map((html, i) => {
            const inner = box(html);
            return `<section style="position:relative;width:828px;height:840px;overflow:hidden;background:${background(inner)};break-after:page"><div style="position:absolute;top:12px;left:6px">${inner}</div></section>`;
        }).join('\n');
        print(`purrdoku-interior-${suffix}`, '828px 840px', body);

        // Reading copy: front cover, every page and back cover in one file, at trim size.
        const read = list => [files['Main.dc.html'], ...list, files['Contraportada.dc.html']].map((html, i, all) => {
            let inner = box(html);
            if (i === all.length - 1) inner = inner.replace(/<div aria-label="Espacio para el código de barras"[^>]*>Código de barras<\/div>/, '');
            return `<section style="position:relative;width:816px;height:816px;overflow:hidden;break-after:page">${inner}</section>`;
        }).join('\n');
        print(`purrdoku-completo-${suffix}`, '816px 816px', read(pages));

        // What the app gives to those who bought the book: no QR that unlocks, so sharing it
        // gives nothing away.
        if (withNotes) {
            const digital = pages.map(html => (html === files['App.dc.html'] ? files['Digital-compra.dc.html'] : html));
            print('purrdoku-digital', '816px 816px', read(digital));
            copyFileSync(`${OUT}/purrdoku-digital.pdf`, `${REPO}/public/purrdoku-completo.pdf`);
        }

        // Cover: back, spine and front on one sheet. Spine for color on white paper (KDP).
        const spine = pages.length * 0.002252;
        const width = 0.25 + 17 + spine;
        const cover = box(files['Main.dc.html']);
        const back = box(files['Contraportada.dc.html']).replace(/<div aria-label="Espacio para el código de barras"[^>]*>Código de barras<\/div>/, '');
        const sheet = `<section style="position:relative;width:${width}in;height:8.75in;overflow:hidden;background:${background(cover)}">
<div style="position:absolute;left:0;top:0;width:${0.125 + 8.5}in;height:8.75in;background:${background(back)}"></div>
<div style="position:absolute;left:0.125in;top:0.125in">${back}</div>
<div style="position:absolute;left:${8.625 + spine}in;top:0.125in">${cover}</div>
<div style="position:absolute;left:8.625in;top:0;width:${spine}in;height:8.75in;background:${NIGHT}"></div>
<div style="position:absolute;left:8.625in;top:0.125in;width:${spine}in;display:flex;justify-content:center">${spineArt(Math.round(spine * 96))}</div>
</section>`;
        print(`purrdoku-portada-${suffix}`, `${width}in 8.75in`, sheet);
        console.log('PDF', suffix, 'pages', pages.length, 'spine', spine.toFixed(3), 'cover', width.toFixed(3), 'index', numbers.join(','));
    }

    // The free download of the app: one puzzle of each size, their solutions and where to buy. It
    // has no QR of the app, which would unlock the book's levels for free.
    const sizes = [...new Set(LEVELS.map(entry => entry.size))];
    const picks = sizes.map(size => LEVELS.findIndex(entry => entry.size === size) + 1);
    const tierOf = id => TIERS[Math.min(4, Math.floor((LEVELS[id - 1].size - 5) / 2))];
    const sample = [files['Muestra-portada.dc.html'], files['Legal.dc.html'].replace('<br>ISBN [pendiente]', '')];
    const numbered = html => html.replace(/<span>purrdoku<\/span><span>\d+<\/span>/, `<span>purrdoku</span><span>${sample.length + 1}</span>`);
    for (const name of ['Michis', 'Reglas', 'Estrategia']) sample.push(numbered(files[`${name}.dc.html`]));
    let opened = null;
    for (const id of picks) {
        const tier = tierOf(id);
        // Each difficulty opens with its divider, as in the book.
        if (tier !== opened) sample.push(files[`${tier.file}.dc.html`]);
        opened = tier;
        sample.push(asDemo(puzzle(level(id), tier.name, tier.bg, tier.ink, sample.length + 1)));
    }
    sample.push(sampleSolutions(sample.length + 1));
    // It closes like the book: the invitation where the app page goes, credits and back cover.
    sample.push(files['Muestra-compra.dc.html'], files['Creditos.dc.html']);
    sample.push(files['Contraportada.dc.html'].replace(/<div aria-label="Espacio para el código de barras"[^>]*>Código de barras<\/div>/, ''));

    print('purrdoku-muestra', '816px 816px', sample.map(html => `<section style="position:relative;width:816px;height:816px;overflow:hidden;break-after:page">${box(html)}</section>`).join('\n'));
    copyFileSync(`${OUT}/purrdoku-muestra.pdf`, `${REPO}/public/purrdoku.pdf`);
    console.log('PDF muestra', 'pages', sample.length, 'puzzles', picks.join(','));
}
