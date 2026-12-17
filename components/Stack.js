'use client';
import { useEffect, useRef, useState } from 'react';
// A pile of photos that fade into each other. Each one is requested only when it is first chosen,
// and the photo on screen stays until the new one is ready, so nothing flashes.
export default function Stack({ list, act, alts = [], w, h }) {
  const [show, setShow] = useState(act), seen = useRef(new Set()), now = useRef(act), el = useRef({}); seen.current.add(act); now.current = act;
  useEffect(() => { const i = el.current[act]; if (i?.complete && i.naturalWidth) setShow(act); }, [act]);
  return list.map((n, i) => (seen.current.has(i) ? <img key={i} ref={(e) => { el.current[i] = e; }} src={`/img/${n}.webp`} alt={i === show ? alts[i] || '' : ''} className={i === show ? 'on' : ''} loading="lazy" width={w} height={h} draggable="false" onLoad={() => i === now.current && setShow(i)} /> : null));
}
