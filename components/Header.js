'use client';
import { useEffect, useState } from 'react';
import { NAV, WA } from '@/lib/data'; import { goTo } from '@/lib/bus';
export default function Header() {
  const [open, setOpen] = useState(false), [hide, setHide] = useState(false), [cur, setCur] = useState('');
  useEffect(() => {
    const f = () => {
      const b = document.getElementById('book'); if (b) setHide(b.getBoundingClientRect().top < 50);
      let c = ''; for (const [id] of NAV) { const r = document.getElementById(id)?.getBoundingClientRect(); if (r && r.top < innerHeight * 0.45 && r.bottom > innerHeight * 0.3) c = id; } setCur(c);
    };
    f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f);
    const click = (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); setOpen(false); document.documentElement.classList.remove('lock'); window.__lenis?.start(); goTo(a.getAttribute('href').slice(1)); };
    document.addEventListener('click', click);
    return () => { removeEventListener('scroll', f); removeEventListener('resize', f); document.removeEventListener('click', click); };
  }, []);
  const toggle = () => { const n = !open; setOpen(n); document.documentElement.classList.toggle('lock', n); n ? window.__lenis?.stop() : window.__lenis?.start(); };
  return (<>
    <header className={`head${hide ? ' gone' : ''}${open ? ' open' : ''}`} inert={hide || undefined}>
      <a href="#top" className="logo"><img src="/img/logo-light.webp" alt="MaxOne Ubud Bali, back to top" width="520" height="101" /></a>
      <button className="burger" aria-expanded={open} aria-controls="menu" onClick={toggle}>{open ? 'Close' : 'Menu'}</button>
      <nav id="menu" aria-label="Main">{NAV.map(([id, n]) => <a key={id} href={`#${id}`} aria-current={cur === id ? 'true' : undefined}>{n}</a>)}<a href="#book" className="btn lime">Book</a></nav>
    </header>
    <a className={`wa${hide ? ' gone' : ''}`} href={`https://wa.me/${WA}`} target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinejoin="round"><path d="M3.500 20.500l1.300-4.400A8.700 8.700 0 1 1 8 19.300z" /><path d="M9 7.800c-1 .9-.6 2.700 1.200 4.600s3.900 2.700 5 1.600l.5-.8-2-1.200-1 .8c-.9-.3-1.700-1.100-2.100-2l.8-1-1-2.100z" fill="#fff" stroke="none" /></svg></a>
  </>);
}
