'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Package, FileText, ChevronRight, ChevronLeft } from 'lucide-react';
import { useCommunityData, useDemoSession } from '@/components/community/use-community';
import { defaultWorkshop } from '@/lib/artisan/operations';
import { useWorkshop } from './workshop-provider';
import s from './workshop.module.css';
const dateLabel = (value: string) => value.slice(0,10).split('-').reverse().join('/');
export default function WorkshopHome() {
  const { catalog } = useWorkshop(); const { session } = useDemoSession(); const community = useCommunityData();
  const workshop = catalog.workshop ?? defaultWorkshop;
  const currentId = session?.role === 'artisan' ? session.workshopId : workshop.id;
  const slides = [
    { title:'Tiếp nối câu chuyện của gia đình', topic:'Lịch sử gia đình', text:'Lưu giữ ký ức về những thế hệ gắn bó với đất và lửa, để mỗi tác phẩm mang theo một câu chuyện riêng.', image:'/media/nghe-nhan-ve-tay.jpg' },
    { title:'Một góc xưởng, muôn nét nghề', topic:'Hình ảnh xưởng sản xuất', text:'Từ bàn xoay đến lò nung, ghi lại không gian và những bàn tay đang tạo nên từng mẻ gốm.', image:workshop.cover || '/media/nghe-nhan-xuong-gom.jpg' },
    { title:'Chăm chút chất lượng từ từng chi tiết', topic:'Chứng nhận chất lượng', text:'Tập hợp chứng nhận và hình ảnh minh chứng để hồ sơ xưởng rõ ràng, đầy đủ và đáng tin cậy.', image:'/media/nghe-nhan-men-lam.jpg' },
  ];
  const [slide, setSlide] = useState(0); const [hover, setHover] = useState(false);
  useEffect(()=>{ if(hover || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const timer=window.setInterval(()=>setSlide(i=>(i+1)%3),6500); return ()=>window.clearInterval(timer); },[hover]);
  const current=slides[slide];
  const requests = (catalog.requests ?? []).filter(r => r.workshopId === currentId && r.status === 'received').sort((a,b)=>a.deadline.localeCompare(b.deadline));
  const lots = catalog.lots.filter(l => l.quantity > 0 && l.status !== 'Thành phẩm');
  const news = community.state?.news.filter(n => n.status === 'published').sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).slice(0,3) ?? [];
  return <div className={s.deskHome}>
    <section className={s.storyCarousel} aria-roledescription="vùng trình chiếu" aria-label="Câu chuyện và hồ sơ xưởng" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocusCapture={()=>setHover(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setHover(false);}}>
      <img key={current.image} className={s.storyImage} src={current.image} alt={current.topic === 'Chứng nhận chất lượng' ? 'Ảnh gốm minh họa chủ đề chất lượng' : current.topic}/>
      <div className={s.storyOverlay}/>
      <div className={s.storyCopy}><span className={s.storyEyebrow}>{workshop.name} · {current.topic}</span><h1>{current.title}</h1><p>{current.text}</p></div>
      <button className={`${s.storyArrow} ${s.storyPrevious}`} aria-label="Thẻ trước" onClick={()=>setSlide((slide+2)%3)}><ChevronLeft size={23}/></button>
      <button className={`${s.storyArrow} ${s.storyNext}`} aria-label="Thẻ tiếp theo" onClick={()=>setSlide((slide+1)%3)}><ChevronRight size={23}/></button>
      <div className={s.storyControls}><div className={s.storyDots}>{slides.map((item,i)=><button key={item.topic} aria-label={`Xem thẻ ${item.topic}`} aria-pressed={slide===i} onClick={()=>setSlide(i)}/>)}</div></div>
    </section>
    <div className={s.deskColumns}>
      <div className={s.workGroup}><div className={s.workGroupTitle}><h2>Báo giá sỉ</h2></div><section className={s.deskPanel}><div className={s.deskPanelHeading}><div><span className={s.deskIcon}><FileText size={19}/></span><h3>Báo giá cần trả lời</h3><span className={s.deskCount}>{requests.length}</span></div><Link href="/xuong/bao-gia-si/">Xem tất cả <ChevronRight size={15}/></Link></div><p className={s.deskCaption}>Ưu tiên yêu cầu có hạn giao gần nhất.</p><div className={s.deskRows}>{requests.slice(0,4).map(r=><Link key={r.id} href={`/xuong/bao-gia-si/?yeu-cau=${encodeURIComponent(r.id)}`}><div><strong>{r.item}</strong><small>{r.customer} · {r.quantity.toLocaleString('vi-VN')} sản phẩm</small><small>Hạn giao {dateLabel(r.deadline)}</small></div><span className={s.deskRowAction}>Chào giá <ArrowUpRight size={15}/></span></Link>)}</div>{!requests.length&&<div className={s.deskEmpty}><FileText size={27} strokeWidth={1.3}/><strong>Không có yêu cầu mới</strong><p>Các yêu cầu đã phản hồi vẫn có trong Báo giá sỉ.</p></div>}</section></div>
      <div className={s.workGroup}><div className={s.workGroupTitle}><h2>Sản phẩm</h2></div><section className={s.deskPanel}><div className={s.deskPanelHeading}><div><span className={s.deskIcon}><Package size={19}/></span><h3>Lô đang làm</h3><span className={s.deskCount}>{lots.length}</span></div><Link href="/xuong/san-pham/?tab=lo">Xem tất cả <ChevronRight size={15}/></Link></div><p className={s.deskCaption}>Cập nhật công đoạn và hình ảnh thực hiện.</p><div className={s.deskRows}>{lots.slice(0,4).map(l=><Link key={l.id} href={`/xuong/san-pham/nhat-ky/?lo=${encodeURIComponent(l.id)}`}><div><strong>{catalog.products.find(p=>p.id===l.productId)?.name || 'Sản phẩm chưa xác định'}</strong><small>{l.code} · {l.quantity} sản phẩm</small><span className={s.deskStage}>{l.status || 'Chưa ghi nhật ký'}</span></div><span className={s.deskRowAction}>Ghi nhật ký <ArrowUpRight size={15}/></span></Link>)}</div>{!lots.length&&<div className={s.deskEmpty}><Package size={27} strokeWidth={1.3}/><strong>Chưa có lô đang làm</strong><p>Tạo lô mới để bắt đầu ghi nhật ký sản xuất.</p></div>}</section></div>
    </div>
    <section className={s.deskNews}><div className={s.deskPanelHeading}><h2>Tin từ Ban quản lý</h2><Link href="/tin-tuc/">Tất cả thông báo <ChevronRight size={15}/></Link></div>{news.map(n=><Link key={n.id} href={`/tin-tuc/?tin=${encodeURIComponent(n.id)}`}><span>{n.title}</span><small>{dateLabel(n.updatedAt)}</small><ArrowUpRight size={16}/></Link>)}{!news.length&&<p className={s.deskCaption}>{community.state?'Chưa có thông báo mới.':'Đang tải thông báo…'}</p>}</section>
  </div>;
}
