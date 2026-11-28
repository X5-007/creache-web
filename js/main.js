/* =========================================================
   CREACHE — Funciones de la página
   ========================================================= */

// TODO: pon aquí tu número de WhatsApp con código de país, sin espacios ni signos.
// Ejemplo para México: "5213121234567"
const WHATSAPP_NUMBER = "520000000000";

// ---------- Menú móvil ----------
const navToggle = document.getElementById("nav-toggle");
const nav = document.getElementById("nav");

navToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", isOpen);
  navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
});

// Cierra el menú al elegir una opción
nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
  });
});

// ---------- Sombra del encabezado al hacer scroll ----------
const header = document.getElementById("header");
window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", window.scrollY > 10);
});

// ---------- Animación de aparición ----------
const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// ---------- Formulario → WhatsApp ----------
const form = document.getElementById("contact-form");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);

  const text =
    `Hola Creache, soy ${data.get("nombre")}` +
    (data.get("negocio") ? ` de ${data.get("negocio")}` : "") +
    `.\n\n${data.get("mensaje")}`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener");
  form.reset();
});

// ---------- Año actual en el pie de página ----------
document.getElementById("year").textContent = new Date().getFullYear();
