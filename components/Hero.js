'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap'; import { calm, on } from '@/lib/bus';
// "Four sheets of colour": the next photo arrives as yellow, magenta, cyan and black film that multiply into the full picture.
const VS = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}';
const FS = `precision highp float;varying vec2 u;uniform sampler2D A,B;uniform vec2 R,sA,sB,fA,fB;uniform float z,bare;uniform vec4 S[4];uniform vec4 K[4];
vec3 ph(sampler2D t,vec2 q,vec2 s,vec2 f){float a=R.x/R.y,b=s.x/s.y;vec2 k=a>b?vec2(1.,b/a):vec2(a/b,1.);k/=z;vec2 o=(1.-k)*vec2(f.x,1.-f.y);return texture2D(t,clamp(o+q*k,0.,1.)).rgb;}
float box(vec2 q,float s){vec2 d=abs(q)-.502;return 1.-smoothstep(-s,s,max(d.x,d.y));}
vec2 pl(vec4 s,vec2 p){float r=1.-s.x;vec2 q=p-s.yz*r*1.5;float w=1.+r*.75*dot(q,s.yz*.6+vec2(s.z,-s.y)*.5);q/=max(w,.25);float a=r*s.w;q.x*=R.x/R.y;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;q.x/=R.x/R.y;return q;}
void main(){vec2 p=u-.5;vec3 c=mix(ph(A,u,sA,fA),vec3(.965,.973,.953),bare);float cov=bare;
for(int i=0;i<4;i++){vec4 s=S[i];float r=1.-s.x;vec2 q=pl(s,p);float m=box(q,.0016);
float sh=box(pl(s,p+vec2(-.012,.02)*min(r*3.,1.)),.03);c*=1.-.34*sh*(1.-m)*min(r*4.,1.);
c=mix(c,mix(vec3(1.),c,cov),m);vec3 b=ph(B,q+.5,sB,fB);float k=(1.-max(max(b.r,b.g),b.b))*.62;vec3 t=clamp(b/(1.-k),0.,1.);
vec3 ink=K[i].x>.5?vec3(t.r,1.,1.):K[i].y>.5?vec3(1.,t.g,1.):K[i].z>.5?vec3(1.,1.,t.b):vec3(1.-k);
c=mix(c,c*ink,m);float g=dot(q,vec2(.7,.7))+r*1.3-.35;c+=m*min(r*2.5,1.)*(.17*exp(-g*g*60.)+.035);
vec2 e=.502-abs(q);c+=m*min(r*3.,1.)*.5*(1.-smoothstep(0.,.005,min(e.x*R.x/R.y,e.y)));cov=max(cov,m);}
gl_FragColor=vec4(c,1.);}`;
const FOC = [[0.5, 0.62], [0.5, 0.35], [0.5, 0.7], [0.6, 0.6]];
const C = [1, 0, 0, 0], M = [0, 1, 0, 0], Y = [0, 0, 1, 0], N = [0, 0, 0, 1];
const VAR = [ // ink order, then entry side and turn for each sheet
  [[Y, M, C, N], [[-1, 0.15, 0.35], [1, -0.2, -0.3], [0.1, 1, 0.25], [0, -1, -0.2]]], [[C, Y, M, N], [[0.2, -1, -0.3], [-1, -0.2, 0.3], [1, 0.3, 0.35], [-0.2, 1, -0.25]]],
  [[M, C, Y, N], [[1, 0.4, -0.4], [0, 1, 0.2], [-1, 0.1, -0.3], [1, -0.5, 0.3]]], [[Y, C, M, N], [[-0.4, 1, 0.4], [1, 0, 0.25], [-0.5, -1, -0.35], [-1, 0.4, 0.2]]]];
