import { Pencil, Plus, UsersRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSession } from '@/auth/session';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/choice';
import { Combobox } from '@/components/ui/combobox';
import { DataTable } from '@/components/ui/data-table';
import type { Column } from '@/components/ui/data-table';
import { DialogBody, DialogFooter, Modal } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { FilterBar, SearchInput } from '@/components/ui/filter-bar';
import { Input } from '@/components/ui/input';
import { Badge, Card, CardHeader, PageCard } from '@/components/ui/misc';
import type { PageMeta } from '@/components/ui/pagination';
import { PasswordInput } from '@/components/ui/password-input';
import { Tip } from '@/components/ui/tooltip';
import { useForm } from '@/lib/form';
import { PERMISSIONS, ROLES, can } from '@/lib/permissions';
import type { Permission, Role } from '@/lib/permissions';
import { useResource } from '@/lib/resource';
import { useTitle } from '@/lib/title';

type User = { id: number; name: string; username: string; email: string; role: Role; active: boolean };
type SortKey = 'name' | 'username' | 'email' | 'role' | 'active';
type Filters = {
    search: string;
    role: string | null;
    status: string | null;
    sort: SortKey;
    direction: 'asc' | 'desc';
    page: number;
    per_page: number;
};

const ROLE_OPTIONS = Object.entries(ROLES).map(([value, role]) => ({ value, label: role.label }));
const STATUS_OPTIONS = [
    { value: 'active', label: 'Aktif' },
    { value: 'inactive', label: 'Nonaktif' },
];

function UserForm({ user, self, onClose, onSaved }: { user: User | null; self: boolean; onClose: () => void; onSaved: () => void }) {
    const form = useForm({
        name: user?.name ?? '',
        username: user?.username ?? '',
        email: user?.email ?? '',
        role: user?.role ?? 'viewer',
        active: user?.active ?? true,
        password: '',
    });

    return (
        <form
            noValidate
            onSubmit={(e) => {
                e.preventDefault();
                const options = { onSuccess: onSaved };
                void (user ? form.put(`/users/${user.id}`, options) : form.post('/users', options));
            }}
        >
            <DialogBody className="grid gap-3 sm:grid-cols-2">
                <Field label="Nama" required error={form.errors.name} className="sm:col-span-2">
                    <Input autoFocus maxLength={100} value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                </Field>
                <Field label="Username" required error={form.errors.username} hint="Dipakai untuk masuk; tidak bisa diubah">
                    <Input
                        maxLength={30}
                        autoComplete="off"
                        disabled={user !== null}
                        value={form.data.username}
                        onChange={(e) => form.setData('username', e.target.value)}
                    />
                </Field>
                <Field label="Email" required error={form.errors.email}>
                    <Input type="email" maxLength={100} value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                </Field>
                <Field label="Peran" required error={form.errors.role} className={user ? 'sm:col-span-2' : undefined}>
                    <Combobox
                        searchable={false}
                        options={ROLE_OPTIONS}
                        value={form.data.role}
                        invalid={!!form.errors.role}
                        onChange={(v) => form.setData('role', v ?? 'viewer')}
                    />
                </Field>
                {user ? (
                    <Switch
                        className="sm:col-span-2"
                        checked={form.data.active}
                        disabled={self}
                        onCheckedChange={(checked) => form.setData('active', checked)}
                        label="Akun aktif"
                        description={self ? 'Akun sendiri tidak bisa dinonaktifkan.' : 'Akun nonaktif tidak bisa masuk.'}
                    />
                ) : (
                    <Field label="Kata sandi awal" required error={form.errors.password} hint="Harus diganti saat masuk pertama kali">
                        <PasswordInput
                            autoComplete="new-password"
                            maxLength={128}
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                        />
                    </Field>
                )}
            </DialogBody>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    Batal
                </Button>
                <Button type="submit" loading={form.processing}>
                    Simpan
                </Button>
            </DialogFooter>
        </form>
    );
}

function RolesCard() {
    const columns: Column<Permission>[] = [
        { key: 'permission', header: 'Hak akses', className: 'font-medium', cell: (p) => PERMISSIONS[p] },
        ...(Object.keys(ROLES) as Role[]).map((role) => ({
            key: role,
            header: ROLES[role].label,
            cell: (p: Permission) => <Badge tone={can(role, p) ? 'success' : 'neutral'}>{can(role, p) ? 'Ya' : 'Tidak'}</Badge>,
        })),
    ];

    return (
        <Card className="overflow-hidden">
            <CardHeader title="Peran dan hak akses" description="Diatur di src/lib/permissions.ts; server memeriksa hal yang sama" />
            <DataTable
                bare
                rows={Object.keys(PERMISSIONS) as Permission[]}
                rowKey={(p) => p}
                columns={columns}
                empty={{ icon: <UsersRound />, title: 'Belum ada hak akses' }}
            />
        </Card>
    );
}

