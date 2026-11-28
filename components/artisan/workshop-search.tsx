'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { matchesSearch } from '@/lib/search';
import { useWorkshop } from './workshop-provider';
import WorkshopDialog from './workshop-dialog';
import s from './workshop.module.css';

const destinations = [
  { name: 'Hồ sơ xưởng và câu chuyện nghề', href: '/xuong/ho-so-xuong/', scope: 'profile' },
  { name: 'Báo giá sỉ và đơn đã được khách chọn', href: '/xuong/bao-gia-si/', scope: 'sales' },
  { name: 'Nhật ký sản xuất theo lô', href: '/xuong/san-pham/nhat-ky/', scope: 'products' },
  { name: 'Quản lý sản phẩm, lô hàng & QR', href: '/xuong/san-pham/', scope: 'products' },
  { name: 'Hồ sơ cá nhân và thông tin kinh doanh', href: '/xuong/ho-so/', scope: 'profile' },
];
export default function WorkshopSearch({ close }: { close: () => void }) {
  const { catalog } = useWorkshop();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('all');
  const results = [
    ...destinations,
    ...catalog.products.map(product => ({ name: `${product.name} · ${product.code}`, href: `/xuong/san-pham/?q=${encodeURIComponent(product.code)}`, scope: 'products' })),
  ].filter(item => (scope === 'all' || scope === item.scope) && matchesSearch(query, item.name)).slice(0, 12);
  return <WorkshopDialog title="Tìm kiếm không gian nghệ nhân" close={close}>
    <div className={s.searchBox}><Search size={21} /><input type="search" autoFocus aria-label="Từ khóa tìm kiếm" placeholder="Tìm sản phẩm, hồ sơ, báo giá…" value={query} onChange={event => setQuery(event.target.value)} /></div>
    <div className={s.searchScopes}>{[['all', 'Tất cả'], ['products', 'Sản phẩm'], ['profile', 'Hồ sơ'], ['sales', 'Báo giá sỉ']].map(([value, label]) => <button key={value} aria-pressed={scope === value} onClick={() => setScope(value)}>{label}</button>)}</div>
    {!query && <div className={s.searchScopes}><span className={s.eyebrow}>GỢI Ý TÌM NHANH</span>{['Men lam', 'Bình', 'Ấm chén', 'Nhật ký'].map(term => <button key={term} onClick={() => setQuery(term)}>{term}</button>)}</div>}
    <div className={s.searchResults} aria-live="polite">{results.length ? results.map(result => <Link key={result.href} href={result.href} onClick={close}>{result.name}<span>↗</span></Link>) : <p>Không có kết quả phù hợp.</p>}</div>
  </WorkshopDialog>;
}
