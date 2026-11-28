import WorkshopChat from '@/components/artisan/workshop-chat';
import { Suspense } from 'react';
export const metadata = { title: 'Trò chuyện' };
export default function Page() { return <Suspense fallback={<p>Đang tải hộp thư…</p>}><WorkshopChat /></Suspense>; }
