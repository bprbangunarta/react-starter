import { AlertTriangle, CheckCircle2, Download, Eye, ScrollText, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Combobox } from '@/components/ui/combobox';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { DialogBody, Modal } from '@/components/ui/dialog';
import { FilterBar, SearchInput } from '@/components/ui/filter-bar';
import { DataTable } from '@/components/ui/data-table';
import type { Column } from '@/components/ui/data-table';
import { Alert, Badge, Card, CardHeader } from '@/components/ui/misc';
import type { BadgeTone } from '@/components/ui/misc';
import type { PageMeta } from '@/components/ui/pagination';
import { Tip } from '@/components/ui/tooltip';
import { formatDateTime } from '@/lib/format';
import { http } from '@/lib/http';
import { useResource } from '@/lib/resource';
import { useTitle } from '@/lib/title';
import { exportCsv as downloadCsv } from '@/lib/download';

type Values = Record<string, unknown>;
type LogRow = {
    id: number | string;
    at: string;
    user: string | null;
    username: string | null;
    event: string;
    module: string;
    action: string;
    outcome: 'success' | 'failure' | 'denied';
    subject: string | null;
    subject_type: string | null;
    subject_id: number | string | null;
    old: Values | null;
    new: Values | null;
    context: Values | null;
    ip: string | null;
    user_agent: string | null;
    method: string | null;
    url: string | null;
    request_id: string;
    hash: string;
};
type SortKey = 'time' | 'host' | 'user' | 'module' | 'event' | 'record' | 'outcome';
type Filters = {
    search: string;
    module: string | null;
    outcome: 'success' | 'failure' | 'denied' | null;
    from: string | null;
    to: string | null;
    per_page: number;
    /** Every data column sorts (keys are the server whitelist, see docs/API.md). */
    sort: SortKey;
    direction: 'asc' | 'desc';
};
type Verification = {
    ok: boolean;
    checked: number;
    broken_at: number | string | null;
    reason: string | null;
};
const OUTCOMES = [
    { value: 'success', label: 'Berhasil' },
    { value: 'failure', label: 'Gagal' },
    { value: 'denied', label: 'Ditolak' },
];
const OUTCOME_LABEL = Object.fromEntries(OUTCOMES.map((o) => [o.value, o.label])) as Record<LogRow['outcome'], string>;
const TONES: Record<LogRow['outcome'], BadgeTone> = {
    success: 'success',
    failure: 'danger',
    denied: 'warning',
};
const MIN_DATE = new Date(2020, 0, 1);

const show = (value: unknown): string => (value === null || value === undefined ? '–' : typeof value === 'string' ? value : JSON.stringify(value));

const changedFields = (log: LogRow): string[] => Array.from(new Set([...Object.keys(log.old ?? {}), ...Object.keys(log.new ?? {})]));

const diffColumns = (log: LogRow): Column<string>[] => [
    { key: 'field', header: 'Kolom', className: 'font-medium', cell: (f) => f },
    {
        key: 'before',
        header: 'Sebelum',
        className: 'break-all text-muted',
        cell: (f) => show(log.old?.[f]),
    },
    {
        key: 'after',
        header: 'Sesudah',
        className: 'break-all',
        cell: (f) => show(log.new?.[f]),
    },
];

