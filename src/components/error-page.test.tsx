import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ErrorPage } from '@/components/error-page';
import { ERROR_PAGES } from '@/lib/error-pages';

describe('ErrorPage', () => {
    it.each(ERROR_PAGES.map((page) => [page.status, page.title] as const))('%i says what happened in words, with the code as decoration', (status, title) => {
        render(<ErrorPage status={status} />);

        expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
        expect(screen.getByText(String(status))).toHaveAttribute('aria-hidden', 'true');
        expect(document.title).toBe(`${title} - Starter Kit`);
        expect(document.title).not.toMatch(/^\d{3}/);
    });

    it('calls a 503 maintenance, never "Service Unavailable"', () => {
        render(<ErrorPage status={503} />);

        expect(screen.getByRole('heading', { name: 'Sedang dalam pemeliharaan' })).toBeInTheDocument();
        expect(document.body.textContent).not.toMatch(/service unavailable/i);
    });

    it('offers reload, home or sign-in depending on the error', () => {
        const { unmount } = render(<ErrorPage status={503} />);
        expect(screen.getByRole('button', { name: 'Coba lagi' })).toBeInTheDocument();
        unmount();

        const { unmount: unmountHome } = render(<ErrorPage status={404} back />);
        expect(screen.getByRole('link', { name: 'Ke beranda' })).toHaveAttribute('href', '/');
        expect(screen.getByRole('button', { name: 'Kembali' })).toBeInTheDocument();
        unmountHome();

        render(<ErrorPage status={401} />);
        expect(screen.getByRole('link', { name: 'Masuk' })).toHaveAttribute('href', '/login');
    });

    it('announces faults (danger) at once, and only those', () => {
        const { unmount } = render(<ErrorPage status={500} />);
        expect(screen.getByRole('alert')).toHaveTextContent('Terjadi kesalahan');
        unmount();

        render(<ErrorPage status={404} />);
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('stands alone: a main area, no sidebar, no header, no navigation', () => {
        render(<ErrorPage status={404} />);

        expect(screen.getByRole('main')).toBeInTheDocument();
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
        expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    });

    it('embedded, it is a region inside the page (no second main) and leaves the tab title alone', () => {
        document.title = 'Audit Logs - Starter Kit';
        render(<ErrorPage status={404} variant="embedded" />);

        expect(screen.queryByRole('main')).not.toBeInTheDocument();
        expect(screen.getByRole('region', { name: 'Halaman tidak ditemukan' })).toBeInTheDocument();
        expect(document.title).toBe('Audit Logs - Starter Kit');
    });

    it('falls back to the 500 page for a status it has no wording for', () => {
        render(<ErrorPage status={418} />);

        expect(screen.getByRole('heading', { name: 'Terjadi kesalahan' })).toBeInTheDocument();
    });
});