export default function Users() {
    useTitle('Pengguna');
    const { me } = useSession();
    const [filters, setFilters] = useState<Filters>({
        search: '',
        role: null,
        status: null,
        sort: 'name',
        direction: 'asc',
        page: 1,
        per_page: 25,
    });
    const [search, setSearch] = useState('');
    const [editing, setEditing] = useState<{ user: User | null } | null>(null);
    const { data, loading, error, reload } = useResource<{ data: User[]; meta: PageMeta }>('/users', filters);
    const visit = (changes: Partial<Filters>) => setFilters((f) => ({ ...f, ...changes, page: changes.page ?? 1 }));

    // Search runs a moment after the last keystroke.
    useEffect(() => {
        const timer = setTimeout(() => setFilters((f) => (f.search === search ? f : { ...f, search, page: 1 })), 300);

        return () => clearTimeout(timer);
    }, [search]);

    const hasFilters = Boolean(filters.search || filters.role || filters.status);
    const columns: Column<User>[] = [
        { key: 'name', header: 'Nama', sort: 'name', className: 'font-medium', cell: (u) => u.name },
        { key: 'username', header: 'Username', sort: 'username', cell: (u) => u.username },
        { key: 'email', header: 'Email', sort: 'email', cell: (u) => u.email },
        { key: 'role', header: 'Peran', sort: 'role', cell: (u) => ROLES[u.role].label },
        {
            key: 'active',
            header: 'Status',
            sort: 'active',
            cell: (u) => <Badge tone={u.active ? 'success' : 'neutral'}>{u.active ? 'Aktif' : 'Nonaktif'}</Badge>,
        },
        {
            key: 'actions',
            header: 'Aksi',
            srOnly: true,
            narrow: true,
            align: 'right',
            cell: (u) => (
                <Tip label="Ubah">
                    <Button variant="ghost" size="icon" aria-label={`Ubah ${u.name}`} onClick={() => setEditing({ user: u })}>
                        <Pencil />
                    </Button>
                </Tip>
            ),
        },
    ];

    return (
        <PageCard
            title="Pengguna"
            description="Siapa yang bisa masuk dan apa yang boleh dilakukan"
            actions={
                <Button onClick={() => setEditing({ user: null })}>
                    <Plus /> Tambah
                </Button>
            }
        >
            <DataTable
                bare
                rows={data?.data ?? []}
                rowKey={(u) => u.id}
                loading={loading}
                error={error}
                onRetry={() => void reload()}
                columns={columns}
                toolbar={
                    <FilterBar search={<SearchInput value={search} onChange={setSearch} placeholder="Cari nama, username, email…" label="Cari pengguna" />}>
                        <Combobox
                            className="w-full sm:w-40"
                            clearable
                            searchable={false}
                            placeholder="Peran"
                            aria-label="Filter peran"
                            options={ROLE_OPTIONS}
                            value={filters.role}
                            onChange={(v) => visit({ role: v })}
                        />
                        <Combobox
                            className="w-full sm:w-32"
                            clearable
                            searchable={false}
                            placeholder="Status"
                            aria-label="Filter status"
                            options={STATUS_OPTIONS}
                            value={filters.status}
                            onChange={(v) => visit({ status: v })}
                        />
                        {hasFilters && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setSearch('');
                                    visit({ search: '', role: null, status: null });
                                }}
                            >
                                <X /> Atur ulang
                            </Button>
                        )}
                    </FilterBar>
                }
                sort={{
                    sort: filters.sort,
                    direction: filters.direction,
                    onSort: (column) => visit({ sort: column as SortKey, direction: filters.sort === column && filters.direction === 'asc' ? 'desc' : 'asc' }),
                }}
                empty={{ icon: <UsersRound />, title: hasFilters ? 'Tidak ada pengguna yang cocok' : 'Belum ada pengguna' }}
                pagination={
                    data
                        ? {
                              meta: data.meta,
                              perPage: filters.per_page,
                              options: [10, 25, 50],
                              onPage: (page) => visit({ page }),
                              onPerPage: (per_page) => visit({ per_page }),
                          }
                        : undefined
                }
            />
            <div className="border-t border-line p-3">
                <RolesCard />
            </div>

            <Modal
                persistent
                open={editing !== null}
                onOpenChange={(open) => !open && setEditing(null)}
                title={editing?.user ? 'Ubah pengguna' : 'Tambah pengguna'}
            >
                {editing && (
                    <UserForm
                        user={editing.user}
                        self={editing.user?.id === me?.user.id}
                        onClose={() => setEditing(null)}
                        onSaved={() => {
                            setEditing(null);
                            void reload();
                        }}
                    />
                )}
            </Modal>
        </PageCard>
    );
}
