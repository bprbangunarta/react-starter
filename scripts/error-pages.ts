import { Home, LogIn, RotateCw } from 'lucide-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ERROR_PAGES } from '../src/lib/error-pages';

/**
 * Static error pages (error-pages/*.html): self-contained HTML for a web server to serve when the app itself cannot (maintenance, 5xx, 401/403/404/419/429).
 * Words and icons come from the app (src/lib/error-pages.ts) and the layout and colours from src/index.css (the status block and the tokens), so a rebrand recolours them.
 * No inline script, no asset, no javascript: link (a strict CSP blocks them); the only script is the app's own /theme-init.js: "Coba lagi" links to the same address.
 */
const escapeHtml = (text: string): string =>
    text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);

export type Source = { brand: string; theme: string; appName?: string };

export function buildErrorPages({ brand, theme, appName }: Source): { file: string; html: string }[] {
    const rawApp = appName ?? /APP_NAME = '(.*)'/.exec(brand)?.[1] ?? 'Starter Kit';
    const app = escapeHtml(rawApp);
    const initial = escapeHtml(/APP_INITIAL = '(.*)'/.exec(brand)?.[1] ?? rawApp.charAt(0).toUpperCase());
    // Every colour token of the theme becomes a variable of the page, under the same name the app uses.
    // Only the light theme (the @theme block, up to its closing brace): the dark values later in the file would win otherwise.
    const tokens = [...theme.slice(0, theme.indexOf('\n}')).matchAll(/--color-([a-z0-9-]+): ([^;]+);/g)]
        .map((match) => `--color-${match[1]}:${match[2]}`)
        .join(';');

    // The status screen layout (between markers in index.css), squeezed onto fewer lines.
    const status = (/\/\* status:start \*\/([\s\S]*?)\/\* status:end \*\//.exec(theme)?.[1] ?? '').replace(/\s+/g, ' ').trim();

    // Dark tokens (between markers in index.css). The page follows the system theme, or the choice saved in the app: /theme-init.js
    // (a file of the app itself, which a strict CSP allows) sets data-theme before the page paints.
    const dark = [...(/\/\* dark:start \*\/([\s\S]*?)\/\* dark:end \*\//.exec(theme)?.[1]?.matchAll(/--color-([a-z0-9-]+): ([^;]+);/g) ?? [])]
        .map((match) => `--color-${match[1]}:${match[2]}`)
        .join(';');

    const css = `
:root{${tokens}}
@media(prefers-color-scheme:dark){:root:not([data-theme='light']){color-scheme:dark;${dark}}}
:root[data-theme='dark']{color-scheme:dark;${dark}}
*{box-sizing:border-box}
html{font-size:15px}
body{margin:0;background:var(--color-canvas);color:var(--color-ink);font-family:'Instrument Sans Variable','Instrument Sans',ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.brand{display:flex;align-items:center;justify-content:center;gap:.5rem}
.mark{display:flex;width:2rem;height:2rem;align-items:center;justify-content:center;border-radius:.5rem;background:var(--color-primary);color:var(--color-on-primary);font-size:.8125rem;font-weight:700}
.name{font-size:1rem;font-weight:600}
.brand{position:absolute;top:1.5rem;left:50%;transform:translateX(-50%)}
a.b{display:inline-flex;height:2rem;align-items:center;justify-content:center;gap:.375rem;padding:0 1rem;border-radius:.375rem;background:var(--color-primary);color:var(--color-on-primary);font-size:.8125rem;font-weight:500;text-decoration:none}
a.b:hover{background:var(--color-primary-hover)}
a.b svg{width:.875rem;height:.875rem}
${status}
`;

    return ERROR_PAGES.map((spec) => {
        const href = spec.action === 'login' ? '/login' : spec.action === 'home' ? '/' : '';
        const label = spec.action === 'login' ? 'Masuk' : spec.action === 'home' ? 'Ke beranda' : 'Coba lagi';
        const icon = renderToStaticMarkup(createElement(spec.action === 'login' ? LogIn : spec.action === 'home' ? Home : RotateCw, { 'aria-hidden': true }));

        return {
            file: `${spec.status}.html`,
            html: `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${spec.title} - ${app}</title>
<script src="/theme-init.js"></script>
<style>${css}</style>
</head>
<body>
<div class="status-screen status-screen-standalone${spec.tone === 'accent' ? '' : ` is-${spec.tone}`}">
<div class="brand"><span class="mark">${initial}</span><span class="name">${app}</span></div>
<main class="status-screen-card" aria-labelledby="status-screen-title">
<div class="status-screen-head">
<span class="status-screen-icon">${renderToStaticMarkup(createElement(spec.icon, { 'aria-hidden': true }))}</span>
<span class="status-screen-code" aria-hidden="true">${spec.status}</span>
</div>
<div${spec.tone === 'danger' ? ' role="alert"' : ''}>
<h1 id="status-screen-title" class="status-screen-title">${spec.title}</h1>
<div class="status-screen-description">${spec.description}</div>
</div>
<div class="status-screen-actions"><a class="b" href="${href}">${icon}${label}</a></div>
</main>
</div>
</body>
</html>
`,
        };
    });
}
