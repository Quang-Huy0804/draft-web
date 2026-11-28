import type { Metadata } from 'next';
import HomePage from '@/components/home-page';

export const metadata: Metadata = {
  title: 'vCraft — Tinh hoa gốm Bát Tràng',
  description: 'Chạm vào đất. Cảm nhận tinh hoa. Khám phá làng gốm Bát Tràng, những nghệ nhân và tác phẩm thủ công mang hồn Việt.',
};

export default function Page() { return <HomePage />; }
