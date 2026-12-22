(() => {
  const E = window.EVENTO, $ = (id) => document.getElementById(id), $$ = (s) => [...document.querySelectorAll(s)];
  const texto = (id, t) => { const el = $(id); el.textContent = t; return el; };
  const animar = document.documentElement.classList.contains("anim") && !!window.gsap;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  if (animar) gsap.registerPlugin(ScrollTrigger);

  // ---------- Datos ----------
  const codigo = new URLSearchParams(location.search).get("i");
  const invitado = (E.invitados || []).find((g) => g.codigo === codigo) || null;
  if (invitado) {
    texto("para", `Para ${invitado.nombre}`).hidden = false;
    $("saludo").hidden = false;
    $("saludo").textContent = /^familia/i.test(invitado.nombre) ? `Querida ${invitado.nombre}:` : `Hola, ${invitado.nombre}:`;
  }
  texto("celebracion", E.celebracion);
  texto("firma", E.bebe ? `${E.papas} y el pequeño ${E.bebe}` : E.papas);
  texto("d-celebracion", E.celebracion); texto("d-papas", E.papas); texto("d-fecha", E.fechaTexto); texto("d-hora", E.horaTexto);
  texto("d-lugar", E.lugar); texto("d-direccion", E.direccion); texto("u-lugar", E.lugar); texto("u-direccion", E.direccion);
  $("btn-mapa").href = E.mapa || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${E.lugar}, ${E.direccion}`.replace(/\s+/g, " "))}`;
  const mensaje = invitado ? `${E.mensaje}\n— ${invitado.nombre}` : E.mensaje;
  $("btn-whats").href = `https://wa.me/${(E.whatsapp || "").replace(/\D/g, "")}?text=${encodeURIComponent(mensaje)}`;

  // Cuenta regresiva
  const inicio = new Date(E.inicio);
  function tic() {
    const r = Math.max(0, inicio - Date.now()), d = Math.floor(r / 864e5), h = Math.floor(r / 36e5) % 24, m = Math.floor(r / 6e4) % 60;
    texto("c-dias", d); texto("c-horas", h); texto("c-min", m);
  }
  tic(); setInterval(tic, 30000);

  // ---------- Música (nunca suena sola) ----------
  const boton = $("musica");
  let musica = null, sonando = false;
  boton.addEventListener("click", () => {
    musica ||= window.crearMusica(E.musica);
    sonando = !sonando;
    sonando ? musica.tocar() : musica.pausar();
    boton.classList.toggle("sonando", sonando);
    boton.setAttribute("aria-pressed", String(sonando));
    boton.setAttribute("aria-label", sonando ? "Silenciar música" : "Activar música");
  });

  // ---------- Recorrido ----------
  function entradaPagina() {
    boton.hidden = false;
    if (!animar) return;
    gsap.from(boton, { scale: 0, duration: 0.6, ease: "back.out(2)" });
    ScrollTrigger.batch(".aparece", { start: "top 90%", onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out", stagger: 0.08, overwrite: "auto" }) });
    $$(".seccion .titulo, .despedida .titulo").forEach((t) => gsap.fromTo(t, { clipPath: "inset(-30% 110% -30% -10%)" }, { clipPath: "inset(-30% -10% -30% -10%)", duration: 1.3, ease: "power1.inOut", clearProps: "clipPath", scrollTrigger: { trigger: t, start: "top 85%" } }));
    // profundidad: cada capa se mueve a su ritmo
    $$(".capa").forEach((c) => gsap.fromTo(c, { "--py": "0px" }, { "--py": `${c.dataset.v}px`, ease: "none", scrollTrigger: { trigger: c.closest("section"), start: "top bottom", end: "bottom top", scrub: 0.6 } }));
    gsap.from(".osito-final", { y: 60, scale: 0.8, opacity: 0, duration: 1.2, ease: "back.out(1.4)", scrollTrigger: { trigger: ".escena-final", start: "top 80%" } });
    const amb = window.crearChispas($("brillos"), { ambiente: innerWidth > 700 ? 18 : 10 });
    amb.iniciar();
    ScrollTrigger.refresh();
  }

  // ---------- Apertura ----------
  const intro = $("intro"), abrirBtn = $("abrir"), carta = $("carta");
  const desbloquear = () => document.body.classList.remove("bloqueado");
  let abierto = false;
  const humo = animar ? window.crearHumo($("humo")) : null;
  const chispas = animar ? window.crearChispas($("chispas")) : null;
  if (animar) {
    gsap.set("#titulo span", { clipPath: "inset(-20% 110% -20% -10%)" });
    gsap.set("#oso-rey", { scale: 0.6, opacity: 0, transformOrigin: "50% 90%" });
    gsap.ticker.lagSmoothing(0);
    gsap.from(".cuarto > *", { opacity: 0, y: 30, duration: 1.2, ease: "power2.out", stagger: 0.06 });
    gsap.from("#aviso", { opacity: 0, y: -14, duration: 1, delay: 0.3 });
    gsap.from(".escena-sobre", { opacity: 0, y: 40, rotation: -6, duration: 1.1, delay: 0.15, ease: "back.out(1.4)" });
    gsap.from("#pista", { opacity: 0, duration: 0.8, delay: 0.9 });
  }
  const listas = Promise.all($$(".carta img, #oso-rey").map((i) => i.decode().catch(() => {})));

  async function abrir() {
    if (abierto) return;
    abierto = true;
    abrirBtn.classList.add("abierto");
    scrollTo(0, 0);
    if (!animar) { intro.hidden = true; desbloquear(); entradaPagina(); return; }
    await Promise.race([listas, espera(1200)]);
    gsap.killTweensOf(".cuarto > *, #aviso, .escena-sobre, #pista");
    const W = innerWidth, H = innerHeight, sob = $("sobre").getBoundingClientRect(), boca = { x: (sob.left + sob.width / 2) / W, y: (sob.top + sob.height * 0.08) / H };
    const cartaH = carta.offsetHeight, recorte = { v: 42 };
    const tl = gsap.timeline();
    // 1. el sobre se mueve para llamar la atención
    tl.to("#aviso, #pista", { opacity: 0, y: (i) => (i ? 16 : -16), duration: 0.4 }, 0)
      .to("#sobre", { keyframes: { rotation: [0, -4, 3.5, -2.5, 1, 0], scale: [1, 1.04, 1.04, 1.03, 1.02, 1] }, duration: 0.7, ease: "sine.inOut" }, 0)
    // 2. se rompe el sello y la solapa se levanta en 3D
      .to("#sello", { scale: 1.25, duration: 0.18, ease: "power2.out" }, 0.55)
      .to("#sello", { scale: 0, rotation: 60, y: -26, opacity: 0, duration: 0.4, ease: "back.in(1.6)" }, 0.73)
      .add(() => { const r = $("sello").getBoundingClientRect(); chispas.estallido(r.left + r.width / 2, r.top + r.height / 2, 26, { vel: 220, abre: 6.3, vida: 1.2, tam: 0.7, sube: 0 }); }, 0.8)
      .to("#solapa", { rotationX: 180, duration: 1.05, ease: "power2.inOut" }, 0.85)
      .set("#solapa", { zIndex: 1 }, 1.36)
    // 3. la tarjeta empieza a salir; 4. el humo azul brota
      .add(() => { if (humo) { humo.iniciar(boca.x, boca.y); gsap.fromTo(humo.estado, { p: 0, f: 0 }, { p: 1, duration: 4.2, ease: "power2.out" }); gsap.to(humo.estado, { f: 1, duration: 0.9, ease: "power1.out" }); } }, 1.45)
      .to(carta, { y: -cartaH * 0.6, duration: 1.4, ease: "power2.out", onUpdate() { const sube = -gsap.getProperty(carta, "y") / cartaH * 100; recorte.v = Math.max(0, 42 - sube); carta.style.clipPath = `inset(0 0 ${recorte.v}% 0)`; } }, 1.55)
    // 6. estrellas, chispas y destellos
      .add(() => {
        const x = boca.x * W, y = boca.y * H;
        chispas.estallido(x, y, 70, { vel: 440, abre: 2.9, vida: 2.8 });
        chispas.estallido(x, y, 24, { vel: 190, abre: 3.6, vida: 3.4, tam: 1.2 });
        const fin = chispas.fuente(() => x, () => y, sob.width * 0.6, 30, { vel: 300, abre: 2.4, vida: 2.4 });
        setTimeout(fin, 1700);
      }, 1.7)
    // 8. la tarjeta crece y ocupa la pantalla; el sobre se va
      .add(() => {
        const r = carta.getBoundingClientRect(), z = Math.max(W / r.width, H / r.height) * 1.04;
        gsap.to(carta, { x: `+=${W / 2 - (r.left + r.width / 2)}`, y: `+=${H / 2 - (r.top + r.height / 2)}`, scale: z, duration: 1.3, ease: "power3.inOut" });
      }, 3.05)
      .to(".s-fondo, .s-frente, #solapa", { y: H * 0.55, rotation: 6, opacity: 0, duration: 1.0, ease: "power2.in" }, 3.0)
      .to(".cuarto", { opacity: 0, duration: 0.8 }, 3.3)
      .add(() => { desbloquear(); }, 4.0)
      .to(intro, { opacity: 0, duration: 0.6, ease: "power1.inOut" }, 4.15)
      .add(() => { if (humo) gsap.to(humo.estado, { f: 0, duration: 1.6, ease: "power1.inOut", onComplete: () => humo.detener() }); }, 3.9)
    // 9. el mensaje principal
      .to("#oso-rey", { scale: 1, opacity: 1, duration: 1.1, ease: "back.out(1.5)" }, 4.2)
      .to("#titulo span", { clipPath: "inset(-20% -10% -20% -10%)", duration: 1.2, ease: "power1.inOut", stagger: 0.45, clearProps: "clipPath" }, 4.4)
      .add(() => { const t = $("titulo").getBoundingClientRect(); chispas.estallido(t.left + t.width * 0.2, t.top + t.height * 0.3, 10, { vel: 120, abre: 6.3, vida: 1.8, tam: 0.7, sube: -10 }); chispas.estallido(t.right - t.width * 0.15, t.bottom - t.height * 0.2, 10, { vel: 120, abre: 6.3, vida: 1.8, tam: 0.7, sube: -10 }); }, 5.3)
      .add(() => { intro.style.display = "none"; entradaPagina(); }, 4.8);
    if (localStorage.getItem(`visto:${E.id}`)) tl.timeScale(1.3);
    localStorage.setItem(`visto:${E.id}`, "1");
  }
  abrirBtn.addEventListener("click", abrir);
})();
