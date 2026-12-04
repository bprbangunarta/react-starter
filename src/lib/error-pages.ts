import { Gauge, Hourglass, KeyRound, MapPinOff, ServerCrash, ShieldBan, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** What to offer next on an error screen: home, sign in, or retry (reload). */
export type ErrorAction = 'home' | 'login' | 'retry';

export type ErrorPageSpec = {
    status: number;
    /** Headline in words, not the bare number or "Service Unavailable". */
    title: string;
    description: string;
    icon: LucideIcon;
    /** Colour family of the screen: danger for faults, warning for "try again later", accent otherwise. */
    tone: 'accent' | 'danger' | 'warning';
    action: ErrorAction;
};

/** Words, icons and tones of the error screens, in one place. The app (ErrorPage) and the static pages in error-pages/ both read this list. */
export const ERROR_PAGES: readonly ErrorPageSpec[] = [
    {
        status: 401,
        title: 'Perlu masuk',
        description: 'Sesi Anda belum atau sudah tidak aktif. Silakan masuk untuk melanjutkan.',
        icon: KeyRound,
        tone: 'accent',
        action: 'login',
    },
    {
        status: 403,
        title: 'Akses ditolak',
        description: 'Anda tidak diizinkan membuka halaman ini. Bila ini keliru, minta administrator memberikan aksesnya.',
        icon: ShieldBan,
        tone: 'danger',
        action: 'home',
    },
    {
        status: 404,
        title: 'Halaman tidak ditemukan',
        description: 'Halaman yang Anda cari tidak ada atau sudah dipindahkan.',
        icon: MapPinOff,
        tone: 'accent',
        action: 'home',
    },
    {
        status: 419,
        title: 'Halaman kedaluwarsa',
        description: 'Sesi Anda berakhir karena terlalu lama tidak aktif. Muat ulang halaman lalu coba lagi.',
        icon: Hourglass,
        tone: 'warning',
        action: 'retry',
    },
    {
        status: 429,
        title: 'Terlalu banyak permintaan',
        description: 'Anda mengirim permintaan terlalu cepat. Tunggu sebentar lalu coba lagi.',
        icon: Gauge,
        tone: 'warning',
        action: 'retry',
    },
    {
        status: 500,
        title: 'Terjadi kesalahan',
        description: 'Terjadi kesalahan tak terduga di sisi kami. Coba lagi sebentar lagi; bila terus berulang, hubungi administrator.',
        icon: ServerCrash,
        tone: 'danger',
        action: 'retry',
    },
    {
        status: 503,
        title: 'Sedang dalam pemeliharaan',
        description: 'Sistem sedang diperbarui dan akan segera kembali. Data Anda aman. Coba lagi dalam beberapa menit.',
        icon: Wrench,
        tone: 'warning',
        action: 'retry',
    },
];

export function errorPage(status: number): ErrorPageSpec {
    const spec = ERROR_PAGES.find((page) => page.status === status) ?? ERROR_PAGES.find((page) => page.status === 500);

    if (!spec) {
        throw new Error('ERROR_PAGES must contain a 500 entry.');
    }

    return spec;
}
