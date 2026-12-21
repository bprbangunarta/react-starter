import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { DatePicker } from '@/components/ui/date-picker';

function Harness({ initial = '', seen }: { initial?: string; seen: string[] }) {
    const [value, setValue] = useState(initial);

    return (
        <>
            <DatePicker
                aria-label="Tanggal lahir"
                value={value}
                max={new Date(2026, 11, 31)}
                onChange={(next) => {
                    seen.push(next);
                    setValue(next);
                }}
            />
            <button type="button" onClick={() => setValue('')}>
                Atur ulang
            </button>
        </>
    );
}

const field = () => screen.getByRole('textbox', { name: 'Tanggal lahir' });

describe('DatePicker', () => {
    it('takes digits typed as DD/MM/YYYY, adding the slashes, and reports an ISO date once complete', async () => {
        const seen: string[] = [];
        render(<Harness seen={seen} />);

        await userEvent.type(field(), '1708195');
        expect(seen).toEqual([]);
        await userEvent.type(field(), '8');

        expect(field()).toHaveValue('17/08/1958');
        expect(seen).toEqual(['1958-08-17']);
    });

    it('accepts slashes typed by the user too', async () => {
        const seen: string[] = [];
        render(<Harness seen={seen} />);

        await userEvent.type(field(), '05/01/1990');

        expect(seen).toEqual(['1990-01-05']);
    });

    it.each([
        ['31022000', 'Tanggal tidak valid'],
        ['01012027', 'Pilih tanggal antara 01/01/1940 dan 31/12/2026'],
        ['31121939', 'Pilih tanggal antara'],
    ])('refuses %s, says why and empties the value', async (digits, message) => {
        const seen: string[] = [];
        render(<Harness initial="2000-05-05" seen={seen} />);

        await userEvent.clear(field());
        await userEvent.type(field(), digits);

        expect(screen.getByRole('alert')).toHaveTextContent(message);
        expect(field()).toHaveAttribute('aria-invalid', 'true');
        expect(seen.at(-1)).toBe('');
    });

    it('marks an unfinished date when the field is left', async () => {
        const seen: string[] = [];
        render(<Harness initial="2000-05-05" seen={seen} />);

        await userEvent.type(field(), '{Backspace}{Backspace}');
        await userEvent.tab();
        await userEvent.tab();

        expect(screen.getByRole('alert')).toHaveTextContent('Tanggal tidak valid');
        expect(seen.at(-1)).toBe('');
    });

    it('follows a value changed from outside', async () => {
        render(<Harness initial="2000-05-05" seen={[]} />);
        expect(field()).toHaveValue('05/05/2000');

        await userEvent.click(screen.getByRole('button', { name: 'Atur ulang' }));

        expect(field()).toHaveValue('');
    });

    it('still picks a day from the calendar', async () => {
        const seen: string[] = [];
        render(<Harness initial="2000-05-05" seen={seen} />);

        await userEvent.click(screen.getByRole('button', { name: 'Buka kalender: Tanggal lahir' }));
        const day = screen.getAllByRole('gridcell').find((cell) => cell.textContent === '12');
        await userEvent.click(day?.querySelector('button') as HTMLElement);

        expect(seen).toEqual(['2000-05-12']);
        expect(field()).toHaveValue('12/05/2000');
    });
});
