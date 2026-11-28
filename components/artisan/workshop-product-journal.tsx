'use client';
import { useState, type FormEvent } from 'react';
import { Pencil } from 'lucide-react';
import { localDate } from '@/lib/artisan/data';
import type { ProductionStep } from '@/lib/artisan/operations';
import { useWorkshop } from './workshop-provider';
import WorkshopDialog from './workshop-dialog';
import ImagePicker from './image-picker';
import s from './workshop.module.css';

const stages = ['Nhào đất', 'Vuốt tạo hình', 'Nung', 'Thành phẩm'];
const stageImages: Record<string, string> = {
  'Nhào đất': '/media/quy-trinh-chuan-bi-dat.webp',
  'Vuốt tạo hình': '/media/nghe-nhan-ban-xoay.jpg',
  'Nung': '/media/nghe-nhan-lo-nung.jpg',
  'Thành phẩm': '/media/nghe-nhan-men-lam.jpg',
};
export default function WorkshopProductJournal() {
  const { catalog, update, notice } = useWorkshop();
  const [selected, setSelected] = useState(catalog.products[0]?.id ?? '');
  const product = catalog.products.find(p => p.id === selected);
  const [editor, setEditor] = useState<{ stage: string; step?: ProductionStep } | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [error, setError] = useState('');
  function open(stage: string, step?: ProductionStep) { setImages(step?.images ?? []); setError(''); setSaveFailed(false); setEditor({ stage, step }); }
  function close() { if (!busy) setEditor(null); }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!product || !editor || busy) return;
    setSaveFailed(false);
    setError('');
    const data = new FormData(event.currentTarget);
    const date = String(data.get('date')); const stage = editor.stage; const description = String(data.get('description')).trim();
    if (!date || date > localDate() || !description) { setError('Chọn ngày không ở tương lai, công đoạn và nhập mô tả.'); return; }
    const entry: ProductionStep = { id: editor.step?.id ?? crypto.randomUUID(), date, stage, description, images };
    const ok = update(next => {
      const target = next.products.find(p => p.id === product.id);
      if (!target) throw new Error('Sản phẩm không còn tồn tại.');
      target.productionJournal ??= [];
      const index = target.productionJournal.findIndex(step => step.id === entry.id);
      if (editor.step && index < 0) throw new Error('Mốc sản xuất không còn tồn tại.');
      if (index >= 0) target.productionJournal[index] = entry; else target.productionJournal.push(entry);
    }, editor.step ? 'Sửa nhật ký sản xuất' : 'Thêm nhật ký sản xuất', product.name);
    if (ok) setEditor(null); else setSaveFailed(true);
  }
  return <>
    <div className={s.journalToolbar}><label>Chọn sản phẩm<select value={selected} onChange={e => setSelected(e.target.value)}><option value="" disabled>Chọn sản phẩm</option>{catalog.products.map(p => <option key={p.id} value={p.id}>{p.name} — {p.code}</option>)}</select></label></div>
    {product ? <div className={s.productionCards}>{[...stages, ...Array.from(new Set((product.productionJournal ?? []).map(step => step.stage).filter(stage => !stages.includes(stage))))].map(stage => {
      const entries = (product.productionJournal ?? []).filter(step => step.stage === stage).sort((a, b) => a.date.localeCompare(b.date));
      const primary = entries[0];
      return <section className={`${s.panel} ${s.productionCard}`} key={stage}>
        <div className={s.productionCardContent}>
          <div className={s.productionCardHeading}><h2>{stage}</h2><button type="button" className={s.secondary} onClick={() => open(stage, primary)}><Pencil size={15} /> Chỉnh sửa</button></div>
          {entries.length ? entries.map((step, index) => <div key={step.id} className={s.productionEntry}>
            <p className={s.productionDate}>Ngày thực hiện: <time dateTime={step.date}>{step.date.split('-').reverse().join('/')}</time></p>
            <p className={s.journalDescription}>{step.description}</p>
            {index > 0 && <button type="button" className={s.secondary} onClick={() => open(stage, step)}>Chỉnh sửa ngày {step.date.split('-').reverse().join('/')}</button>}
            {step.images.length > (index === 0 ? 1 : 0) && <div className={s.productionThumbnails}>{step.images.slice(index === 0 ? 1 : 0).map((src, i) => <img src={src} alt={`${stage} — ảnh ${i + 2}`} key={i} />)}</div>}
          </div>) : <><p className={s.productionDate}>Chưa cập nhật ngày thực hiện</p><p className={s.productionPlaceholder}>Chưa có nội dung nhật ký.</p></>}
        </div>
        <figure className={s.productionVisual}><img src={primary?.images[0] || stageImages[stage] || product.image} alt={primary?.images[0] ? `Ảnh ${stage.toLowerCase()} của ${product.name}` : `Minh họa ${stage.toLowerCase()}`} />{!primary?.images[0] && <figcaption>Ảnh minh họa</figcaption>}</figure>
      </section>;
    })}</div> : <p className={s.empty}>Chưa có sản phẩm để ghi nhật ký.</p>}
    {editor && product && (
      <WorkshopDialog title={`Chỉnh sửa — ${editor.stage}`} close={close}>
        <form className={s.journalForm} onSubmit={save}>
          <div className={`${s.form} ${s.journalFields}`}>
            <label>Sản phẩm<input value={product.name} readOnly /></label>
            <label>Ngày thực hiện<input type="date" name="date" required max={localDate()} defaultValue={editor.step?.date ?? localDate()} /></label>
            <label>Mô tả<textarea name="description" required maxLength={3000} rows={4} defaultValue={editor.step?.description} /></label>
            <ImagePicker busyChange={setBusy} images={images} change={setImages} />
          </div>
          <div className={s.journalFooter}>
            {(error || saveFailed) && <p className={s.error} role="alert">{error || notice || 'Chưa lưu được mốc sản xuất.'}</p>}
            <div className={s.actions}>
              <button type="button" className={s.secondary} disabled={busy} onClick={close}>Hủy</button>
              <button type="submit" className={s.button} disabled={busy}>{busy ? 'Đang đọc ảnh…' : 'Lưu mốc sản xuất'}</button>
            </div>
          </div>
        </form>
      </WorkshopDialog>
    )}
  </>;
}
