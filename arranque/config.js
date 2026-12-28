/* =========================================================
   PAQUETE ARRANQUE: todo lo que se cambia está aquí.
   Este archivo es público. NUNCA pegues aquí llaves ni
   contraseñas de Mercado Pago: esas van en Apps Script.
   ========================================================= */
window.ARRANQUE = {
  // Dirección de la agenda (Apps Script). Vacía = modo de prueba: fechas de ejemplo y no cobra.
  api: "https://script.google.com/macros/s/AKfycbwL2i3_QNAso6HLZgGYaoC5XWzXT5hwUfxXWjATyzXvEYbKau862RzQaq1BbOU-Mcqe9w/exec",

  // Precio en pesos. Cuando la agenda está conectada, manda el precio que diga ella.
  precio: 3000,

  // Bono de arranque de año. Se quita solo al pasar la fecha. Para quitarlo ya: activo: false
  bono: {
    activo: true,
    hasta: "2027-01-31",
    titulo: "Bono de arranque de año",
    texto: "Aparta a más tardar el 31 de enero y te llevas un cuarto reel: «Cómo llegar a tu negocio»."
  },

  // Video de bienvenida (sale media hora después del pago). Vacío = la página sale sin video.
  videoBienvenida: "",

  // Medición. El Pixel sale en Meta: Administrador de eventos.
  pixel: "",
  analytics: "G-KJ7H85CS38",

  whatsapp: "523123035923"
};
