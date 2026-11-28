'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import SiteHeader from '@/components/site-header';
import { useCommunityData } from './use-community';
import { categories } from '@/lib/community/model';
import { matchesSearch } from '@/lib/search';
import { vietnamDate } from '@/lib/artisan/data';
import w from '@/components/artisan/workshop.module.css';
import s from '@/components/admin/admin.module.css';
export default function PublicNews() {
  const data = useCommunityData(); const params = useSearchParams(); const [query, setQuery] = useState(''); const [category, setCategory] = useState('all');
  const published = data.state?.news.filter(post => post.status === 'published') ?? [];
  const article = published.find(post => post.id === params.get('tin'));
  return <><SiteHeader /><main className={`${w.shell} ${w.publicPage}`}><p className={w.demo}>Tin cộng đồng demo · dữ liệu hư cấu trên trình duyệt này.</p>{!data.state ? <p role="status">{data.error || 'Đang tải tin…'}</p> : params.has('tin') ? article ? <article><Link href="/tin-tuc/">← Tin tức cộng đồng</Link><h1>{article.title}</h1><p className={w.muted}>{article.category} · {vietnamDate(article.updatedAt)}</p><p>{article.summary}</p>{article.image && <img className={w.publicCover} src={article.image} alt={article.title} />}<div className={s.article}>{article.content}</div></article> : <><h1>Thông báo không khả dụng</h1><p>Bài viết chưa được đăng, đã được gỡ hoặc không tồn tại.</p><Link href="/tin-tuc/">Về danh sách tin</Link></> : <><h1>Tin tức cộng đồng</h1><div className={s.filters}><label>Tìm tin<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label><label>Chủ đề<select value={category} onChange={e => setCategory(e.target.value)}><option value="all">Tất cả</option>{categories.map(label => <option key={label}>{label}</option>)}</select></label></div><div className={s.newsList}>{published.filter(post => matchesSearch(query, post.title) && (category === 'all' || post.category === category)).map(post => <article className={w.panel} key={post.id}>{post.image && <img src={post.image} alt={post.title} />}<p className={w.eyebrow}>{post.category}</p><h2><Link href={`/tin-tuc/?tin=${post.id}`}>{post.title}</Link></h2><p>{post.summary}</p><Link className={w.secondary} href={`/tin-tuc/?tin=${post.id}`}>Đọc thông báo</Link></article>)}</div>{!published.some(post => matchesSearch(query, post.title) && (category === 'all' || post.category === category)) && <p className={w.empty}>Chưa có thông báo phù hợp.</p>}</>}</main></>;
}
