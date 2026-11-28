'use client';
import { useState, type FormEvent } from 'react';
import { Pencil } from 'lucide-react';
import { defaultWorkshop } from '@/lib/artisan/operations';
import { useWorkshop } from './workshop-provider';
import ImagePicker from './image-picker';
import WorkshopDialog from './workshop-dialog';
import { optimizeImage } from '@/lib/artisan/data';
import s from './workshop.module.css';

const sections = {
  general: 'Thông tin chung',
  story: 'Lịch sử gia đình và câu chuyện nghề',
  photos: 'Hình ảnh xưởng sản xuất',
  certificates: 'Chứng nhận chất lượng',
};
type Section = keyof typeof sections;
const fields = [['name', 'Tên xưởng'], ['representative', 'Người đại diện'], ['address', 'Địa chỉ xưởng'], ['contact', 'Liên hệ kinh doanh']] as const;

export default function WorkshopBusiness() {
  const { catalog, update, ready } = useWorkshop();
  const workshop = catalog.workshop ?? defaultWorkshop;
  const [draft, setDraft] = useState(() => structuredClone(workshop));
  const [editing, setEditing] = useState<Section | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function open(section: Section) {
    setDraft(structuredClone(workshop)); setError(''); setEditing(section);
  }
  function close() { if (!busy) setEditing(null); }
  async function save(event: FormEvent) {
    event.preventDefault(); if (busy || !editing) return;
    setError('');
    if (editing === 'general' && ![draft.name, draft.representative, draft.address].every(v => v.trim())) {
      setError('Điền đủ tên xưởng, người đại diện và địa chỉ.'); return;
    }
    if (editing === 'story' && !draft.story.trim()) { setError('Nhập câu chuyện của xưởng.'); return; }
    if (editing === 'certificates' && draft.certificates.some(c => !c.name.trim() || !c.image)) {
      setError('Mỗi chứng nhận cần tên và ảnh minh chứng.'); return;
    }
    setBusy(true);
    try {
    // Optimize older, uncompressed attachments too, so retrying an old draft can save.
    const prepared = structuredClone(draft);
    if (editing === 'photos') {
      prepared.photos = [];
      for (const src of draft.photos) prepared.photos.push(src.startsWith('data:') ? await optimizeImage(src) : src);
      prepared.cover = prepared.photos[draft.photos.indexOf(draft.cover)] ?? prepared.photos[0] ?? '';
    }
    if (editing === 'certificates') {
      for (const cert of prepared.certificates) if (cert.image.startsWith('data:')) cert.image = await optimizeImage(cert.image);
    }
    const ok = update(next => {
      const current = next.workshop ?? defaultWorkshop;
      // Only update the section being edited, preserving other saved sections.
      const changes = editing === 'general'
        ? { name: draft.name.trim(), representative: draft.representative.trim(), address: draft.address.trim(), contact: draft.contact.trim() }
        : editing === 'story' ? { history: draft.history, story: draft.story }
        : editing === 'photos' ? { photos: prepared.photos, cover: prepared.cover }
        : { certificates: prepared.certificates };
      next.workshop = { ...current, ...changes };
    }, 'Lưu hồ sơ xưởng', workshop.name);
    if (ok) setEditing(null);
    else setError('Chưa lưu được: bộ nhớ trình duyệt có thể đã đầy hoặc bị chặn. Nội dung đã nhập vẫn được giữ lại.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Không xử lý được ảnh.'); }
    finally { setBusy(false); }
  }
  return <div className={s.businessPage}>
    <div className={s.businessHeading}><h1>Hồ sơ xưởng</h1></div>
    <div className={s.businessForm}>
      {(Object.keys(sections) as Section[]).map(section => <section key={section} className={s.panel}>
        <div className={`${s.businessSectionHeading} ${s.businessViewHeading}`}><h2>{sections[section]}</h2><button type="button" className={s.secondary} disabled={!ready} onClick={() => open(section)} aria-label={`Chỉnh sửa ${sections[section].toLowerCase()}`}><Pencil size={15} /> Chỉnh sửa</button></div>
        {section === 'general' && <dl className={s.businessDetails}>{fields.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{workshop[key] || 'Chưa cập nhật'}</dd></div>)}</dl>}
        {section === 'story' && <div className={s.businessStory}><h3>Lịch sử gia đình</h3><p>{workshop.history || 'Chưa cập nhật'}</p><h3>Câu chuyện nghề</h3><p>{workshop.story || 'Chưa cập nhật'}</p></div>}
        {section === 'photos' && <div className={s.businessImages}>{workshop.photos.length ? workshop.photos.map((src, i) => <figure key={i}><img src={src} alt={`Xưởng sản xuất ${i + 1}`} />{src === workshop.cover && <figcaption>Ảnh bìa</figcaption>}</figure>) : <p>Chưa có hình ảnh xưởng.</p>}</div>}
        {section === 'certificates' && <div className={s.businessImages}>{workshop.certificates.length ? workshop.certificates.map(cert => <figure key={cert.id}><img src={cert.image} alt={cert.name} /><figcaption>{cert.name}</figcaption></figure>) : <p>Chưa có chứng nhận.</p>}</div>}
      </section>)}
    </div>
    {editing && <WorkshopDialog title={`Chỉnh sửa ${sections[editing].toLowerCase()}`} close={close}>
      <form onSubmit={save} className={`${s.form} ${s.businessEditor}`}>
        <fieldset disabled={busy} className={s.businessFieldset}>
          {editing === 'general' && fields.map(([key, label]) => <label key={key}>{label}<input required={key !== 'contact'} maxLength={180} value={draft[key]} onChange={e => setDraft({ ...draft, [key]: e.target.value })} /></label>)}
          {editing === 'story' && <><label>Lịch sử gia đình<textarea rows={5} maxLength={5000} value={draft.history} onChange={e => setDraft({ ...draft, history: e.target.value })} /></label><label>Câu chuyện nghề<textarea required rows={6} maxLength={10000} value={draft.story} onChange={e => setDraft({ ...draft, story: e.target.value })} /></label></>}
          {editing === 'photos' && <><ImagePicker busyChange={setBusy} label="Ảnh xưởng" images={draft.photos} change={photos => setDraft({ ...draft, photos })} /><label>Ảnh bìa<select value={draft.photos.includes(draft.cover) ? draft.cover : draft.photos[0] ?? ''} onChange={e => setDraft({ ...draft, cover: e.target.value })}>{!draft.photos.length && <option value="">Chưa có ảnh</option>}{draft.photos.map((src, i) => <option key={i} value={src}>Ảnh {i + 1}</option>)}</select></label></>}
          {editing === 'certificates' && <>{draft.certificates.map((cert, i) => <div className={s.panel} key={cert.id}><label>Tên chứng nhận<input required maxLength={180} value={cert.name} onChange={e => setDraft({ ...draft, certificates: draft.certificates.map((c, j) => j === i ? { ...c, name: e.target.value } : c) })} /></label><ImagePicker busyChange={setBusy} images={cert.image ? [cert.image] : []} change={photos => setDraft({ ...draft, certificates: draft.certificates.map((c, j) => j === i ? { ...c, image: photos.at(-1) ?? '' } : c) })} /><button type="button" className={s.danger} onClick={() => setDraft({ ...draft, certificates: draft.certificates.filter((_, j) => j !== i) })}>Xóa chứng nhận</button></div>)}<button className={s.secondary} type="button" onClick={() => setDraft({ ...draft, certificates: [...draft.certificates, { id: crypto.randomUUID(), name: '', image: '' }] })}>Thêm chứng nhận</button></>}
        </fieldset>
        <p role="alert" className={s.error}>{error}</p>
        <div className={s.businessEditorActions}><button type="button" className={s.secondary} disabled={busy} onClick={close}>Hủy</button><button type="submit" className={s.button} disabled={busy}>{busy ? 'Đang xử lý…' : 'Lưu thay đổi'}</button></div>
      </form>
    </WorkshopDialog>}
  </div>;
}
