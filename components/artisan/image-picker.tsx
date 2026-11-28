'use client';
import { useState } from 'react';
import { readImage } from '@/lib/artisan/data';
import s from './workshop.module.css';
export default function ImagePicker({ images, change, label = 'Ảnh minh chứng', busyChange }: { busyChange?: (busy: boolean) => void; images: string[]; change: (images: string[]) => void; label?: string }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  return <div><label className={s.fileInput}>{label}<input type="file" multiple accept="image/*" disabled={busy} onChange={async e => { const files = Array.from(e.target.files ?? []); e.target.value = ''; setBusy(true); busyChange?.(true); setError(''); try { if (images.length + files.length > 8) throw Error('Tối đa 8 ảnh mỗi mục.'); const result = await Promise.all(files.map(readImage)); change([...images, ...result]); } catch (err) { setError(err instanceof Error ? err.message : 'Không đọc được ảnh'); } finally { setBusy(false); busyChange?.(false); } }} /></label><small>Tối đa 8 ảnh, 25 MB/ảnh · {busy ? 'Đang đọc ảnh…' : 'Ảnh được tự động tối ưu trước khi lưu'}</small><div className={s.gallery}>{images.map((src, i) => <div key={i}><img src={src} alt={`${label} ${i + 1}`} /><button type="button" className={s.secondary} onClick={() => change(images.filter((_, index) => index !== i))}>Xóa ảnh {i + 1}</button></div>)}</div><p role="alert" className={s.error}>{error}</p></div>;
}
