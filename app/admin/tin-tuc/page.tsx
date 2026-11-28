import { Suspense } from 'react';
import AdminNews from '@/components/admin/admin-news';
export default function Page(){return <Suspense fallback={<p>Đang tải…</p>}><AdminNews /></Suspense>;}
