'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowDown, ArrowRight, Check, FileText } from 'lucide-react';
import type { Product } from '@/lib/products';
import Modal from './modal';

export default function QuoteDialog({ product = null, close }: { product?: Product | null; close: () => void }) {
  const [created, setCreated] = useState(false);
  function createQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = `YÊU CẦU BÁO GIÁ — vCraft\n\nTác phẩm: ${product?.name || 'Tư vấn tác phẩm gốm Bát Tràng'}\nHọ tên: ${data.get('name')}\nĐiện thoại: ${data.get('phone')}\nEmail: ${data.get('email') || 'Chưa cung cấp'}\nSố lượng: ${data.get('quantity')}\nGhi chú: ${data.get('message') || 'Không'}\n`;
    const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vcraft-yeu-cau-bao-gia.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setCreated(true);
  }
  return <Modal close={close} label="Yêu cầu báo giá" className="quote-modal">
    {created ? <div className="quote-success"><div><Check size={30} /></div><span className="eyebrow">BƯỚC ĐẦU CỦA MỘT KẾT NỐI</span><h2>Yêu cầu đã sẵn sàng</h2><p>Tệp yêu cầu báo giá đã được tải xuống. Bạn có thể gửi tệp này cho xưởng để nhận tư vấn. Thông tin chưa được gửi trực tuyến.</p><button className="apply-button" onClick={close}>Tiếp tục khám phá<ArrowRight size={17} /></button></div> : <>
      <span className="eyebrow">KẾT NỐI VỚI NGƯỜI LÀM GỐM</span><h2>Yêu cầu báo giá</h2><p className="quote-intro">{product ? product.name : 'Một món gốm vừa ý, một câu chuyện của riêng bạn.'}</p>
      <p><Link className="home-text-link" href={`/yeu-cau-mua-si/?mat-hang=${encodeURIComponent(product?.name || "")}`}>Tạo yêu cầu mua sỉ trong luồng demo chung ↗</Link></p><form onSubmit={createQuote}>
        <label>Họ và tên <span>*</span><input name="name" autoComplete="name" placeholder="Tên của bạn" required maxLength={100} /></label>
        <div className="form-row"><label>Số điện thoại <span>*</span><input name="phone" type="tel" autoComplete="tel" placeholder="Số điện thoại liên hệ" required pattern="\+?[0-9 ]{8,20}" title="Nhập số điện thoại từ 8 đến 20 ký tự" /></label><label>Số lượng<input name="quantity" type="number" min={1} max={10000} defaultValue={1} required /></label></div>
        <label>Email<input name="email" type="email" autoComplete="email" placeholder="email@cuaban.vn" /></label>
        <label>Lời nhắn<textarea name="message" placeholder="Kích thước, màu men hoặc yêu cầu riêng của bạn…" rows={3} maxLength={2000} /></label>
        <p className="form-note">Tạo tệp yêu cầu để gửi cho xưởng. Thông tin của bạn chỉ được dùng để tạo tệp trên thiết bị.</p>
        <button className="apply-button" type="submit"><FileText size={18} />Tạo yêu cầu báo giá<ArrowDown size={17} /></button>
      </form>
    </>}
  </Modal>;
}
