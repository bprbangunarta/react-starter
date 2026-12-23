import { ChevronDown, LogOut, Menu, ShieldAlert, UserRound, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { Suspense, useEffect, useId, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useSession } from '@/auth/session';
import { Avatar } from '@/components/avatar';
import { IdleTimeout } from '@/components/idle-timeout';
import { NetworkStatus } from '@/components/network-status';
import { LogoMark } from '@/components/brand-mark';
import { ErrorBoundary } from '@/components/error-boundary';
import { NotificationBell } from '@/components/notification-bell';
import { ThemeMenu } from '@/components/theme-menu';
import { ReauthDialog } from '@/components/reauth-dialog';
import { Button } from '@/components/ui/button';
import { overlayClass, useRestoreFocus } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/misc';
import { DropdownContent, DropdownItem, DropdownLabel, DropdownMenu, DropdownSeparator, DropdownTrigger } from '@/components/ui/dropdown';
import { TooltipProvider } from '@/components/ui/tooltip';
import { MENU } from '@/layouts/menu';
import type { MenuLinkItem } from '@/layouts/menu';
import { useBranding } from '@/lib/branding';
import { cn } from '@/lib/utils';

function Brand({ onNavigate }: { onNavigate?: () => void }) {
    const { name } = useBranding();

    return (
        <Link to="/" onClick={onNavigate} className="flex items-center gap-2 text-sm font-semibold">
            <LogoMark />
            {/* Trimmed to the letters and centred, so the two lines stay a little inside the height of the logo. */}
            <span className="flex h-8 min-w-0 flex-col justify-center gap-1.5">
                <span className="overflow-x-clip text-ellipsis whitespace-nowrap leading-none [text-box:trim-both_cap_alphabetic]">{name}</span>
                <span className="text-2xs leading-none font-normal text-muted [text-box:trim-both_cap_alphabetic]">Versi {__APP_VERSION__}</span>
            </span>
        </Link>
    );
}

const rowClass =
    'flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink [&_svg]:size-4';

export function MenuLink({ item, onNavigate }: { item: MenuLinkItem; onNavigate: () => void }) {
    return (
        <NavLink
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
                cn(rowClass, !item.icon && 'px-3', isActive && 'bg-primary-soft text-primary hover:bg-primary-soft hover:text-primary')
            }
        >
            {item.icon ? <item.icon /> : <span aria-hidden className="size-1 shrink-0 rounded-full bg-current opacity-60" />}
            {item.label}
        </NavLink>
    );
}

/** Parent entry with its submenu: open while one of its pages is shown, until the user closes it. */
export function SubMenu({ label, icon: Icon, children, onNavigate }: { label: string; icon: LucideIcon; children: MenuLinkItem[]; onNavigate: () => void }) {
    const { pathname } = useLocation();
    const id = useId();
    const holdsCurrentPage = children.some((child) => pathname === child.to || pathname.startsWith(`${child.to}/`));
    const [toggled, setToggled] = useState<boolean | null>(null);
    const open = toggled ?? holdsCurrentPage;

    return (
        <div className="flex flex-col gap-0.5">
            <button
                type="button"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => setToggled(!open)}
                className={cn(rowClass, 'cursor-pointer', holdsCurrentPage && 'text-ink')}
            >
                <Icon />
                {label}
                <ChevronDown className={cn('ml-auto transition-transform', open && 'rotate-180')} />
            </button>
            {open && (
                <div id={id} className="motion-page ml-[1.125rem] flex flex-col gap-0.5 border-l border-line">
                    {children.map((child) => (
                        <MenuLink key={child.to} item={child} onNavigate={onNavigate} />
                    ))}
                </div>
            )}
        </div>
    );
}

function Sidebar({ onNavigate }: { onNavigate: () => void }) {
    const granted = useSession().me?.permissions ?? [];
    const allowed = (item: MenuLinkItem) => !item.permission || granted.includes(item.permission);
    // A parent or a section with nothing left to show goes away with its children.
    const sections = MENU.map((section) => ({
        ...section,
        items: section.items.flatMap<(typeof section.items)[number]>((item) => {
            if (!('children' in item)) {
                return allowed(item) ? [item] : [];
            }

            const children = item.children.filter(allowed);

            return children.length ? [{ ...item, children }] : [];
        }),
    })).filter((section) => section.items.length > 0);

    return (
        <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2" aria-label="Menu utama">
            {sections.map((section, index) => (
                <div key={section.label ?? index} className="flex flex-col gap-0.5">
                    {section.label && <p className="mt-2 px-2.5 pb-0.5 text-2xs font-semibold tracking-wide text-muted/80 uppercase">{section.label}</p>}
                    {section.items.map((item) =>
                        'children' in item ? (
                            <SubMenu key={item.label} label={item.label} icon={item.icon} onNavigate={onNavigate}>
                                {item.children}
                            </SubMenu>
                        ) : (
                            <MenuLink key={item.to} item={item} onNavigate={onNavigate} />
                        ),
                    )}
                </div>
            ))}
        </nav>
    );
}

