'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { categories, newsLabels, type CommunityNews } from '@/lib/community/model';
import { saveNews } from '@/lib/community/service';
import { matchesSearch } from '@/lib/search';
import { vietnamDate } from '@/lib/artisan/data';
import { useCommunityData } from '@/components/community/use-community';
import ImagePicker from '@/components/artisan/image-picker';
import WorkshopDialog from '@/components/artisan/workshop-dialog';
import { Feedback, Pagination } from './admin-common';
import w from '@/components/artisan/workshop.module.css';
import s from './admin.module.css';

function NewsEditor({ initial, revision, save }: { initial: CommunityNews; revision: number; save: (article: CommunityNews, revision: number) => boolean }) {
  const [article, setArticle] = useState(initial); const [preview, setPreview] = useState(false); const [withdraw, setWithdraw] = useState(false); const [busy, setBusy] = useState(false);
  return <><div className={w.heading}><div><Link href="/admin/tin-tuc/">← Tin tức cộng đồng</Link><h1>{initial.title ? 'Chỉnh sửa thông báo' : 'Soạn thông báo'}</h1></div><span className={w.badge}>{newsLabels[initial.status]}</span></div><form className={w.form} onSubmit={e => { e.preventDefault(); save({ ...article, status: 'published' }, revision); }}>
    <section className={w.panel}><div className={s.formGrid}><label className={s.full}>Tiêu đề<input value={article.title} onChange={e => setArticle({ ...article, title: e.target.value })} maxLength={180} required /></label><label>Chủ đề<select value={article.category} onChange={e => setArticle({ ...article, category: e.target.value })}>{categories.map(category => <option key={category}>{category}</option>)}</select></label><label className={s.full}>Tóm tắt<textarea rows={3} maxLength={600} value={article.summary} onChange={e => setArticle({ ...article, summary: e.target.value })} required /></label><label className={s.full}>Nội dung<textarea rows={12} maxLength={20000} value={article.content} onChange={e => setArticle({ ...article, content: e.target.value })} required /></label></div></section>
    <section className={w.panel}><h2>Ảnh đại diện (không bắt buộc)</h2><ImagePicker label="Ảnh thông báo" images={article.image ? [article.image] : []} busyChange={setBusy} change={images => setArticle({ ...article, image: images.at(-1) || '' })} /></section><div className={w.actions}><button type="button" className={w.secondary} disabled={busy} onClick={() => save({ ...article, status: initial.status === 'published' ? 'published' : 'draft' }, revision)}>{initial.status === 'published' ? 'Lưu chỉnh sửa' : 'Lưu nháp'}</button><button type="button" className={w.secondary} onClick={() => setPreview(true)}>Xem trước</button><button className={w.button} disabled={busy}>{initial.status === 'published' ? 'Cập nhật thông báo' : 'Đăng thông báo'}</button>{initial.status === 'published' && <button type="button" className={w.danger} onClick={() => setWithdraw(true)}>Gỡ thông báo</button>}</div><p className={w.muted}>Cập nhật: {vietnamDate(initial.updatedAt)}{initial.publishedAt ? ` · Đăng: ${vietnamDate(initial.publishedAt)}` : ''}</p></form>
    {preview && <WorkshopDialog title="Xem trước thông báo" close={() => setPreview(false)}><p className={w.badge}>Chỉ xem trước, chưa công khai</p><h2>{article.title || 'Chưa có tiêu đề'}</h2><p>{article.summary}</p>{article.image && <img src={article.image} className={s.document} alt={article.title} />}<div className={s.article}>{article.content}</div></WorkshopDialog>}
    {withdraw && <WorkshopDialog title="Gỡ thông báo" close={() => setWithdraw(false)}><p>Gỡ “{article.title}” khỏi danh sách và URL đọc tin công khai?</p><button className={w.danger} onClick={() => { if (save({ ...article, status: 'withdrawn' }, revision)) setWithdraw(false); }}>Xác nhận gỡ</button></WorkshopDialog>}
  </>;
}
export default function AdminNews() {
  const data = useCommunityData(); const params = useSearchParams(); const router = useRouter();
  const [query, setQuery] = useState(''); const [category, setCategory] = useState('all'); const [status, setStatus] = useState(params.get('trang-thai') || 'all'); const [page, setPage] = useState(1);
  const [newId] = useState(() => `tin-${crypto.randomUUID()}`);
  if (!data.state) return <><p>Đang tải tin…</p><p role="alert">{data.error}</p></>;
  const id = params.get('id'); const found = data.state.news.find(post => post.id === id);
  const initial: CommunityNews = found || { id: newId, title: '', category: categories[0], summary: '', content: '', image: '', status: 'draft', updatedAt: new Date().toISOString() };
  function save(article: CommunityNews, revision: number) { const ok = data.run(() => saveNews(article, revision), article.status === 'published' ? 'Đã đăng thông báo công khai.' : article.status === 'withdrawn' ? 'Đã gỡ thông báo.' : 'Đã lưu bản nháp.'); if (ok && id === 'new') router.replace(`/admin/tin-tuc/?id=${article.id}`); return ok; }
  if (id) return <><Feedback error={data.error} notice={data.notice} />{id !== 'new' && !found ? <p>Không tìm thấy thông báo.</p> : <NewsEditor key={id} initial={initial} revision={data.state.revision} save={save} />}</>;
  const filtered = data.state.news.filter(post => matchesSearch(query, post.title) && (category === 'all' || post.category === category) && (status === 'all' || post.status === status)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return <><div className={w.heading}><div><h1>Tin tức cộng đồng</h1><p>Thông tin thiết thực cho người dân và các hộ sản xuất.</p></div><Link className={w.button} href="/admin/tin-tuc/?id=new">Soạn thông báo</Link></div><Feedback error={data.error} notice={data.notice} /><div className={s.filters}><label>Tìm tiêu đề<input type="search" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} /></label><label>Chủ đề<select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}><option value="all">Tất cả chủ đề</option>{categories.map(label => <option key={label}>{label}</option>)}</select></label><label>Trạng thái<select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="all">Tất cả</option>{Object.entries(newsLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
    <div className={w.tableWrap}><table className={`${w.table} ${s.table}`}><thead><tr>{['Tiêu đề', 'Chủ đề', 'Cập nhật', 'Trạng thái', 'Thao tác'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{filtered.slice((page - 1) * 8, page * 8).map(post => <tr key={post.id}><td>{post.title}</td><td>{post.category}</td><td>{vietnamDate(post.updatedAt)}</td><td><span className={w.badge}>{newsLabels[post.status]}</span></td><td><Link href={`/admin/tin-tuc/?id=${post.id}`}>Chỉnh sửa ↗</Link></td></tr>)}</tbody></table>{!filtered.length && <p className={w.empty}>Không có thông báo phù hợp.</p>}</div><Pagination page={page} setPage={setPage} total={filtered.length} /></>;
}
