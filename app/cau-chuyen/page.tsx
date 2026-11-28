import type { Metadata } from 'next';
import Link from 'next/link';
import BrandIdentity from '@/components/brand-identity';
import SiteHeader from '@/components/site-header';
import StoryJourney from './story-journey';
import styles from './story.module.css';

export const metadata: Metadata = {
  title: 'Câu chuyện làng gốm Bát Tràng | vCraft',
  description: 'Sáu phân cảnh đưa bạn từ làng gốm bên sông Hồng qua bàn xoay, nét cọ và lò nung đến những người tiếp nối nghề gốm Bát Tràng.',
};

export default function StoriesPage() {
  return (
    <div className="home-page">
      <SiteHeader active="stories" />
      <StoryJourney />

      <footer className="home-footer">
        <div className={`home-container footer-columns ${styles.footerColumns}`}>
          <Link className="home-footer-brand" href="/" aria-label="Bát Tràng — Làng Gốm — Trang chủ">
            <BrandIdentity />
          </Link>
          <div>
            <h3>Khám phá</h3>
            <Link href="/san-pham/">Sản phẩm</Link>
            <Link href="/nghe-nhan/">Nghệ nhân</Link>
          </div>
          <div>
            <h3>Làng nghề</h3>
            <Link href="/cau-chuyen/" aria-current="page">Câu chuyện làng gốm</Link>
            <Link href="/#quy-trinh">Quy trình chế tác</Link>
            <Link href="/ban-do/">Bản đồ làng nghề</Link>
          </div>
          <div>
            <h3>Hỗ trợ</h3>
            <Link href="/san-pham/?gio-hang=1">Yêu cầu báo giá</Link>
          </div>
        </div>
        <div className="footer-village-art" aria-hidden="true" />
      </footer>
    </div>
  );
}
