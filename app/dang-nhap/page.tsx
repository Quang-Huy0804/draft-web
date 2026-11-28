import type { Metadata } from 'next';
import { Suspense } from 'react';
import AuthPortal from '@/components/auth-portal';

export const metadata: Metadata = {
  title: 'Đăng nhập & Đăng ký | vCraft — Gốm Bát Tràng',
  description:
    'Đăng nhập hoặc tạo tài khoản vCraft bằng email hoặc Google để lưu tác phẩm yêu thích và theo dõi yêu cầu chế tác gốm Bát Tràng.',
};

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="catalog-loading" role="status">Đang tải trang đăng nhập…</main>}>
      <AuthPortal />
    </Suspense>
  );
}
