'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { List, MoreHorizontal, Pencil, Plus, QrCode, ScrollText } from 'lucide-react';
import { formatPrice } from '@/lib/products';
import { normalizeVietnamese, matchesSearch } from '@/lib/search';
import { localDate, readImage, stock, vietnamDate, type WorkshopProduct, type Lot } from '@/lib/artisan/data';
import { publicUrl } from '@/lib/artisan/operations';
import { useWorkshop } from './workshop-provider';
import ImagePicker from './image-picker';
import WorkshopDialog from './workshop-dialog';
import WorkshopProductJournal from './workshop-product-journal';
import s from './workshop.module.css';

type Editor = { kind: 'product'; product?: WorkshopProduct } | { kind: 'lot' } | { kind: 'actions'; product: WorkshopProduct } | { kind: 'adjust'; lot: Lot } | { kind: 'delete'; product: WorkshopProduct } | { kind: 'qr'; lot: Lot };
export default function WorkshopProducts() {
  const { catalog, profile, update, notify } = useWorkshop();
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState('');
  const searchParams = useSearchParams();
  const incomingQuery = searchParams.get('q');
  const incomingTab = searchParams.get('tab'); const createKind = searchParams.get('tao');
  useEffect(() => { if(incomingTab === 'nhat-ky') setTab(3); if(incomingTab === 'lo' || createKind === 'lo') setTab(1); if(createKind === 'lo') open({kind:'lot'}); else if(createKind === 'san-pham') open({kind:'product'}); }, [incomingTab, createKind]);
  useEffect(() => { if (incomingQuery !== null) { setQuery(incomingQuery); setTab(0); } }, [incomingQuery]);
  const [visibility, setVisibility] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [editor, setEditor] = useState<Editor | null>(null);
  const [error, setError] = useState('');
  const [extraImages, setExtraImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState<{ image: string; url: string } | null>(null);
  function open(next: Editor) { setError(''); setQr(null); setExtraImages(next.kind === 'product' ? next.product?.images ?? (next.product ? [next.product.image] : []) : []); setEditor(next); }
  function close() { if (!busy) setEditor(null); }
  const filtered = catalog.products.filter(p => matchesSearch(query, p.name, p.code) && (visibility === 'all' || p.visible === (visibility === 'visible')) && (availability === 'all' || (stock(catalog, p.id) > 0) === (availability === 'in')));
  const lots = catalog.lots.filter(l => matchesSearch(query, l.code, catalog.products.find(p => p.id === l.productId)?.name));
  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (editor?.kind !== 'product') return;
    const data = new FormData(event.currentTarget); const name = String(data.get('name')).trim(); const code = String(data.get('code')).trim(); const description = String(data.get('description')).trim(); const price = Number(data.get('price'));
    if (!name || !code || !description || !Number.isSafeInteger(price) || price < 1) { setError('Nhập đầy đủ thông tin và giá bán là số nguyên dương.'); return; }
    if (catalog.products.some(p => p.id !== editor.product?.id && normalizeVietnamese(p.code) === normalizeVietnamese(code))) { setError('Mã sản phẩm đã tồn tại.'); return; }
    setBusy(true); setError('');
    try {
      const file = data.get('image') as File; const image = file?.size ? await readImage(file) : extraImages[0] ?? editor.product?.image;
      if (!image) throw new Error('Vui lòng chọn ảnh sản phẩm.');
      const product: WorkshopProduct = { ...(editor.product ?? { id: crypto.randomUUID(), visible: true, orderIds: [] }), name, code, price, unit: editor.product?.unit ?? '', description, image, images: Array.from(new Set([image, ...extraImages])) };
      if (update(next => { const index = next.products.findIndex(p => p.id === product.id); if (index >= 0) next.products[index] = product; else next.products.push(product); }, editor.product ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm', `${name} — ${code}`)) setEditor(null);
    } catch (e) { setError(e instanceof Error ? e.message : 'Không đọc được ảnh.'); } finally { setBusy(false); }
  }
  function saveLot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget); const code = String(data.get('code')).trim(); const quantity = Number(data.get('quantity')); const productId = String(data.get('productId'));
    if (!code || catalog.lots.some(l => normalizeVietnamese(l.code) === normalizeVietnamese(code))) { setError('Mã lô trống hoặc đã tồn tại.'); return; }
    if (!Number.isSafeInteger(quantity) || quantity < 1 || !catalog.products.some(p => p.id === productId)) { setError('Chọn sản phẩm và số lượng nguyên dương.'); return; }
    if (update(next => next.lots.push({ id: crypto.randomUUID(), productId, code, date: String(data.get('date')), quantity, qrActive: false, history: [{ delta: quantity, reason: 'Nhập lô', at: new Date().toISOString() }] }), 'Tạo lô hàng', code, `Nhập ${quantity}`)) close();
  }
  function adjust(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (editor?.kind !== 'adjust') return;
    const data = new FormData(event.currentTarget); const delta = Number(data.get('delta')); const reason = String(data.get('reason')).trim(); const current = catalog.lots.find(l => l.id === editor.lot.id);
    if (!current || !Number.isSafeInteger(delta) || !delta || !Number.isSafeInteger(current.quantity + delta) || current.quantity + delta < 0 || !reason) { setError('Nhập số nguyên khác 0, lý do và bảo đảm tồn kho không âm.'); return; }
    if (update(next => { const lot = next.lots.find(l => l.id === current.id)!; lot.quantity += delta; lot.history.push({ delta, reason, at: new Date().toISOString() }); }, 'Điều chỉnh tồn kho', current.code, `${current.quantity} → ${current.quantity + delta}; ${reason}`)) close();
  }
  async function showQR(lot: Lot) {
    open({ kind: 'qr', lot });
    try {
      const product = catalog.products.find(p => p.id === lot.productId)!;
      const url = new URL(lot.qrUrl || publicUrl('/truy-xuat/?lo=' + encodeURIComponent(lot.id)));
      if (!lot.qrUrl && !update(next => { const target = next.lots.find(l => l.id === lot.id)!; target.qrUrl = url.href; target.qrActive = true; }, 'Phát hành QR', lot.code)) return;
      const { default: qrcode } = await import('@/lib/artisan/qrcode'); const code = qrcode(0, 'M'); code.addData(url.href); code.make();
      setQr({ image: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(code.createSvgTag(5, 20))}`, url: url.href });
    } catch { setError('Không tạo được QR. Hãy thử rút ngắn tên sản phẩm hoặc xưởng.'); }
  }
  function activateQR(lot: Lot) { return update(next => { next.lots.find(l => l.id === lot.id)!.qrActive = true; }, 'Kích hoạt QR', lot.code); }
  function deleteProduct(product: WorkshopProduct) {
    if (product.orderIds?.length || product.hasTransactions || catalog.orders?.some(o => o.productId === product.id || o.items?.some(i => i.productId === product.id)) || catalog.lots.some(l => l.productId === product.id && l.qrActive)) { setError('Sản phẩm đã gắn với giao dịch hoặc QR đang sử dụng. Hãy ẩn để giữ lịch sử.'); return; }
    const id = crypto.randomUUID();
    if (update(next => { next.deletedProducts.push({ id, at: new Date().toISOString(), product, lots: next.lots.filter(l => l.productId === product.id) }); next.products = next.products.filter(p => p.id !== product.id); next.lots = next.lots.filter(l => l.productId !== product.id); }, 'Xóa sản phẩm', product.name, 'Có thể khôi phục từ nhật ký.', id)) close();
  }
  function restore(id: string) {
    const entry = catalog.deletedProducts.find(d => d.id === id); if (!entry) return;
    if (catalog.products.some(p => p.id === entry.product.id || normalizeVietnamese(p.code) === normalizeVietnamese(entry.product.code)) || entry.lots.some(l => catalog.lots.some(current => current.id === l.id || normalizeVietnamese(current.code) === normalizeVietnamese(l.code)))) { notify('Không thể khôi phục vì mã sản phẩm hoặc mã lô đã được dùng.'); return; }
    update(next => { const image = entry.product.image.replace(/^images\//, '/media/artisan/'); next.products.push({ ...entry.product, image }); next.lots.push(...entry.lots); next.deletedProducts = next.deletedProducts.filter(d => d.id !== id); }, 'Khôi phục sản phẩm', entry.product.name);
  }
  return <><div className={s.heading}><div><span className={s.eyebrow}>TỪ ĐẤT ĐẾN TÁC PHẨM</span><h1>Sản phẩm của xưởng</h1></div><div className={s.actions}><Link href="/xuong/cua-hang/" className={s.secondary}>Xem trước cửa hàng ↗</Link>{(tab === 0 || tab === 1) && <button className={s.button} disabled={tab === 1 && !catalog.products.length} onClick={() => open(tab === 0 ? { kind: 'product' } : { kind: 'lot' })}><Plus size={17} />{tab === 0 ? 'Thêm sản phẩm' : 'Tạo lô hàng'}</button>}</div></div>
    <div className={s.tabs}>{[{ label: 'Danh sách sản phẩm', i: 0 }, { label: 'Nhật ký sản xuất', i: 3 }, { label: 'Lô hàng & nhật ký', i: 1 }].map(({ label, i }) => <button key={label} aria-pressed={tab === i} onClick={() => { setTab(i); setQuery(''); }}>{i === 0 ? <List size={19} /> : i === 1 ? <QrCode size={19} /> : <ScrollText size={19} />}{label}</button>)}</div>
    {(tab === 0 || tab === 1) && <div className={s.filters}><label>Tìm kiếm<input type="search" placeholder="Tên sản phẩm hoặc mã…" value={query} onChange={e => setQuery(e.target.value)} /></label>{tab === 0 && <><label>Hiển thị<select value={visibility} onChange={e => setVisibility(e.target.value)}><option value="all">Tất cả hiển thị</option><option value="visible">Đang hiển thị</option><option value="hidden">Đã ẩn</option></select></label><label>Tồn kho<select value={availability} onChange={e => setAvailability(e.target.value)}><option value="all">Tất cả tồn kho</option><option value="in">Còn hàng</option><option value="out">Hết hàng</option></select></label></>}</div>}
    {tab === 3 && <WorkshopProductJournal />}
    {tab !== 3 && <div className={s.tableWrap}><table className={s.table}><caption className={s.skip}>{['Danh sách sản phẩm', 'Các lô gốm', 'Nhật ký thay đổi'][tab]}</caption><thead><tr>{(tab === 0 ? ['Sản phẩm', 'Giá bán', 'Tồn kho', 'Hiển thị', 'Thao tác'] : tab === 1 ? ['Mã lô', 'Sản phẩm', 'Ngày ra lò', 'Số lượng còn', 'Thao tác'] : ['Thời gian', 'Thao tác', 'Đối tượng', 'Chi tiết', 'Khôi phục']).map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>
      {tab === 0 && filtered.map(p => <tr key={p.id}><td><div className={s.productCell}><img src={p.image} alt="" /><div><strong>{p.name}</strong><small>{p.code}</small></div></div></td><td>{formatPrice(p.price)}</td><td>{stock(catalog, p.id)}</td><td><span className={`${s.badge} ${!p.visible ? s.badgeMuted : ''}`}>{p.visible ? 'Đang hiển thị' : 'Đã ẩn'}</span></td><td><div className={s.rowActions}><button onClick={() => open({ kind: 'product', product: p })} aria-label={`Sửa ${p.name}`}><Pencil size={17} />Sửa</button><button onClick={() => open({ kind: 'actions', product: p })} aria-label={`Thao tác khác với ${p.name}`} aria-haspopup="dialog"><MoreHorizontal size={23} /></button></div></td></tr>)}
      {tab === 1 && lots.map(l => <tr key={l.id}><td>{l.code}{l.qrActive && <small> · QR đang dùng</small>}</td><td>{catalog.products.find(p => p.id === l.productId)?.name}</td><td>{l.date.split('-').reverse().join('/')}</td><td>{l.quantity}</td><td><button onClick={() => open({ kind: 'adjust', lot: l })}>Điều chỉnh</button><Link className={s.secondary} href={`/xuong/san-pham/nhat-ky/?lo=${encodeURIComponent(l.id)}`}>Nhật ký</Link><button onClick={() => showQR(l)}>QR</button></td></tr>)}
      {tab === 2 && [...catalog.logs].reverse().map(log => <tr key={log.id}><td>{vietnamDate(log.at)}</td><td>{log.action}</td><td>{log.target}</td><td style={{ whiteSpace: 'normal', minWidth: 180 }}>{log.details}</td><td>{log.deletedId && (catalog.deletedProducts.some(d => d.id === log.deletedId) ? <button onClick={() => restore(log.deletedId!)}>Khôi phục</button> : 'Đã khôi phục')}</td></tr>)}
      {(tab === 0 ? !filtered.length : tab === 1 ? !lots.length : !catalog.logs.length) && <tr><td className={s.empty} colSpan={5}>{tab === 2 ? 'Chưa có thay đổi. Các thao tác sẽ được ghi lại ở đây.' : 'Không có dữ liệu phù hợp.'}</td></tr>}
    </tbody></table></div>}
    {editor && <WorkshopDialog title={editor.kind === 'actions' ? 'Thao tác — ' + editor.product.name : editor.kind === 'product' ? editor.product ? 'Sửa sản phẩm' : 'Thêm sản phẩm' : editor.kind === 'lot' ? 'Tạo lô hàng' : editor.kind === 'adjust' ? `Điều chỉnh — ${editor.lot.code}` : editor.kind === 'qr' ? `QR truy xuất — ${editor.lot.code}` : 'Xóa sản phẩm'} close={close}>
      {editor.kind === 'actions' && <div className={s.actionMenu}>
        <button className={s.secondary} onClick={() => { if (update(next => { next.products.find(item => item.id === editor.product.id)!.visible = !editor.product.visible; }, editor.product.visible ? 'Ẩn sản phẩm' : 'Hiển thị sản phẩm', editor.product.name)) close(); }}>{editor.product.visible ? 'Ẩn sản phẩm' : 'Hiển thị sản phẩm'}</button>
        <button className={s.danger} onClick={() => open({ kind: 'delete', product: editor.product })}>Xóa sản phẩm</button>
      </div>}
      {editor.kind === 'product' && <form className={s.form} onSubmit={saveProduct}><label>Tên sản phẩm<input name="name" required maxLength={150} defaultValue={editor.product?.name} /></label><label>Mã sản phẩm<input name="code" required maxLength={40} defaultValue={editor.product?.code} /></label><label>Giá bán (đ)<input name="price" type="number" required min={1} step={1} defaultValue={editor.product?.price} /></label><label>Mô tả<textarea name="description" required maxLength={2000} defaultValue={editor.product?.description} rows={3} /></label><label>Ảnh sản phẩm · tối đa 2 MB<input name="image" type="file" accept="image/png,image/jpeg,image/webp" required={!editor.product && !extraImages.length} /></label><ImagePicker busyChange={setBusy} label="Thư viện ảnh sản phẩm" images={extraImages} change={setExtraImages} /><p className={s.muted}>Tồn kho được quản lý tại mục Lô hàng & QR.</p><p className={s.error} role="alert">{error}</p><button className={s.button} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu sản phẩm'}</button></form>}
      {editor.kind === 'lot' && <form className={s.form} onSubmit={saveLot}><label>Sản phẩm<select name="productId" required>{catalog.products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Mã lô<input name="code" required maxLength={60} /></label><label>Ngày ra lò<input name="date" type="date" required defaultValue={localDate()} /></label><label>Số lượng nhập<input name="quantity" type="number" min={1} step={1} required /></label><p className={s.error} role="alert">{error}</p><button className={s.button}>Tạo lô hàng</button></form>}
      {editor.kind === 'adjust' && <><p>Số lượng hiện tại: {catalog.lots.find(l => l.id === editor.lot.id)?.quantity}</p><form className={s.form} onSubmit={adjust}><label>Số lượng tăng (+) hoặc giảm (-)<input name="delta" type="number" required step={1} /></label><label>Lý do<textarea name="reason" required maxLength={500} /></label><p className={s.error} role="alert">{error}</p><button className={s.button}>Cập nhật tồn kho</button></form><details><summary>Lịch sử điều chỉnh</summary>{editor.lot.history.map((h, i) => <p key={i}>{vietnamDate(h.at)} · {h.delta > 0 ? '+' : ''}{h.delta} · {h.reason}</p>)}</details></>}
      {editor.kind === 'delete' && <><p>Xóa {editor.product.name} và các lô chưa sử dụng? Bạn có thể khôi phục từ nhật ký.</p><p className={s.error} role="alert">{error}</p><div className={s.actions}><button className={s.secondary} onClick={close}>Hủy</button><button className={s.danger} onClick={() => deleteProduct(editor.product)}>Xác nhận xóa</button></div></>}
      {editor.kind === 'qr' && <div className={s.qr}><p className={s.error} role="alert">{error}</p>{qr ? <><img src={qr.image} alt={`Mã QR của lô ${editor.lot.code}`} /><div className={s.actions}><a className={s.button} href={qr.image} download={`${editor.lot.code}.svg`} onClick={e => { if (!activateQR(editor.lot)) e.preventDefault(); }}>Tải QR (SVG)</a><a className={s.secondary} href={qr.url} target="_blank" rel="noopener noreferrer">Mở tra cứu</a><button className={s.secondary} onClick={() => { if (activateQR(editor.lot)) window.print(); }}>In tem</button></div><p className={s.muted}>QR chứa thông tin minh họa tại thời điểm tạo, chưa xác thực bởi máy chủ. Để quét từ điện thoại, dùng địa chỉ hosting hoặc IP mạng nội bộ thay cho localhost.</p></> : !error && <p>Đang tạo QR…</p>}</div>}
    </WorkshopDialog>}
  </>;
}
