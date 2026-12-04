import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

/** An error reference code the visitor can copy and send to support. A blocked clipboard is reported instead of failing silently. */
export function ReferenceCode({ code }: { code: string }) {
    const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setState('copied');
        } catch {
            setState('failed');
        }

        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setState('idle'), 2000);
    };

    return (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed border-line bg-canvas py-1.5 pr-1.5 pl-3 text-xs">
            <span className="text-muted">Kode referensi</span>
            <code className="font-mono text-ink">{code}</code>
            <Button variant="ghost" size="sm" className="ml-auto" aria-label="Salin kode referensi" onClick={() => void copy()}>
                {state === 'copied' ? <Check /> : <Copy />}
                <span aria-live="polite">{state === 'copied' ? 'Tersalin' : state === 'failed' ? 'Gagal menyalin' : 'Salin'}</span>
            </Button>
        </div>
    );
}
