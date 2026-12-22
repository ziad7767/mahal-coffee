/* السوايل: بخار الفنجان، ومشهد تقليب اللبن في القهوة (محاكاة سوائل WebGL2) */
(function () {
  const VS = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
  const H = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;`;
  function ctx(c, opt) {
    const gl = c.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: !/[?&]gl=force/.test(location.search), ...opt }); if (!gl) return null;
    // من غير كارت شاشة المحاكاة بتوقّف الصفحة، فالصورة البديلة أحسن
    const inf = gl.getExtension('WEBGL_debug_renderer_info'), who = String(gl.getParameter(inf ? inf.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(who) && !/[?&]gl=force/.test(location.search)) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return null; }
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return gl;
  }
  function prog(gl, fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, H + fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  }
  // يشغّل الحلقة بس لما العنصر يكون باين
  function whileVisible(el, frame) {
    let on = false, raf = 0, last = 0;
    const loop = t => { raf = 0; const dt = Math.min(.033, (t - last) / 1000 || .016); last = t; if (frame(dt, t / 1000) !== false && on) raf = requestAnimationFrame(loop); };
    const go = () => { if (on && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; go(); }).observe(el);
    document.addEventListener('visibilitychange', go); return go;
  }

  /* ---------- البخار ---------- */
  function steam(c, moving) {
    const gl = ctx(c, { premultipliedAlpha: true }); if (!gl) return false;
    const P = prog(gl, `uniform float t;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(q);q=q*2.03+7.1;a*=.5;}return s;}
void main(){float y=v.y;float sway=(fb(vec2(y*1.7-t*.22,t*.07))-.47)*.75*y;float x=v.x-.5-sway;
float w=mix(.13,.34,smoothstep(0.,.9,y));float col=exp(-x*x/(w*w)*1.7);
float d=fb(vec2(x*5.5,y*2.3-t*.42)+fb(vec2(x*3.,y*2.-t*.25))*1.5);float wisps=smoothstep(.4,.86,d);
float a=col*wisps*smoothstep(0.,.13,y)*smoothstep(1.,.35,y)*.95;o=vec4(a);}`);
    const size = () => { const r = c.getBoundingClientRect(); c.width = Math.max(2, r.width * .75); c.height = Math.max(2, r.height * .75); };
    const draw = t => { gl.viewport(0, 0, c.width, c.height); gl.useProgram(P.p); gl.uniform1f(P.u.t, t); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    size(); draw(12); addEventListener('resize', () => { size(); draw(12); });
    if (moving) whileVisible(c, (dt, t) => draw(t + 12));
    return true;
  }

  /* ---------- اللبن والقهوة ---------- */
  function stir(c, { moving, center, onPour }) {
    const gl = ctx(c, { alpha: false }); if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;
    const small = Math.min(innerWidth, innerHeight) < 700; let SIM = small ? 96 : 128, DYE = small ? 384 : 640, ITER = small ? 12 : 18, DPR = Math.min(devicePixelRatio || 1, 1.5), aspect = 1;
    const tex = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h }; };
    const dbl = (w, h) => { let a = tex(w, h), b = tex(w, h); return { get r() { return a; }, get w() { return b; }, swap() { [a, b] = [b, a]; }, W: w, H: h }; };
    const P = {
      adv: prog(gl, `uniform sampler2D V,S;uniform vec2 tx;uniform float dt,k;void main(){vec2 c=v-dt*texture(V,v).xy*tx;o=texture(S,c)/(1.+k*dt);}`),
      splat: prog(gl, `uniform sampler2D S;uniform float a,r,mx;uniform vec2 q;uniform vec3 c;void main(){vec2 d=v-q;d.x*=a;o=vec4(min(texture(S,v).xyz+exp(-dot(d,d)/r)*c,vec3(mx)),1.);}`),
      curl: prog(gl, `uniform sampler2D V;uniform vec2 tx;void main(){float L=texture(V,v-vec2(tx.x,0)).y,R=texture(V,v+vec2(tx.x,0)).y,T=texture(V,v+vec2(0,tx.y)).x,B=texture(V,v-vec2(0,tx.y)).x;o=vec4(.5*(R-L-T+B),0,0,1);}`),
      vort: prog(gl, `uniform sampler2D V,C;uniform vec2 tx;uniform float dt,k;void main(){float L=texture(C,v-vec2(tx.x,0)).x,R=texture(C,v+vec2(tx.x,0)).x,T=texture(C,v+vec2(0,tx.y)).x,B=texture(C,v-vec2(0,tx.y)).x,c=texture(C,v).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=k*c;f.y*=-1.;o=vec4(clamp(texture(V,v).xy+f*dt,-900.,900.),0,1);}`),
      div: prog(gl, `uniform sampler2D V;uniform vec2 tx;void main(){vec2 c=texture(V,v).xy;float L=texture(V,v-vec2(tx.x,0)).x,R=texture(V,v+vec2(tx.x,0)).x,T=texture(V,v+vec2(0,tx.y)).y,B=texture(V,v-vec2(0,tx.y)).y;if(v.x<tx.x)L=-c.x;if(v.x>1.-tx.x)R=-c.x;if(v.y>1.-tx.y)T=-c.y;if(v.y<tx.y)B=-c.y;o=vec4(.5*(R-L+T-B),0,0,1);}`),
      pres: prog(gl, `uniform sampler2D Q,D;uniform vec2 tx;void main(){o=vec4((texture(Q,v-vec2(tx.x,0)).x+texture(Q,v+vec2(tx.x,0)).x+texture(Q,v+vec2(0,tx.y)).x+texture(Q,v-vec2(0,tx.y)).x-texture(D,v).x)*.25,0,0,1);}`),
      grad: prog(gl, `uniform sampler2D Q,V;uniform vec2 tx;void main(){vec2 g=vec2(texture(Q,v+vec2(tx.x,0)).x-texture(Q,v-vec2(tx.x,0)).x,texture(Q,v+vec2(0,tx.y)).x-texture(Q,v-vec2(0,tx.y)).x);o=vec4(texture(V,v).xy-g,0,1);}`),
      // القهوة غامقة، واللبن بيفتّحها درجة درجة، والإضاءة من ميل السطح
      show: prog(gl, `uniform sampler2D S;uniform vec2 tx;uniform float a,side;
