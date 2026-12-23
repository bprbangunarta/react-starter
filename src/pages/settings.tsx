import { Activity, ImageUp, Info, RefreshCw, RotateCcw } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import type { Column } from '@/components/ui/data-table';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Badge, Card, CardBody, CardFooter, CardHeader, ErrorState, PageCard, Skeleton } from '@/components/ui/misc';
import type { BadgeTone } from '@/components/ui/misc';
import { Textarea } from '@/components/ui/textarea';
import { Tip } from '@/components/ui/tooltip';
import { loadBranding } from '@/lib/branding';
import { useForm } from '@/lib/form';
import { http, HttpError } from '@/lib/http';
import { useResource } from '@/lib/resource';
import { useTitle } from '@/lib/title';

type Identity = { app_name: string; full_name: string; description: string };
type ImageKind = 'logo' | 'favicon' | 'thumbnail';
type Service = { id: string; name: string; address: string };
type Check = { status: 'up' | 'down'; latency_ms: number; note: string };
type SettingsData = { identity: Identity; images: Record<ImageKind, string | null>; environment: string; services: Service[] };

const IMAGES: { kind: ImageKind; label: string; accept: string; fallback: string; help: string }[] = [
    {
        kind: 'logo',
        label: 'Logo',
        accept: 'image/png,image/jpeg,image/webp',
        fallback: '/brand/logo.png',
        help: 'PNG, JPG, atau WebP, maksimal 2 MB, disarankan 800 × 200. Dipakai di kepala hasil cetak.',
    },
    {
        kind: 'favicon',
        label: 'Favicon',
        accept: 'image/png,image/webp',
        fallback: '/brand/favicon.png',
        help: 'PNG atau WebP persegi, maksimal 512 KB, disarankan 512 × 512. Ikon di tab peramban.',
    },
    {
        kind: 'thumbnail',
        label: 'Thumbnail',
        accept: 'image/png,image/jpeg,image/webp',
        fallback: '/brand/thumbnail.png',
        help: 'PNG, JPG, atau WebP, maksimal 2 MB, disarankan 1200 × 630. Pratinjau saat tautan dibagikan.',
    },
];

const STATUS: Record<'idle' | Check['status'], { label: string; tone: BadgeTone }> = {
    idle: { label: 'Belum diuji', tone: 'neutral' },
    up: { label: 'Normal', tone: 'success' },
    down: { label: 'Gagal', tone: 'danger' },
};

const failure = (e: unknown) => toast.error(e instanceof HttpError ? e.message : 'Terjadi kesalahan.');

function IdentityCard({ identity }: { identity: Identity }) {
    const form = useForm<Identity>(identity);
    const text = (key: keyof Identity) => ({
        value: form.data[key],
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => form.setData(key, e.target.value),
    });

    return (
        <Card>
            <CardHeader title="Identitas" description="Nama dan keterangan aplikasi, juga tampil saat tautan dibagikan" />
            <form
                noValidate
                onSubmit={(e) => {
                    e.preventDefault();
                    void form.put('/settings/identity', {
                        onSuccess: () => {
                            form.setDefaults();
                            void loadBranding();
                        },
                    });
                }}
            >
                <CardBody className="grid gap-3 sm:grid-cols-3">
                    <Field label="Nama aplikasi" required error={form.errors.app_name} hint="Nama pendek, tampil di judul tab">
                        <Input maxLength={40} {...text('app_name')} />
                    </Field>
                    <Field label="Nama lengkap" required error={form.errors.full_name} className="sm:col-span-2">
                        <Input maxLength={100} {...text('full_name')} />
                    </Field>
                    <Field label="Deskripsi" required error={form.errors.description} className="sm:col-span-3">
                        <Textarea maxLength={300} {...text('description')} />
                    </Field>
                </CardBody>
                <CardFooter className="justify-end">
                    <Button type="submit" loading={form.processing} disabled={!form.isDirty}>
                        Simpan
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}

function ImageSlot({ kind, label, accept, fallback, help, src, onChanged }: (typeof IMAGES)[number] & { src: string | null; onChanged: () => void }) {
    const input = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);

    const run = async (request: () => Promise<{ message: string }>) => {
        setBusy(true);

        try {
            toast.success((await request()).message);
            onChanged();
            void loadBranding();
        } catch (e) {
            failure(e);
        } finally {
            setBusy(false);
        }
    };

    const upload = (file: File | undefined) => {
        if (!file) {
            return;
        }

        const form = new FormData();
        form.append('image', file);
        void run(() => http.post(`/settings/images/${kind}`, form));

        if (input.current) {
            input.current.value = '';
        }
    };

    return (
        <div className="flex min-w-0 flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                    <p className="text-sm font-medium">{label}</p>
                    <Tip label={help}>
                        <button
                            type="button"
                            aria-label={`Keterangan ${label.toLowerCase()}`}
                            className="flex size-4 cursor-help items-center justify-center rounded-full text-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none [&_svg]:size-3.5"
                        >
                            <Info />
                        </button>
                    </Tip>
                </div>
                <Badge tone={src ? 'info' : 'neutral'}>{src ? 'Diganti' : 'Bawaan'}</Badge>
            </div>
            <div className="flex h-28 items-center justify-center overflow-hidden rounded-md border border-line bg-canvas p-3">
                <img src={src ?? fallback} alt={`${label} saat ini`} className="max-h-full max-w-full object-contain" />
            </div>
            {/* One button fills the width; with "Pulihkan" beside it the two share it equally. */}
            <div className={src ? 'grid grid-cols-2 gap-2' : 'grid gap-2'}>
                <input
                    ref={input}
                    type="file"
                    accept={accept}
                    className="sr-only"
                    aria-label={`Pilih ${label.toLowerCase()}`}
                    tabIndex={-1}
                    onChange={(e) => upload(e.target.files?.[0])}
                />
                <Button variant="outline" loading={busy} onClick={() => input.current?.click()}>
                    <ImageUp /> Ganti
                </Button>
                {src && (
                    <Button variant="outline" disabled={busy} onClick={() => void run(() => http.delete(`/settings/images/${kind}`))}>
                        <RotateCcw /> Pulihkan
                    </Button>
                )}
            </div>
        </div>
    );
}

