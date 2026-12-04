// @vitest-environment node
/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildErrorPages } from '../../scripts/error-pages';
import { ERROR_PAGES } from '@/lib/error-pages';

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const pages = buildErrorPages({ brand: read('src/lib/brand.ts'), theme: read('src/index.css') });

describe('static error pages (error-pages/*.html)', () => {
    it('has a page for every status the app words', () => {
        expect(pages.map((page) => page.file)).toEqual(ERROR_PAGES.map((page) => `${page.status}.html`));
    });

    it.each(pages.map((page) => [page.file, page.html] as const))(
        '%s is up to date with the words, icons, and tokens (run `npm run error-pages`)',
        (file, html) => {
            expect(read(`error-pages/${file}`)).toBe(html);
        },
    );

    it('calls the 503 page maintenance: the title says so and the code is only decoration', () => {
        const html = pages.find((page) => page.file === '503.html')?.html ?? '';

        expect(html).toContain('<title>Sedang dalam pemeliharaan - Starter Kit</title>');
        expect(html).toContain('<h1 id="status-screen-title" class="status-screen-title">Sedang dalam pemeliharaan</h1>');
        expect(html).toContain('<span class="status-screen-code" aria-hidden="true">503</span>');
        expect(html).not.toMatch(/service unavailable/i);
    });

    it.each(pages.map((page) => [page.file, page.html] as const))(
        '%s needs no inline script and no asset (safe under a strict Content-Security-Policy)',
        (_file, html) => {
            // The one script is the app's own file that applies the saved light/dark choice.
            expect(html).not.toMatch(/javascript:|<script(?! src="\/theme-init\.js">)|<img|<link/i);
            expect(html).toContain('<script src="/theme-init.js"></script>');
            expect(html).toContain('<svg');
            expect(html).toContain('status-screen-icon');
            expect(html).toContain('name="viewport"');
        },
    );

    it('uses the light tokens by default and the dark ones only under the dark media query', () => {
        const canvas = /--color-canvas: ([^;]+);/.exec(read('src/index.css'))?.[1];
        const html = pages[0]?.html ?? '';
        const root = html.slice(html.indexOf(':root{'), html.indexOf('@media(prefers-color-scheme:dark)'));

        expect(canvas).toBeTruthy();
        expect(root).toContain(`--color-canvas:${canvas}`);
        expect(root.match(/--color-canvas:/g)).toHaveLength(1);
        expect(html).toContain("@media(prefers-color-scheme:dark){:root:not([data-theme='light']){color-scheme:dark;");
        expect(html).toContain(":root[data-theme='dark']{color-scheme:dark;");
    });

    it('escapes an app name typed on the command line', () => {
        const [first] = buildErrorPages({ brand: read('src/lib/brand.ts'), theme: read('src/index.css'), appName: 'A&B <Bank>' });

        expect(first?.html).toContain('A&amp;B &lt;Bank&gt;');
        expect(first?.html).not.toContain('<Bank>');
    });
});
