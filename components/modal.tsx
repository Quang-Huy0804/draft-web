'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ children, close, className = '', label }: { children: React.ReactNode; close: () => void; className?: string; label: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, []);
  return <dialog ref={ref} className={`modal ${className}`} aria-label={label} onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <button className="modal-close icon-button" aria-label="Đóng" onClick={close}><X size={21} /></button>{children}
  </dialog>;
}