type SortKey = 'name' | 'address' | 'status' | 'latency' | 'note';

function ServicesCard({ services, environment }: { services: Service[]; environment: string }) {
    const [checks, setChecks] = useState<Record<string, Check>>({});
    const [testing, setTesting] = useState<string[]>([]);
    const [order, setOrder] = useState<{ sort: SortKey; direction: 'asc' | 'desc' }>({ sort: 'name', direction: 'asc' });

    const test = async (id: string) => {
        setTesting((current) => [...current, id]);

        try {
            const check = await http.post<Check>(`/settings/services/${id}/test`);
            setChecks((current) => ({ ...current, [id]: check }));
        } catch (e) {
            failure(e);
        } finally {
            setTesting((current) => current.filter((item) => item !== id));
        }
    };

    // One after another, so each check lands in the audit log in order.
    const testAll = async () => {
        for (const service of services) {
            await test(service.id);
        }
    };

    const status = (s: Service) => STATUS[checks[s.id]?.status ?? 'idle'];
    const value = (s: Service, key: SortKey): string | number =>
        key === 'status' ? status(s).label : key === 'latency' ? (checks[s.id]?.latency_ms ?? -1) : key === 'note' ? (checks[s.id]?.note ?? '') : s[key];
    const rows = [...services].sort((a, b) => {
        const [x, y] = [value(a, order.sort), value(b, order.sort)];
        const result = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));

        return order.direction === 'asc' ? result : -result;
    });

    const columns: Column<Service>[] = [
        { key: 'name', header: 'Layanan', sort: 'name', className: 'font-medium', cell: (s) => s.name },
        { key: 'address', header: 'Alamat', sort: 'address', cell: (s) => s.address },
        { key: 'status', header: 'Status', sort: 'status', cell: (s) => <Badge tone={status(s).tone}>{status(s).label}</Badge> },
        {
            key: 'latency',
            header: 'Waktu jawab',
            sort: 'latency',
            align: 'right',
            className: 'tabular-nums',
            cell: (s) => (checks[s.id] ? `${checks[s.id].latency_ms} ms` : '–'),
        },
        { key: 'note', header: 'Keterangan', sort: 'note', cell: (s) => checks[s.id]?.note ?? '–' },
        {
            key: 'actions',
            header: 'Aksi',
            srOnly: true,
            narrow: true,
            align: 'right',
            cell: (s) => (
                <Button variant="outline" size="sm" loading={testing.includes(s.id)} aria-label={`Uji ${s.name}`} onClick={() => void test(s.id)}>
                    <Activity /> Uji
                </Button>
            ),
        },
    ];

    return (
        <Card className="overflow-hidden">
            <CardHeader
                title="Status layanan"
                description={`Versi ${__APP_VERSION__}, lingkungan ${environment}`}
                actions={
                    <Button variant="outline" size="sm" disabled={testing.length > 0} onClick={() => void testAll()}>
                        <RefreshCw /> Periksa semua
                    </Button>
                }
            />
            <DataTable
                bare
                rows={rows}
                rowKey={(s) => s.id}
                columns={columns}
                empty={{ icon: <Activity />, title: 'Belum ada layanan' }}
                sort={{
                    sort: order.sort,
                    direction: order.direction,
                    onSort: (column) => setOrder((o) => ({ sort: column as SortKey, direction: o.sort === column && o.direction === 'asc' ? 'desc' : 'asc' })),
                }}
            />
        </Card>
    );
}

export default function Settings() {
    useTitle('Pengaturan');
    const { data, error, reload } = useResource<SettingsData>('/settings');

    return (
        <PageCard title="Pengaturan" description="Identitas, tampilan, dan status layanan aplikasi">
            <div className="flex flex-col gap-3 p-3">
                {!data ? (
                    error ? (
                        <ErrorState message={error} onRetry={() => void reload()} />
                    ) : (
                        <Skeleton className="h-64 w-full" />
                    )
                ) : (
                    <>
                        <IdentityCard identity={data.identity} />
                        <Card>
                            <CardHeader title="Tampilan" description="Logo, favicon, dan thumbnail. Gambar bawaan dipakai selama tidak diganti." />
                            <CardBody className="grid gap-4 sm:grid-cols-3">
                                {IMAGES.map((image) => (
                                    <ImageSlot key={image.kind} {...image} src={data.images[image.kind]} onChanged={() => void reload()} />
                                ))}
                            </CardBody>
                        </Card>
                        <ServicesCard services={data.services} environment={data.environment} />
                    </>
                )}
            </div>
        </PageCard>
    );
}
