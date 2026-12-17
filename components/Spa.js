'use client';
import { useEffect, useRef, useState } from 'react';
import { SPA } from '@/lib/data'; import { arrows, book, rest } from '@/lib/bus';
export default function Spa() {
  const [act, setAct] = useState(0), tray = useRef(null), a = useRef(0); a.current = act;
  useEffect(() => {
    const t = tray.current; let x0 = null, b0; const put = (f) => (t.style.transform = `translateX(${f * 100}%)`);
    const d = (e) => { x0 = e.clientX; b0 = a.current; t.setPointerCapture(e.pointerId); t.classList.add('drag'); }, u = () => { if (x0 == null) return; x0 = null; t.classList.remove('drag'); put(a.current); };
    const m = (e) => { if (x0 == null) return; const f = Math.min(3, Math.max(0, b0 + (e.clientX - x0) / t.offsetWidth)), i = Math.round(f); put(f); if (i !== a.current) setAct(i); };
    t.addEventListener('pointerdown', d); t.addEventListener('pointermove', m); t.addEventListener('pointerup', u); t.addEventListener('pointercancel', u);
    return () => { t.removeEventListener('pointerdown', d); t.removeEventListener('pointermove', m); t.removeEventListener('pointerup', u); t.removeEventListener('pointercancel', u); };
  }, []);
  useEffect(() => { if (!tray.current.classList.contains('drag')) tray.current.style.transform = `translateX(${act * 100}%)`; }, [act]);
  return (<section id="spa" className="spa"><div className="spa-text"><h2 data-split="words">Slide into something slower</h2><div className="swap">{SPA.map((s, i) => <div key={s.name} role="tabpanel" aria-hidden={i !== act} className={i === act ? 'on' : ''}><h3>{s.name}</h3><p>{s.text}</p><ul className="treat">{s.list.map(([n, t]) => <li key={n}><span>{n}</span><b>{t} min</b></li>)}</ul></div>)}</div><button className="btn" onClick={() => book(`the spa, ${SPA[act].name.toLowerCase()}`)}>Ask for a treatment</button></div>
    <div className="spa-vis"><div className="trio">{[0, 1, 2].map((k) => <div className={`tp t${k}`} key={k}>{SPA.map((s, i) => <img key={i} src={`/img/${s.imgs[k]}.webp`} alt="" className={i === act ? 'on' : ''} loading="lazy" width="900" height="600" />)}</div>)}</div>
      <div className="rail" role="tablist" aria-label="Treatments"><div className="tray" ref={tray} aria-hidden="true"><img src="/img/pop/side-max-warmth.webp" alt="" draggable="false" /></div>{SPA.map((s, i) => <button key={s.name} role="tab" aria-selected={i === act} tabIndex={i === act ? 0 : -1} onClick={() => setAct(i)} onKeyDown={arrows(i, 4, setAct)} {...rest(() => setAct(i))}>{s.name}</button>)}</div></div></section>);
}
