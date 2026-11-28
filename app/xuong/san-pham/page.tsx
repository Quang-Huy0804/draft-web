import WorkshopProducts from '@/components/artisan/workshop-products';
import { Suspense } from 'react';
export const metadata = { title: 'Quản lý sản phẩm' };
export default function Page() { return <Suspense fallback={<p>Đang tải sản phẩm…</p>}><WorkshopProducts /></Suspense>; }
