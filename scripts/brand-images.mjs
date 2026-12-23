// Draws the default logo, favicon and share thumbnail (public/brand/*.png) from src/lib/brand.ts and the favicon colour.
//   node scripts/brand-images.mjs   (npm run rebrand runs it too; needs Playwright's Chromium)
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const path = (file) => fileURLToPath(new URL(`../${file}`, import.meta.url));
const brand = readFileSync(path('src/lib/brand.ts'), 'utf8');
const value = (key) => new RegExp(`${key} = '(.*)'`).exec(brand)?.[1].replace(/\\'/g, "'") ?? '';
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const name = escape(value('APP_NAME'));
const full = escape(value('APP_FULL_NAME'));
const initial = escape(value('APP_INITIAL'));
const color = /#[0-9a-fA-F]{6}/.exec(readFileSync(path('public/favicon.svg'), 'utf8'))?.[0] ?? '#33479f';

const mark = (size) =>
    `<div style="width:${size}px;height:${size}px;border-radius:${size * 0.22}px;background:${color};color:#fff;display:flex;align-items:center;justify-content:center;font-size:${size * 0.56}px;font-weight:700;flex:none">${initial}</div>`;

const logo = (file, ink) => ({
    file,
    width: 800,
    height: 200,
    transparent: true,
    body: `<div style="display:flex;align-items:center;justify-content:center;gap:32px;width:100%;height:100%">${mark(144)}<div style="font-size:84px;font-weight:700;color:${ink};white-space:nowrap">${name}</div></div>`,
});

const images = [
    logo('logo.png', '#1b1f2a'),
    logo('logo-dark.png', '#f1f3f7'),
    {
        file: 'favicon.png',
        width: 512,
        height: 512,
        transparent: true,
        body: mark(512),
    },
    {
        file: 'thumbnail.png',
        width: 1200,
        height: 630,
        transparent: false,
        body: `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;width:100%;height:100%;background:#f7f8fa;border-bottom:16px solid ${color};box-sizing:border-box">${mark(168)}<div style="font-size:76px;font-weight:700;color:#1b1f2a">${name}</div><div style="font-size:36px;color:#656b7a">${full}</div></div>`,
    },
];

mkdirSync(path('public/brand'), { recursive: true });
const browser = await chromium.launch();

for (const { file, width, height, transparent, body } of images) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(
        `<body style="margin:0;width:${width}px;height:${height}px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif">${body}</body>`,
    );
    await page.screenshot({ path: path(`public/brand/${file}`), omitBackground: transparent });
    await page.close();
}

await browser.close();
