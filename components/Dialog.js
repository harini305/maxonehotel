'use client';
import { useEffect, useRef } from 'react';
export default function Dialog({ open, onClose, title, children }) {
  const r = useRef(null);
  useEffect(() => { const d = r.current; if (open && !d.open) { d.showModal(); window.__lenis?.stop(); } if (!open && d.open) d.close(); }, [open]);
  return (<dialog ref={r} aria-label={title} data-lenis-prevent="" onClose={() => { window.__lenis?.start(); onClose(); }} onClick={(e) => e.target === r.current && r.current.close()}><div className="dlg"><div className="dlg-top"><h3>{title}</h3><button className="btn line" onClick={() => r.current.close()}>Close</button></div>{open && children}</div></dialog>);
}