/** Frame of every signed-in page: sidebar, top bar (notifications, account menu), two-factor reminder. */
export default function AppLayout() {
    const { me, signOut } = useSession();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const restoreFocus = useRestoreFocus(mobileOpen);

    // Close the mobile drawer when the window grows past lg, so its scroll lock doesn't linger.
    useEffect(() => {
        const desktop = window.matchMedia('(min-width: 1024px)');
        const close = () => desktop.matches && setMobileOpen(false);
        desktop.addEventListener('change', close);

        return () => desktop.removeEventListener('change', close);
    }, []);

    if (!me) {
        return null;
    }

    return (
        <TooltipProvider delayDuration={200}>
            <a
                href="#content"
                className="sr-only z-50 rounded-md bg-surface px-3 py-2 text-sm font-medium text-primary shadow-md focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
            >
                Lewati ke konten
            </a>
            <div className="flex min-h-screen">
                <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface lg:flex">
                    <div className="flex h-12 items-center border-b border-line px-4">
                        <Brand />
                    </div>
                    <Sidebar onNavigate={() => undefined} />
                </aside>

                <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
                    <Dialog.Portal>
                        <Dialog.Overlay className={cn(overlayClass, 'z-40 lg:hidden')} />
                        <Dialog.Content
                            aria-describedby={undefined}
                            {...restoreFocus}
                            className="motion-slide-left fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-surface shadow-xl focus:outline-none lg:hidden"
                        >
                            <div className="flex h-12 shrink-0 items-center justify-between border-b border-line px-4">
                                <Dialog.Title className="sr-only">Menu navigasi</Dialog.Title>
                                <Brand onNavigate={() => setMobileOpen(false)} />
                                <Dialog.Close asChild>
                                    <Button variant="ghost" size="icon" aria-label="Tutup menu">
                                        <X />
                                    </Button>
                                </Dialog.Close>
                            </div>
                            <Sidebar onNavigate={() => setMobileOpen(false)} />
                        </Dialog.Content>
                    </Dialog.Portal>
                </Dialog.Root>

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-line bg-surface px-3 sm:px-5">
                        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Buka menu" onClick={() => setMobileOpen(true)}>
                            <Menu />
                        </Button>
                        <div className="hidden lg:block" />
                        <div className="flex items-center gap-1">
                            <ThemeMenu />
                            <NotificationBell />
                            <span aria-hidden className="mx-1 h-5 w-px bg-line" />
                            <DropdownMenu>
                                <DropdownTrigger asChild>
                                    <button type="button" className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-canvas">
                                        <Avatar name={me.user.name} src={me.user.avatar_url} className="size-6 text-xs" />
                                        <span className="hidden text-sm font-medium sm:block">{me.user.name}</span>
                                        <ChevronDown className="size-3.5 text-muted" />
                                    </button>
                                </DropdownTrigger>
                                <DropdownContent>
                                    <DropdownLabel>{me.user.email}</DropdownLabel>
                                    <DropdownSeparator />
                                    <DropdownItem icon={<UserRound />} onSelect={() => navigate('/profile')}>
                                        Profil
                                    </DropdownItem>
                                    <DropdownSeparator />
                                    <DropdownItem icon={<LogOut />} onSelect={() => void signOut().then(() => navigate('/login'))}>
                                        Keluar
                                    </DropdownItem>
                                </DropdownContent>
                            </DropdownMenu>
                        </div>
                    </header>
                    {me.security.enabled && me.security.method === null && (
                        <div
                            role="status"
                            className="flex items-center gap-2 border-b border-warning-line bg-warning-soft px-3 py-1.5 text-xs text-warning-ink sm:px-5"
                        >
                            <ShieldAlert className="size-3.5 shrink-0" />
                            <span className="min-w-0 flex-1 truncate">Akun Anda belum dilindungi verifikasi dua langkah.</span>
                            <Link to="/profile" className="shrink-0 font-medium underline underline-offset-2 hover:no-underline">
                                Aktifkan
                            </Link>
                        </div>
                    )}
                    <main id="content" tabIndex={-1} className="flex-1 p-3 outline-none sm:p-5">
                        <Suspense fallback={<Skeleton className="h-24 w-full" />}>
                            {/* Keyed by the page, so each page fades in when you move to it. */}
                            <div key={pathname} className="motion-page">
                                {/* A page that fails shows the error inside the shell; moving to another page clears it. */}
                                <ErrorBoundary variant="embedded" resetKey={pathname}>
                                    <Outlet />
                                </ErrorBoundary>
                            </div>
                        </Suspense>
                    </main>
                </div>
            </div>
            <NetworkStatus />
            <ReauthDialog />
            <IdleTimeout />
        </TooltipProvider>
    );
}
