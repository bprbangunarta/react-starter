/** The fake backend of the Settings page: identity, images and service checks. Endpoints are described in docs/API.md. */
import { HttpError } from '@/lib/http';
import type { Method } from '@/lib/http';
import { APP_DESCRIPTION, APP_FULL_NAME, APP_NAME } from '@/lib/brand';
import { record } from '@/mock/audit';
import type { NewEntry } from '@/mock/audit';
import { saveDb } from '@/mock/db';
import type { Db, MockSettings, MockUser } from '@/mock/db';

const IMAGES = {
    logo: { label: 'Logo', types: ['image/png', 'image/jpeg', 'image/webp'], maxBytes: 2 * 1024 * 1024 },
    favicon: { label: 'Favicon', types: ['image/png', 'image/webp'], maxBytes: 512 * 1024 },
    thumbnail: { label: 'Thumbnail', types: ['image/png', 'image/jpeg', 'image/webp'], maxBytes: 2 * 1024 * 1024 },
} as const;

/** Sample services of a typical app. The file store is "down" so the failed state can be seen. */
const SERVICES = [
    { id: 'database', name: 'Database', address: 'db.internal:5432', latency: 12, ok: true, note: 'Terhubung' },
    { id: 'cache', name: 'Cache dan antrean', address: 'cache.internal:6379', latency: 3, ok: true, note: 'Terhubung' },
    { id: 'storage', name: 'Penyimpanan berkas (SFTP)', address: 'files.internal:22', latency: 3000, ok: false, note: 'Waktu habis saat menyambung' },
    { id: 'api', name: 'API eksternal', address: 'api.internal/v1', latency: 148, ok: true, note: 'HTTP 200' },
];

const LIMITS = { app_name: 40, full_name: 100, description: 300 } as const;
const LABELS = { app_name: 'Nama aplikasi', full_name: 'Nama lengkap', description: 'Deskripsi' } as const;

const defaults = (): MockSettings => ({
    identity: {
        app_name: APP_NAME,
        full_name: APP_FULL_NAME,
        description: APP_DESCRIPTION,
    },
    images: { logo: null, favicon: null, thumbnail: null },
});

const readAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = () => reject(new HttpError(422, 'Berkas tidak dapat dibaca.'));
        reader.readAsDataURL(file);
    });

const invalid = (field: string, message: string): never => {
    throw new HttpError(422, message, { [field]: [message] });
};

/** What GET /branding answers, also before signing in: nothing but the name and the two images. */
export function branding(db: Db) {
    const settings = (db.settings ??= defaults());

    return { name: settings.identity.app_name, logo: settings.images.logo, favicon: settings.images.favicon };
}

export async function settingsRoute(db: Db, user: MockUser, method: Method, url: string, body: Record<string, unknown>): Promise<unknown> {
    const settings = (db.settings ??= defaults());
    const log = async (entry: Omit<NewEntry, 'module' | 'method' | 'url'>) => {
        await record(db, { user: user.name, username: user.username, module: 'settings', method, url, subject_type: 'Setting', ...entry });
        saveDb(db);
    };

    if (method === 'GET' && url === '/settings') {
        return { ...settings, environment: 'demo', services: SERVICES.map(({ id, name, address }) => ({ id, name, address })) };
    }

    if (method === 'PUT' && url === '/settings/identity') {
        const next = { ...settings.identity };

        for (const key of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
            const value = typeof body[key] === 'string' ? body[key].trim() : '';

            if (!value) {
                invalid(key, `${LABELS[key]} wajib diisi.`);
            }

            if (value.length > LIMITS[key]) {
                invalid(key, `${LABELS[key]} maksimal ${LIMITS[key]} karakter.`);
            }

            next[key] = value;
        }

        const old = settings.identity;
        settings.identity = next;
        await log({ event: 'settings.identity_updated', action: 'updated', subject: 'Identitas', old, new: next });

        return { message: 'Identitas disimpan.' };
    }

    const image = /^\/settings\/images\/(logo|favicon|thumbnail)$/.exec(url)?.[1] as keyof typeof IMAGES | undefined;

    if (image && method === 'POST') {
        const rule = IMAGES[image];
        const file = body.image;

        if (!(file instanceof File) || !(rule.types as readonly string[]).includes(file.type)) {
            return invalid('image', `Format ${rule.label.toLowerCase()} tidak didukung.`);
        }

        if (file.size > rule.maxBytes) {
            invalid('image', `Ukuran ${rule.label.toLowerCase()} terlalu besar.`);
        }

        settings.images[image] = await readAsDataUrl(file);
        await log({ event: 'settings.image_updated', action: 'updated', subject: rule.label });

        return { message: `${rule.label} diganti.` };
    }

    if (image && method === 'DELETE') {
        settings.images[image] = null;
        await log({ event: 'settings.image_reset', action: 'reset', subject: IMAGES[image].label });

        return { message: `${IMAGES[image].label} kembali ke bawaan.` };
    }

    const id = /^\/settings\/services\/(\w+)\/test$/.exec(url)?.[1];
    const service = SERVICES.find((s) => s.id === id);

    if (service && method === 'POST') {
        await log({ event: 'settings.service_tested', action: 'tested', subject: service.name, outcome: service.ok ? 'success' : 'failure' });

        return { status: service.ok ? 'up' : 'down', latency_ms: service.latency, note: service.note };
    }

    throw new HttpError(404, 'Tidak ditemukan.');
}
