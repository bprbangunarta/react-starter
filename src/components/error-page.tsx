import { ArrowLeft, Home, LogIn, RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { StatusScreen } from '@/components/status-screen';
import { buttonVariants } from '@/components/ui/button';
import { errorPage } from '@/lib/error-pages';
import { useTitle } from '@/lib/title';
import { cn } from '@/lib/utils';

/** Back to the page the visitor came from; if they opened this address directly there is nothing to go back to, so go home. */
function goBack(): void {
    if (document.referrer.startsWith(window.location.origin) && window.history.length > 1) {
        window.history.back();
    } else {
        window.location.assign('/');
    }
}

type Props = {
    status: number;
    variant?: 'standalone' | 'embedded';
    /** Offer "Kembali" before the main action (a page that does not exist). */
    back?: boolean;
    /** Replaces the default retry (a reload) for the "coba lagi" action, e.g. to re-render only the part that failed. */
    onRetry?: () => void;
    /** Extra block below the divider (a reference code). */
    children?: ReactNode;
};

/**
 * Status page for an HTTP-like state: icon, code, what happened in words, a way out. Standalone it stands outside the app shell,
 * embedded it keeps the sidebar and header. Plain links and location instead of the router: it also shows when the router failed.
 */
export function ErrorPage({ status, variant = 'standalone', back = false, onRetry, children }: Props) {
    const spec = errorPage(status);
    useTitle(variant === 'standalone' ? spec.title : null);

    return (
        <StatusScreen
            brand
            variant={variant}
            tone={spec.tone}
            role={spec.tone === 'danger' ? 'alert' : undefined}
            code={String(spec.status)}
            icon={spec.icon}
            title={spec.title}
            description={spec.description}
            actions={
                <>
                    {back && (
                        <button type="button" onClick={goBack} className={cn(buttonVariants({ variant: 'outline' }))}>
                            <ArrowLeft /> Kembali
                        </button>
                    )}
                    {spec.action === 'retry' ? (
                        <button type="button" onClick={onRetry ?? (() => window.location.reload())} className={cn(buttonVariants())}>
                            <RotateCw /> Coba lagi
                        </button>
                    ) : (
                        <a href={spec.action === 'login' ? '/login' : '/'} className={cn(buttonVariants())}>
                            {spec.action === 'login' ? <LogIn /> : <Home />}
                            {spec.action === 'login' ? 'Masuk' : 'Ke beranda'}
                        </a>
                    )}
                </>
            }
        >
            {children}
        </StatusScreen>
    );
}
