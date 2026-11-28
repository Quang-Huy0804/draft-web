import { Suspense } from 'react';
import AdminWholesale from '@/components/admin/admin-wholesale';
export default function Page(){return <Suspense fallback={<p>Đang tải…</p>}><AdminWholesale /></Suspense>;}
