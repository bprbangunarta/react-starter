import { useParams } from 'react-router';
import { ErrorPage } from '@/components/error-page';
import { ErrorScreen } from '@/components/error-screen';

/** /ui-guideline/errors/503 and the like: an error screen at full size, for the UI Guideline and for checking wording. */
export default function ErrorPreview() {
    const { status } = useParams();

    // 500 is the screen with a reference code; it gets a made-up error and is not reported.
    if (Number(status) === 500) {
        return <ErrorScreen silent variant="standalone" error={new Error('Contoh galat untuk pratinjau')} onRetry={() => window.location.reload()} />;
    }

    return <ErrorPage status={Number(status)} back />;
}
