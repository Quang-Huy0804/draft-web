import type { Metadata } from 'next';
import { Suspense } from 'react';
import Catalog from '@/components/catalog';

export const metadata: Metadata = {
  title: 'Sản phẩm làng nghề | vCraft — Gốm Bát Tràng',
  description: 'Danh mục sản phẩm gốm Bát Tràng từ nhiều nghệ nhân và xưởng gốm: lướt xem, tìm nhanh theo tên sản phẩm hoặc xưởng và xem chi tiết tác phẩm.',
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<main className="catalog-loading" role="status">Đang tải sản phẩm làng nghề…</main>}>
      <Catalog />
    </Suspense>
  );
}
