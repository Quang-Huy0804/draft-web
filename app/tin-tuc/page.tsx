import { Suspense } from 'react';
import PublicNews from '@/components/community/public-news';
export default function Page(){return <Suspense fallback={<p>Đang tải…</p>}><PublicNews /></Suspense>;}
