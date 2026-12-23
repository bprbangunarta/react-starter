import type { ReactNode } from 'react';

/**
 * Illustrations for the sign-in screens (sign-in, second factor, expired password) and for empty or maintenance states: flat theme-colour shapes.
 * Colours are the CSS variables from index.css, so a rebrand recolours them. They are decorative and hidden from screen readers.
 * Error pages use no illustration; they use StatusScreen.
 */
const C = {
    primary: 'var(--color-primary)',
    soft: 'var(--color-primary-soft)',
    line: 'var(--color-line)',
    canvas: 'var(--color-canvas)',
    surface: 'var(--color-surface)',
    ink: 'var(--color-ink)',
    muted: 'var(--color-muted)',
    success: 'var(--color-success)',
    warning: 'var(--color-warning)',
} as const;

/** Shared backdrop: a soft disc, a ground shadow and a few small marks. */
function Stage({ children, tint = C.soft }: { children: ReactNode; tint?: string }) {
    return (
        <>
            <circle cx="120" cy="92" r="72" fill={tint} />
            <ellipse className="ill-shadow" cx="120" cy="164" rx="64" ry="7" fill={C.line} opacity="0.7" />
            <circle className="ill-twinkle" cx="34" cy="52" r="4" fill={C.line} />
            <circle className="ill-twinkle" style={{ animationDelay: '-1.2s' }} cx="210" cy="36" r="3" fill={C.line} />
            <path
                className="ill-twinkle"
                style={{ animationDelay: '-2.4s' }}
                d="M206 120h10M211 115v10"
                stroke={C.line}
                strokeWidth="3"
                strokeLinecap="round"
            />
            <path className="ill-twinkle" style={{ animationDelay: '-0.6s' }} d="M28 112h8M32 108v8" stroke={C.line} strokeWidth="3" strokeLinecap="round" />
            <g className="ill-float">{children}</g>
        </>
    );
}

const Login = () => (
    <Stage>
        <rect x="30" y="42" width="102" height="70" rx="9" fill={C.surface} stroke={C.line} strokeWidth="3" />
        <circle cx="52" cy="62" r="9" fill={C.soft} />
        <rect x="68" y="56" width="46" height="5" rx="2.5" fill={C.line} />
        <rect x="68" y="66" width="30" height="5" rx="2.5" fill={C.line} />
        <rect x="44" y="86" width="74" height="9" rx="4.5" fill={C.soft} />
        <path d="M152 50l37 12v33c0 23-16 36-37 44-21-8-37-21-37-44V62z" fill={C.primary} />
        <path d="M152 50l-37 12v33c0 23 16 36 37 44z" fill={C.surface} opacity="0.12" />
        <rect x="139" y="92" width="26" height="22" rx="5" fill={C.surface} />
        <path d="M144 92v-6a8 8 0 0 1 16 0v6" fill="none" stroke={C.surface} strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="152" cy="101" r="3.2" fill={C.primary} />
        <rect x="150.8" y="102" width="2.4" height="7" rx="1.2" fill={C.primary} />
    </Stage>
);

const Verify = () => (
    <Stage>
        <rect x="82" y="26" width="76" height="132" rx="13" fill={C.surface} stroke={C.ink} strokeWidth="3" />
        <rect x="108" y="32" width="24" height="4" rx="2" fill={C.line} />
        <rect x="90" y="44" width="60" height="98" rx="7" fill={C.canvas} />
        <rect x="100" y="54" width="40" height="5" rx="2.5" fill={C.line} />
        {[94, 103, 112, 121, 130, 139].map((x, i) => (
            <g key={x}>
                <rect x={x} y="76" width="8" height="12" rx="2.5" fill={C.surface} stroke={C.line} strokeWidth="1.5" />
                {i < 4 && <circle cx={x + 4} cy="82" r="2" fill={C.primary} />}
            </g>
        ))}
        <rect x="98" y="108" width="44" height="13" rx="6.5" fill={C.primary} />
        <g className="ill-pulse">
            <circle cx="172" cy="54" r="19" fill={C.success} />
            <path d="M163 54l6 6 12-13" fill="none" stroke={C.surface} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <path
            className="ill-blink"
            d="M60 78a22 22 0 0 0 0 28M52 70a32 32 0 0 0 0 44"
            fill="none"
            stroke={C.primary}
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.5"
        />
    </Stage>
);

