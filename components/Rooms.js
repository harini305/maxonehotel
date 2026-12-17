'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap'; import { ROOMS } from '@/lib/data'; import { arrows, book, calm, on, goTo } from '@/lib/bus'; import Dialog from './Dialog';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => 1 - Math.pow(1 - t, 3), seg = (o, a, b) => ease(cl((o - a) / (b - a)));
const CLIPS = ['polygon(0 0,33% 0,36% 60%,42% 100%,0 100%)', 'polygon(26% 0,64% 0,62% 52%,56% 70%,36% 66%,30% 55%)', 'polygon(62% 0,100% 0,100% 100%,41% 100%,36% 66%,56% 69%,62% 50%)'];
const img = (n) => `/img/pop/${n}.webp`;
// "The pop-up room": pos 0..3 runs through the four rooms. Each card folds flat before the next one stands up.
export default function Rooms() {
  const root = useRef(null), stage = useRef(null), st = useRef({ pos: 0, enter: 1, held: false }), [act, setAct] = useState(0), [pics, setPics] = useState(false), [near, setNear] = useState(false), seen = useRef(new Set());
  // Cut-outs are requested when the section arrives: the open room and its neighbours first.
  if (near) [act - 1, act, act + 1].forEach((k) => seen.current.add(k));
  const draw = () => {
    const s = st.current, i = Math.min(3, Math.floor(s.pos + 0.5)), d = s.pos - i, o = cl((0.5 - Math.abs(d)) / 0.3) * s.enter; setAct(i);
    stage.current?.querySelectorAll('.pop').forEach((p, k) => {
      const onn = k === i; p.style.visibility = onn ? 'visible' : 'hidden'; if (!onn) return;
      p.style.transform = `rotateX(${-17 - (1 - seg(o, 0, 0.8)) * 24}deg) rotateY(${-13 + d * 34 + (1 - s.enter) * 18}deg)`;
      p.querySelector('.wall').style.transform = `translateY(-4px) rotateX(${-89 * (1 - seg(o, 0, 0.55))}deg)`;
      p.querySelectorAll('[data-at]').forEach((e) => { const a = +e.dataset.at, t = seg(o, a, a + 0.34); e.style.transform = `translateZ(calc(var(--u) * ${e.dataset.z})) rotateX(${-88 * (1 - t)}deg)`; e.style.opacity = t > 0.02 ? 1 : 0; });
      p.querySelectorAll('[data-leaf]').forEach((e) => { const a = +e.dataset.leaf, t = seg(o, a, a + 0.3); e.style.transform = `rotate(${(1 - t) * +e.dataset.r}deg) scale(${0.25 + 0.75 * t})`; e.style.opacity = t > 0.02 ? 1 : 0; });
      const l = p.querySelector('.lamp'), t = seg(o, 0.5, 0.9); l.style.transform = `translateZ(calc(var(--u) * .9)) translateY(${(1 - t) * -130}%)`; l.style.opacity = t;
    });
  };
  const span = () => { const r = root.current; return [r.getBoundingClientRect().top + scrollY - 84, r.offsetHeight - r.querySelector('.stage').offsetHeight]; };
  const pick = (i) => {
    const s = st.current; if (s.held) { const [top, run] = span(); goTo(top + (run * i) / 3); return; }
    gsap.killTweensOf(s, 'pos'); if (calm()) { s.pos = i; draw(); } else gsap.to(s, { pos: i, duration: 0.9 + Math.abs(i - s.pos) * 0.35, ease: 'sine.inOut', onUpdate: draw });
  };
  useEffect(draw, [near, act]); // place cut-outs that have just been added
  useEffect(() => {
    const el = stage.current, s = st.current, ro = new ResizeObserver(() => el.style.setProperty('--u', Math.min(el.clientWidth / 7.5, el.clientHeight / 7) + 'px')); ro.observe(el); draw(); const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }); io.observe(root.current);
    const a = on('rooms-pos', (v) => { if (s.held) { s.pos = v; draw(); } }), b = on('rooms-enter', (v) => { s.enter = v; draw(); }), c = on('rooms-held', (v) => { s.held = v; if (!v) { s.pos = Math.round(s.pos); draw(); } });
    let x0 = null, p0, y0; const down = (e) => { x0 = e.clientX; p0 = s.pos; y0 = scrollY; el.setPointerCapture(e.pointerId); el.classList.add('drag'); };
    const move = (e) => { if (x0 == null) return; const d = (x0 - e.clientX) / (el.clientWidth * 0.55); if (s.held) { const [top, run] = span(), y = cl(y0 + (d * run) / 3, top, top + run); window.__lenis ? window.__lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); } else { gsap.killTweensOf(s, 'pos'); s.pos = cl(p0 + d, 0, 3); draw(); } };
    const up = () => { if (x0 == null) return; x0 = null; el.classList.remove('drag'); if (Math.abs(s.pos - Math.round(s.pos)) > 0.02) pick(Math.round(s.pos)); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { ro.disconnect(); io.disconnect(); a(); b(); c(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, []);
  const r = ROOMS[act], P = (w, x) => ({ width: `calc(var(--u) * ${w})`, left: `calc(var(--u) * ${x - w / 2})` });
  return (<section id="rooms" className="rooms" ref={root}><div className="stage">
    <div className="pop-stage" ref={stage} role="img" aria-label={`Pop-up model of the ${r.name} room, ${r.size} square metres`}>
      {ROOMS.map((m, k) => { const ok = seen.current.has(k), pic = (n) => (ok ? img(n) : undefined); return (
        <div className="pop" key={m.id} style={{ '--w': m.w, '--d': m.d }}>
          <div className="floor">{[m.bed, m.front, m.side].filter(Boolean).map(([w, x, z], k) => <i key={k} style={{ width: `calc(var(--u) * ${w * 1.04})`, left: `calc(var(--u) * ${m.w / 2 + x - w / 2})`, top: `calc(var(--u) * ${z - 0.62})` }} />)}</div>
          <div className="wall"><div className={`face ${ok ? m.wall : ''}`}>{ok && m.wall === 'wood' && <div className="mural">{CLIPS.map((c, k) => <div key={k} data-leaf={[0.62, 0.5, 0.7][k]} data-r={[-50, 24, 46][k]} style={{ backgroundImage: `url(${img('mural')})`, clipPath: c }} />)}</div>}</div><div className="cover"><b>{m.name}</b><span>{m.size} m²</span></div></div>
          <img className="cut" data-at=".28" data-z={m.bed[2]} src={pic('bed-' + m.id)} alt="" style={P(m.bed[0], m.bed[1])} draggable="false" />
          {m.front && <img className="cut" data-at=".4" data-z={m.front[2]} src={pic('front-' + m.id)} alt="" style={P(m.front[0], m.front[1])} draggable="false" />}
          <img className="cut" data-at=".46" data-z={m.side[2]} src={pic('side-' + m.id)} alt="" style={P(m.side[0], m.side[1])} draggable="false" />
          <div className="lamp" style={P(m.lamp[0], m.lamp[1])}><img src={pic(m.id.includes('warmth') ? 'lamp-ball' : 'lamp-' + m.id)} alt="" draggable="false" /></div>
        </div>); })}
    </div>
    <div className="rooms-text"><h2 data-split="words">Pop open your room</h2>
      <div className="tabs" role="tablist" aria-label="Rooms">{ROOMS.map((m, i) => <button key={m.id} role="tab" aria-selected={i === act} tabIndex={i === act ? 0 : -1} onClick={() => pick(i)} onKeyDown={arrows(i, 4, pick)}>{m.name}</button>)}</div>
      <div className="swap">{ROOMS.map((m, i) => <div key={m.id} role="tabpanel" aria-hidden={i !== act} className={i === act ? 'on' : ''}><p>{m.text}</p><ul className="facts"><li>{m.size} m²</li><li>{m.tv}</li><li>{m.extra}</li></ul><strong className="price">{m.price}</strong></div>)}</div>
      <div className="btns"><button className="btn" onClick={() => book(r.name + ' room')}>Book this room</button><button className="btn line" onClick={() => setPics(true)}>See photos</button></div></div>
  </div><Dialog open={pics} onClose={() => setPics(false)} title={`${r.name}, ${r.size} m²`}><div className="pics">{[1, 2, 3].map((n) => <img key={n} src={`/img/${r.id}-${n}.webp`} alt={`${r.name} room, photo ${n}`} width="1435" height="957" />)}</div></Dialog></section>);
}
