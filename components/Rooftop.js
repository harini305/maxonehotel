'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap'; import { ROOF } from '@/lib/data'; import { arrows, book, calm, rest } from '@/lib/bus';
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), H = (t) => 46 - Math.sin(t * Math.PI) * 34;
const ALT = ['Two guests in the rooftop infinity pool with a floating breakfast', 'MaxBistro tables under woven lamps', 'Sunset behind the lanterns at Madmonkey', 'Guests at the rooftop bar at night'];
// The sun travels over the open side of the photo: the left half on desktop, the full width on phones.
const arc = (w) => 'M' + Array.from({ length: 41 }, (_, k) => `${(w[0] + (k / 40) * w[1]) * 100} ${H(0.1 + k / 50).toFixed(2)}`).join('L');
export default function Rooftop() {
  const root = useRef(null), sun = useRef(null), s = useRef({ p: 0, w: [0.07, 0.36] }), [act, setAct] = useState(0), [all, setAll] = useState(false), [path, setPath] = useState(() => arc([0.07, 0.36]));
  const draw = () => {
    const p = s.current.p, t = 0.1 + (p / 3) * 0.8, b = sun.current; root.current.querySelectorAll('.roof-photo').forEach((e, i) => { e.style.opacity = i === 0 ? 1 : cl(p - i + 1, 0, 1); });
    b.style.left = (s.current.w[0] + (p / 3) * s.current.w[1]) * 100 + '%'; b.style.top = H(t) + '%'; b.style.setProperty('--n', cl((p - 1.2) / 1.8, 0, 1)); setAct(Math.round(p));
  };
  const pick = (i) => { gsap.killTweensOf(s.current); if (calm()) { s.current.p = i; draw(); } else gsap.to(s.current, { p: i, duration: 1.1, ease: 'sine.inOut', onUpdate: draw }); };
  useEffect(() => {
    const b = sun.current, fit = () => { s.current.w = innerWidth < 900 ? [0.15, 0.7] : [0.07, 0.36]; setPath(arc(s.current.w)); draw(); }; let go = false; fit(); addEventListener('resize', fit);
    const d = (e) => { go = true; gsap.killTweensOf(s.current); b.setPointerCapture(e.pointerId); }, u = () => { if (go) { go = false; pick(Math.round(s.current.p)); } };
    const m = (e) => { if (!go) return; const r = root.current.getBoundingClientRect(); s.current.p = cl(((e.clientX - r.left) / r.width - s.current.w[0]) / s.current.w[1], 0, 1) * 3; draw(); };
    b.addEventListener('pointerdown', d); b.addEventListener('pointermove', m); b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u);
    return () => { removeEventListener('resize', fit); b.removeEventListener('pointerdown', d); b.removeEventListener('pointermove', m); b.removeEventListener('pointerup', u); b.removeEventListener('pointercancel', u); };
  }, []);
  const key = (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); pick(cl(act + d, 0, 3)); } };
  return (<section id="rooftop" className="roof" ref={root} onPointerEnter={() => setAll(true)} onFocus={() => setAll(true)}><div className="roof-in"><div className="roof-bg">{ROOF.map((r, i) => <img key={r.img} className="roof-photo" {...(all || !i ? { src: `/img/${r.img}.webp`, srcSet: `/img/${r.img}-s.webp 1000w, /img/${r.img}.webp 1920w`, sizes: '(max-width:800px) 330px, 100vw', alt: ALT[i] } : { alt: '' })} width="2000" height="1333" loading="lazy" style={{ objectPosition: r.pos, opacity: i ? 0 : 1 }} />)}</div>
    <div className="sky"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={path} vectorEffect="non-scaling-stroke" /></svg>
      <button className="sun" ref={sun} role="slider" aria-label="Time of day" aria-valuemin={0} aria-valuemax={3} aria-valuenow={act} aria-valuetext={ROOF[act].t} onKeyDown={key}><span>Drag</span></button></div>
    <div className="roof-panel"><h2 data-split="lines">One roof, sunrise to midnight</h2><div className="tabs dark" role="tablist" aria-label="Time of day">{ROOF.map((r, i) => <button key={r.t} role="tab" aria-selected={i === act} tabIndex={i === act ? 0 : -1} onClick={() => pick(i)} onKeyDown={arrows(i, 4, pick)} {...rest(() => pick(i))}>{r.t}</button>)}</div>
      <div className="swap">{ROOF.map((r, i) => <div key={r.t} role="tabpanel" aria-hidden={i !== act} className={i === act ? 'on' : ''}><h3>{r.name}</h3><p>{r.text}</p></div>)}</div><button className="btn lime" onClick={() => book('')}>Plan your stay</button></div></div></section>);
}
