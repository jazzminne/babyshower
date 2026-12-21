// Vals de cajita musical (melodía original de muestra, se genera en el teléfono).
// Para usar una canción propia, pon el archivo en evento.js → cancion.archivo
window.crearMusica = function (archivo) {
  if (archivo) {
    const a = new Audio(archivo); a.loop = true; a.preload = "metadata";
    return { tocar: () => a.play(), pausar: () => a.pause(), avance: () => (a.duration ? a.currentTime / a.duration : 0), falta: () => (a.duration ? a.duration - a.currentTime : 0) };
  }
  const PULSO = 0.5;
  const MELODIA = [[81, 2], [84, 1], [82, 2], [79, 1], [77, 1], [81, 1], [86, 1], [86, 2], [82, 1], [84, 2], [81, 1], [82, 1], [81, 1], [79, 1], [76, 1], [79, 1], [82, 1], [81, 3],
    [84, 2], [89, 1], [88, 2], [84, 1], [86, 1], [81, 1], [77, 1], [82, 2], [86, 1], [84, 1], [81, 1], [77, 1], [79, 1], [82, 1], [86, 1], [84, 1], [82, 1], [76, 1], [77, 3]];
  const ACORDES = [[53, 57, 60], [48, 58, 64], [50, 57, 65], [46, 58, 62], [53, 57, 60], [43, 58, 62], [48, 58, 64], [53, 57, 60], [53, 57, 60], [48, 60, 64], [50, 57, 65], [46, 58, 62], [53, 57, 60], [43, 58, 62], [48, 58, 64], [53, 57, 60]];
  const notas = [];
  let b = 0; MELODIA.forEach(([m, d]) => { notas.push([b, m, 0.2, 1.6]); b += d; });
  ACORDES.forEach((a, i) => a.forEach((m, j) => notas.push([i * 3 + j, m + (j ? 0 : 0), j ? 0.07 : 0.12, 1.3])));
  notas.sort((x, y) => x[0] - y[0]);
  const TOTAL = ACORDES.length * 3 * PULSO;
  let ctx, sal, t0 = 0, i = 0, vuelta = 0, reloj = null;
  function nota(cuando, midi, vol, dur) {
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    [[1, 1, 1], [2, 0.22, 0.6], [3.98, 0.12, 0.25]].forEach(([k, v, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * k; g.gain.setValueAtTime(0, cuando); g.gain.linearRampToValueAtTime(vol * v, cuando + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, cuando + dur * d);
      o.connect(g).connect(sal); o.start(cuando); o.stop(cuando + dur * d + 0.05);
    });
  }
  function programar() {
    while (true) {
      const [p, m, v, d] = notas[i], c = t0 + vuelta * TOTAL + p * PULSO;
      if (c > ctx.currentTime + 0.5) break;
      nota(Math.max(c, ctx.currentTime), m, v, d);
      if (++i === notas.length) { i = 0; vuelta++; }
    }
  }
  function iniciar() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    sal = ctx.createGain(); sal.gain.value = 0.8;
    const eco = ctx.createDelay(), re = ctx.createGain(); eco.delayTime.value = 0.26; re.gain.value = 0.24;
    sal.connect(ctx.destination); sal.connect(eco); eco.connect(re); re.connect(eco); re.connect(ctx.destination);
    t0 = ctx.currentTime + 0.1;
  }
  const pos = () => (ctx ? (Math.max(0, ctx.currentTime - t0) % TOTAL) : 0);
  return {
    async tocar() { if (!ctx) iniciar(); await ctx.resume(); clearInterval(reloj); programar(); reloj = setInterval(programar, 150); },
    pausar() { clearInterval(reloj); if (ctx) ctx.suspend(); },
    avance: () => pos() / TOTAL, falta: () => TOTAL - pos(),
  };
};
