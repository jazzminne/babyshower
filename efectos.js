// =============================================================
//  Humo azul (WebGL) y destellos dorados (canvas)
// =============================================================

// ---------- Humo: ruido fractal deformado sobre sí mismo ----------
window.crearHumo = function (canvas) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const VS = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
  const FS = `
    precision mediump float;
    uniform vec2 res; uniform vec2 ori; uniform float t; uniform float p; uniform float f;
    float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 q){ vec2 i = floor(q), u = fract(q); u = u * u * (3.0 - 2.0 * u);
      return mix(mix(h(i), h(i + vec2(1.0, 0.0)), u.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), u.x), u.y); }
    float fbm(vec2 q){ float s = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
      for (int i = 0; i < 5; i++){ s += a * n(q); q = m * q; a *= 0.5; } return s; }
    void main(){
      vec2 q = (gl_FragCoord.xy - ori) / res.y;
      float R = mix(0.06, 1.35, p);
      vec2 d = (q - vec2(0.0, R * 0.48)) / vec2(1.3, 1.0);
      float m = smoothstep(R, R * 0.12, length(d)) * smoothstep(-0.3, 0.04, q.y + R * 0.22);
      vec2 w = q * 2.3 - vec2(0.0, t * 0.16);
      vec2 wa = vec2(fbm(w + vec2(0.0, t * 0.05)), fbm(w + vec2(5.2, 1.3) - t * 0.04));
      vec2 wb = vec2(fbm(w + 2.2 * wa + vec2(1.7, 9.2) + t * 0.06), fbm(w + 2.2 * wa + vec2(8.3, 2.8)));
      float k = fbm(w + 2.0 * wb);
      float k2 = fbm(w + 2.0 * wb + vec2(0.045, 0.06));
      float dens = smoothstep(0.2, 0.6, k + m * 0.55 - 0.18 - p * 0.1) * m;
      float luz = clamp(0.5 + (k - k2) * 7.0, 0.0, 1.0);
      vec3 hondo = vec3(0.33, 0.49, 0.74), medio = vec3(0.6, 0.74, 0.91), blanco = vec3(0.95, 0.97, 1.0);
      vec3 col = mix(hondo, medio, smoothstep(0.25, 0.68, k + wb.x * 0.25));
      col = mix(col, blanco, luz * smoothstep(0.42, 0.88, k));
      float a = clamp(dens * 1.35, 0.0, 0.96) * f;
      gl_FragColor = vec4(col * a, a);
    }`;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); } catch (e) { return null; }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["res", "ori", "t", "p", "f"].forEach((k) => (U[k] = gl.getUniformLocation(pr, k)));
  const estado = { p: 0, f: 0, x: 0.5, y: 0.5 };
  let escala = 0.5, vivo = false, t0 = 0;
  function medir() { const d = Math.min(devicePixelRatio || 1, 2) * escala; canvas.width = Math.round(innerWidth * d); canvas.height = Math.round(innerHeight * d); gl.viewport(0, 0, canvas.width, canvas.height); }
  function cuadro(ahora) {
    if (!vivo) return;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform2f(U.ori, estado.x * canvas.width, (1 - estado.y) * canvas.height);
    gl.uniform1f(U.t, (ahora - t0) / 1000); gl.uniform1f(U.p, estado.p); gl.uniform1f(U.f, estado.f);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(cuadro);
  }
  addEventListener("resize", () => vivo && medir());
  return {
    estado,
    // x, y: origen en fracción de pantalla (0 arriba)
    iniciar(x, y) { estado.x = x; estado.y = y; medir(); vivo = true; t0 = performance.now(); canvas.style.display = "block"; requestAnimationFrame(cuadro); },
    detener() { vivo = false; canvas.style.display = "none"; },
  };
};

