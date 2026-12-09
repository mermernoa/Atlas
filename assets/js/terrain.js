/* ATLAS — relief topographique animé (WebGL2) pour le héros.
   Lignes de niveau calculées en temps réel ; la souris soulève le terrain.
   Repli automatique sur l'illustration SVG si WebGL2 est indisponible. */
(function () {
  "use strict";
  const host = document.querySelector("[data-terrain]");
  if (!host) return;
  const canvas = document.createElement("canvas");
  canvas.className = "terrain";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false, alpha: false });
  if (!gl) return;

  const vs = `#version 300 es
  in vec2 p; out vec2 uv;
  void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

  const fs = `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 o;
  uniform vec2 res; uniform float t; uniform vec2 m; uniform float mAmp;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0., a = .5; mat2 r = mat2(.8, -.6, .6, .8);
    for (int i = 0; i < 5; i++) { v += a * n2(p); p = r * p * 2.02 + 3.1; a *= .5; } return v; }
  float height(vec2 p){
    float hgt = fbm(p * 1.35 + vec2(t * .012, -t * .008));
    vec2 d = p - m; hgt += mAmp * .22 * exp(-dot(d, d) * 3.2);
    return hgt;
  }
  void main(){
    vec2 asp = vec2(res.x / res.y, 1.);
    vec2 p = uv * asp * 2.2;
    float hgt = height(p);
    float k = 19.;
    float f = hgt * k;
    float w = fwidth(f);
    float line = 1. - smoothstep(0., w * 1.3, abs(fract(f - .5) - .5));
    float major = 1. - smoothstep(0., w * 1.6, abs(fract(f / 5. - .5) - .5) * 5.);
    // ombrage doux du relief
    float dx = dFdx(hgt), dy = dFdy(hgt);
    float shade = clamp(.5 + (dx * -1.2 + dy * 1.6) * 60., 0., 1.);
    vec3 deep = vec3(.094, .188, .149);   // #183026
    vec3 forest = vec3(.141, .271, .212); // #244536
    vec3 col = mix(deep, forest, smoothstep(.2, .8, hgt));
    col *= .86 + shade * .28;
    vec3 cream = vec3(.961, .941, .902);
    vec3 terra = vec3(.831, .467, .271);
    vec2 d = p - m;
    float glow = mAmp * exp(-dot(d, d) * 2.4);
    vec3 lc = mix(cream, terra, clamp(glow * 1.4, 0., 1.));
    col = mix(col, lc, line * (.10 + .14 * glow) + major * (.16 + .2 * glow));
    // vignette
    vec2 q = uv - .5;
    col *= 1. - dot(q, q) * .55;
    o = vec4(col, 1.);
  }`;

  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) {
    return; // l'illustration SVG reste affichée
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, "res");
  const uT = gl.getUniformLocation(prog, "t");
  const uM = gl.getUniformLocation(prog, "m");
  const uA = gl.getUniformLocation(prog, "mAmp");

  host.prepend(canvas);
  host.classList.add("has-terrain");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, visible = true, raf = 0;
  const mouse = { x: .7, y: .5, tx: .7, ty: .5, amp: 0, tamp: 0 };
  function resize() {
    const r = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    W = Math.max(1, Math.round(r.width * dpr));
    H = Math.max(1, Math.round(r.height * dpr));
    canvas.width = W;
    canvas.height = H;
    gl.viewport(0, 0, W, H);
  }
  host.addEventListener("pointermove", (e) => {
    const r = host.getBoundingClientRect();
    mouse.tx = (e.clientX - r.left) / r.width;
    mouse.ty = 1 - (e.clientY - r.top) / r.height;
    mouse.tamp = 1;
  }, { passive: true });
  host.addEventListener("pointerleave", () => (mouse.tamp = 0));

  const t0 = performance.now();
  function frame(now) {
    raf = 0;
    if (!visible) return;
    mouse.x += (mouse.tx - mouse.x) * .06;
    mouse.y += (mouse.ty - mouse.y) * .06;
    mouse.amp += (mouse.tamp - mouse.amp) * .04;
    const asp = W / H;
    gl.uniform2f(uRes, W, H);
    gl.uniform1f(uT, reduced ? 0 : (now - t0) / 1000);
    gl.uniform2f(uM, mouse.x * asp * 2.2, mouse.y * 2.2);
    gl.uniform1f(uA, reduced ? 0 : mouse.amp);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!reduced) raf = requestAnimationFrame(frame);
  }
  resize();
  window.addEventListener("resize", () => { resize(); if (reduced) frame(performance.now()); }, { passive: true });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((en) => {
      visible = en[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }).observe(host);
  }
  raf = requestAnimationFrame(frame);
})();
