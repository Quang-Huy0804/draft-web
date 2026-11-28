'use client';
import Link from 'next/link';
import { useWorkshop } from '@/components/artisan/workshop-provider';
import { useCommunityData, useDemoSession } from './use-community';
import { applicationLabels } from '@/lib/community/model';
import { submitApplication } from '@/lib/community/service';
import { defaultWorkshop } from '@/lib/artisan/operations';
import { Feedback } from '@/components/admin/admin-common';
import w from '@/components/artisan/workshop.module.css';
export function WorkshopApplication() {
  const data = useCommunityData(); const { session, ready } = useDemoSession(); const { catalog, profile } = useWorkshop();
  const workshop = catalog.workshop ?? defaultWorkshop;
  const app = data.state?.applications.find(item => item.id === workshop.id);
  return <section className={w.panel}><h2>Xác minh hộ thuộc làng nghề</h2>{app && <><span className={w.badge}>{applicationLabels[app.status]}</span><p>{app.note || 'Ban quản lý sẽ kiểm tra thông tin xưởng đã gửi.'}</p>{app.processedBy && <p className={w.muted}>Người xử lý: {app.processedBy}</p>}{app.status === 'approved' && <p>Quyền nghệ nhân đã được kích hoạt cho tài khoản {app.accountId} trong bản demo.</p>}</>}<p className={w.muted}>Lưu hồ sơ xưởng trước khi gửi. Chỉ dùng tên, ảnh và tài liệu hư cấu trong bản demo; không nhập CCCD hay giấy tờ thật.</p><Feedback error={data.error} notice={data.notice} />{ready && session?.role === 'artisan' && session.workshopId === workshop.id ? <button className={w.button} disabled={!data.state || app?.status === 'pending' || app?.status === 'approved'} onClick={() => data.run(() => submitApplication(workshop, profile.licenses), 'Đã gửi lại hồ sơ tới Ban quản lý trên trình duyệt này.')}>{app?.status === 'supplement' || app?.status === 'rejected' ? 'Gửi lại hồ sơ đã bổ sung' : 'Gửi hồ sơ xác minh'}</button> : <Link className={w.secondary} href="/dang-nhap/">Đăng nhập tài khoản nghệ nhân để gửi hồ sơ</Link>}</section>;
}
export function WorkshopNews() {
  const data = useCommunityData(); const latest = data.state?.news.filter(post => post.status === 'published').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3) ?? [];
  return <section className={w.panel}><div className={w.heading}><h2>Tin từ Ban quản lý</h2><Link href="/tin-tuc/">Xem tin cộng đồng ↗</Link></div>{latest.map(post => <p key={post.id}><Link href={`/tin-tuc/?tin=${post.id}`}>{post.title} ↗</Link></p>)}</section>;
}
