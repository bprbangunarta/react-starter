import { Component } from 'react';
import type { ReactNode } from 'react';
import { ErrorScreen } from '@/components/error-screen';

type Props = {
    children: ReactNode;
    /** `standalone` (the default) replaces the whole window; `embedded` replaces only its children, so the app shell stays usable. */
    variant?: 'standalone' | 'embedded';
    /** When this changes (the address, for example) a shown error is cleared and the children render again. */
    resetKey?: string;
};
type State = { error: Error | null };

/** Catches render errors so one broken screen doesn't blank the app. */
export class ErrorBoundary extends Component<Props, State> {
    state: State = { error: null };

    static getDerivedStateFromError(error: Error): State {
        return { error };
    }

    componentDidUpdate(previous: Props) {
        if (this.state.error && previous.resetKey !== this.props.resetKey) {
            this.setState({ error: null });
        }
    }

    render() {
        const { error } = this.state;
        const variant = this.props.variant ?? 'standalone';

        if (error) {
            // Embedded: try the failed part again. Standalone: the whole app failed, so start over with a reload.
            return (
                <ErrorScreen
                    error={error}
                    variant={variant}
                    onRetry={variant === 'embedded' ? () => this.setState({ error: null }) : () => window.location.reload()}
                />
            );
        }

        return this.props.children;
    }
}
