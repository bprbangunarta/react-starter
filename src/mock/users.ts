/** The fake backend of the Pengguna page. Endpoints are described in docs/API.md. */
import { HttpError } from '@/lib/http';
import type { Method, Params } from '@/lib/http';
import { ROLES } from '@/lib/permissions';
import type { Role } from '@/lib/permissions';
import { record } from '@/mock/audit';
import { saveDb } from '@/mock/db';
import type { Db, MockUser } from '@/mock/db';

const SORTABLE = ['name', 'username', 'email', 'role', 'active'] as const;

const invalid = (field: string, message: string): never => {
    throw new HttpError(422, message, { [field]: [message] });
};

const str = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** What leaves the server: never a password, a secret or a recovery code. */
const publicUser = (u: MockUser) => ({ id: u.id, name: u.name, username: u.username, email: u.email, role: u.role, active: u.active });

function checkProfile(db: Db, body: Record<string, unknown>, id: number | null) {
    const name = str(body.name);
    const email = str(body.email).toLowerCase();
    const role = str(body.role) as Role;

    if (!name || name.length > 100) {
        invalid('name', 'Nama wajib diisi, maksimal 100 karakter.');
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        invalid('email', 'Alamat email tidak valid.');
    }

    if (db.users.some((u) => u.id !== id && u.email === email)) {
        invalid('email', 'Email sudah dipakai pengguna lain.');
    }

    if (!Object.hasOwn(ROLES, role)) {
        invalid('role', 'Pilih peran.');
    }

    return { name, email, role };
}

export async function usersRoute(db: Db, actor: MockUser, method: Method, url: string, body: Record<string, unknown>, params: Params): Promise<unknown> {
    const log = async (event: string, action: string, target: MockUser, old: object | null, next: object) => {
        await record(db, {
            user: actor.name,
            username: actor.username,
            module: 'users',
            event,
            action,
            method,
            url,
            subject_type: 'User',
            subject_id: target.id,
            subject: target.username,
            old: old as Record<string, unknown> | null,
            new: next as Record<string, unknown>,
        });
        saveDb(db);
    };

    if (method === 'GET' && url === '/users') {
        const search = str(params.search).toLowerCase();
        const sort = SORTABLE.find((key) => key === params.sort) ?? 'name';
        const direction = params.direction === 'desc' ? -1 : 1;
        const perPage = [10, 25, 50].includes(Number(params.per_page)) ? Number(params.per_page) : 25;
        const found = db.users
            .filter((u) => !search || [u.name, u.username, u.email].some((v) => v.toLowerCase().includes(search)))
            .filter((u) => !params.role || u.role === params.role)
            .filter((u) => !params.status || u.active === (params.status === 'active'))
            .sort((a, b) => direction * String(a[sort]).localeCompare(String(b[sort])));
        const lastPage = Math.max(1, Math.ceil(found.length / perPage));
        const page = Math.min(Math.max(1, Number(params.page) || 1), lastPage);
        const rows = found.slice((page - 1) * perPage, page * perPage);

        return {
            data: rows.map(publicUser),
            meta: {
                current_page: page,
                last_page: lastPage,
                from: rows.length ? (page - 1) * perPage + 1 : 0,
                to: (page - 1) * perPage + rows.length,
                total: found.length,
                per_page: perPage,
            },
        };
    }

    if (method === 'POST' && url === '/users') {
        const profile = checkProfile(db, body, null);
        const username = str(body.username).toLowerCase();
        const password = typeof body.password === 'string' ? body.password : '';

        if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
            invalid('username', 'Username 3–30 karakter: huruf kecil, angka, titik, garis bawah, atau strip.');
        }

        if (db.users.some((u) => u.username === username)) {
            invalid('username', 'Username sudah dipakai.');
        }

        if (password.length < 8) {
            invalid('password', 'Kata sandi awal minimal 8 karakter.');
        }

        const created: MockUser = {
            id: Math.max(...db.users.map((u) => u.id)) + 1,
            username,
            ...profile,
            active: true,
            password,
            avatar_url: null,
            // Long expired, so the first sign-in asks for a password only the owner knows.
            password_changed_at: new Date(0).toISOString(),
            password_history: [],
            mfa_method: null,
            mfa_secret: null,
            recovery_codes: [],
        };
        db.users.push(created);
        await log('users.created', 'created', created, null, publicUser(created));

        return { message: 'Pengguna ditambahkan.' };
    }

    const id = Number(/^\/users\/(\d+)$/.exec(url)?.[1]);
    const target = db.users.find((u) => u.id === id);

    if (method === 'PUT' && target) {
        const profile = checkProfile(db, body, target.id);
        const active = body.active !== false;

        // Keeps at least one working administrator: whoever is doing this stays one.
        if (target.id === actor.id && (profile.role !== target.role || !active)) {
            invalid('role', 'Anda tidak bisa mengubah peran atau menonaktifkan akun sendiri.');
        }

        const old = publicUser(target);
        Object.assign(target, profile, { active });
        await log('users.updated', 'updated', target, old, publicUser(target));

        return { message: 'Pengguna disimpan.' };
    }

    throw new HttpError(404, 'Tidak ditemukan.');
}
