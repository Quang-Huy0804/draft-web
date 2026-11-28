import { Suspense } from 'react';
import PublicWorkshop from '@/components/artisan/public-workshop';
import { WorkshopProvider } from '@/components/artisan/workshop-provider';
export default function Page() {return <WorkshopProvider><Suspense fallback={<p>Đang tải…</p>}><PublicWorkshop trace /></Suspense></WorkshopProvider>;}
