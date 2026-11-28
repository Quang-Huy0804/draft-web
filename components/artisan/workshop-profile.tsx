'use client';
import { useState, type FormEvent } from 'react';
import { Camera, Copy, Pencil, Upload } from 'lucide-react';
import { localDate, readImage } from '@/lib/artisan/data';
import { useWorkshop } from './workshop-provider';
import WorkshopDialog from './workshop-dialog';
import { WorkshopApplication } from '@/components/community/workshop-community';
import Link from 'next/link';
import s from './workshop.module.css';
const personalLabels = ['Họ và tên', 'Giới tính', 'Ngày sinh', 'Địa chỉ', 'Số CCCD'];
const businessLabels = ['Tên kinh doanh', 'Địa chỉ xưởng', 'Số điện thoại'];
export default function WorkshopProfile() {
  const { profile, saveProfile, notify } = useWorkshop();
  const [editor, setEditor] = useState<'personal' | 'business' | 'avatar' | null>(null);
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function upload(files: FileList | null, field: 'avatar' | 'licenses') {
    if (!files?.length) return; setBusy(true); setError('');
    try {
      const images = await Promise.all(Array.from(files).map(readImage));
      saveProfile(field === 'avatar' ? { ...profile, avatar: images[0] } : { ...profile, licenses: [...profile.licenses, ...images], submitted: false });
    } catch (e) { setError(e instanceof Error ? e.message : 'Không đọc được ảnh.'); } finally { setBusy(false); }
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (editor !== 'personal' && editor !== 'business') return;
    const data = new FormData(event.currentTarget); const values = profile[editor].map((_, index) => String(data.get(String(index)) ?? '').trim());
    if (!values[0] || !values[3] && editor === 'personal' || !values[1] && editor === 'business') { setError('Vui lòng nhập đầy đủ tên và địa chỉ.'); return; }
    if (saveProfile({ ...profile, [editor]: values, submitted: editor === 'business' ? false : profile.submitted })) setEditor(null);
  }
  async function copy() { const url = new URL('/xuong/cua-hang/', window.location.origin).href; try { await navigator.clipboard.writeText(url); notify('Đã sao chép liên kết xem trước cửa hàng. Dữ liệu chỉ hiển thị trên thiết bị này.'); } catch { notify(`Bạn có thể sao chép liên kết: ${url}`); } }
  function display(value: string, index: number, personal: boolean) { if (personal && index === 4) return value ? `•••• •••• ${value.slice(-4)}` : 'Chưa cung cấp'; if (personal && index === 2) return value.split('-').reverse().join('/'); return value || 'Chưa cung cấp'; }
  return <>
    <WorkshopApplication /><p><Link href="/xuong/ho-so-xuong/">Cập nhật hồ sơ xưởng công khai và gửi xác minh ↗</Link></p>
    <h1 className={s.profileTitle}>Hồ sơ cá nhân</h1>
    <section className={s.profileSummary} aria-label="Giới thiệu cá nhân">
      <div className={s.profilePhotoWrap}>
        <button onClick={() => setEditor('avatar')} aria-label="Xem ảnh đại diện"><img className={s.profilePhoto} src={profile.avatar || '/media/artisan/profile-avatar.png'} alt={profile.personal[0]} /></button>
        <label className={s.camera}><Camera size={22} /><input aria-label="Đổi ảnh đại diện" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e => { upload(e.target.files, 'avatar'); e.target.value = ''; }} /></label>
      </div>
      <div className={s.profileIdentity}><h2>{profile.personal[0]}</h2><p>{profile.business[0]} <button aria-label="Sao chép liên kết xem trước cửa hàng" onClick={copy}><Copy size={19} /></button></p></div>
    </section>
    <div className={s.cards}>
      <section className={`${s.panel} ${s.profileCard}`}><div className={s.heading}><h2>Thông tin cá nhân</h2><button className={s.secondary} onClick={() => { setError(''); setEditor('personal'); }}><Pencil size={17} />Chỉnh sửa</button></div><dl className={s.details}>{personalLabels.map((label, i) => <div key={label}><dt>{label}</dt><dd>{display(profile.personal[i] || '', i, true)}</dd></div>)}</dl></section>
      <section className={`${s.panel} ${s.profileCard}`}>
        <div className={s.heading}><h2>Thông tin kinh doanh</h2><button className={s.secondary} onClick={() => { setError(''); setEditor('business'); }}><Pencil size={17} />Chỉnh sửa</button></div>
        <dl className={s.details}>{businessLabels.map((label, i) => <div key={label}><dt>{label}</dt><dd>{display(profile.business[i] || '', i, false)}</dd></div>)}<div><dt>Giấy phép kinh doanh</dt><dd><span className={`${s.badge} ${!profile.submitted ? s.badgeMuted : ''}`}>{profile.submitted ? 'Chờ duyệt · demo' : 'Chưa gửi duyệt'}</span></dd></div></dl>
        <div className={s.uploadArea}>
          <div className={s.gallery}>{profile.licenses.map((image, i) => <div key={i}><a href={image} target="_blank" rel="noopener noreferrer"><img src={image} alt={`Giấy phép ${i + 1}`} /></a><button className={s.secondary} disabled={busy} onClick={() => saveProfile({ ...profile, licenses: profile.licenses.filter((_, index) => index !== i), submitted: false })} aria-label={`Xóa giấy phép ${i + 1}`}>Xóa</button></div>)}</div>
          <Upload size={38} aria-hidden="true" />
          <label className={s.button}>Tải ảnh lên<input aria-label="Tải giấy phép" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={e => { upload(e.target.files, 'licenses'); e.target.value = ''; }} /></label><small>JPG, PNG, WebP · tối đa 2 MB / ảnh</small>
        </div>
        <div className={s.actions} style={{ justifyContent: 'flex-end' }}><button className={s.button} disabled={busy || !profile.licenses.length || profile.submitted} onClick={() => { if (saveProfile({ ...profile, submitted: true })) notify('Đã lưu giấy phép trên thiết bị. Dùng phần Xác minh hộ nghề phía trên để gửi hồ sơ tới Ban quản lý demo.'); }}>{busy ? 'Đang xử lý ảnh…' : profile.submitted ? 'Đã ghi nhận yêu cầu' : 'Gửi duyệt thử nghiệm'}</button></div>
        <p className={s.error} role="alert">{error}</p>
      </section>
    </div>
    {editor && <WorkshopDialog title={editor === 'avatar' ? 'Ảnh đại diện' : editor === 'personal' ? 'Chỉnh sửa thông tin cá nhân' : 'Chỉnh sửa thông tin kinh doanh'} close={() => setEditor(null)}>{editor === 'avatar' ? <img style={{ width: '100%', borderRadius: 10 }} src={profile.avatar || '/media/artisan/profile-avatar.png'} alt={profile.personal[0]} /> : <form className={s.form} onSubmit={save}>{(editor === 'personal' ? personalLabels : businessLabels).map((label, i) => <label key={label}>{label}{editor === 'personal' && i === 1 ? <select name={String(i)} defaultValue={profile.personal[i]}><option>Nam</option><option>Nữ</option><option>Khác</option></select> : <input name={String(i)} defaultValue={profile[editor][i]} required={i === 0 || editor === 'personal' && i === 3 || editor === 'business' && i === 1} type={editor === 'personal' && i === 2 ? 'date' : editor === 'business' && i === 2 ? 'tel' : 'text'} max={editor === 'personal' && i === 2 ? localDate() : undefined} maxLength={editor === 'personal' && i === 4 ? 12 : 160} pattern={editor === 'personal' && i === 4 ? '[0-9]{12}' : editor === 'business' && i === 2 ? '[+0-9 ()-]{9,20}' : undefined} title={editor === 'personal' && i === 4 ? 'CCCD gồm 12 chữ số' : undefined} />}</label>)}<p className={s.error} role="alert">{error}</p><button className={s.button}>Lưu thay đổi</button></form>}</WorkshopDialog>}
  </>;
}
