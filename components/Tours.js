'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap'; import { COAST, HOTEL, TOURS } from '@/lib/data'; import { arrows, book, calm, rest } from '@/lib/bus';
const X = (a) => +((a - 114.4) * 740).toFixed(1), Y = (b) => +((-8.03 - b) * 748).toFixed(1), pt = (a, b) => [X(a), Y(b)];
const curve = (P, close) => { const n = P.length, g = (i) => (close ? P[(i + n) % n] : P[Math.min(n - 1, Math.max(0, i))]), q = (v) => v.toFixed(1); let d = `M${P[0].map(q)}`; for (let i = 0; i < (close ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), k = 6; d += `C${q(b[0] + (c[0] - a[0]) / k)} ${q(b[1] + (c[1] - a[1]) / k)} ${q(c[0] - (e[0] - b[0]) / k)} ${q(c[1] - (e[1] - b[1]) / k)} ${q(c[0])} ${q(c[1])}`; } return d; };
const ISLE = curve(COAST.map((c) => pt(...c)), true);
export default function Tours() {
  const [act, setAct] = useState(0), svg = useRef(null), t = TOURS[act], pins = t.stops.filter((s) => s[1]), path = curve([pt(...HOTEL), ...pins.map((s) => pt(s[1], s[2]))]);
  useEffect(() => {
    if (calm()) return; const p = svg.current.querySelector('.route'), l = p.getTotalLength(), q = svg.current.querySelectorAll('.pin'), tl = gsap.timeline();
    tl.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' }).from(q, { scale: 0.4, opacity: 0, transformOrigin: '50% 50%', duration: 0.4, ease: 'back.out(2)', stagger: 1.1 / q.length }, 0.4); return () => { tl.revert(); };
  }, [act]);
  return (<section id="tours" className="tours"><div className="tours-list"><h2 data-split="lines">A car, a driver and all of Bali</h2><div role="tablist" aria-label="Day tours, prices in rupiah" aria-orientation="vertical">{TOURS.map((k, i) => <button key={k.name} role="tab" aria-selected={i === act} tabIndex={i === act ? 0 : -1} onClick={() => setAct(i)} onKeyDown={arrows(i, 8, setAct)} {...rest(() => setAct(i))}><span>{k.name}</span><b>{k.price}</b></button>)}</div></div>
    <div className="map"><svg ref={svg} viewBox="0 0 1000 640" role="img" aria-label={`Map of Bali with the route of the ${t.name} tour`}><path className="isle" d={ISLE} /><path className="route" d={path} key={act} />{pins.map((s) => <circle key={act + s[0]} className="pin" cx={X(s[1])} cy={Y(s[2])} r="11" />)}<circle className="home" cx={X(HOTEL[0])} cy={Y(HOTEL[1])} r="15" /><circle className="home" cx="20" cy="581" r="10" /><text x="40" y="590" className="key">MaxOne</text></svg>
      <div className="stops"><p aria-live="polite"><b>{t.name}:</b> {t.stops.map((s) => s[0]).join(', ')}.</p><div><strong className="price">IDR {t.price}</strong><span>Car for up to 4 people</span><button className="btn" onClick={() => book(`the ${t.name} tour`)}>Ask for this tour</button></div></div></div>
    <div className="tours-photos"><div className="tph a">{['tour1', 'tour2'].map((i) => <img key={i} src={`/img/${i}.webp`} className={t.img === i ? 'on' : ''} alt={i === 'tour1' ? 'Tegalalang rice terraces in morning light' : 'Campuhan Ridge in Ubud'} loading="lazy" width="1100" height="733" />)}</div><div className="tph b"><img className="on" src="/img/tour3.webp" alt="MaxOne driver standing beside the hotel car" loading="lazy" width="1100" height="733" /></div></div></section>);
}
