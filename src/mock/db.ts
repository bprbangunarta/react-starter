/** The fake database: one JSON document in localStorage, so a reload keeps your changes. Clear it in the browser to start over. */
import type { Role } from '@/lib/permissions';

export type MockUser = {
    id: number;
    name: string;
    username: string;
    email: string;
    password: string;
    /** Profile photo as a data URL (the mock keeps it in localStorage), or null. */
    avatar_url: string | null;
    role: Role;
    /** An inactive account can't sign in. */
    active: boolean;
    /** When the password was last set (ISO). The policy compares it with today. */
    password_changed_at: string;
    /** Earlier passwords that can't be reused. The mock stores them as text; a real backend stores hashes. */
    password_history: string[];
    mfa_method: 'totp' | 'email' | null;
    mfa_secret: string | null;
    recovery_codes: string[];
};

export type AuditEntry = {
    id: number;
    at: string; // ISO
    user: string | null;
    username: string | null;
    module: string;
    event: string;
    action: string;
    subject_type: string | null;
    subject_id: number | null;
    subject: string | null;
    outcome: 'success' | 'failure' | 'denied';
    ip: string;
    method: string;
    url: string;
    user_agent: string;
    request_id: string;
    old: Record<string, unknown> | null;
    new: Record<string, unknown> | null;
    context: Record<string, unknown> | null;
    previous_hash: string;
    hash: string;
};

export type MockNotification = {
    id: number;
    title: string;
    body: string;
    module: string;
    level: 'info' | 'success' | 'warning';
    url: string | null;
    read: boolean;
    at: string;
};

export type Session = {
    userId: number | null;
    /** Signed in with the password, waiting for the second factor. */
    pendingUserId: number | null;
    /** Password is older than the policy allows: waiting for a new one. */
    expiredUserId: number | null;
    attempts: number;
    emailCode: string | null;
    emailSentAt: number | null;
};

export type MockSettings = {
    identity: { app_name: string; full_name: string; description: string };
    /** Data URL of a replaced image, or null for the default. */
    images: { logo: string | null; favicon: string | null; thumbnail: string | null };
};

export type Db = {
    /** Filled on first use, so a database stored by an earlier version keeps working. */
    settings?: MockSettings;
    users: MockUser[];
    audit: AuditEntry[];
    notifications: MockNotification[];
    session: Session;
};

const KEY = 'starterkit.db.v5';

let cache: Db | null = null;

export function loadDb(): Db | null {
    if (cache) {
        return cache;
    }

    try {
        const raw = localStorage.getItem(KEY);
        cache = raw ? (JSON.parse(raw) as Db) : null;
    } catch {
        cache = null;
    }

    return cache;
}

export function saveDb(db: Db): void {
    cache = db;

    try {
        localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
        // Storage full or blocked: the session keeps working from memory.
    }
}

/** Forget the stored database so the next call starts from the seed (tests use it to stay independent). */
export function resetDb(): void {
    cache = null;
    localStorage.removeItem(KEY);
}
