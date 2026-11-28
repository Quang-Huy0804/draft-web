import type { Metadata } from 'next';
import { Suspense } from 'react';
import ArtisanDirectory from '@/components/artisan-directory';

export const metadata: Metadata = {
  title: 'Nghệ nhân & Xưởng gốm | vCraft — Gốm Bát Tràng',
  description: 'Khám phá danh bạ nghệ nhân và xưởng gốm Bát Tràng qua chuyên môn, kỹ thuật và tác phẩm.',
};

export default function ArtisansPage() {
  return (
    <Suspense fallback={<main className="catalog-loading" role="status">Đang tải danh bạ nghệ nhân…</main>}>
      <ArtisanDirectory />
    </Suspense>
  );
}
