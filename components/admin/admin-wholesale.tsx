'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { matchesSearch } from '@/lib/search';
import { formatPrice } from '@/lib/products';
import { requestLabels } from '@/lib/artisan/operations';
import { dispatchRequest, readPurchaseRequests } from '@/lib/community/service';
import { useCommunityData } from '@/components/community/use-community';
import { Feedback, Pagination } from './admin-common';
import w from '@/components/artisan/workshop.module.css';
import s from './admin.module.css';
export default function AdminWholesale() {
  const data = useCommunityData(); const params = useSearchParams(); const [query, setQuery] = useState('');
  const [status, setStatus] = useState(params.get('trang-thai') || 'all'); const [selected, setSelected] = useState<string[]>([]); const [page, setPage] = useState(1); const [busy, setBusy] = useState(false);
  const requestId = params.get('id');
  useEffect(() => { setSelected([]); }, [requestId]);
  if (!data.state || !data.catalog) return <><p>Đang tải yêu cầu…</p><p role="alert">{data.error}</p></>;
  const sources = readPurchaseRequests(); const requests = data.catalog.requests ?? [];
  const deliveries = (id: string) => requests.filter(item => (item.sourceId || item.id) === id);
  const request = sources.find(item => item.id === params.get('id'));
  if (params.has('id')) {
    if (!request) return <p>Không tìm thấy yêu cầu mua sỉ.</p>;
    const sent = deliveries(request.id); const eligible = data.state.applications.filter(app => app.status === 'approved');
    return <><div className={w.heading}><div><Link href="/admin/yeu-cau-mua-si/">← Yêu cầu mua sỉ</Link><h1>{request.id}</h1><p>{request.item}</p></div></div><Feedback error={data.error} notice={data.notice} /><section className={w.panel}><h2>Yêu cầu từ khách</h2><dl className={w.details}>{[['Khách hàng', request.customer], ['Mặt hàng', request.item], ['Số lượng yêu cầu', String(request.quantity)], ['Hạn giao', request.deadline], ['Ngày gửi', request.sentAt.slice(0, 10)]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className={s.article}>{request.description}</p></section>
      <section className={w.panel}><h2>Chuyển tới hộ đã duyệt</h2><p className={w.muted}>Chọn các hộ phù hợp với mặt hàng và thời hạn. Hộ đã nhận không được gửi trùng. Việc chuyển yêu cầu mời chào giá không chia số lượng hay chọn xưởng thay khách.</p><form onSubmit={e => { e.preventDefault(); if (busy) return; setBusy(true); if (data.run(() => dispatchRequest(request.id, selected), 'Đã chuyển yêu cầu đến các hộ được chọn.')) setSelected([]); setBusy(false); }}><div className={s.recipients}>{eligible.map(app => { const already = sent.some(item => item.workshopId === app.id); return <label key={app.id}><input type="checkbox" disabled={already} checked={already || selected.includes(app.id)} onChange={e => setSelected(e.target.checked ? [...selected, app.id] : selected.filter(id => id !== app.id))} /><span>{app.workshop.name}{already ? ' · Đã nhận yêu cầu' : ''}<small style={{ display: 'block' }}>{app.workshop.address}</small></span></label>; })}</div>{!eligible.length && <p>Chưa có hộ được duyệt.</p>}<button className={w.button} disabled={busy || !selected.length}>{busy ? 'Đang chuyển…' : 'Chuyển yêu cầu'}</button></form></section>
      <section className={w.panel}><h2>Tiến độ tại các xưởng</h2><div className={w.tableWrap}><table className={`${w.table} ${s.table}`}><thead><tr>{['Xưởng đã nhận', 'Trạng thái', 'Chào giá', 'Hạn hoàn thành'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{sent.map(item => <tr key={item.id}><td>{data.state!.applications.find(app => app.id === item.workshopId)?.workshop.name || item.workshopId}</td><td><span className={w.badge}>{requestLabels[item.status]}</span></td><td>{item.offer ? `${formatPrice(item.offer.unitPrice)} / chiếc hoặc bộ` : 'Chưa chào giá'}</td><td>{item.offer?.finish || 'Chưa đề xuất'}</td></tr>)}</tbody></table>{!sent.length && <p className={w.empty}>Chưa chuyển đến xưởng nào.</p>}</div></section>
    </>;
  }
  const filtered = sources.filter(item => matchesSearch(query, item.id, item.item, item.customer) && (status === 'all' || (status === 'waiting' ? deliveries(item.id).length === 0 : deliveries(item.id).some(delivery => delivery.status === status))));
  return <><div className={w.heading}><div><h1>Yêu cầu mua sỉ</h1><p>Điều phối và theo dõi, không chào giá thay xưởng hoặc chấp nhận thay khách.</p></div></div><Feedback error={data.error} notice={data.notice} /><div className={s.filters}><label>Tìm mã / mặt hàng<input type="search" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} /></label><label>Trạng thái<select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="all">Tất cả</option><option value="waiting">Chờ điều phối</option>{Object.entries(requestLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div><div className={w.tableWrap}><table className={`${w.table} ${s.table}`}><thead><tr>{['Mã / mặt hàng', 'Số lượng', 'Hạn giao', 'Ngày gửi', 'Xưởng đã nhận', 'Trạng thái', 'Thao tác'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{filtered.slice((page - 1) * 8, page * 8).map(item => { const sent = deliveries(item.id); return <tr key={item.id}><td>{item.id}<small>{item.item}</small></td><td>{item.quantity}</td><td>{item.deadline}</td><td>{item.sentAt.slice(0, 10)}</td><td>{new Set(sent.map(delivery => delivery.workshopId)).size}</td><td>{sent.length ? Array.from(new Set(sent.map(delivery => requestLabels[delivery.status]))).join(', ') : 'Chờ điều phối'}</td><td><Link className={w.secondary} href={`/admin/yeu-cau-mua-si/?id=${encodeURIComponent(item.id)}`}>Xem yêu cầu</Link></td></tr>; })}</tbody></table>{!filtered.length && <p className={w.empty}>Không có yêu cầu phù hợp.</p>}</div><Pagination page={page} setPage={setPage} total={filtered.length} /></>;
}
