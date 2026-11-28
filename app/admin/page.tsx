import { Suspense } from 'react';
import AdminOverview from '@/components/admin/admin-overview';
export default function Page(){return <Suspense fallback={<p>Đang tải…</p>}><AdminOverview /></Suspense>;}
