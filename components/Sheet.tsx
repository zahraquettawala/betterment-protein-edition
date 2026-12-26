'use client';

import { useEffect, useRef } from 'react';

export default function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between px-5 pt-4 pb-3" style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
        <h2 className="serif text-2xl">{title}</h2>
        <button className="btn-text px-2" onClick={() => ref.current?.close()}>Done</button>
      </div>
      <div className="px-5 pt-4" style={{ paddingBottom: 'calc(24px + env(safe-area-inset-bottom))' }}>{children}</div>
    </dialog>
  );
}
