/**
 * Roles and what they may do, in one place. The screens use it to hide what a role can't open; the server must check the same
 * permissions on every request (the mock does), because hiding is not protection.
 */
export const PERMISSIONS = {
    'users.manage': 'Mengelola pengguna',
    'audit.view': 'Melihat audit log',
    'settings.manage': 'Mengubah pengaturan',
} as const;

export type Permission = keyof typeof PERMISSIONS;

export const ROLES = {
    admin: { label: 'Administrator', permissions: ['users.manage', 'audit.view', 'settings.manage'] },
    operator: { label: 'Operator', permissions: ['audit.view'] },
    viewer: { label: 'Pengamat', permissions: [] },
} as const satisfies Record<string, { label: string; permissions: readonly Permission[] }>;

export type Role = keyof typeof ROLES;

export const can = (role: Role, permission: Permission): boolean => (ROLES[role].permissions as readonly Permission[]).includes(permission);
