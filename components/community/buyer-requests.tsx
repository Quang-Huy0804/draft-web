'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import SiteHeader from '@/components/site-header';
import { acceptOffer, createPurchaseRequest, readPurchaseRequests } from '@/lib/community/service';
import { useCommunityData, useDemoSession } from './use-community';
import { requestLabels } from '@/lib/artisan/operations';
import { formatPrice } from '@/lib/products';
import { Feedback } from '@/components/admin/admin-common';
import w from '@/components/artisan/workshop.module.css';
export default function BuyerRequests() {
  const data = useCommunityData(); const { session, ready } = useDemoSession(); const params = useSearchParams(); const [created, setCreated] = useState('');
  if (!ready) return <p>Đang tải phiên…</p>;
  if (session?.role !== 'buyer') return <><SiteHeader /><main className={`${w.shell} ${w.publicPage}`}><h1>Yêu cầu mua sỉ</h1><p>Cần đăng nhập tài khoản khách hàng demo để gửi và xem yêu cầu của mình.</p><Link className={w.button} href="/dang-nhap/">Đăng nhập</Link></main></>;
  const requests = data.catalog ? readPurchaseRequests().filter(item => item.buyerId === session.id) : [];
  return <><SiteHeader /><main className={`${w.shell} ${w.publicPage}`}><h1>Yêu cầu mua sỉ của bạn</h1><p className={w.muted}>Luồng demo chung với Ban quản lý và các xưởng, chưa gửi trực tuyến.</p><Feedback error={data.error} notice={data.notice} /><form className={`${w.form} ${w.panel}`} onSubmit={e => { e.preventDefault(); const values = new FormData(e.currentTarget); if (data.run(() => { setCreated(createPurchaseRequest({ item: String(values.get('item')).trim(), quantity: Number(values.get('quantity')), deadline: String(values.get('deadline')), description: String(values.get('description')).trim() })); }, 'Đã lưu yêu cầu demo để điều phối.')) e.currentTarget.reset(); }}><label>Mặt hàng<input name="item" required maxLength={180} defaultValue={params.get('mat-hang') || ''} /></label><label>Số lượng<input name="quantity" type="number" required min={1} max={1000000} step={1} /></label><label>Hạn cần giao<input name="deadline" type="date" required /></label><label>Mô tả / tùy chỉnh<textarea name="description" required maxLength={3000} /></label><button className={w.button}>Gửi yêu cầu mua sỉ demo</button></form>{created && <p>Mã yêu cầu: {created}</p>}
    {requests.map(request => <section className={w.panel} key={request.id}><h2>{request.item}</h2><p>{request.id} · {request.quantity} sản phẩm · Hạn {request.deadline}</p><p>{request.description}</p>{data.catalog?.requests?.filter(delivery => (delivery.sourceId || delivery.id) === request.id).map(delivery => <article key={delivery.id}><h3>{data.state?.applications.find(app => app.id === delivery.workshopId)?.workshop.name || delivery.workshopId}</h3><p>{requestLabels[delivery.status]}</p>{delivery.offer && <p>{formatPrice(delivery.offer.unitPrice)} / chiếc hoặc bộ · Tổng {formatPrice(delivery.offer.unitPrice * delivery.quantity)} · Hoàn thành {delivery.offer.finish}</p>}{delivery.status === 'offered' && <button className={w.button} onClick={() => data.run(() => acceptOffer(delivery.id), 'Đã chọn báo giá. Xưởng có thể bắt đầu sản xuất.')}>Chọn báo giá của xưởng này</button>}</article>)}</section>)}
  </main></>;
}
