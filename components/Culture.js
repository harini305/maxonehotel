'use client';
import { useEffect, useRef, useState } from 'react';
import { CULTURE } from '@/lib/data'; import { arrows, book, calm, rest } from '@/lib/bus'; import Dialog from './Dialog';
export default function Culture() {
  const [act, setAct] = useState(0), [more, setMore] = useState(false), ph = useRef(null), c = CULTURE[act];
  // Photo Trail: short-lived prints of the same night follow the pointer. Only on the Bachata photo.
  useEffect(() => {
    const el = ph.current; if (!CULTURE[act].trail || calm()) return; let lx = -99, ly = 0, n = 0;
    const pool = Array.from({ length: 6 }, () => { const d = document.createElement('div'); d.className = 'print'; el.append(d); return d; });
    const mv = (e) => {
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (Math.hypot(x - lx, y - ly) < 64) return; lx = x; ly = y;
      const d = pool[n++ % 6], T = `translate(-50%,-50%) rotate(${(n % 2 ? 1 : -1) * (4 + (n % 3) * 3)}deg)`; d.style.backgroundPosition = `${(x / r.width) * 100}% ${(y / r.height) * 100}%`; d.style.left = x + 'px'; d.style.top = y + 'px'; d.getAnimations().forEach((a) => a.cancel());
      d.animate([{ opacity: 0, transform: T + ' scale(.85)' }, { opacity: 1, transform: T, offset: 0.2 }, { opacity: 1, transform: T, offset: 0.6 }, { opacity: 0, transform: T + ' scale(.95)' }], { duration: 950, easing: 'ease-out' });
    };
    el.addEventListener('pointermove', mv); return () => { el.removeEventListener('pointermove', mv); pool.forEach((d) => d.remove()); };
  }, [act]);
  return (<section id="culture" className="cul"><div className="cul-photo" ref={ph}>{CULTURE.map((k, i) => <img key={k.img} src={`/img/${k.img}.webp`} alt={i === act ? k.name : ''} className={i === act ? 'on' : ''} loading="lazy" width="1300" height="867" draggable="false" />)}</div>
    <div className="cul-text"><h2 data-split="chars">Join in while you are here</h2><div className="lontar" role="tablist" aria-label="Things to join" aria-orientation="vertical"><i className="cord" /><i className="cord two" />{CULTURE.map((k, i) => <div className="leafwrap" key={k.name} role="presentation"><button role="tab" aria-selected={i === act} tabIndex={i === act ? 0 : -1} className="leaf" onClick={() => setAct(i)} onKeyDown={arrows(i, 7, setAct)} {...rest(() => setAct(i))}>{k.name}</button></div>)}</div>
      <div className="swap">{CULTURE.map((k, i) => <p key={k.name} role="tabpanel" aria-hidden={i !== act} className={i === act ? 'on' : ''}>{k.text}</p>)}</div>
      <div className="btns"><button className="btn" onClick={() => book(c.name.split(',')[0])}>Ask to join</button><button className="btn line" onClick={() => setMore(true)}>About the batik class</button></div></div>
    <Dialog open={more} onClose={() => setMore(false)} title="Batik class"><div className="more"><img src="/img/cul1.webp" alt="Hand drawing wax on batik cloth" width="1000" height="668" /><div><p>Batik is a traditional technique of wax-resist dyeing on whole cloth, recognised by UNESCO as a Cultural Masterpiece of Humanity.</p><ul><li>Learn the history and the meaning behind the patterns and colours</li><li>Use a real canting, the copper pen that applies hot wax</li><li>Design and paint your own scarf, handkerchief or small canvas</li><li>Take it home as a souvenir from Ubud</li></ul><p>It is held within the hotel, with friendly instructors who guide you step by step. Book at the reception or send us a message.</p></div></div></Dialog></section>);
}
