import type { Metadata, Viewport } from 'next';
import './fonts.css';
import './typography.css';
import './globals.css';
import './home.css';
import './pottery-hero.css';
import './home-process.css';
import './home-featured.css';
import './home-discovery.css';
import './home-bulk.css';
import './site-header.css';

export const metadata: Metadata = {
  title: 'vCraft — Tinh hoa gốm Bát Tràng',
  description: 'Khám phá những tác phẩm gốm mang dấu ấn Bát Tràng — nơi truyền thống và sáng tạo giao hòa trong từng đường nét.',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
