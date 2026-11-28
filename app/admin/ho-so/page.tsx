import { Suspense } from 'react';
import AdminApplications from '@/components/admin/admin-applications';
export default function Page(){return <Suspense fallback={<p>Đang tải…</p>}><AdminApplications /></Suspense>;}