vec3 ramp(float d){vec3 k=vec3(.169,.106,.078);k=mix(k,vec3(.42,.235,.135),smoothstep(.0,.12,d));k=mix(k,vec3(.70,.47,.30),smoothstep(.09,.3,d));k=mix(k,vec3(.89,.75,.60),smoothstep(.26,.5,d));return mix(k,vec3(.985,.955,.91),smoothstep(.46,.8,d));}
void main(){float d=texture(S,v).x;float L=texture(S,v-vec2(tx.x*1.5,0)).x,R=texture(S,v+vec2(tx.x*1.5,0)).x,T=texture(S,v+vec2(0,tx.y*1.5)).x,B=texture(S,v-vec2(0,tx.y*1.5)).x;
vec3 n=normalize(vec3((L-R)*1.5,(B-T)*1.5,1.));vec3 l=normalize(vec3(-.45,.7,.75));float df=dot(n,l);
float edge=smoothstep(0.,.2,v.y)*smoothstep(1.,.84,v.y);float text=side>.5?1.-.93*smoothstep(.5,.74,v.x):smoothstep(.3,.52,v.y)*.96+.04;float m=edge*text;
vec3 c=ramp(d*m);c*=mix(1.,.62+.56*df/.68,.85*m);c+=vec3(1.,.93,.84)*pow(max(dot(reflect(-l,n),vec3(0,0,1)),0.),26.)*.32*m*smoothstep(.02,.3,d);
c+=vec3(.10,.07,.055)*m*smoothstep(.62,0.,length((v-vec2(side>.5?.3:.5,.64))*vec2(a,1.6)))*(1.-smoothstep(0.,.5,d));o=vec4(c,1.);}`)
    };
    let V, D, PR, CU, DI;
    function init() {
      const r = c.getBoundingClientRect(); aspect = r.width / r.height || 1; const m = Math.min(DPR, 1700 / r.width); c.width = Math.round(r.width * m); c.height = Math.round(r.height * m);
      const f = n => aspect > 1 ? [Math.round(n * aspect), n] : [n, Math.round(n / aspect)]; const s = f(SIM), d = f(DYE);
      [V, D, PR, CU, DI].filter(Boolean).forEach(o => (o.r ? [o.r, o.w] : [o]).forEach(x => { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); }));
      V = dbl(...s); D = dbl(...d); PR = dbl(...s); CU = tex(...s); DI = tex(...s);
    }
    const bind = (P, k, t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.uniform1i(P.u[k], i); };
    const use = P => { gl.useProgram(P.p); return P; };
    const to = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : c.width, t ? t.h : c.height); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const tx = (P, o) => gl.uniform2f(P.u.tx, 1 / o.W, 1 / o.H);
    function splat(x, y, dx, dy, milk, r) {
      const p = use(P.splat); gl.uniform1f(p.u.a, aspect); gl.uniform2f(p.u.q, x, y);
      if (dx || dy) { bind(p, 'S', V.r, 0); gl.uniform1f(p.u.r, r * 1.6); gl.uniform1f(p.u.mx, 4000); gl.uniform3f(p.u.c, dx, dy, 0); to(V.w); V.swap(); }
      if (milk) { bind(p, 'S', D.r, 0); gl.uniform1f(p.u.r, r); gl.uniform1f(p.u.mx, 1.05); gl.uniform3f(p.u.c, milk, milk, milk); to(D.w); D.swap(); }
    }
    let fade = 0;
    function step(dt) {
      let p = use(P.curl); tx(p, V); bind(p, 'V', V.r, 0); to(CU);
      p = use(P.vort); tx(p, V); bind(p, 'V', V.r, 0); bind(p, 'C', CU, 1); gl.uniform1f(p.u.dt, dt); gl.uniform1f(p.u.k, 5); to(V.w); V.swap();
      p = use(P.div); tx(p, V); bind(p, 'V', V.r, 0); to(DI);
      p = use(P.pres); tx(p, V); bind(p, 'D', DI, 1); for (let i = 0; i < ITER; i++) { bind(p, 'Q', PR.r, 0); to(PR.w); PR.swap(); }
      p = use(P.grad); tx(p, V); bind(p, 'Q', PR.r, 0); bind(p, 'V', V.r, 1); to(V.w); V.swap();
      p = use(P.adv); tx(p, V); gl.uniform1f(p.u.dt, dt); bind(p, 'V', V.r, 0); bind(p, 'S', V.r, 1); gl.uniform1f(p.u.k, .55); to(V.w); V.swap();
      bind(p, 'V', V.r, 0); bind(p, 'S', D.r, 1); gl.uniform1f(p.u.k, fade > 0 ? 5 : .004); to(D.w); D.swap(); fade = Math.max(0, fade - dt);
    }
    function show() { const p = use(P.show); bind(p, 'S', D.r, 0); tx(p, D); gl.uniform1f(p.u.a, aspect); gl.uniform1f(p.u.side, aspect > 1 ? 1 : 0); to(null); }

    // خيط لبن بيلف في دواير، زي ما الباريستا بيعمل
    let pours = [], swirl = 0, ang = 0; const at = () => center(aspect);
    function pour(x, y, big = 1) { const q = at(); pours.push({ x: x ?? q[0], y: y ?? q[1], t: 0, T: 1.5 * big, a: Math.random() * 6.3, s: Math.random() < .5 ? -1 : 1, big }); wake(); }
    function script(dt) {
      pours = pours.filter(p => {
        p.t += dt; const k = p.t / p.T, z = aspect < 1 ? .62 : 1; if (k >= 1) return false;
        const a = p.a + p.s * p.t * 5.2, r = (.012 + .13 * k * p.big) * z, x = p.x + Math.cos(a) * r / aspect, y = p.y + Math.sin(a) * r;
        splat(x, y, -Math.sin(a) * p.s * 105 * (dt * 60), Math.cos(a) * p.s * 105 * (dt * 60), .34 * Math.sin(Math.PI * Math.min(1, k * 1.25 + .15)) * (dt * 60), (.0006 + .0009 * k) * z * z); return true;
      });
      if (swirl > 0) { const q = at(); swirl -= dt; for (const s of [0, 3.14]) { ang += dt * .36; const a = ang + s; splat(q[0] + Math.cos(a) * .2 / aspect, q[1] + Math.sin(a) * .2, -Math.sin(a) * 26 * (dt * 60), Math.cos(a) * 26 * (dt * 60), 0, .004); } }
    }
    // لو الجهاز ضعيف نقلل الدقة بدل ما الحركة تقطّع
    let slow = 0, n = 0, left = 0;
    function frame(dt) {
      if (!moving) { left -= dt; if (left <= 0) { show(); return false; } }
      if (++n > 20 && DYE > 256) { slow = slow * .95 + (dt > .026 ? .05 : 0); if (slow > .55) { slow = 0; n = -30; DYE = 256; SIM = 72; ITER = 9; DPR = 1; const keep = pours; init(); pours = keep; if (!keep.length) pour(); } }
      script(dt); step(dt); show();
    }
    const go = whileVisible(c, frame); function wake() { if (!moving) reveal(); left = 3.2; swirl = moving ? 14 : 0; go(); }
    init();
    // الوضع الهادي: لقطة ثابتة بتتحسب على دفعات صغيرة لما الزائر يقرّب، من غير ما الصفحة تقف
    let warming = 0;
    const reveal = () => { warming = 0; c.style.opacity = 1; };
    function warm() {
      const id = warming = Math.random() + 1; let i = 0, late = 0; pours = [{ x: at()[0], y: at()[1], t: 0, T: 1.575, a: 2.1, s: 1, big: 1.05 }]; swirl = 4; ang = 0; c.style.opacity = 0;
      const chunk = () => {
        if (warming !== id) return; const t = performance.now();
        for (let k = 0; k < 4 && i < 230; k++, i++) { script(1 / 60); step(1 / 60); }
        const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
        const wait = () => { // نستنى الكارت يخلّص الدفعة من غير ما نوقف الصفحة
          if (warming !== id || gl.isContextLost()) return;
          if (gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED) return requestAnimationFrame(wait);
          gl.deleteSync(f);
          if (performance.now() - t > 70 && ++late === 5 && DYE > 256) { DYE = 256; SIM = 72; ITER = 9; DPR = 1; init(); return warm(); }
          if (i < 230) return chunk();
          swirl = 0; left = 0; show(); reveal();
        };
        requestAnimationFrame(wait);
      };
      requestAnimationFrame(chunk);
    }
    const near = () => new IntersectionObserver((e, io) => { if (e.some(x => x.isIntersecting)) { io.disconnect(); if (!left) warm(); } }, { rootMargin: '80% 0px' }).observe(c);
    if (!moving) { c.style.cssText += 'opacity:0;transition:opacity .9s'; near(); } else show();

    let px, py, down;
    const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; };
    c.addEventListener('pointerdown', e => { [px, py] = pos(e); down = [e.clientX, e.clientY]; });
    c.addEventListener('pointermove', e => { const [x, y] = pos(e); if (px !== undefined) { const dx = x - px, dy = y - py; if (Math.abs(dx) + Math.abs(dy) > .0004) { splat(x, y, Math.max(-700, Math.min(700, dx * aspect * 5200)), Math.max(-700, Math.min(700, dy * 5200)), 0, .0011); wake(); } } px = x; py = y; }, { passive: true });
    c.addEventListener('pointerleave', () => { px = undefined; });
    c.addEventListener('click', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 9) return; const [x, y] = pos(e); if (onPour() !== false) pour(x, y); });
    let W = innerWidth; addEventListener('resize', () => { if (innerWidth === W) return; W = innerWidth; init(); moving ? pour() : warm(); });
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); c.closest('.stir').classList.add('no-gl'); });
    return { pour, reset() { fade = 1.1; pours = []; wake(); }, wake };
  }
  window.Liquid = { steam, stir };
})();
