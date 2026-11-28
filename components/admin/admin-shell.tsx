'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ClipboardList, FileText, House, LogOut, Menu, Send, X } from 'lucide-react';
import BrandIdentity from '@/components/brand-identity';
import { useDemoSession } from '@/components/community/use-community';
import { logoutDemo } from '@/lib/community/service';
import { adminPreviewAccount, adminPreviewEnabled } from '@/lib/community/admin-preview';
import w from '@/components/artisan/workshop.module.css';
import s from './admin.module.css';
const links = [
  { href: '/admin/', label: 'Tổng quan', icon: House },
  { href: '/admin/ho-so/', label: 'Hồ sơ hộ nghề', icon: ClipboardList },
  { href: '/admin/tin-tuc/', label: 'Tin tức cộng đồng', icon: FileText },
  { href: '/admin/yeu-cau-mua-si/', label: 'Yêu cầu mua sỉ', icon: Send },
];
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { session, ready } = useDemoSession(); const router = useRouter(); const pathname = usePathname();
  const [open, setOpen] = useState(false); const toggle = useRef<HTMLButtonElement>(null);
  if (!adminPreviewEnabled && !ready) return <main className={`${w.shell} ${s.denied}`}><p role="status">Đang kiểm tra phiên đăng nhập…</p></main>;
  if (!adminPreviewEnabled && session?.role !== 'admin') return <main className={`${w.shell} ${s.denied}`}><h1>Khu vực Ban quản lý</h1><p>{session ? 'Tài khoản hiện tại không có quyền truy cập Admin.' : 'Bạn cần đăng nhập bằng tài khoản Ban quản lý.'}</p><p className={w.muted}>Đây là kiểm tra quyền giao diện demo; backend cần kiểm tra quyền cho mọi API khi triển khai thật.</p><Link className={w.button} href="/dang-nhap/">Đăng nhập</Link><p><Link href="/">Về website khách hàng</Link></p></main>;
  const account = adminPreviewEnabled ? adminPreviewAccount : session;
  return <div className={`${w.shell} ${s.admin}`}>
    <a className={w.skip} href="#admin-content">Đến nội dung quản trị</a>
    <div className={s.toolbar}><button ref={toggle} aria-label={open ? 'Đóng menu Admin' : 'Mở menu Admin'} aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button><span>Ban quản lý làng nghề</span></div>
    {open && <button aria-label="Đóng ngăn điều hướng" className={s.scrim} onClick={() => setOpen(false)} />}
    <aside className={`${s.sidebar} ${open ? s.open : ''}`} onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } }}>
      <Link className={s.brand} href="/admin/" aria-label="Bát Tràng — Ban quản lý"><BrandIdentity /></Link><p className={s.role}>BAN QUẢN LÝ</p>
      <nav id="admin-nav" aria-label="Điều hướng Admin">{links.map(({ href, label, icon: Icon }) => { const active = href === '/admin/' ? pathname.replace(/\/$/, '') === '/admin' : pathname.startsWith(href.slice(0, -1)); return <Link key={href} href={href} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}><Icon size={19} strokeWidth={1.6} />{label}</Link>; })}</nav>
      <div className={s.account}><span className={s.avatar} aria-hidden="true">BQL</span><span>{account?.name}<small>{adminPreviewEnabled ? 'Xem trước giao diện' : 'Quản trị viên · demo'}</small></span></div>
      {!adminPreviewEnabled && <button className={s.logout} onClick={() => { logoutDemo(); router.replace('/dang-nhap/'); }}><LogOut size={17} />Đăng xuất</button>}
      <Link className={s.website} href="/">Xem website ↗</Link>
    </aside>
    <main id="admin-content" className={s.content}><p className={s.demo}>{adminPreviewEnabled ? 'Xem trước giao diện · Không cần đăng nhập · Dữ liệu mẫu lưu trên trình duyệt này.' : 'Dữ liệu hư cấu · phiên và lưu trữ demo trên trình duyệt này. Chưa kết nối backend.'}</p>{children}</main>
  </div>;
}
