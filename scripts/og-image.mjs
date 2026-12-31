// Writes public/og.png, the picture shown when the link is shared (1200x630). Run it again with
// `node scripts/og-image.mjs` if the icon or the texts change.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const base64 = path => readFileSync(join(root, path)).toString('base64');

const font = (family, path) =>
    `@font-face { font-family: '${family}'; font-weight: 200 900; src: url(data:font/woff2;base64,${base64(path)}); }`;

const html = `<!doctype html>
<meta charset="utf-8">
<style>
${font('Fredoka', 'node_modules/@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2')}
${font('Nunito', 'node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2')}
html, body { margin: 0; }
body { width: 1200px; height: 630px; display: flex; align-items: center; gap: 72px; box-sizing: border-box; padding: 0 96px; background: #22163a; color: #fff5e6; font-family: Nunito; }
img { width: 420px; height: 420px; border-radius: 72px; }
h1 { margin: 0; font: 600 128px/1 Fredoka; }
p { margin: 24px 0 0; font-size: 44px; line-height: 1.3; }
p.url { font-size: 30px; opacity: 0.65; }
</style>
<img src="data:image/svg+xml;base64,${base64('public/favicon.svg')}">
<div>
    <h1>Purrdoku</h1>
    <p>Un sudoku,<br>pero con gatos</p>
    <p class="url">purrdoku.axolote.me</p>
</div>`;

const dir = mkdtempSync(join(tmpdir(), 'og-'));
const source = join(dir, 'og.html');
writeFileSync(source, html);

execFileSync(
    process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    [
        '--headless=new',
        '--disable-gpu',
        `--user-data-dir=${join(dir, 'chrome')}`,
        '--hide-scrollbars',
        '--window-size=1200,630',
        '--force-device-scale-factor=1',
        '--virtual-time-budget=10000',
        `--screenshot=${join(root, 'public/og.png')}`,
        pathToFileURL(source).href,
    ],
    { stdio: 'ignore', timeout: 60000 },
);
