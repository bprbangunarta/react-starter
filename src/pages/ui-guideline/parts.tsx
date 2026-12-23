import type { ReactNode } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/misc';

/** One card of the guideline. `grouped` leaves the padding to the `Group`s inside, so their title bands reach the card edges. */
export function Section({ title, description, grouped = false, children }: { title: string; description?: string; grouped?: boolean; children: ReactNode }) {
    return (
        <Card>
            <CardHeader title={title} description={description} />
            {grouped ? <div className="divide-y divide-line">{children}</div> : <CardBody className="flex flex-col gap-3">{children}</CardBody>}
        </Card>
    );
}

/** A named part of a long card: a tinted title band across the card, then its content. */
export function Group({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div>
            <h3 className="border-b border-line bg-canvas px-3 py-1.5 text-xs font-semibold">{title}</h3>
            <div className="flex flex-col gap-3 p-3">{children}</div>
        </div>
    );
}

export function SubTitle({ children }: { children: ReactNode }) {
    return <h3 className="text-xs font-semibold text-muted uppercase tracking-wide">{children}</h3>;
}
