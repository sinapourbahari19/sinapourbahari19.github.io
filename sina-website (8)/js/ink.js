/* The orange solution behind Plate II.
   Fluid solver reduced from "WebGL Fluid Simulation", Copyright (c) 2017 Pavel Dobryakov, MIT License:
   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
   documentation files (the "Software"), to deal in the Software without restriction, including without limitation
   the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and
   to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above
   copyright notice and this permission notice shall be included in all copies or substantial portions of the
   Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
   LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT
   SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
   OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
   DEALINGS IN THE SOFTWARE.
   The dye is one concentration field, coloured with the Beer-Lambert law, the way a real solution absorbs light. */
(() => {
  const box = document.querySelector('.ink'), canvas = box && box.querySelector('canvas');
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) { canvas && canvas.remove(); return; }
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float') || !gl.getExtension('OES_texture_float_linear') && !gl.HALF_FLOAT) { canvas.remove(); return; }

  const vs = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
  const head = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform vec2 t; uniform sampler2D a,b; `;
  const make = body => {
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, head + body]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(pr, h); });
    gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
    const u = {}; for (let i = 0, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < n; i++) { const m = gl.getActiveUniform(pr, i).name; u[m] = gl.getUniformLocation(pr, m); }
    return { pr, u };
  };
  const N = 'float L=texture(a,v-vec2(t.x,0.)).x,R=texture(a,v+vec2(t.x,0.)).x,B=texture(a,v-vec2(0.,t.y)).x,T=texture(a,v+vec2(0.,t.y)).x;';
  const P = {
    splat: make('uniform vec2 pt; uniform vec3 c; uniform float r,asp; void main(){ vec2 d=v-pt; d.x*=asp; o=vec4(texture(a,v).xyz+exp(-dot(d,d)/r)*c,1.); }'),
    move: make('uniform float k,rest; void main(){ vec4 q=texture(b,v-.028*texture(a,v).xy*t); o=rest+(q-rest)*k; }'),
    curl: make('void main(){ float L=texture(a,v-vec2(t.x,0.)).y,R=texture(a,v+vec2(t.x,0.)).y,B=texture(a,v-vec2(0.,t.y)).x,T=texture(a,v+vec2(0.,t.y)).x; o=vec4(.5*(R-L-T+B)); }'),
    vort: make('void main(){ ' + N + ' vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L)); f/=length(f)+1e-4; f*=8.*texture(a,v).x; f.y=-f.y; o=vec4(texture(b,v).xy+f*.016,0.,1.); }'),
    div: make('void main(){ float L=texture(a,v-vec2(t.x,0.)).x,R=texture(a,v+vec2(t.x,0.)).x,B=texture(a,v-vec2(0.,t.y)).y,T=texture(a,v+vec2(0.,t.y)).y; vec2 c=texture(a,v).xy; if(v.x<t.x)L=-c.x; if(v.x>1.-t.x)R=-c.x; if(v.y<t.y)B=-c.y; if(v.y>1.-t.y)T=-c.y; o=vec4(.5*(R-L+T-B)); }'),
    pres: make('void main(){ ' + N + ' o=vec4((L+R+B+T-texture(b,v).x)*.25); }'),
    grad: make('void main(){ ' + N + ' o=vec4(texture(b,v).xy-vec2(R-L,T-B),0.,1.); }'),
    show: make(`float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      void main(){ float c=texture(a,v).x; float gx=texture(a,v+vec2(t.x,0.)).x-texture(a,v-vec2(t.x,0.)).x, gy=texture(a,v+vec2(0.,t.y)).x-texture(a,v-vec2(0.,t.y)).x;
      c=2.3*(1.-exp(-c/1.5)); vec3 k=exp(-c*vec3(.03,.52,2.1)); k*=1.+clamp((gy-gx)*.5,-.05,.08); o=vec4(k+(h(gl_FragCoord.xy)-.5)/200.,1.); }`)
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const REST = .62;
  const target = (w, h, fill) => {
    const x = gl.createTexture(), f = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, x);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, ...q));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
    gl.clearColor(fill, fill, fill, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return { x, f, w, h };
  };
  const pair = (w, h, fill = 0) => { let r = target(w, h, fill), w2 = target(w, h, fill); return { get r() { return r; }, get w() { return w2; }, swap() { [r, w2] = [w2, r]; } }; };
  let W, H, vel, dye, prs, dv, cu;
  const size = () => {
    const bw = Math.round(box.clientWidth * .6), bh = Math.round(box.clientHeight * .6);   // a soft image: drawn small, scaled up
    if (!bw || !bh || (bw === W && Math.abs(bh - H) < 90)) return;
    [vel, dye, prs].forEach(q => q && [q.r, q.w].forEach(z => { gl.deleteTexture(z.x); gl.deleteFramebuffer(z.f); }));
    [dv, cu].forEach(z => z && (gl.deleteTexture(z.x), gl.deleteFramebuffer(z.f)));
    W = canvas.width = bw; H = canvas.height = bh;
    const s = 128 / Math.min(W, H), d = Math.min(1, 480 / Math.min(W, H));
    const sw = Math.round(W * s), sh = Math.round(H * s);
    vel = pair(sw, sh); prs = pair(sw, sh); dv = target(sw, sh, 0); cu = target(sw, sh, 0);
    dye = pair(Math.round(W * d), Math.round(H * d), REST);
    seed();
  };
  const run = (p, dst, A, B, set) => {
    gl.useProgram(p.pr);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.x); gl.uniform1i(p.u.a, 0);
    if (B && p.u.b) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.x); gl.uniform1i(p.u.b, 1); }
    if (p.u.t) gl.uniform2f(p.u.t, 1 / A.w, 1 / A.h);
    set && set(p.u);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : W, dst ? dst.h : H);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const splat = (x, y, dx, dy, c, r = .004) => {
    const go = (f, col, rad) => { run(P.splat, f.w, f.r, null, u => { gl.uniform2f(u.pt, x, y); gl.uniform3f(u.c, ...col); gl.uniform1f(u.r, rad); gl.uniform1f(u.asp, W / H); }); f.swap(); };
    go(vel, [dx, dy, 0], r); go(dye, [c, c, c], r);
  };
  let clock = 0;
  const seed = () => {
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, q = .12 + .036 * i;
      splat(.5 + Math.cos(a) * q, .56 + Math.sin(a) * q, Math.cos(a + 1.7) * 480, Math.sin(a + 1.7) * 480, i % 3 ? 1.25 : -.6, .016);
    }
  };
  const step = () => {
    clock += .028;
    // a slow stirrer: two dye streams turning around the head
    for (const s of [0, Math.PI]) {
      const a = clock * .55 + s, q = .3 + .1 * Math.sin(clock * .31 + s);
      splat(.5 + Math.cos(a) * q, .62 + Math.sin(a) * q * .85, -Math.sin(a) * 34, Math.cos(a) * 34, s ? .03 : -.012, .006);
    }
    run(P.curl, cu, vel.r); run(P.vort, vel.w, cu, vel.r); vel.swap();
    run(P.div, dv, vel.r);
    for (let i = 0; i < 12; i++) { run(P.pres, prs.w, prs.r, dv); prs.swap(); }
    run(P.grad, vel.w, prs.r, vel.r); vel.swap();
    run(P.move, vel.w, vel.r, vel.r, u => { gl.uniform1f(u.k, .98); gl.uniform1f(u.rest, 0); }); vel.swap();
    run(P.move, dye.w, vel.r, dye.r, u => { gl.uniform1f(u.k, .994); gl.uniform1f(u.rest, REST); }); dye.swap();
  };
  const draw = () => run(P.show, null, dye.r);

  let last = null;
  const area = box.closest('section') || box;
  area.addEventListener('pointermove', e => {
    const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
    if (last) { const c = v => Math.max(-420, Math.min(420, v * 5200)); splat(x, y, c(x - last[0]), c(y - last[1]), .22, .0035); }
    last = [x, y];
  }, { passive: true });
  area.addEventListener('pointerleave', () => { last = null; });

  let raf = 0, seen = true, prev = 0;
  const loop = now => {
    raf = seen && !document.hidden ? requestAnimationFrame(loop) : 0;
    if (now - prev < (document.documentElement.classList.contains('eco') ? 60 : 31)) return;   // about 30 steps a second is enough for a slow liquid
    prev = now; step(); draw();
  };
  const wake = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(box);
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(size).observe(box);
  canvas.addEventListener('webglcontextlost', () => { seen = false; canvas.remove(); });
  size(); for (let i = 0; i < 24; i++) step(); draw(); wake();
})();