export default function Hero() {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current, cv = document.createElement('canvas'), small = innerWidth < 800, first = el.querySelector('img'), slow = calm(); let dead = false, cur = 0, busy = false, seen = true, timer, raf;
    const load = async (i) => { const im = new Image(); im.src = i ? `/img/hero${i + 1}${small ? '-s' : ''}.webp` : first.currentSrc || first.src; await im.decode(); return im; };
    const gl = !slow && cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) { // without WebGL, or with reduced motion (tap only), a short fade
      const next = async () => { const i = (cur + 1) % 4; cur = i; const im = await load(i); if (dead) return; im.alt = ''; im.style.objectPosition = FOC[i].map((v) => v * 100 + '%').join(' '); im.className = 'fade'; el.append(im); requestAnimationFrame(() => requestAnimationFrame(() => im.classList.add('in'))); setTimeout(() => [...el.querySelectorAll('.fade')].slice(0, -1).forEach((x) => x.remove()), 800); };
      if (!slow) timer = setInterval(next, 6500); el.addEventListener('click', next); return () => { dead = true; clearInterval(timer); el.removeEventListener('click', next); };
    }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error('hero shader', gl.getProgramInfoLog(pr)); return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const L = {}; ['A', 'B', 'R', 'sA', 'sB', 'fA', 'fB', 'z', 'bare', 'S', 'K'].forEach((n) => (L[n] = gl.getUniformLocation(pr, n)));
    const tex = {}, get = async (i) => { if (tex[i]) return tex[i]; const im = await load(i); if (dead) return; const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); return (tex[i] = { t, s: [im.width, im.height], f: FOC[i] }); };
    const size = () => { const d = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75); cv.width = el.clientWidth * d; cv.height = el.clientHeight * d; gl.viewport(0, 0, cv.width, cv.height); }, ro = new ResizeObserver(size);
    const st = { t: [1, 1, 1, 1], z: 1, sep: 0 }; let a, b, v = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw); if (!seen || !a || document.hidden) return; const sep = busy ? 0 : st.sep, B = b || a, [ord, dir] = VAR[v];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.t); gl.uniform1i(L.A, 0); gl.uniform1i(L.B, 1);
      gl.uniform2f(L.R, cv.width, cv.height); gl.uniform2fv(L.sA, a.s); gl.uniform2fv(L.sB, B.s); gl.uniform2fv(L.fA, a.f); gl.uniform2fv(L.fB, B.f); gl.uniform1f(L.z, st.z); gl.uniform1f(L.bare, sep > 0.001 ? 1 : 0);
      const S = [], K = []; for (let i = 0; i < 4; i++) { S.push(busy ? st.t[i] : 1 - sep * (0.1 + i * 0.075), ...dir[i]); K.push(...ord[i]); } gl.uniform4fv(L.S, S); gl.uniform4fv(L.K, K); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const queue = () => { clearTimeout(timer); if (!dead) timer = setTimeout(next, 6500); };
    async function next() {
      if (busy || dead || !seen || st.sep > 0.02) return queue(); clearTimeout(timer); const i = (cur + 1) % 4, n = await get(i); if (dead || !n || busy) return; b = n; v = (v + 1) % 4; st.t = [0, 0, 0, 0]; busy = true;
      const tl = gsap.timeline({ onComplete: () => { a = b; cur = i; busy = false; b = null; queue(); get((i + 1) % 4); } }); [0, 1, 2, 3].forEach((k) => tl.to(st.t, { [k]: 1, duration: 1.15, ease: 'power3.out' }, k * 0.36));
    }
    const z = gsap.to(st, { z: 1.03, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 }), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? z.resume() : z.pause(); }); io.observe(el); const off = on('hero-sep', (x) => (st.sep = x));
    (async () => { a = await get(0); if (dead) return; size(); ro.observe(el); el.append(cv); draw(); cv.classList.add('in'); timer = setTimeout(() => { get(1); timer = setTimeout(next, 2000); }, 1600); })(); el.addEventListener('click', next);
    return () => { dead = true; clearTimeout(timer); cancelAnimationFrame(raf); z.kill(); io.disconnect(); ro.disconnect(); off(); el.removeEventListener('click', next); cv.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  }, []);
  return (<section id="top" className="hero"><div className="hero-media" ref={box}><img src="/img/hero1.webp" srcSet="/img/hero1-s.webp 1000w, /img/hero1.webp 1920w" sizes="(max-width:800px) 330px, 100vw" alt="Guests watching the sunset from the rooftop, under a string of woven lanterns" width="2000" height="1333" fetchPriority="high" style={{ objectPosition: '50% 62%' }} /></div>
    <div className="hero-copy"><h1>Where sunset, community and Bali meet</h1><p>A 66-room pop-art hotel in Ubud, 800 metres from the Monkey Forest.</p><div className="btns"><a className="btn lime" href="#book">Book your stay</a><a className="btn ghost" href="#rooms">See the rooms</a></div></div></section>);
}