export default function AuditLogsIndex() {
    useTitle('Audit Logs');
    const [selected, setSelected] = useState<LogRow | null>(null);
    const [verifying, setVerifying] = useState(false);
    const [verification, setVerification] = useState<Verification | null>(null);
    const [filters, setFilters] = useState<Filters & { page: number }>({
        search: '',
        module: null,
        outcome: null,
        from: null,
        to: null,
        per_page: 25,
        sort: 'time',
        direction: 'desc',
        page: 1,
    });
    const [search, setSearch] = useState('');
    const { data, loading, error, reload } = useResource<{ data: LogRow[]; meta: PageMeta & { per_page: number }; modules: string[] }>('/audit-logs', filters);
    const logs = { data: data?.data ?? [], ...(data?.meta ?? { current_page: 1, last_page: 1, from: 0, to: 0, total: 0 }) };
    const modules = data?.modules ?? [];

    // Search runs a moment after the last keystroke.
    useEffect(() => {
        const timer = setTimeout(() => setFilters((f) => (f.search === search ? f : { ...f, search, page: 1 })), 300);

        return () => clearTimeout(timer);
    }, [search]);

    const visit = (changes: Partial<Filters & { page: number }>) => setFilters((f) => ({ ...f, ...changes, page: changes.page ?? 1 }));
    const onSearch = setSearch;
    const clear = (changes: Partial<Filters>) => {
        setSearch('');
        // Reset also returns to the default order (time, newest first).
        setFilters((f) => ({ ...f, search: '', sort: 'time', direction: 'desc', ...changes, page: 1 }));
    };

    const hasFilters = Boolean(filters.search || filters.module || filters.outcome || filters.from || filters.to);
    const canReset = hasFilters || filters.sort !== 'time' || filters.direction !== 'desc';
    const iso = (d: string) => (d ? d : null);

    const exportCsv = () => void downloadCsv('/audit-logs/export', filters);

    const verify = async () => {
        setVerifying(true);

        try {
            setVerification(await http.post<Verification>('/audit-logs/verify'));
            void reload();
        } finally {
            setVerifying(false);
        }
    };

    const columns: Column<LogRow>[] = [
        {
            key: 'time',
            header: 'Waktu',
            sort: 'time',
            className: 'whitespace-nowrap',
            cell: (log) => formatDateTime(log.at),
        },
        {
            key: 'ip',
            header: 'Host',
            sort: 'host',
            className: 'whitespace-nowrap',
            cell: (log) => log.ip ?? '–',
        },
        {
            key: 'user',
            header: 'Pengguna',
            sort: 'user',
            cell: (log) => log.user ?? 'Sistem',
        },
        {
            key: 'module',
            header: 'Modul',
            sort: 'module',
            className: 'whitespace-nowrap',
            cell: (log) => log.module,
        },
        {
            key: 'event',
            header: 'Kejadian',
            sort: 'event',
            cell: (log) => log.event,
        },
        {
            key: 'record',
            header: 'Data',
            sort: 'record',
            cell: (log) => log.subject ?? '–',
        },
        {
            key: 'outcome',
            header: 'Hasil',
            sort: 'outcome',
            cell: (log) => <Badge tone={TONES[log.outcome]}>{OUTCOME_LABEL[log.outcome]}</Badge>,
        },
        {
            key: 'actions',
            header: 'Aksi',
            srOnly: true,
            narrow: true,
            align: 'right',
            cell: (log) => (
                <Tip label="Detail">
                    <Button variant="ghost" size="icon" aria-label={`Detail entri ${log.id}`} onClick={() => setSelected(log)}>
                        <Eye />
                    </Button>
                </Tip>
            ),
        },
    ];

    return (
        <>
            <Card>
                <CardHeader
                    page
                    title="Audit Logs"
                    description="Catatan anti-rusak tentang siapa melakukan apa, kapan, dan dari mana"
                    actions={
                        <>
                            <Button variant="outline" onClick={verify} disabled={verifying}>
                                <ShieldCheck /> {verifying ? 'Memeriksa…' : 'Periksa'}
                            </Button>
                            <Button onClick={exportCsv}>
                                <Download /> Ekspor
                            </Button>
                        </>
                    }
                />

                {verification && (
                    <Alert tone={verification.ok ? 'success' : 'danger'} icon={verification.ok ? <CheckCircle2 /> : <AlertTriangle />} className="m-2.5 mb-0">
                        {verification.ok
                            ? `Rantai utuh: ${verification.checked} entri terverifikasi.`
                            : `Rantai terputus di entri #${verification.broken_at}. ${verification.reason}`}
                    </Alert>
                )}

                <DataTable
                    bare
                    rows={logs.data}
                    rowKey={(r) => r.id}
                    loading={loading}
                    error={error}
                    onRetry={() => visit({})}
                    toolbar={
                        <FilterBar
                            search={<SearchInput value={search} onChange={onSearch} placeholder="Cari pengguna, kejadian, data, IP…" label="Cari audit log" />}
                        >
                            <div className="w-full sm:w-60">
                                <DateRangePicker
                                    value={{ from: filters.from ?? '', to: filters.to ?? '' }}
                                    min={MIN_DATE}
                                    clearable
                                    placeholder="Rentang tanggal"
                                    aria-label="Rentang tanggal"
                                    onChange={(span) => visit({ from: iso(span.from), to: iso(span.to) })}
                                />
                            </div>
                            <Combobox
                                className="w-full sm:w-40"
                                clearable
                                placeholder="Modul"
                                aria-label="Filter modul"
                                options={modules.map((m) => ({
                                    value: m,
                                    label: m,
                                }))}
                                value={filters.module}
                                onChange={(v) => visit({ module: v })}
                            />
                            <Combobox
                                className="w-full sm:w-32"
                                clearable
                                searchable={false}
                                placeholder="Hasil"
                                aria-label="Filter hasil"
                                options={OUTCOMES}
                                value={filters.outcome}
                                onChange={(v) => visit({ outcome: v as Filters['outcome'] })}
                            />
                            {canReset && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        clear({
                                            module: null,
                                            outcome: null,
                                            from: null,
                                            to: null,
                                        })
                                    }
                                >
                                    <X /> Atur ulang
                                </Button>
                            )}
                        </FilterBar>
                    }
                    columns={columns}
                    sort={{
                        sort: filters.sort,
                        direction: filters.direction,
                        onSort: (column) =>
                            visit({ sort: column as SortKey, direction: filters.sort === column ? (filters.direction === 'asc' ? 'desc' : 'asc') : 'asc' }),
                    }}
                    empty={{
                        icon: <ScrollText />,
                        title: hasFilters ? 'Tidak ada entri yang cocok dengan filter' : 'Belum ada entri',
                    }}
                    pagination={{
                        meta: logs,
                        perPage: filters.per_page,
                        options: [10, 25, 50],
                        onPage: (page) => visit({ page }),
                        onPerPage: (per_page) => visit({ per_page }),
                    }}
                />
            </Card>

            <Modal
                wide
                open={selected !== null}
                onOpenChange={(open) => !open && setSelected(null)}
                title={selected ? `Entri #${selected.id}` : 'Entri'}
                description={selected?.event}
            >
                {selected && (
                    <>
                        <DialogBody className="text-sm">
                            <dl className="divide-y divide-line overflow-hidden rounded-md border border-line">
                                {(
                                    [
                                        ['Waktu', selected.at],
                                        ['Pengguna', [selected.user, selected.username].filter(Boolean).join(' · ') || 'Sistem'],
                                        [
                                            'Data',
                                            [selected.subject_type, selected.subject_id ? `#${selected.subject_id}` : null, selected.subject]
                                                .filter(Boolean)
                                                .join(' · ') || '–',
                                        ],
                                        ['Hasil', OUTCOME_LABEL[selected.outcome]],
                                        ['Alamat IP', selected.ip ?? '–'],
                                        ['Permintaan', [selected.method, selected.url].filter(Boolean).join(' ') || '–'],
                                        ['Peramban', selected.user_agent ?? '–'],
                                        ['ID permintaan', selected.request_id],
                                        ['Hash', selected.hash],
                                    ] as [string, string][]
                                ).map(([label, value]) => (
                                    <div key={label} className="grid grid-cols-[7rem_1fr] sm:grid-cols-[9rem_1fr]">
                                        <dt className="bg-canvas px-3 py-1.5 text-xs text-muted">{label}</dt>
                                        <dd className="min-w-0 px-3 py-1.5 break-all">{value}</dd>
                                    </div>
                                ))}
                            </dl>

                            {(selected.old || selected.new) && (
                                <div className="mt-3 overflow-hidden rounded-md border border-line">
                                    <h3 className="border-b border-line px-3 py-1.5 text-xs font-semibold">Perubahan data</h3>
                                    <DataTable
                                        bare
                                        dense
                                        rows={changedFields(selected)}
                                        rowKey={(field) => field}
                                        columns={diffColumns(selected)}
                                        empty={{
                                            icon: <ScrollText />,
                                            title: 'Tidak ada perubahan kolom',
                                        }}
                                    />
                                </div>
                            )}

                            {selected.context && (
                                <pre className="mt-3 rounded bg-canvas p-2 text-xs break-all whitespace-pre-wrap">
                                    {JSON.stringify(selected.context, null, 2)}
                                </pre>
                            )}
                        </DialogBody>
                    </>
                )}
            </Modal>
        </>
    );
}
