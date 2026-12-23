import { useBranding } from '@/lib/branding';
import { cn } from '@/lib/utils';

/** The square mark: the uploaded favicon, else the first letter of the name. */
export function LogoMark({ className }: { className?: string }) {
    const { initial, favicon } = useBranding();

    return favicon ? (
        <img src={favicon} alt="" className={cn('size-8 shrink-0 rounded-md object-contain', className)} />
    ) : (
        <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-bold text-on-primary', className)}>
            {initial}
        </span>
    );
}

/** The uploaded logo, else the mark and the app name, for screens outside the app shell. */
export function BrandMark({ className }: { className?: string }) {
    const { name, logo } = useBranding();

    return logo ? (
        <img src={logo} alt={name} className={cn('h-10 w-auto max-w-56 object-contain', className)} />
    ) : (
        <div className={cn('flex items-center gap-2', className)}>
            <LogoMark />
            <span className="text-base font-semibold">{name}</span>
        </div>
    );
}
