import { Suspense } from 'react';
import BuyerRequests from '@/components/community/buyer-requests';
export default function Page(){return <Suspense fallback={<p>Đang tải…</p>}><BuyerRequests /></Suspense>;}
