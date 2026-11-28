'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useWorkshop } from './workshop-provider';
import SiteHeader from '@/components/site-header';
import { defaultWorkshop } from '@/lib/artisan/operations';
import s from './workshop.module.css';
export default function PublicWorkshop({trace=false}:{trace?:boolean}){
 const [mounted,setMounted]=useState(false);useEffect(()=>setMounted(true),[]);
 const {catalog,ready}=useWorkshop();const query=useSearchParams();const workshop=catalog.workshop??defaultWorkshop;const lot=catalog.lots.find(l=>l.id===query.get('lo'));const product=catalog.products.find(p=>p.id===lot?.productId);const exists=trace?Boolean(lot&&product):query.get('xuong')===workshop.id;
 return <><SiteHeader active="artisans" /><main className={`${s.shell} ${s.publicPage}`}><p className={s.demo}>Bản demo: nội dung chỉ có trên trình duyệt lưu dữ liệu. Tra cứu từ thiết bị khác cần API công khai của nhóm.</p>{!mounted||!ready?<p>Đang tải…</p>:!exists?<><h1>Chưa có dữ liệu trên thiết bị này</h1><p>Liên kết vẫn giữ mã xưởng/lô; dữ liệu thực sẽ được tải bằng API khi backend sẵn sàng.</p></>:<><h1>{trace?product?.name:workshop.name}</h1><p>{workshop.name} · {workshop.address}</p>{!trace&&<p>Đại diện: {workshop.representative} · Liên hệ: {workshop.contact||'Chưa cung cấp'}</p>}{workshop.cover&&<img className={s.publicCover} src={workshop.cover} alt={`Không gian ${workshop.name}`} />}<h2>Câu chuyện làm nghề</h2><p style={{whiteSpace:'pre-wrap'}}>{workshop.story}</p>{trace&&lot?<><h2>Lô {lot.code}</h2><p>Ngày ra lò: {lot.date} · {lot.status??'Chưa cập nhật'}</p><ol className={s.timeline}>{[...(lot.timeline??[])].sort((a,b)=>a.date.localeCompare(b.date)).map(t=><li key={t.id}><time>{t.date}</time><h3>{t.stage}</h3><p>{t.description}</p><div className={s.gallery}>{t.images.map((src,i)=><img src={src} key={i} alt={`${t.stage} ${i+1}`} />)}</div></li>)}</ol>{!lot.timeline?.length&&<p>Chưa có nhật ký cho lô này.</p>}</>:<><h2>Lịch sử gia đình</h2><p style={{whiteSpace:'pre-wrap'}}>{workshop.history}</p><div className={s.gallery}>{workshop.photos.map((src,i)=><img key={i} src={src} alt={`Ảnh xưởng ${i+1}`} />)}</div><h2>Chứng nhận chất lượng</h2>{workshop.certificates.map(c=><section key={c.id}><h3>{c.name}</h3><img src={c.image} width={200} alt={c.name} /></section>)}</>}</>}</main></>;
}