// ---------- Destellos: estrellas, chispas y polvo dorado ----------
window.crearChispas = function (canvas, { ambiente = 0 } = {}) {
  const ctx = canvas.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
  const sprite = (tam, dibujar) => { const c = document.createElement("canvas"); c.width = c.height = tam; dibujar(c.getContext("2d"), tam); return c; };
  const ESTRELLA = sprite(128, (x, s) => {
    const c = s / 2, g = x.createRadialGradient(c, c, 0, c, c, c); g.addColorStop(0, "rgba(255,236,170,.3)"); g.addColorStop(0.45, "rgba(255,214,120,.06)"); g.addColorStop(1, "rgba(255,214,120,0)"); x.fillStyle = g; x.fillRect(0, 0, s, s);
    x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.13 : s * 0.3, a = (i / 10) * Math.PI * 2 - Math.PI / 2; x.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } x.closePath();
    const o = x.createLinearGradient(c - s * 0.3, c - s * 0.3, c + s * 0.3, c + s * 0.3); o.addColorStop(0, "#fff6d2"); o.addColorStop(0.35, "#f0cd76"); o.addColorStop(0.7, "#c8973e"); o.addColorStop(1, "#f6dc93"); x.fillStyle = o; x.fill();
  });
  const DESTELLO = sprite(128, (x, s) => {
    const c = s / 2, g = x.createRadialGradient(c, c, 0, c, c, c * 0.5); g.addColorStop(0, "rgba(255,255,245,1)"); g.addColorStop(0.25, "rgba(255,232,160,.6)"); g.addColorStop(1, "rgba(255,220,140,0)"); x.fillStyle = g; x.fillRect(0, 0, s, s);
    for (const [w, h] of [[s * 0.5, s * 0.018], [s * 0.018, s * 0.5]]) { const l = x.createRadialGradient(c, c, 0, c, c, Math.max(w, h)); l.addColorStop(0, "rgba(255,250,225,1)"); l.addColorStop(1, "rgba(255,230,160,0)"); x.fillStyle = l; x.fillRect(c - w, c - h, w * 2, h * 2); }
  });
  const POLVO = sprite(32, (x, s) => { const c = s / 2, g = x.createRadialGradient(c, c, 0, c, c, c); g.addColorStop(0, "rgba(255,246,210,1)"); g.addColorStop(0.35, "rgba(240,205,120,.65)"); g.addColorStop(1, "rgba(240,205,120,0)"); x.fillStyle = g; x.fillRect(0, 0, s, s); });
  const TIPOS = [ESTRELLA, DESTELLO, POLVO];
  let P = [], vivo = false, ultimo = 0, W = 0, H = 0, fuentes = [];
  function medir() { W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; }
  const nueva = (x, y, o = {}) => {
    const tipo = o.tipo ?? (Math.random() < 0.38 ? 0 : Math.random() < 0.55 ? 1 : 2), a = o.ang ?? -Math.PI / 2 + (Math.random() - 0.5) * (o.abre ?? 2.6), v = (o.vel ?? 260) * (0.35 + Math.random() * 0.9);
    P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: tipo, r: (tipo === 2 ? 3 + Math.random() * 6 : tipo === 1 ? 14 + Math.random() * 34 : 10 + Math.random() * 18) * (o.tam ?? 1), rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 3, vida: (o.vida ?? 2.6) * (0.6 + Math.random() * 0.7), edad: 0, fase: Math.random() * 6.3, ritmo: 4 + Math.random() * 9, sube: o.sube ?? -26, frena: o.frena ?? 1.7 });
  };
  function paso(ahora) {
    if (!vivo) return;
    const dt = Math.min(0.3, (ahora - (ultimo || ahora)) / 1000); ultimo = ahora;   // si el teléfono va lento, salta cuadros sin alargar el efecto
    for (const f of fuentes) { f.acum += dt * f.ritmo; while (f.acum > 1) { f.acum--; nueva(f.x() + (Math.random() - 0.5) * f.ancho, f.y(), f.o); } }
    if (ambiente) while (P.length < ambiente) { nueva(Math.random() * W, H + 20, { tipo: Math.random() < 0.25 ? 0 : Math.random() < 0.3 ? 1 : 2, vel: 14, abre: 0.9, vida: 9 + Math.random() * 8, tam: 0.42, sube: -4, frena: 0.05 }); P[P.length - 1].edad = Math.random() * 6; P[P.length - 1].y = Math.random() * H; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    P = P.filter((p) => {
      p.edad += dt; if (p.edad > p.vida) return false;
      const fr = Math.exp(-p.frena * dt); p.vx *= fr; p.vy = p.vy * fr + p.sube * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const u = p.edad / p.vida, entra = Math.min(1, u * 8), sale = 1 - Math.pow(u, 3), brillo = 0.55 + 0.45 * Math.sin(p.edad * p.ritmo + p.fase);
      ctx.globalAlpha = Math.max(0, entra * sale * (p.t === 1 ? brillo * brillo : brillo));
      const s = p.r * (p.t === 1 ? 0.6 + 0.6 * brillo : 1);
      ctx.globalCompositeOperation = p.t === 0 ? "source-over" : "lighter";
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t === 1 ? 0 : p.rot); ctx.drawImage(TIPOS[p.t], -s, -s, s * 2, s * 2); ctx.restore();
      return true;
    });
    ctx.globalAlpha = 1;
    if (P.length || fuentes.length || ambiente) requestAnimationFrame(paso); else { vivo = false; canvas.style.display = "none"; }
  }
  const arrancar = () => { if (!vivo) { vivo = true; ultimo = 0; medir(); canvas.style.display = "block"; requestAnimationFrame(paso); } };
  addEventListener("resize", medir);
  document.addEventListener("visibilitychange", () => { ultimo = 0; });
  return {
    estallido(x, y, n, o) { arrancar(); for (let i = 0; i < n; i++) nueva(x, y, o); },
    fuente(x, y, ancho, ritmo, o) { arrancar(); const f = { x, y, ancho, ritmo, o, acum: 0 }; fuentes.push(f); return () => { fuentes = fuentes.filter((g) => g !== f); }; },
    iniciar: arrancar,
  };
};
