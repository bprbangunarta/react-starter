import { LayoutDashboard } from 'lucide-react';
import { EmptyState, PageCard } from '@/components/ui/misc';
import { useTitle } from '@/lib/title';

/** Home page. Replace the empty state with the first real content. */
export default function Dashboard() {
    useTitle('Dashboard');

    return (
        <PageCard title="Dashboard" description="Ringkasan produk Anda akan tampil di sini">
            <EmptyState
                icon={<LayoutDashboard />}
                title="Placeholder"
                description="Halaman ini sengaja kosong. Tambahkan menu di layouts/app-layout.tsx dan halaman di src/pages."
            />
        </PageCard>
    );
}
