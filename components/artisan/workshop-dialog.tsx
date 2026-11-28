'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import s from './workshop.module.css';
export default function WorkshopDialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const previous = document.activeElement; const overflow = document.body.style.overflow; ref.current?.showModal(); document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = overflow; if (previous instanceof HTMLElement && previous.isConnected) previous.focus(); }; }, []);
  return <dialog ref={ref} aria-label={title} className={`${s.shell} ${s.dialog}`} onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(); } }}><button className={s.close} aria-label="Đóng" onClick={close}><X size={20} /></button><h2>{title}</h2>{children}</dialog>;
}
