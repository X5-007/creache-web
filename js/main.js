/* =========================================================
   CREACHE — Funciones de la página
   ========================================================= */

// Número de WhatsApp con código de país (52 = México), sin espacios ni signos.
const WHATSAPP_NUMBER = "523123035923";

// ---------- Menú móvil ----------
const navToggle = document.getElementById("nav-toggle");
const nav = document.getElementById("nav");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}

navToggle.addEventListener("click", () => {
  setMenu(!nav.classList.contains("is-open"));
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

// ---------- Sombra del encabezado al hacer scroll ----------
const header = document.getElementById("header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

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
    { threshold: 0.12 }
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// ---------- Filtro del portafolio ----------
const filterButtons = document.querySelectorAll(".filter");
const portfolioItems = document.querySelectorAll("#portafolio [data-category]");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((b) => {
      const active = b === button;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });

    portfolioItems.forEach((item) => {
      const show = filter === "todos" || item.dataset.category === filter;
      item.classList.toggle("is-hidden", !show);
      if (show) item.classList.add("is-visible");
    });

    // Oculta el bloque de casos cortos si no queda ninguno visible
    const mini = document.querySelector(".mini-cases");
    if (mini) {
      const anyVisible = mini.querySelector("[data-category]:not(.is-hidden)");
      mini.classList.toggle("is-hidden", !anyVisible);
    }
  });
});

// ---------- Formulario → WhatsApp ----------
const form = document.getElementById("contact-form");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const nombre = data.get("nombre").trim();
  const negocio = data.get("negocio").trim();
  const mensaje = data.get("mensaje").trim();

  const text =
    `Hola Creache, soy ${nombre}` +
    (negocio ? ` de ${negocio}` : "") +
    `.\n\n${mensaje}`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener");
  form.reset();
});

// ---------- Año actual en el pie de página ----------
document.getElementById("year").textContent = new Date().getFullYear();
