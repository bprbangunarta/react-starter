import { useEffect } from 'react';
import { APP_NAME } from '@/lib/brand';

/** Sets the browser tab title: "Page - <app name>". `null` leaves the title alone (a screen shown inside another page). */
export function useTitle(title: string | null): void {
    useEffect(() => {
        if (title === null) {
            return;
        }

        document.title = title ? `${title} - ${APP_NAME}` : APP_NAME;
    }, [title]);
}