const PasswordExpired = () => (
    <Stage>
        <circle cx="148" cy="82" r="46" fill={C.surface} stroke={C.line} strokeWidth="3" />
        <circle cx="148" cy="82" r="36" fill="none" stroke={C.soft} strokeWidth="8" />
        <path d="M148 52v6M148 106v6M118 82h6M172 82h6" stroke={C.muted} strokeWidth="3" strokeLinecap="round" />
        <path className="ill-spin-fast" style={{ transformOrigin: '148px 82px' }} d="M148 82V62" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
        <path className="ill-spin" style={{ transformOrigin: '148px 82px' }} d="M148 82l14 9" stroke={C.primary} strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="148" cy="82" r="4.5" fill={C.ink} />
        <g className="ill-pulse">
            <circle cx="188" cy="44" r="14" fill={C.warning} />
            <rect x="186" y="36" width="4" height="10" rx="2" fill={C.surface} />
            <circle cx="188" cy="51" r="2.3" fill={C.surface} />
        </g>
        <g transform="rotate(-18 66 130)">
            <circle cx="66" cy="130" r="17" fill="none" stroke={C.primary} strokeWidth="8" />
            <rect x="80" y="126.5" width="56" height="8" rx="4" fill={C.primary} />
            <rect x="116" y="134" width="8" height="12" rx="2.5" fill={C.primary} />
            <rect x="128" y="134" width="8" height="9" rx="2.5" fill={C.primary} />
        </g>
    </Stage>
);

const Empty = () => (
    <Stage>
        <path d="M58 62h42l10 12h62a9 9 0 0 1 9 9v57a9 9 0 0 1-9 9H58a9 9 0 0 1-9-9V71a9 9 0 0 1 9-9z" fill={C.primary} />
        <rect x="64" y="66" width="80" height="52" rx="6" fill={C.surface} stroke={C.line} strokeWidth="3" transform="rotate(-6 104 92)" />
        <path d="M45 92h132a8 8 0 0 1 8 9l-7 42a8 8 0 0 1-8 6H56a8 8 0 0 1-8-7l-10-41a7 7 0 0 1 7-9z" fill={C.surface} stroke={C.line} strokeWidth="3" />
        <rect x="92" y="114" width="40" height="6" rx="3" fill={C.line} />
        <rect x="100" y="126" width="24" height="6" rx="3" fill={C.soft} />
        <g className="ill-pulse">
            <circle cx="172" cy="58" r="21" fill={C.surface} stroke={C.ink} strokeWidth="5" />
            <path d="M188 74l15 15" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
            <path d="M163 58h18" stroke={C.muted} strokeWidth="4" strokeLinecap="round" />
        </g>
    </Stage>
);

/** Teeth of a gear around (cx, cy), as strokes so their colour stays a token. */
const teeth = (cx: number, cy: number, radius: number, width: number, colour: string) =>
    [0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <rect key={angle} x={cx - width / 2} y={cy - radius} width={width} height={width} rx="3" fill={colour} transform={`rotate(${angle} ${cx} ${cy})`} />
    ));

const Maintenance = () => (
    <Stage>
        <g className="ill-spin" style={{ transformOrigin: '102px 82px' }}>
            {teeth(102, 82, 46, 15, C.primary)}
            <circle cx="102" cy="82" r="34" fill={C.primary} />
            <circle cx="102" cy="82" r="14" fill={C.surface} />
        </g>
        <g className="ill-spin-fast" style={{ transformOrigin: '163px 56px' }}>
            {teeth(163, 56, 26, 10, C.muted)}
            <circle cx="163" cy="56" r="19" fill={C.muted} />
            <circle cx="163" cy="56" r="7" fill={C.surface} />
        </g>
        <path d="M160 104l24 46h-48z" fill={C.warning} stroke={C.warning} strokeWidth="6" strokeLinejoin="round" />
        <path d="M150 124h20M144 137h32" stroke={C.surface} strokeWidth="6" />
        <rect x="128" y="150" width="64" height="8" rx="4" fill={C.ink} />
        <rect x="46" y="138" width="66" height="14" rx="4" fill={C.surface} stroke={C.line} strokeWidth="3" />
        <path d="M58 140l-8 10M76 140l-8 10M94 140l-8 10" stroke={C.warning} strokeWidth="5" />
    </Stage>
);

export const ILLUSTRATIONS = {
    login: Login,
    verify: Verify,
    'password-expired': PasswordExpired,
    empty: Empty,
    maintenance: Maintenance,
} as const;

export type IllustrationName = keyof typeof ILLUSTRATIONS;

/** One illustration by name, 240x180, scaling to the width it's given. Decorative. */
export function Illustration({ name, className }: { name: IllustrationName; className?: string }) {
    const Drawing = ILLUSTRATIONS[name];

    return (
        <svg viewBox="0 0 240 180" role="presentation" aria-hidden="true" focusable="false" className={className}>
            <Drawing />
        </svg>
    );
}
