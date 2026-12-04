import { Home } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ErrorPage } from '@/components/error-page';
import { ReferenceCode } from '@/components/reference-code';
import { buttonVariants } from '@/components/ui/button';
import { createReference } from '@/lib/reference';
import { reportError } from '@/lib/report';
import { cn } from '@/lib/utils';

type Props = {
    error: Error;
    /** What "Coba lagi" does: re-render the part that failed, or reload the page. */
    onRetry: () => void;
    variant?: 'standalone' | 'embedded';
    /** Do not report the error (the UI Guideline shows this screen with a made-up error). */
    silent?: boolean;
};

/**
 * A screen failed to render. The visitor never sees the error text, only a reference code to send to support; the same code goes
 * to the error report together with the error, so a report can be matched to the log. Technical details show in development only.
 */
export function ErrorScreen({ error, onRetry, variant = 'embedded', silent = false }: Props) {
    // One code per failure, unchanged when the screen re-renders.
    const [reference] = useState(createReference);

    useEffect(() => {
        if (!silent) {
            reportError(error, `[${reference}]`);
        }
    }, [reference, error, silent]);

    return (
        <ErrorPage status={500} variant={variant} onRetry={onRetry}>
            <div className="flex flex-col gap-3">
                <ReferenceCode code={reference} />
                <a href="/" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}>
                    <Home /> Ke beranda
                </a>
                {import.meta.env.DEV && (
                    <details className="text-xs">
                        <summary className="cursor-pointer text-muted">Detail teknis (hanya tampil saat pengembangan)</summary>
                        <pre className="mt-2 max-h-56 overflow-auto rounded-md bg-canvas p-3 break-words whitespace-pre-wrap text-danger-ink">
                            {error.stack ?? error.message}
                        </pre>
                    </details>
                )}
            </div>
        </ErrorPage>
    );
}
