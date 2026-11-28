import WorkshopWholesale from '@/components/artisan/workshop-wholesale';
import { Suspense } from 'react';
export default function Page() { return <Suspense fallback={<p>Đang tải báo giá…</p>}><WorkshopWholesale /></Suspense>; }
