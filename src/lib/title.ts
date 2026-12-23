import { useEffect } from 'react';
import { useBranding } from '@/lib/branding';

/** Sets the browser tab title: "Page - <app name>". `null` leaves the title alone (a screen shown inside another page). */
export function useTitle(title: string | null): void {
    const { name } = useBranding();

    useEffect(() => {
        if (title === null) {
            return;
        }

        document.title = title ? `${title} - ${name}` : name;
    }, [title, name]);
}
