'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { matchesSearch } from '@/lib/search';
import { vietnamDate } from '@/lib/artisan/data';
import { applicationLabels, type ApplicationStatus } from '@/lib/community/model';
import { decideApplication } from '@/lib/community/service';
import { useCommunityData } from '@/components/community/use-community';
import WorkshopDialog from '@/components/artisan/workshop-dialog';
import { ApplicationTable, Feedback, Pagination } from './admin-common';
import w from '@/components/artisan/workshop.module.css';
import s from './admin.module.css';
export default function AdminApplications() {
  const params = useSearchParams(); const data = useCommunityData();
  const [query, setQuery] = useState(''); const [status, setStatus] = useState(params.get('trang-thai') || 'all'); const [page, setPage] = useState(1);
  const [decision, setDecision] = useState<Exclude<ApplicationStatus, 'pending'> | null>(null); const [decisionRevision, setDecisionRevision] = useState(0); const [note, setNote] = useState(''); const [image, setImage] = useState(''); const [busy, setBusy] = useState(false);
  if (!data.state) return <><p>Đang tải hồ sơ…</p><p role="alert">{data.error}</p></>;
  const app = data.state.applications.find(item => item.id === params.get('id'));
  function confirm() {
    if (!app || !decision || busy) return;
    setBusy(true);
    if (data.run(() => decideApplication(app.id, decisionRevision, decision, note), 'Đã lưu kết quả kiểm duyệt.')) { setDecision(null); setNote(''); }
    setBusy(false);
  }
  if (params.has('id')) return <><div className={w.heading}><div><Link href="/admin/ho-so/">← Danh sách hồ sơ</Link><h1>{app?.workshop.name || 'Không tìm thấy hồ sơ'}</h1></div>{app && <span className={w.badge}>{applicationLabels[app.status]}</span>}</div><Feedback error={data.error} notice={data.notice} />{app && <>
    <div className={s.columns}><section className={w.panel}><h2>Người đại diện & xưởng</h2><dl className={w.details}>{[['Đại diện', app.workshop.representative], ['Tên xưởng', app.workshop.name], ['Địa chỉ sản xuất', app.workshop.address], ['Liên hệ kinh doanh', app.workshop.contact || 'Chưa cung cấp'], ['Tài khoản chờ cấp quyền', app.accountId], ['Ngày gửi', vietnamDate(app.submittedAt)]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><h3>Câu chuyện nghề</h3><p className={s.article}>{app.workshop.story}</p></section>
    <section className={w.panel}><h2>Ảnh xưởng đã nộp</h2><div className={w.gallery}>{app.workshop.photos.map((src, i) => <button key={i} aria-label={`Xem ảnh xưởng ${i + 1}`} onClick={() => setImage(src)}><img src={src} alt={`Ảnh xưởng ${i + 1}`} /></button>)}</div><h3>Giấy phép kinh doanh</h3>{app.licenses.length ? <div className={w.gallery}>{app.licenses.map((src, i) => <button key={i} onClick={() => setImage(src)} aria-label={`Xem giấy phép ${i + 1}`}><img src={src} alt={`Giấy phép ${i + 1}`} /></button>)}</div> : <p className={w.muted}>Chưa nộp tài liệu này. Quyết định dựa trên xác minh hộ thuộc làng nghề.</p>}<h3>Chứng nhận chất lượng</h3>{app.workshop.certificates.length ? app.workshop.certificates.map(cert => <p key={cert.id}><button onClick={() => setImage(cert.image)}>{cert.name} — xem ảnh</button></p>) : <p className={w.muted}>Không bắt buộc có chứng nhận chất lượng để cấp quyền nghệ nhân.</p>}</section></div>
    <section className={w.panel}><h2>Kết quả xử lý</h2><p>{app.note || 'Chưa có yêu cầu bổ sung hoặc lý do xử lý.'}</p>{app.processedAt && <p className={w.muted}>{vietnamDate(app.processedAt)} · {app.processedBy}</p>}{app.status === 'pending' && <div className={w.actions}><button className={w.button} onClick={() => { setDecision('approved'); setDecisionRevision(app.revision); setNote(''); }}>Duyệt và cấp quyền nghệ nhân</button><button className={w.secondary} onClick={() => { setDecision('supplement'); setDecisionRevision(app.revision); setNote(''); }}>Yêu cầu bổ sung</button><button className={w.danger} onClick={() => { setDecision('rejected'); setDecisionRevision(app.revision); setNote(''); }}>Từ chối</button></div>}</section>
    {decision && <WorkshopDialog title={`${applicationLabels[decision]} — ${app.workshop.name}`} close={() => { if (!busy) setDecision(null); }}><p>{decision === 'approved' ? `Kích hoạt quyền nghệ nhân cho đúng tài khoản ${app.accountId}. Không tạo tài khoản mới.` : 'Nhập nội dung cụ thể để hộ nghề biết cần xử lý gì.'}</p><form className={w.form} onSubmit={e => { e.preventDefault(); confirm(); }}><label>{decision === 'approved' ? 'Ghi chú xác minh (không bắt buộc)' : 'Lý do / nội dung bổ sung'}<textarea value={note} onChange={e => setNote(e.target.value)} required={decision !== 'approved'} maxLength={2000} rows={4} /></label><Feedback error={data.error} notice="" /><button className={decision === 'rejected' ? w.danger : w.button} disabled={busy}>{busy ? 'Đang lưu…' : 'Xác nhận'}</button></form></WorkshopDialog>}
    {image && <WorkshopDialog title="Ảnh minh chứng đã nộp" close={() => setImage('')}><img className={s.document} src={image} alt="Ảnh minh chứng của hộ nghề" /></WorkshopDialog>}
  </>}</>;
  const filtered = data.state.applications.filter(item => (status === 'all' || item.status === status) && matchesSearch(query, item.workshop.name, item.workshop.representative)).sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending') || b.submittedAt.localeCompare(a.submittedAt));
  return <><div className={w.heading}><div><h1>Hồ sơ hộ nghề</h1><p>Xác minh hộ thuộc làng nghề trước khi cấp quyền nghệ nhân.</p></div></div><Feedback error={data.error} notice={data.notice} /><div className={s.filters}><label>Tìm hộ / người đại diện<input type="search" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} /></label><label>Trạng thái<select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="all">Tất cả</option>{Object.entries(applicationLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div><ApplicationTable items={filtered.slice((page - 1) * 8, page * 8)} /><Pagination page={page} setPage={setPage} total={filtered.length} /></>;
}
