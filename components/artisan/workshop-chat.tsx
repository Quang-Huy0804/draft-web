'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { ImagePlus, Paperclip, Smile } from 'lucide-react';
import { contacts, openChat, readMessages, seedMessages, storeMessage, type ChatMessage } from '@/lib/artisan/chat';
import { matchesSearch } from '@/lib/search';
import { useWorkshop } from './workshop-provider';
import s from './workshop.module.css';
function Attachment({ file }: { file: File }) {
  const [url, setUrl] = useState('');
  useEffect(() => { const next = URL.createObjectURL(file); setUrl(next); return () => URL.revokeObjectURL(next); }, [file]);
  return <a href={url || undefined} download={file.name}>{file.type.startsWith('image/') && url && <img src={url} alt={file.name} />}📎 {file.name}</a>;
}
type Draft = { text: string; files: File[] };
export default function WorkshopChat() {
  const { notify } = useWorkshop(); const [messages, setMessages] = useState(seedMessages);
  const [active, setActive] = useState('mai'); const [category, setCategory] = useState('Khách hàng'); const [query, setQuery] = useState('');
  const [drafts, setDrafts] = useState<Record<string, Draft>>({}); const [busy, setBusy] = useState(false); const [ready, setReady] = useState(false); const [emoji, setEmoji] = useState(false);
  const db = useRef<IDBDatabase | null>(null); const history = useRef<HTMLDivElement>(null); const picker = useRef<HTMLInputElement>(null); const imagePicker = useRef<HTMLInputElement>(null);
  const draft = drafts[active] ?? { text: '', files: [] }; const contact = contacts.find(c => c.id === active)!;
  const searchParams = useSearchParams();
  const incomingContact = searchParams.get('contact');
  useEffect(() => { const selected = contacts.find(item => item.id === incomingContact); if (selected) { setActive(selected.id); setCategory(selected.category); setQuery(''); } }, [incomingContact]);
  useEffect(() => {
    let cancelled = false; let connection: IDBDatabase | null = null;
    openChat().then(async database => { connection = database; if (cancelled) { database.close(); return; } const saved = await readMessages(database); if (cancelled) return; db.current = database; setMessages([...seedMessages, ...saved.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0) || a.time.localeCompare(b.time))]); }).catch(() => { if (!cancelled) notify('Không đọc được lịch sử trò chuyện. Tin nhắn mới chỉ được giữ trong phiên này.'); }).finally(() => { if (!cancelled) setReady(true); });
    return () => { cancelled = true; connection?.close(); db.current = null; };
  }, [notify]);
  useEffect(() => { history.current?.scrollTo({ top: history.current.scrollHeight }); }, [messages, active]);
  function changeDraft(next: Partial<Draft>) { setDrafts(current => ({ ...current, [active]: { ...(current[active] ?? { text: '', files: [] }), ...next } })); }
  async function send(event: FormEvent) {
    event.preventDefault(); if (busy || !ready || !draft.text.trim() && !draft.files.length) return;
    const conversation = active; const snapshot = draft; setBusy(true);
    const createdAt = Math.max(Date.now(), ...messages.map(m => (m.createdAt ?? 0) + 1));
    const message: ChatMessage = { id: crypto.randomUUID(), conversation, text: snapshot.text.trim(), files: snapshot.files, sent: true, createdAt, time: new Date(createdAt).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' }) };
    try { if (db.current) await storeMessage(db.current, message); setMessages(current => [...current, message]); setDrafts(current => ({ ...current, [conversation]: { text: '', files: [] } })); notify(db.current ? 'Đã lưu tin nhắn demo trên thiết bị, chưa gửi đến người nhận.' : 'Tin nhắn demo chỉ được giữ trong phiên này.'); } catch { notify('Chưa lưu được tin nhắn. Nội dung và tệp vẫn được giữ để thử lại.'); } finally { setBusy(false); }
  }
  function addFiles(files: FileList | null) { if (!files) return; const chosen = [...draft.files, ...Array.from(files)]; if (chosen.length > 5 || chosen.some(f => f.size > 5 * 1024 * 1024)) { notify('Mỗi tin nhắn tối đa 5 tệp, mỗi tệp tối đa 5 MB.'); return; } changeDraft({ files: chosen }); }
  return <>
    <div className={s.chat}><aside className={s.contacts}><h1>Trò chuyện</h1><label>Tìm cuộc trò chuyện<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Tên liên hệ…" /></label><div className={s.tabs}>{['Khách hàng', 'Admin', 'Nhóm'].map(group => <button key={group} aria-pressed={category === group} onClick={() => { setCategory(group); setActive(contacts.find(c => c.category === group)!.id); setQuery(''); }}>{group}</button>)}</div><div className={s.contactList}>{contacts.filter(c => query.trim() ? matchesSearch(query, c.name) : c.category === category).map(c => <button key={c.id} aria-pressed={active === c.id} onClick={() => { setActive(c.id); setCategory(c.category); setEmoji(false); }}><span className={s.avatar} aria-hidden="true">{c.name.split(' ').map(word => word[0]).slice(0, 2).join('')}</span><span className={s.contactText}><strong>{c.name}</strong><small>{messages.filter(m => m.conversation === c.id).slice(-1)[0]?.text || 'Tệp đính kèm'}</small></span></button>)}{!contacts.some(c => query.trim() ? matchesSearch(query, c.name) : c.category === category) && <p className={s.empty}>Không tìm thấy cuộc trò chuyện.</p>}</div></aside>
      <section className={s.thread} aria-label={`Cuộc trò chuyện với ${contact.name}`}><div className={s.threadHeading}><span className={s.avatar} aria-hidden="true">{contact.name.split(' ').map(word => word[0]).slice(0, 2).join('')}</span><div><h2>{contact.name}</h2><p>Hộp thư trải nghiệm · chưa gửi trực tuyến</p></div></div><div className={s.messages} ref={history} role="log" aria-live="polite">{messages.filter(m => m.conversation === active).map(m => <article key={m.id} className={`${s.message} ${m.sent ? s.sent : ''}`}><p>{m.text}</p>{m.files.map((file, i) => <Attachment key={i} file={file} />)}<time>{m.time}</time></article>)}</div>
        <div className={s.actions}>{draft.files.map((file, i) => <button key={i} className={s.secondary} disabled={busy} onClick={() => changeDraft({ files: draft.files.filter((_, index) => index !== i) })} aria-label={`Bỏ tệp ${file.name}`}>{file.name} ×</button>)}</div>
        <form className={s.compose} onSubmit={send}><button type="button" aria-label="Đính kèm tệp hoặc ảnh" disabled={busy} onClick={() => picker.current?.click()}><Paperclip size={19} /></button><input ref={picker} type="file" hidden multiple onChange={e => { addFiles(e.target.files); e.target.value = ''; }} /><input aria-label="Nội dung tin nhắn" placeholder="Nhập lời nhắn…" maxLength={5000} value={draft.text} disabled={busy} onChange={e => changeDraft({ text: e.target.value })} /><button type="button" aria-label="Biểu cảm" aria-expanded={emoji} onClick={() => setEmoji(!emoji)}><Smile size={19} /></button><button type="button" aria-label="Gửi ảnh" disabled={busy} onClick={() => imagePicker.current?.click()}><ImagePlus size={21} /></button><input ref={imagePicker} type="file" accept="image/*" hidden multiple onChange={e => { addFiles(e.target.files); e.target.value = ''; }} /><button className={s.button} disabled={busy || !ready || !draft.text.trim() && !draft.files.length} aria-label="Gửi tin nhắn demo">Gửi</button></form>
        {emoji && <div className={s.actions} onKeyDown={e => { if (e.key === 'Escape') setEmoji(false); }}>{['😊', '❤️', '👍', '🙏', '🎉', '🌸', '🤝', '☕'].map(value => <button key={value} disabled={busy} aria-label={`Thêm ${value}`} onClick={() => { changeDraft({ text: draft.text + value }); setEmoji(false); }}>{value}</button>)}</div>}
      </section></div></>;
}
