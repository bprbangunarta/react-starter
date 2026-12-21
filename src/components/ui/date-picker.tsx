import { format, isValid, parse, parseISO } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { MaskedInput } from '@/components/ui/masked-input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type Props = {
    value: string;
    onChange: (value: string) => void;
    min?: Date;
    max?: Date;
    defaultMonth?: Date;
    invalid?: boolean;
    id?: string;
    /** Shown in the empty field. The typed format is always DD/MM/YYYY. */
    placeholder?: string;
    /** For controls without a visible label. */
    'aria-label'?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
};

/**
 * Month to open on when nothing is chosen: this month, or the closest month inside min/max.
 */
function openingMonth(min: Date, max: Date): Date {
    const today = new Date();

    return today < min ? min : today > max ? max : today;
}

const toDigits = (iso: string) => (iso ? format(parseISO(iso), 'ddMMyyyy') : '');

/** Why eight typed digits are not a usable date, or the date itself as YYYY-MM-DD. */
function read(digits: string, min: Date, max: Date): { iso: string } | { error: string } {
    const date = parse(digits, 'ddMMyyyy', new Date());

    // Formatting it back catches what does not exist, like 31/02.
    if (digits.length !== 8 || !isValid(date) || format(date, 'ddMMyyyy') !== digits) {
        return { error: 'Tanggal tidak valid. Ketik dengan format DD/MM/YYYY.' };
    }

    const iso = format(date, 'yyyy-MM-dd');

    if (iso < format(min, 'yyyy-MM-dd') || iso > format(max, 'yyyy-MM-dd')) {
        return { error: `Pilih tanggal antara ${format(min, 'dd/MM/yyyy')} dan ${format(max, 'dd/MM/yyyy')}.` };
    }

    return { iso };
}

/**
 * A date typed as DD/MM/YYYY or picked from the calendar. The value is an ISO date (YYYY-MM-DD). While what is typed is not a usable
 * date, the value is empty and the field says why, so an older date is never sent without the user seeing it.
 */
export function DatePicker({
    value,
    onChange,
    min = new Date(1940, 0, 1),
    max = new Date(),
    defaultMonth,
    invalid,
    id,
    placeholder = 'DD/MM/YYYY',
    'aria-label': ariaLabel,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
}: Props) {
    const [open, setOpen] = useState(false);
    // What the user is typing, kept until the value changes: from outside, or to the date just typed.
    const [typed, setTyped] = useState<{ digits: string; value: string; error: string | null } | null>(null);
    const group = useRef<HTMLDivElement>(null);
    const calendar = useRef<HTMLDivElement>(null);
    const errorId = useId();
    const current = typed && typed.value === value ? typed : null;
    const digits = current?.digits ?? toDigits(value);
    const error = current?.error ?? null;
    const selected = value ? parseISO(value) : undefined;

    const commit = (text: string) => {
        const result = read(text, min, max);

        if ('iso' in result) {
            setTyped(null);
            onChange(result.iso);
        } else {
            setTyped({ digits: text, value: '', error: result.error });
            onChange('');
        }
    };

    const type = (raw: string) => {
        const text = raw.slice(0, 8);

        if (text.length === 8) {
            commit(text);
        } else if (text === '') {
            setTyped(null);
            onChange('');
        } else {
            setTyped({ digits: text, value, error: null });
        }
    };

    // Moving between the field, its calendar button and the calendar is not giving up on a half typed date; leaving them all is.
    const leave = (event: React.FocusEvent) => {
        const next = event.relatedTarget;
        const stays = group.current?.contains(next) || calendar.current?.contains(next);

        if (!stays && current && !current.error) {
            commit(current.digits);
        }
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <div className="flex flex-col gap-1">
                <div ref={group} className="relative">
                    <MaskedInput
                        id={id}
                        mask="99/99/9999"
                        value={digits}
                        onValueChange={type}
                        placeholder={placeholder}
                        aria-label={ariaLabel}
                        aria-describedby={[describedBy, error ? errorId : null].filter(Boolean).join(' ') || undefined}
                        aria-invalid={ariaInvalid || invalid || !!error || undefined}
                        onBlur={leave}
                        className="pr-9"
                    />
                    <PopoverTrigger asChild>
                        <button
                            type="button"
                            onBlur={leave}
                            // Keep the focus where it is on a mouse click (some browsers would drop it).
                            onMouseDown={(event) => event.preventDefault()}
                            aria-label={ariaLabel ? `Buka kalender: ${ariaLabel}` : 'Buka kalender'}
                            className={cn(
                                'absolute top-1/2 right-1 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted hover:text-ink',
                                'focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none',
                            )}
                        >
                            <CalendarDays className="size-3.5" />
                        </button>
                    </PopoverTrigger>
                </div>
                {error && (
                    <p id={errorId} role="alert" className="text-xs text-danger">
                        {error}
                    </p>
                )}
            </div>
            <PopoverContent ref={calendar} align="end" aria-label={ariaLabel ?? 'Kalender'} className="w-fit p-1.5">
                <DayPicker
                    mode="single"
                    locale={idLocale}
                    captionLayout="dropdown"
                    startMonth={min}
                    endMonth={max}
                    defaultMonth={selected ?? defaultMonth ?? openingMonth(min, max)}
                    selected={selected}
                    disabled={{ before: min, after: max }}
                    onSelect={(date) => {
                        if (date) {
                            setTyped(null);
                            onChange(format(date, 'yyyy-MM-dd'));
                            setOpen(false);
                        }
                    }}
                    className="compact-calendar"
                />
            </PopoverContent>
        </Popover>
    );
}
