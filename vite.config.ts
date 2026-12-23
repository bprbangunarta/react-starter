import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };
import { APP_DESCRIPTION, APP_FULL_NAME, APP_NAME } from './src/lib/brand';

/**
 * Search-engine access. This is an internal admin app, so by default it is closed to crawlers: a `noindex` meta tag in the
 * page and a `Disallow: /` robots.txt. Build with ALLOW_INDEXING=true (env var or .env) to open it. The nginx header is switched
 * by the same variable in the Dockerfile (build-arg ALLOW_INDEXING).
 */
function indexing(allow: boolean): Plugin {
    // Closed to search engines, but the bots that build a link preview may still read the page.
    const previews = ['facebookexternalhit', 'Twitterbot', 'LinkedInBot', 'Slackbot-LinkExpanding', 'TelegramBot', 'WhatsApp', 'Discordbot'];
    const robots = allow ? 'User-agent: *\nAllow: /\n' : `${previews.map((bot) => `User-agent: ${bot}`).join('\n')}\nAllow: /\n\nUser-agent: *\nDisallow: /\n`;

    return {
        name: 'indexing',
        transformIndexHtml: () => (allow ? [] : [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' }]),
        configureServer(server) {
            server.middlewares.use('/robots.txt', (_request, response) => {
                response.setHeader('Content-Type', 'text/plain');
                response.end(robots);
            });
        },
        generateBundle() {
            this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
        },
    };
}

/**
 * What a shared link looks like. This is an admin app, so every address shows the same preview (name, description, thumbnail) and
 * nothing about the page itself. Written into index.html because preview bots don't run JavaScript. Most apps need a full image
 * address: build with SITE_URL=https://admin.example.com.
 */
function sharePreview(siteUrl: string): Plugin {
    const title = `${APP_NAME} - ${APP_FULL_NAME}`;
    const image = `${siteUrl.replace(/\/$/, '')}/brand/thumbnail.png`;
    const meta = (key: 'name' | 'property', id: string, content: string) => ({
        tag: 'meta',
        attrs: { [key]: id, content },
        injectTo: 'head' as const,
    });

    return {
        name: 'share-preview',
        transformIndexHtml: () => [
            meta('name', 'description', APP_DESCRIPTION),
            meta('property', 'og:type', 'website'),
            meta('property', 'og:site_name', APP_NAME),
            meta('property', 'og:title', title),
            meta('property', 'og:description', APP_DESCRIPTION),
            meta('property', 'og:image', image),
            meta('property', 'og:image:width', '1200'),
            meta('property', 'og:image:height', '630'),
            meta('name', 'twitter:card', 'summary_large_image'),
        ],
    };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const allowIndexing = (process.env.ALLOW_INDEXING ?? env.ALLOW_INDEXING) === 'true';

    return {
        server: {
            // Used once `USE_MOCK` is false: the browser calls `/api/...`; in development Vite forwards it to the backend.
            proxy: {
                '/api': {
                    target: process.env.API_URL ?? 'http://127.0.0.1:8000',
                    rewrite: (url) => url.replace(/^\/api/, ''),
                },
            },
        },
        // Shown at the bottom of the sidebar; package.json is the only place the version is written.
        define: { __APP_VERSION__: JSON.stringify(pkg.version) },
        test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], css: false },
        plugins: [react(), tailwindcss(), indexing(allowIndexing), sharePreview(process.env.SITE_URL ?? env.SITE_URL ?? '')],
        resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    };
});
