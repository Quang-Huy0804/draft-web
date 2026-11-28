import { Suspense } from 'react';
import WorkshopLots from '@/components/artisan/workshop-lots';
export default function Page(){return <Suspense fallback={<p>Đang tải nhật ký…</p>}><WorkshopLots /></Suspense>;}
