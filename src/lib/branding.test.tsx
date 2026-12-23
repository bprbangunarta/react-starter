import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BrandMark } from '@/components/brand-mark';
import { setBranding } from '@/lib/branding';

describe('branding', () => {
    afterEach(() => setBranding({}));

    it('shows the saved name with its first letter as the mark', () => {
        setBranding({ name: 'Monitoring' });
        render(<BrandMark />);

        expect(screen.getByText('Monitoring')).toBeInTheDocument();
        expect(screen.getByText('M')).toBeInTheDocument();
    });

    it('shows an uploaded logo instead, and swaps the tab icon and puts it back', () => {
        const link = document.head.appendChild(document.createElement('link'));
        link.rel = 'icon';
        link.setAttribute('href', '/favicon.svg');

        setBranding({ name: 'Monitoring', logo: 'data:image/png;base64,a', favicon: 'data:image/png;base64,b' });
        render(<BrandMark />);
        expect(screen.getByRole('img', { name: 'Monitoring' })).toHaveAttribute('src', 'data:image/png;base64,a');
        expect(link).toHaveAttribute('href', 'data:image/png;base64,b');

        setBranding({});
        expect(link).toHaveAttribute('href', '/favicon.svg');
        link.remove();
    });
});
