import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '@/components/error-boundary';
import { ErrorScreen } from '@/components/error-screen';
import { setErrorReporter } from '@/lib/report';

const secret = new Error('SQLSTATE[HY000] kata sandi basis data salah');

describe('ErrorScreen', () => {
    afterEach(() => {
        setErrorReporter((error, context) => console.error(context, error));
    });

    it('shows a reference code instead of the error text, and reports both together', () => {
        const seen = vi.fn();
        setErrorReporter(seen);
        render(<ErrorScreen error={secret} onRetry={() => undefined} />);
        const code = screen.getByText(/^ERR-\d{8}-\d{6}-[0-9A-Z]{4}$/).textContent;

        expect(code).toBeTruthy();
        expect(seen).toHaveBeenCalledWith(secret, `[${code}]`);
        // The message may appear only in the development-only details, never in the part a visitor reads.
        expect(screen.getByRole('alert')).not.toHaveTextContent('SQLSTATE');
    });

    it('does not report when silent (the UI Guideline sample)', () => {
        const seen = vi.fn();
        setErrorReporter(seen);
        render(<ErrorScreen silent error={secret} onRetry={() => undefined} />);

        expect(seen).not.toHaveBeenCalled();
    });

    it('copies the code, and says so when the clipboard is blocked', async () => {
        const user = userEvent.setup();
        const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('blocked'));
        Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
        render(<ErrorScreen silent error={secret} onRetry={() => undefined} />);

        await user.click(screen.getByRole('button', { name: 'Salin kode referensi' }));
        expect(await screen.findByText('Tersalin')).toBeInTheDocument();
        expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/^ERR-/));

        await user.click(screen.getByRole('button', { name: 'Salin kode referensi' }));
        expect(await screen.findByText('Gagal menyalin')).toBeInTheDocument();
    });

    it('calls onRetry from "Coba lagi"', async () => {
        const onRetry = vi.fn();
        render(<ErrorScreen silent error={secret} onRetry={onRetry} />);

        await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));

        expect(onRetry).toHaveBeenCalledTimes(1);
    });
});

describe('ErrorBoundary', () => {
    function Broken({ fail }: { fail: boolean }) {
        if (fail) {
            throw secret;
        }

        return <p>halaman baik</p>;
    }

    it('embedded: keeps what is around it, retries the part that failed, and clears on a new address', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        const user = userEvent.setup();
        let fail = true;
        const Toggle = () => <Broken fail={fail} />;
        const { rerender } = render(
            <div>
                <nav aria-label="Menu contoh" />
                <ErrorBoundary variant="embedded" resetKey="/a">
                    <Toggle />
                </ErrorBoundary>
            </div>,
        );

        expect(screen.getByRole('navigation', { name: 'Menu contoh' })).toBeInTheDocument();
        expect(screen.getByRole('region', { name: 'Terjadi kesalahan' })).toBeInTheDocument();

        fail = false;
        await user.click(screen.getByRole('button', { name: 'Coba lagi' }));
        expect(screen.getByText('halaman baik')).toBeInTheDocument();

        fail = true;
        rerender(
            <div>
                <nav aria-label="Menu contoh" />
                <ErrorBoundary variant="embedded" resetKey="/a">
                    <Toggle key="x" />
                </ErrorBoundary>
            </div>,
        );
        expect(screen.getByRole('region', { name: 'Terjadi kesalahan' })).toBeInTheDocument();

        fail = false;
        rerender(
            <div>
                <nav aria-label="Menu contoh" />
                <ErrorBoundary variant="embedded" resetKey="/b">
                    <Toggle key="x" />
                </ErrorBoundary>
            </div>,
        );
        expect(screen.getByText('halaman baik')).toBeInTheDocument();
    });

    it('standalone: replaces everything with the full-screen error', () => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        render(
            <ErrorBoundary>
                <Broken fail />
            </ErrorBoundary>,
        );

        expect(screen.getByRole('main')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Terjadi kesalahan' })).toBeInTheDocument();
    });
});
