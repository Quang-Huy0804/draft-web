'use client';
import Link from 'next/link';
import { useCommunityData } from '@/components/community/use-community';
import { readPurchaseRequests } from '@/lib/community/service';
import { ApplicationTable, Feedback } from './admin-common';
import w from '@/components/artisan/workshop.module.css';
import s from './admin.module.css';
export default function AdminOverview() {
  const { state, catalog, error } = useCommunityData();
  if (!state || !catalog) return <><p role="status">Đang tải tổng quan…</p><p role="alert">{error}</p></>;
  const pending = state.applications.filter(app => app.status === 'pending');
  const drafts = state.news.filter(post => post.status === 'draft');
  const unassigned = readPurchaseRequests().filter(request => !catalog.requests?.some(delivery => (delivery.sourceId || delivery.id) === request.id));
  return <><div className={w.heading}><div><span className={w.eyebrow}>BAN QUẢN LÝ LÀNG NGHỀ</span><h1>Công việc cần xử lý</h1><p>Xác minh hộ nghề, chia sẻ thông tin và kết nối sản xuất.</p></div><Link className={w.button} href="/admin/tin-tuc/?id=new">Soạn thông báo</Link></div>
    <Feedback error={error} notice="" />
    <div className={s.metrics}>{[
      { label: 'Hồ sơ chờ duyệt', value: pending.length, href: '/admin/ho-so/?trang-thai=pending' },
      { label: 'Thông báo bản nháp', value: drafts.length, href: '/admin/tin-tuc/?trang-thai=draft' },
      { label: 'Yêu cầu chờ điều phối', value: unassigned.length, href: '/admin/yeu-cau-mua-si/?trang-thai=waiting' },
    ].map(item => <Link className={s.metric} key={item.label} href={item.href}><span>{item.label} ↗</span><strong>{item.value}</strong></Link>)}</div>
    <section className={w.panel}><div className={w.heading}><h2>Hồ sơ cần xử lý</h2><Link href="/admin/ho-so/">Xem tất cả ↗</Link></div><ApplicationTable items={state.applications.filter(app => ['pending', 'supplement'].includes(app.status)).slice(0, 5)} /></section>
    <section className={w.panel}><h2>Thông báo mới đăng</h2>{state.news.filter(post => post.status === 'published').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4).map(post => <p key={post.id}><Link href={`/admin/tin-tuc/?id=${post.id}`}>{post.title} ↗</Link></p>)}</section>
  </>;
}
