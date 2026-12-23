import { lazy, useEffect } from 'react';
import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { SessionProvider, useSession } from '@/auth/session';
import { loadBranding } from '@/lib/branding';
import { ErrorPage } from '@/components/error-page';
import type { Permission } from '@/lib/permissions';
import AppLayout from '@/layouts/app-layout';
import Login from '@/pages/login';
import ErrorPreview from '@/pages/error-preview';
import NotFound from '@/pages/not-found';
import PasswordExpired from '@/pages/password-expired';
import TwoFactorChallenge from '@/pages/two-factor-challenge';

// Signed-in pages are lazy loaded, so the sign-in screens stay small.
const Dashboard = lazy(() => import('@/pages/dashboard'));
const AuditLogs = lazy(() => import('@/pages/audit-logs'));
const Profile = lazy(() => import('@/pages/profile'));
const UiGuideline = lazy(() => import('@/pages/ui-guideline'));
const FileManage = lazy(() => import('@/pages/file-manage'));
const Users = lazy(() => import('@/pages/users'));
const Settings = lazy(() => import('@/pages/settings'));

/** Signed-in pages only. Everyone else goes to the sign-in page. */
function RequireAuth() {
    const { me, loading } = useSession();

    if (loading) {
        return null;
    }

    return me ? <Outlet /> : <Navigate to="/login" replace />;
}

/** A page only for roles with the permission; the server refuses the data as well. */
function Allowed({ permission, children }: { permission: Permission; children: ReactNode }) {
    const { me } = useSession();

    return me?.permissions.includes(permission) ? children : <ErrorPage status={403} variant="embedded" />;
}

export default function App() {
    useEffect(() => void loadBranding(), []);

    return (
        <BrowserRouter>
            <SessionProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/two-factor-challenge" element={<TwoFactorChallenge />} />
                    <Route path="/password-expired" element={<PasswordExpired />} />
                    <Route element={<RequireAuth />}>
                        <Route element={<AppLayout />}>
                            <Route index element={<Dashboard />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route
                                path="/users"
                                element={
                                    <Allowed permission="users.manage">
                                        <Users />
                                    </Allowed>
                                }
                            />
                            <Route
                                path="/audit-logs"
                                element={
                                    <Allowed permission="audit.view">
                                        <AuditLogs />
                                    </Allowed>
                                }
                            />
                            <Route path="/ui-guideline" element={<UiGuideline />} />
                            <Route path="/file-manage" element={<FileManage />} />
                            <Route
                                path="/settings"
                                element={
                                    <Allowed permission="settings.manage">
                                        <Settings />
                                    </Allowed>
                                }
                            />
                        </Route>
                    </Route>
                    <Route path="/ui-guideline/errors/:status" element={<ErrorPreview />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </SessionProvider>
        </BrowserRouter>
    );
}
