'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatPrice } from '@/lib/products';
import { stock } from '@/lib/artisan/data';
import { useWorkshop } from './workshop-provider';
import s from './workshop.module.css';
export function WorkshopStorefront() {
  const { catalog, profile } = useWorkshop(); const products = catalog.products.filter(p => p.visible);
  return <><div className={s.heading}><div><h1>{catalog.workshop?.name ?? profile.business[0]}</h1><p>Xem trước cửa hàng từ dữ liệu trên thiết bị này.</p></div><Link className={s.secondary} href="/xuong/san-pham/">← Quản lý sản phẩm</Link></div><div className={s.shopGrid}>{products.map(p => <article className={s.panel} key={p.id}><img src={p.image} alt={p.name} /><h2>{p.name}</h2><p>{p.description}</p><strong>{formatPrice(p.price)} / {p.unit}</strong><p className={s.muted}>{stock(catalog, p.id) > 0 ? `Còn ${stock(catalog, p.id)} ${p.unit}` : 'Hết hàng'}</p></article>)}</div>{!products.length && <p className={s.empty}>Chưa có sản phẩm đang hiển thị.</p>}</>;
}
export function WorkshopTrace() {
  const [info, setInfo] = useState<Record<string, string> | null>(null);
  useEffect(() => { setInfo(Object.fromEntries(new URLSearchParams(window.location.hash.slice(1)))); }, []);
  return <><div className={s.heading}><h1>Tra cứu lô gốm</h1></div><section className={s.panel}>{info ? info.lot ? <><span className={s.badge}>Thông tin minh họa · chưa xác thực</span><dl className={s.details}>{[['Sản phẩm', 'product'], ['Tên xưởng', 'workshop'], ['Mã lô', 'lot'], ['Ngày ra lò', 'date']].map(([label, key]) => <div key={key}><dt>{label}</dt><dd>{info[key] || 'Chưa cung cấp'}</dd></div>)}</dl><p className={s.muted}>Nội dung lấy từ liên kết QR, có thể bị thay đổi và chưa phải chứng nhận nguồn gốc.</p></> : <p>Không tìm thấy thông tin lô.</p> : <p>Đang đọc thông tin…</p>}</section></>;
}
