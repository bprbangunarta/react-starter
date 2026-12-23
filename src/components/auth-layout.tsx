import type { ReactNode } from 'react';
import { BrandMark } from '@/components/brand-mark';
import { Illustration } from '@/components/illustrations';
import type { IllustrationName } from '@/components/illustrations';
import { NetworkStatus } from '@/components/network-status';
import { APP_NAME } from '@/lib/brand';
import { useBranding } from '@/lib/branding';
import { useTheme } from '@/lib/theme';
import { useTitle } from '@/lib/title';
import { cn } from '@/lib/utils';

/**
 * Frame for the screens before the app shell (sign-in, second factor, expired password), phone first.
 * On a phone: tinted header with brand and illustration, form on a rounded sheet over it. From lg: two columns, illustration left, form right.
 */
export function AuthLayout({
    title,
    description,
    illustration,
    pageTitle,
    logoAsTitle = false,
    children,
}: {
    title: string;
    description: ReactNode;
    illustration: IllustrationName;
    /** Browser tab title when it differs from the heading. */
    pageTitle?: string;
    /** Sign-in: the logo stands above the form in place of the visible heading (which stays for screen readers). */
    logoAsTitle?: boolean;
    children: ReactNode;
}) {
    useTitle(pageTitle ?? title);
    const { resolved } = useTheme();
    const brand = useBranding();
    // The drawn logo spells the built-in name, so a renamed app without its own logo shows the mark and the new name.
    const logo =
        brand.logo || brand.name !== APP_NAME ? (
            <BrandMark />
        ) : (
            <img src={resolved === 'dark' ? '/brand/logo-dark.png' : '/brand/logo.png'} alt={APP_NAME} className="h-12 w-auto lg:h-14" />
        );

    return (
        <div className="flex min-h-dvh flex-col bg-primary-soft lg:grid lg:grid-cols-2">
            <NetworkStatus />
            <aside className="flex flex-col items-center pb-10 lg:px-12 lg:py-10">
                {!logoAsTitle && (
                    <header className="flex h-14 w-full items-center justify-center bg-canvas shadow-sm lg:h-auto lg:bg-transparent lg:shadow-none">
                        {logo}
                    </header>
                )}
                <Illustration name={illustration} className="mt-6 w-48 sm:w-60 lg:my-auto lg:w-full lg:max-w-md" />
            </aside>
            <main className="relative -mt-5 flex flex-1 flex-col items-center rounded-t-3xl bg-canvas px-4 pt-7 pb-8 lg:mt-0 lg:justify-center lg:rounded-none lg:px-12">
                <div className="motion-page w-full max-w-sm">
                    {logoAsTitle ? (
                        <>
                            <h1 className="sr-only">{title}</h1>
                            <div className="mb-3 flex justify-center">{logo}</div>
                        </>
                    ) : (
                        <h1 className="text-lg font-semibold">{title}</h1>
                    )}
                    <p className={cn('mt-1 mb-5 text-sm text-muted', logoAsTitle && 'text-center')}>{description}</p>
                    {children}
                </div>
            </main>
        </div>
    );
}
