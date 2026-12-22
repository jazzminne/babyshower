// ============================================================
//  DATOS DEL BABY SHOWER · cambia solo este archivo
//  (nombres, fecha, lugar, WhatsApp, mapa e invitados)
// ============================================================
window.EVENTO = {
  id: "baby-principe",

  celebracion: "Baby Shower",
  papas: "Daniela y Rodrigo",
  bebe: "",                                   // opcional: el nombre del bebé, si ya lo tienen

  fechaTexto: "Sábado 13 de marzo de 2027",
  horaTexto: "4:00 PM",
  inicio: "2027-03-13T16:00:00-07:00",        // para la cuenta regresiva (-07:00 = hora de Nayarit)

  lugar: "Jardín Los Encinos",
  direccion: "Calle Miguel Hidalgo 210,\nCol. Centro, 63940 Ixtlán del Río, Nayarit",   // \n = salto de línea
  // Link de Google Maps. Vacío = se busca la dirección de arriba.
  mapa: "",

  // WhatsApp para confirmar: lada + número, solo dígitos (ej. 523241234567).
  // Vacío = el invitado elige a quién mandarlo.
  whatsapp: "",
  mensaje: "¡Hola! Confirmo mi asistencia al Baby Shower. ¡Muchas gracias por la invitación!",

  // Música: vacío = cajita musical de muestra. Para otra canción: "cancion.mp3"
  musica: "",

  // Invitados · su link: .../baby-principe/?i=CODIGO
  invitados: [
    { codigo: "a4p7", nombre: "Familia Pérez" },
    { codigo: "m2r8", nombre: "Tía Mónica" },
    { codigo: "c6l3", nombre: "Carla y Luis" },
  ],
};
