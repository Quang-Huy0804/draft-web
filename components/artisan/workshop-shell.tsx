'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { Menu, House, Store, Package, FileText } from 'lucide-react';
import BrandIdentity from '@/components/brand-identity';
import { useWorkshop } from './workshop-provider';
import s from './workshop.module.css';

export const workshopLinks = [
 {href:'/xuong/',label:'Trang chủ',icon:House},
 {href:'/xuong/ho-so-xuong/',label:'Hồ sơ xưởng',icon:Store},
 {href:'/xuong/san-pham/',label:'Sản phẩm',icon:Package},
 {href:'/xuong/bao-gia-si/',label:'Báo giá sỉ',icon:FileText},
];
export default function WorkshopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { ready, profile } = useWorkshop();
  const isHome = pathname.replace(/\/$/, '') === '/xuong';
  const isChat = pathname.includes('/tro-chuyen');
  return <div id="workshop-top" className={s.shell} data-page={isHome ? 'home' : isChat ? 'chat' : 'management'}>
    <a className={s.skip} href="#workshop-content">Đến nội dung chính</a>
    <header className={s.workspaceTopbar}>
      <button ref={menuButton} className={s.topbarMenu} aria-label={menu?'Đóng menu':'Mở menu'} aria-expanded={menu} onClick={()=>setMenu(!menu)}><Menu size={21}/></button>
      <Link className={s.topbarAccount} href="/xuong/ho-so/" onClick={()=>setMenu(false)} aria-label={`${profile.personal[0]} — Hồ sơ cá nhân`}><span><strong>{profile.personal[0]}</strong></span><img src={profile.avatar||'/media/artisan/profile-avatar.png'} alt=""/></Link>
    </header>
    <aside className={`${s.sidebar} ${menu?s.sidebarOpen:''}`}>
      <Link className={s.brand} href="/xuong/" aria-label="Bát Tràng — Không gian nghệ nhân"><BrandIdentity /></Link>
      <p className={s.sidebarCaption}>KHÔNG GIAN NGHỆ NHÂN</p>
      <nav aria-label="Không gian nghệ nhân" onKeyDown={e=>{if(e.key==='Escape'){setMenu(false);menuButton.current?.focus();}}}>
      {workshopLinks.map(({href,label,icon:Icon})=>{const active=href==='/xuong/'?isHome:pathname.startsWith(href.slice(0,-1)) || (href === '/xuong/bao-gia-si/' && isChat);return <Link key={href} href={href} className={active?s.sidebarActive:undefined} aria-current={active?'page':undefined} onClick={()=>setMenu(false)}><Icon size={19} strokeWidth={1.6}/>{label}</Link>;})}
      </nav>

      <Link className={s.sidebarWebsite} href="/">Xem website khách hàng ↗</Link>
    </aside>
    <div className={s.workspace}><main id="workshop-content" className={s.main} tabIndex={-1}>

      {ready ? children : <p role="status">Đang tải không gian xưởng…</p>}
    </main></div>

  </div>;
}

