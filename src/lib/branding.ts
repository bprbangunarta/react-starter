/**
 * The name, logo and favicon that screens show. They start from src/lib/brand.ts and are replaced by what Pengaturan saved
 * (GET /branding, public because the sign-in screen needs it).
 */
import { useSyncExternalStore } from 'react';
import { APP_INITIAL, APP_NAME } from '@/lib/brand';
import { http } from '@/lib/http';

export type Branding = { name: string; initial: string; logo: string | null; favicon: string | null };

const DEFAULTS: Branding = { name: APP_NAME, initial: APP_INITIAL, logo: null, favicon: null };

let current = DEFAULTS;
const listeners = new Set<() => void>();
/** The tab icons as written in index.html, to put back when the custom one is removed. */
const icons = new Map<HTMLLinkElement, string>();

function showFavicon(favicon: string | null): void {
    document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]').forEach((link) => {
        if (!icons.has(link)) {
            icons.set(link, link.getAttribute('href') ?? '');
        }

        link.setAttribute('href', favicon ?? icons.get(link) ?? '');
    });
}

export function setBranding(next: { name?: string; logo?: string | null; favicon?: string | null }): void {
    const name = next.name || APP_NAME;

    current = {
        name,
        initial: name === APP_NAME ? APP_INITIAL : name.charAt(0).toUpperCase(),
        logo: next.logo ?? null,
        favicon: next.favicon ?? null,
    };
    showFavicon(current.favicon);
    listeners.forEach((listener) => listener());
}

/** A server without this endpoint, or out of reach, leaves the built-in brand. */
export async function loadBranding(): Promise<void> {
    try {
        setBranding(await http.get<Partial<Branding>>('/branding'));
    } catch {
        // Keep what is showing.
    }
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);

    return () => listeners.delete(listener);
}

export function useBranding(): Branding {
    return useSyncExternalStore(subscribe, () => current);
}
