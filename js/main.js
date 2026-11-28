/* =========================================================
   CREACHE — Funciones de la página
   ========================================================= */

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

// ---------- Portafolio: "Ver más casos" y filtro ----------
const portfolio = document.getElementById("portafolio");
const moreButton = document.getElementById("more-cases");

function showAllCases() {
  portfolio.classList.add("show-all");
  moreButton.setAttribute("aria-expanded", "true");
}

moreButton.addEventListener("click", showAllCases);

const filterButtons = portfolio.querySelectorAll(".filter");
const portfolioItems = portfolio.querySelectorAll("[data-category]");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    if (filter !== "todos") showAllCases();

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
    const mini = portfolio.querySelector(".mini-cases");
    const anyVisible = mini.querySelector("[data-category]:not(.is-hidden)");
    mini.classList.toggle("is-hidden", !anyVisible);
  });
});

// ---------- Medición de clics a WhatsApp ----------
// Cada clic en un botón de WhatsApp se registra (indicando qué botón fue:
// paquete-video, paquete-redes, flotante o cierre) en:
//  - Google Analytics: evento "clic_whatsapp"
//  - Meta Pixel (si está instalado): evento "Contact"
document.querySelectorAll("a[data-wa]").forEach((link) => {
  link.addEventListener("click", () => {
    const boton = link.dataset.wa;
    if (typeof window.gtag === "function") {
      window.gtag("event", "clic_whatsapp", { boton });
    }
    if (typeof window.fbq === "function") {
      window.fbq("track", "Contact", { content_name: boton });
    }
  });
});

// ---------- Año actual en el pie de página ----------
document.getElementById("year").textContent = new Date().getFullYear();
