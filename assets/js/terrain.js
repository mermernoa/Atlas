/* ATLAS — relief topographique animé (WebGL2), sur tout le site.
   Lignes de niveau calculées en temps réel ; la souris soulève le terrain.
   S'installe sur l'accueil ([data-terrain]), les en-têtes de page (.page-hero),
   les fiches (.school-hero, en surimpression sur la photo) et le pied de page.
   Chaque rendu se met en pause hors de l'écran ; repli sur l'illustration SVG
   si WebGL2 est indisponible ; image fixe si le mouvement est réduit. */
(function () {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const VS = `#version 300 es
  in vec2 p; out vec2 uv;
  void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

  const FS = `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 o;
  uniform vec2 res; uniform float t; uniform vec2 m; uniform float mAmp;
  uniform float dark; uniform float overlay; uniform float seed;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0., a = .5; mat2 r = mat2(.8, -.6, .6, .8);
    for (int i = 0; i < 5; i++) { v += a * n2(p); p = r * p * 2.02 + 3.1; a *= .5; } return v; }
  float height(vec2 p){
    float hgt = fbm(p * 1.35 + vec2(seed + t * .012, seed * .7 - t * .008));
    vec2 d = p - m; hgt += mAmp * .22 * exp(-dot(d, d) * 3.2);
    return hgt;
  }
  void main(){
    vec2 asp = vec2(res.x / res.y, 1.);
    vec2 p = uv * asp * 2.2;
    float hgt = height(p);
    float f = hgt * 19.;
    float w = fwidth(f);
    float line = 1. - smoothstep(0., w * 1.3, abs(fract(f - .5) - .5));
    float major = 1. - smoothstep(0., w * 1.6, abs(fract(f / 5. - .5) - .5) * 5.);
    vec2 d = p - m;
    float glow = mAmp * exp(-dot(d, d) * 2.4);
    vec3 cream = vec3(.961, .941, .902);
    vec3 terra = vec3(.831, .467, .271);
    vec3 lc = mix(cream, terra, clamp(glow * 1.4, 0., 1.));
    float a = line * (.10 + .14 * glow) + major * (.16 + .2 * glow);
    if (overlay > .5) { o = vec4(lc, min(1., line * (.05 + .2 * glow) + major * (.2 + .3 * glow))); return; }
    float dx = dFdx(hgt), dy = dFdy(hgt);
    float shade = clamp(.5 + (dx * -1.2 + dy * 1.6) * 60., 0., 1.);
    vec3 deep = vec3(.094, .188, .149);   // #183026
    vec3 forest = vec3(.141, .271, .212); // #244536
    vec3 col = mix(deep, forest, smoothstep(.2, .8, hgt)) * dark;
    col *= .86 + shade * .28;
    col = mix(col, lc, a * (dark < 1. ? .8 : 1.));
    vec2 q = uv - .5;
    col *= 1. - dot(q, q) * .55;
    o = vec4(col, 1.);
  }`;

  const live = new Set();

  function init(host, opts = {}) {
    if (!host || host.querySelector(":scope > canvas.terrain")) return null;
    // les rendus dont l'hôte a quitté la page libèrent leur contexte WebGL
    live.forEach((r) => { if (!r.host.isConnected) r.destroy(); });

    const overlay = !!opts.overlay;
    const canvas = document.createElement("canvas");
    canvas.className = "terrain" + (overlay ? " terrain--overlay" : "");
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false, alpha: overlay });
    if (!gl) return null;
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
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (err) {
      return null; // l'illustration SVG reste affichée
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    const uRes = U("res"), uT = U("t"), uM = U("m"), uA = U("mAmp");
    gl.uniform1f(U("dark"), opts.dark || 1);
    gl.uniform1f(U("overlay"), overlay ? 1 : 0);
    gl.uniform1f(U("seed"), opts.seed || 0);

    host.prepend(canvas);
    host.classList.add("has-terrain");

    let W = 0, H = 0, visible = true, raf = 0, dead = false;
    const mouse = { x: .7, y: .5, tx: .7, ty: .5, amp: 0, tamp: 0 };
    function resize() {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.25);
      W = Math.max(1, Math.round(r.width * dpr));
      H = Math.max(1, Math.round(r.height * dpr));
      canvas.width = W;
      canvas.height = H;
      gl.viewport(0, 0, W, H);
    }
    const onMove = (e) => {
      const r = host.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
      mouse.tamp = 1;
    };
    const onLeave = () => (mouse.tamp = 0);
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);

    const t0 = performance.now();
    function frame(now) {
      raf = 0;
      if (!visible || dead) return;
      mouse.x += (mouse.tx - mouse.x) * .06;
      mouse.y += (mouse.ty - mouse.y) * .06;
      mouse.amp += (mouse.tamp - mouse.amp) * .04;
      gl.uniform2f(uRes, W, H);
      gl.uniform1f(uT, reduced ? 0 : (now - t0) / 1000);
      gl.uniform2f(uM, mouse.x * (W / H) * 2.2, mouse.y * 2.2);
      gl.uniform1f(uA, reduced ? 0 : mouse.amp);
      if (overlay) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced) raf = requestAnimationFrame(frame);
    }
    const redraw = () => { resize(); if (!raf) frame(performance.now()); };
    const ro = "ResizeObserver" in window ? new ResizeObserver(redraw) : null;
    if (ro) ro.observe(host); else window.addEventListener("resize", redraw, { passive: true });
    resize();
    const io = "IntersectionObserver" in window ? new IntersectionObserver((en) => {
      visible = en[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }) : null;
    if (io) io.observe(host);
    raf = requestAnimationFrame(frame);

    const rec = {
      host,
      destroy() {
        dead = true;
        if (raf) cancelAnimationFrame(raf);
        if (io) io.disconnect();
        if (ro) ro.disconnect();
        const ext = gl.getExtension("WEBGL_lose_context");
        if (ext) ext.loseContext();
        canvas.remove();
        live.delete(rec);
      },
    };
    live.add(rec);
    return rec;
  }

  /* Boussole des en-têtes : la rose tourne lentement, l'aiguille suit le curseur */
  function heroCompass(host) {
    if (host.querySelector(".hero-compass")) return;
    const pt = (a, r) => [(200 + Math.sin(a) * r).toFixed(1), (200 - Math.cos(a) * r).toFixed(1)];
    const ticks = Array.from({ length: 72 }, (_, i) => {
      const a = (i * 5 * Math.PI) / 180;
      const [x1, y1] = pt(a, 188), [x2, y2] = pt(a, i % 6 === 0 ? 172 : 181);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }).join("");
    const points = (degs, len, w, fill) => degs.map((d) => `<path transform="rotate(${d} 200 200)" d="M200 ${200 - len} ${200 + w} 200 ${200 - w} 200z" fill="${fill}"/>`).join("");
    const el = document.createElement("div");
    el.className = "hero-compass";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<svg viewBox="0 0 400 400">
      <g class="hero-compass__rose">
        <g fill="none" stroke="rgba(245,240,230,.4)" stroke-width="1.4"><circle cx="200" cy="200" r="194"/><circle cx="200" cy="200" r="150" stroke-dasharray="2 6"/>${ticks}</g>
        ${points([0, 90, 180, 270], 132, 13, "rgba(245,240,230,.14)")}${points([45, 135, 225, 315], 86, 9, "rgba(245,240,230,.09)")}
        <text x="200" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="#D47745" font-family="DM Sans, sans-serif">N</text>
      </g>
      <g class="hero-compass__needle">
        <path d="M200 52 213 200 187 200z" fill="#D47745"/><path d="M200 348 213 200 187 200z" fill="rgba(245,240,230,.82)"/>
        <circle cx="200" cy="200" r="22" fill="#244536" stroke="rgba(245,240,230,.7)" stroke-width="3"/><circle cx="200" cy="200" r="6" fill="#D47745"/>
      </g>
    </svg>`;
    host.appendChild(el);
    if (reduced) return;
    const needle = el.querySelector(".hero-compass__needle");
    let target = -25, cur = -25, raf = 0, visible = true;
    function tick() {
      raf = 0;
      const d = ((target - cur + 540) % 360) - 180;
      cur += d * .08;
      needle.style.transform = `rotate(${cur.toFixed(2)}deg)`;
      if (visible && Math.abs(d) > .1) raf = requestAnimationFrame(tick);
    }
    window.addEventListener("pointermove", (e) => {
      if (!visible) return;
      const r = el.getBoundingClientRect();
      target = (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(el);
  }

  function scan(root = document) {
    root.querySelectorAll("[data-terrain]").forEach((h) => init(h));
    root.querySelectorAll(".page-hero").forEach((h, i) => { init(h, { seed: 7 + i }); heroCompass(h); });
    root.querySelectorAll(".school-hero").forEach((h) => init(h, { overlay: true, seed: 3 }));
    root.querySelectorAll(".r-intro").forEach((h) => init(h, { seed: 11 }));
    root.querySelectorAll(".site-footer").forEach((h) => init(h, { dark: .82, seed: 23, maxDpr: 1 }));
  }

  window.ATLAS_TERRAIN = { init, scan };
  scan();
})();
