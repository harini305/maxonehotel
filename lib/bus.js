// Small helpers shared by the sections.
export const emit = (n, d) => dispatchEvent(new CustomEvent(n, { detail: d }));
export const on = (n, f) => { const h = (e) => f(e.detail); addEventListener(n, h); return () => removeEventListener(n, h); };
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export function goTo(target, immediate) {
  const el = typeof target === 'string' ? document.getElementById(target) : null;
  const y = el ? el.getBoundingClientRect().top + scrollY - (el.id === 'book' || el.id === 'top' ? 0 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-px')) || 84) : target;
  if (window.__lenis && !immediate) window.__lenis.scrollTo(y, { duration: 1.3, force: true }); else scrollTo({ top: y, behavior: immediate || calm() ? 'auto' : 'smooth' });
}
// Mouse only: resting on a control for 140ms chooses it.
export const rest = (fn) => { let t; return { onPointerEnter: (e) => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(fn, 140); } }, onPointerLeave: () => clearTimeout(t) }; };
export const arrows = (i, n, set) => (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = (i + d + n) % n; set(k); e.currentTarget.parentElement.closest('[role=tablist]')?.querySelectorAll('[role=tab]')[k]?.focus(); };
export const book = (what) => { emit('book', what); goTo('book'); };
