'use client';
import { useEffect } from 'react';
import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import { SplitText } from 'gsap/SplitText'; import Lenis from 'lenis'; import { emit } from '@/lib/bus';
// Natural page scroll softened by Lenis. Each section has its own scroll animation; only Rooms holds still. No snapping.
export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText); scrollTo(0, 0); const mm = gsap.matchMedia(); let dead = false;
    mm.add({ ok: '(prefers-reduced-motion:no-preference)', wide: '(min-width:900px) and (min-height:600px) and (prefers-reduced-motion:no-preference)' }, (ctx) => {
      const { ok, wide } = ctx.conditions, off = [], H = wide ? 84 : 72; if (!ok) return;
      if (matchMedia('(pointer:fine)').matches) {
        const l = (window.__lenis = new Lenis({ lerp: 0.1 })); l.on('scroll', ScrollTrigger.update); const t = (s) => l.raf(s * 1000); gsap.ticker.add(t); gsap.ticker.lagSmoothing(0);
        off.push(() => { gsap.ticker.remove(t); l.destroy(); window.__lenis = null; });
      }
      const sc = (trigger, start, end) => ({ trigger, start, end, scrub: 0.5, invalidateOnRefresh: true });
      // Hero: the print comes apart into its four colour sheets
      ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: (s) => emit('hero-sep', Math.max(0, s.progress * 1.5 - 0.06)) });
      gsap.to('.hero-copy', { yPercent: -28, ease: 'none', scrollTrigger: sc('.hero', 'top top', 'bottom top') });
      // Rooms: the first card stands up on arrival, then the held scene turns through the other three
      emit('rooms-enter', 0); const en = (s) => emit('rooms-enter', s.progress); ScrollTrigger.create({ trigger: '.rooms', start: 'top 70%', end: `top ${H}px`, onUpdate: en, onRefresh: en });
      if (wide) {
        emit('rooms-held', true); ScrollTrigger.create({ trigger: '.rooms', start: `top ${H}px`, end: 'bottom bottom', onUpdate: (s) => { const p = s.progress * 3, i = Math.floor(p), f = p - i, r = 0.24; emit('rooms-pos', Math.min(3, i + (f < r ? 0 : f > 1 - r ? 1 : (f - r) / (1 - 2 * r)))); } }); off.push(() => emit('rooms-held', false));
      }
      off.push(() => emit('rooms-enter', 1));
      // Rooftop: opens from the logo's two-cornered shape, then sinks under Culture
      gsap.fromTo('.roof-bg', { clipPath: 'inset(16% 24% 10% 24% round 0px 260px 0px 260px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'none', scrollTrigger: sc('.roof', 'top 85%', `top ${H}px`) });
      gsap.fromTo('.roof-photo', { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: sc('.roof', 'top bottom', `top ${H}px`) });
      if (wide) { gsap.from('.roof-panel', { xPercent: 60, ease: 'none', scrollTrigger: sc('.roof', 'top 60%', `top ${H}px`) }); gsap.to('.roof-in', { yPercent: 34, ease: 'none', scrollTrigger: sc('.cul', 'top bottom', `top ${H}px`) }); }
      // Culture: the palm leaves fan out of one tied bundle
      const lv = gsap.utils.toArray('.leafwrap'); gsap.from(lv, { y: (i) => (3 - i) * lv[0].offsetHeight * 0.95, rotation: (i) => (i - 3) * 7, transformOrigin: '8% 50%', ease: 'none', scrollTrigger: sc('.lontar', 'top 100%', 'top 48%') });
      gsap.from('.cord', { scaleY: 0, transformOrigin: '50% 0', ease: 'none', scrollTrigger: sc('.lontar', 'top 95%', 'top 45%') });
      gsap.fromTo('.cul-photo', { clipPath: 'inset(0% 0% 70% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: sc('.cul', 'top 85%', 'top 25%') });
      // Spa: three photos at three depths, and the tray glides in over the bath
      gsap.utils.toArray('.tp').forEach((t, i) => gsap.from(t, { y: [140, 260, 420][i], rotation: [-3, 5, -7][i], ease: 'none', scrollTrigger: sc('.trio', 'top 105%', `top ${H + 60}px`) }));
      gsap.from('.tray img', { xPercent: wide ? 300 : 120, rotation: 12, ease: 'none', scrollTrigger: sc('.rail', 'top 105%', 'top 72%') });
      // Tours: the island rises, the list is dealt in, the photos turn upright
      gsap.from('.map svg', { scale: 0.7, rotation: -10, ease: 'none', scrollTrigger: sc('.map', 'top 100%', 'top 35%') });
      gsap.from('.tours-list button', { x: -80, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: '.tours-list', start: 'top 75%' } });
      gsap.from('.tph', { x: (i) => 160 + i * 120, rotation: (i) => (i ? -12 : 10), ease: 'none', scrollTrigger: sc('.tours-photos', 'top 95%', 'top 25%') });
      // Book: calm
      gsap.from('.flip', { y: 90, rotation: -4, ease: 'none', scrollTrigger: sc('.book', 'top 90%', 'top 30%') }); gsap.from('.book form', { y: 60, ease: 'none', scrollTrigger: sc('.book', 'top 90%', 'top 30%') });
      gsap.from('.months i', { scaleX: 0, transformOrigin: '0 50%', stagger: 0.08, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: '.book', start: 'top 55%' } });
      document.fonts.ready.then(() => { if (dead) return; ctx.add(() => {
        const mv = [{ yPercent: 90, rotation: 6 }, { x: -60 }, { yPercent: -70, rotation: -12 }, { x: 40, scale: 0.8 }, { yPercent: 60 }, { scale: 0.6 }];
        gsap.utils.toArray('[data-split]').forEach((h, n) => { const k = h.dataset.split, s = SplitText.create(h, { type: k === 'chars' ? 'words,chars' : k }); gsap.from(s[k], { ...mv[n % 6], opacity: 0, duration: 0.8, ease: 'power3.out', stagger: k === 'chars' ? 0.02 : 0.08, scrollTrigger: { trigger: h, start: 'top 88%' }, onComplete: () => s.revert() }); });
        gsap.utils.toArray('.rooms .swap .on p,.cul .swap .on,.spa .swap .on p').forEach((p) => { const s = SplitText.create(p, { type: 'words' }); gsap.from(s.words, { y: 14, opacity: 0, duration: 0.5, stagger: 0.01, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 90%' }, onComplete: () => s.revert() }); });
        ScrollTrigger.refresh();
      }); });
      return () => off.forEach((f) => f());
    });
    const l = () => ScrollTrigger.refresh(); addEventListener('load', l); return () => { dead = true; removeEventListener('load', l); mm.revert(); };
  }, []);
  return null;
}
