import { beforeEach, describe, expect, it } from 'vitest';
import type { HttpError } from '@/lib/http';
import { handleMock } from '@/mock/server';

const post = (url: string, body: Record<string, unknown> = {}) => handleMock('POST', url, body, {});

async function rejection(promise: Promise<unknown>): Promise<HttpError> {
    try {
        await promise;
    } catch (error) {
        return error as HttpError;
    }

    throw new Error('Expected the request to fail');
}

describe('mock server: users and roles', () => {
    const signIn = (username: string, password = 'password') => post('/login', { username, password });
    const get = (url: string, params: Record<string, string> = {}) => handleMock('GET', url, undefined, params);

    beforeEach(async () => {
        localStorage.clear();
        await post('/logout');
    });

    it('refuses an operator the user and settings endpoints, and records it', async () => {
        await signIn('rina');

        expect((await rejection(get('/users'))).status).toBe(403);
        expect((await rejection(get('/settings'))).status).toBe(403);
        expect(JSON.stringify(await get('/audit-logs', { search: 'access.denied' }))).toContain('access.denied');
    });

    it('does not let an inactive account sign in', async () => {
        expect((await rejection(signIn('sari'))).status).toBe(422);
    });

    it('makes a new user change the initial password, and never returns passwords', async () => {
        await signIn('admin');
        await post('/users', { name: 'Dina', username: 'dina', email: 'dina@example.com', role: 'viewer', password: 'sementara1' });

        expect(JSON.stringify(await get('/users', { search: 'dina' }))).not.toContain('sementara1');
        await expect(signIn('dina', 'sementara1')).resolves.toMatchObject({ password_expired: true });
    });

    it('keeps the administrator from locking themselves out', async () => {
        await signIn('admin');
        const change = { name: 'Administrator', email: 'admin@example.com', role: 'viewer', active: true };

        expect((await rejection(handleMock('PUT', '/users/1', change, {}))).status).toBe(422);
    });
});

describe('mock server: sign-in and password rules', () => {
    beforeEach(async () => {
        await post('/logout');
    });

    it('rejects wrong credentials with a 422 on the username field', async () => {
        const error = await rejection(post('/login', { username: 'admin', password: 'salah' }));

        expect(error.status).toBe(422);
        expect(error.errors.username).toBeDefined();
    });

    it('signs in a user whose password is still valid', async () => {
        const response = (await post('/login', { username: 'admin', password: 'password' })) as { two_factor: boolean };

        expect(response.two_factor).toBe(false);
        expect(await handleMock('GET', '/me', undefined, {})).toMatchObject({ user: { username: 'admin' } });
    });

    it('asks for a new password when the old one has expired, without creating a session', async () => {
        const response = await post('/login', { username: 'kadaluarsa', password: 'password' });

        expect(response).toMatchObject({ password_expired: true });
        expect((await rejection(handleMock('GET', '/me', undefined, {}))).status).toBe(401);
    });

    it('refuses a new password equal to the current one, then accepts a different one', async () => {
        await post('/login', { username: 'kadaluarsa', password: 'password' });
        const same = { current_password: 'password', password: 'password', password_confirmation: 'password' };
        const error = await rejection(post('/password-expired', same));

        expect(error.errors.password?.[0]).toMatch(/sama/);

        const done = await post('/password-expired', { ...same, password: 'baru-12345', password_confirmation: 'baru-12345' });
        expect(done).toMatchObject({ user: { username: 'kadaluarsa' } });
    });

    it('refuses to reuse a previous password from the profile screen', async () => {
        await post('/login', { username: 'admin', password: 'password' });
        await handleMock('PUT', '/profile/password', { current_password: 'password', password: 'kedua-12345', password_confirmation: 'kedua-12345' }, {});
        const error = await rejection(
            handleMock('PUT', '/profile/password', { current_password: 'kedua-12345', password: 'password', password_confirmation: 'password' }, {}),
        );

        expect(error.errors.password?.[0]).toMatch(/sebelumnya/);
    });
});

describe('mock server: audit log order', () => {
    const list = async (params: Record<string, string>) =>
        ((await handleMock('GET', '/audit-logs', undefined, { per_page: 10, ...params })) as { data: { at: string }[] }).data.map((e) => e.at);

    beforeEach(async () => {
        await post('/logout');
        await post('/login', { username: 'admin', password: 'password' });
    });

    it('lists newest first by default, and oldest first with direction=asc', async () => {
        const newest = await list({});
        const oldest = await list({ sort: 'time', direction: 'asc' });

        expect([...newest].sort().reverse()).toEqual(newest);
        expect([...oldest].sort()).toEqual(oldest);
        expect(oldest[0] !== newest[0]).toBe(true);
    });

    it('falls back to the default order for a value it does not know', async () => {
        expect(await list({ direction: 'sideways' })).toEqual(await list({}));
    });
});

describe('mock server: audit log sort keys', () => {
    const column = async (params: Record<string, string>, pick: (e: { module: string; user: string | null; outcome: string; ip: string }) => string) =>
        (
            (await handleMock('GET', '/audit-logs', undefined, { per_page: 50, ...params })) as {
                data: { module: string; user: string | null; outcome: string; ip: string }[];
            }
        ).data.map(pick);

    beforeEach(async () => {
        await post('/logout');
        await post('/login', { username: 'admin', password: 'password' });
    });

    it.each([
        ['module', (e: { module: string }) => e.module],
        ['outcome', (e: { outcome: string }) => e.outcome],
        ['user', (e: { user: string | null }) => e.user ?? ''],
    ])('sorts by %s in both directions', async (key, pick) => {
        const asc = await column({ sort: key, direction: 'asc' }, pick);
        const desc = await column({ sort: key, direction: 'desc' }, pick);

        expect([...asc].sort((a, b) => a.localeCompare(b, 'id'))).toEqual(asc);
        expect([...desc].sort((a, b) => b.localeCompare(a, 'id'))).toEqual(desc);
    });

    it('falls back to time for a sort key it does not know', async () => {
        expect(await column({ sort: 'password_hash' }, (e) => e.module)).toEqual(await column({ sort: 'time' }, (e) => e.module));
    });
});
