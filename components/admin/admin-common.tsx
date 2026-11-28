'use client';
import Link from 'next/link';
import { applicationLabels, type Application } from '@/lib/community/model';
import { vietnamDate } from '@/lib/artisan/data';
import w from '@/components/artisan/workshop.module.css';
import s from './admin.module.css';
export function Feedback({ error, notice }: { error: string; notice: string }) { return <>{error && <p role="alert" className={w.error}>{error}</p>}{notice && <p role="status" className={s.feedback}>{notice}</p>}</>; }
export function ApplicationTable({ items }: { items: Application[] }) {
  return <div className={w.tableWrap}><table className={`${w.table} ${s.table}`}><thead><tr>{['Hộ / xưởng', 'Đại diện', 'Địa chỉ sản xuất', 'Ngày gửi', 'Trạng thái', 'Thao tác'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{items.map(app => <tr key={app.id}><td>{app.workshop.name}</td><td>{app.workshop.representative}</td><td>{app.workshop.address}</td><td>{vietnamDate(app.submittedAt)}</td><td><span className={w.badge}>{applicationLabels[app.status]}</span></td><td><Link className={w.secondary} href={`/admin/ho-so/?id=${encodeURIComponent(app.id)}`}>Xem hồ sơ</Link></td></tr>)}</tbody></table>{!items.length && <p className={w.empty}>Không có hồ sơ phù hợp.</p>}</div>;
}
export function Pagination({ page, setPage, total }: { page: number; setPage: (page: number) => void; total: number }) {
  const pages = Math.max(1, Math.ceil(total / 8));
  return <div className={s.pagination}><button disabled={page <= 1} onClick={() => setPage(page - 1)}>Trước</button><span>Trang {page}/{pages} · {total} bản ghi</span><button disabled={page >= pages} onClick={() => setPage(page + 1)}>Sau</button></div>;
}
