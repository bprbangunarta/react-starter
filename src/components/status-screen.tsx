import type { LucideIcon } from 'lucide-react';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { BrandMark } from '@/components/brand-mark';
import { cn } from '@/lib/utils';

type Props = {
    /** Large code above the title, like "404". Decorative: the title says the same in words. */
    code: string;
    icon: LucideIcon;
    title: string;
    description: ReactNode;
    /** Buttons or links: what the visitor can do next. */
    actions?: ReactNode;
    /** Below a divider, for example a reference code. */
    children?: ReactNode;
    tone?: 'accent' | 'danger' | 'warning';
    /** `standalone` fills the window (outside the app shell); `embedded` sits in the content area and keeps the sidebar and header. */
    variant?: 'standalone' | 'embedded';
    /** `alert` for faults: the title and the explanation are announced at once to screen readers. */
    role?: 'alert';
    /** Brand mark above the card (standalone only). */
    brand?: boolean;
};

/** Layout of every full status page (404, 500, maintenance...). The styles are in index.css, shared with the static error pages. */
export function StatusScreen({ code, icon: Icon, title, description, actions, children, tone = 'accent', variant = 'standalone', role, brand }: Props) {
    const titleId = useId();
    const Card = variant === 'standalone' ? 'main' : 'section';

    return (
        <div className={cn('status-screen', `status-screen-${variant}`, tone === 'danger' && 'is-danger', tone === 'warning' && 'is-warning')}>
            {brand && variant === 'standalone' && <BrandMark className="absolute top-6 left-1/2 -translate-x-1/2" />}
            <Card className="status-screen-card motion-page" aria-labelledby={titleId}>
                <div className="status-screen-head">
                    <span className="status-screen-icon">
                        <Icon aria-hidden="true" />
                    </span>
                    <span className="status-screen-code" aria-hidden="true">
                        {code}
                    </span>
                </div>
                <div role={role}>
                    <h1 id={titleId} className="status-screen-title">
                        {title}
                    </h1>
                    <div className="status-screen-description">{description}</div>
                </div>
                {actions && <div className="status-screen-actions">{actions}</div>}
                {children && <div className="status-screen-extra">{children}</div>}
            </Card>
        </div>
    );
}
