/* =========================================================
   CREACHE — Funciones de la página
   ========================================================= */

// ---------- Pantalla de entrada ----------
// Se puede saltar tocándola y se elimina al terminar para no ocupar memoria.
const intro = document.getElementById("intro-screen");
if (intro) {
  intro.addEventListener("click", () => intro.classList.add("is-skipping"));
  intro.addEventListener("animationend", (e) => {
    if (e.target === intro && e.animationName === "introOut") intro.remove();
  });
}

// ---------- Sombra del menú al hacer scroll ----------
const header = document.getElementById("header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- Menú en celular (desplegable) ----------
const nav = document.getElementById("nav");
const navToggle = document.getElementById("nav-toggle");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}

navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("click", (e) => {
  if (!header.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

// ---------- Marca en el menú la sección que se está viendo ----------
const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  navLinks.forEach((a) => {
    const section = document.querySelector(a.getAttribute("href"));
    if (section) sectionObserver.observe(section);
  });
}

// ---------- Frases resaltadas: se "pintan" cuando aparecen ----------
const highlights = document.querySelectorAll("mark.hl");
if ("IntersectionObserver" in window) {
  const hlObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-on");
          hlObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  highlights.forEach((m) => hlObserver.observe(m));
} else {
  highlights.forEach((m) => m.classList.add("is-on"));
}

// ---------- Video destacado: se abre en una ventana dentro de la página ----------
const featureVideo = document.getElementById("feature-video");
const videoModal = document.getElementById("video-modal");
const videoFrame = document.getElementById("video-modal-frame");
const videoLink = document.getElementById("video-modal-link");

featureVideo.addEventListener("click", () => {
  // Si el navegador no soporta la ventana, abre el video en TikTok
  if (typeof videoModal.showModal !== "function") {
    window.open(featureVideo.dataset.link, "_blank", "noopener");
    return;
  }
  videoFrame.innerHTML = `<iframe src="${featureVideo.dataset.video}" title="Video de Hamburguesas El Gallo"
    allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  videoLink.href = featureVideo.dataset.link;
  videoModal.showModal();
  if (typeof window.gtag === "function") window.gtag("event", "ver_video_destacado");
});

function closeVideo() {
  videoModal.close();
}

document.getElementById("video-modal-close").addEventListener("click", closeVideo);
// Cerrar al tocar fuera del video
videoModal.addEventListener("click", (e) => {
  if (e.target === videoModal) closeVideo();
});
// Al cerrar, se detiene el video
videoModal.addEventListener("close", () => {
  videoFrame.innerHTML = "";
});

// ---------- Modo ligero para teléfonos sencillos ----------
// Si el equipo tiene poca memoria o pocos núcleos, se apagan las animaciones
// que se repiten sin parar (pulsos, elementos flotando). Las demás se quedan.
const lowEnd =
  (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
  (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
if (lowEnd) document.documentElement.classList.add("lite");

// ---------- Animaciones automáticas de textos ----------
// Títulos, subtítulos y notas de cada sección aparecen con movimiento.
document.querySelectorAll(".section .eyebrow").forEach((el) => el.classList.add("reveal", "reveal--left"));
document
  .querySelectorAll(".section h2, .section__lead, .note, .price-from, .faq details, .closing__lead, .closing__checks, .closing__phone")
  .forEach((el) => el.classList.add("reveal"));

// Los elementos de una misma lista aparecen uno tras otro (efecto cascada)
document.querySelectorAll(".stats, .steps, .plans, .faq, .mini-cases").forEach((list) => {
  [...list.children].forEach((child, i) => child.style.setProperty("--i", i));
});

// Los números grandes "rebotan" un poco al aparecer
document.querySelectorAll(".step__num, .price-from strong").forEach((el) => el.classList.add("pop"));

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

// ---------- Cifras que cuentan hacia arriba (+9.8 M, +30, 6 M, 10) ----------
// Al terminar, el texto queda exactamente igual que el original.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function countUp(el) {
  const original = el.textContent;
  const match = original.match(/^(\D*)([\d.]+)(.*)$/);
  if (!match || reduceMotion) return;
  const [, prefix, numText, suffix] = match;
  const target = parseFloat(numText);
  const decimals = (numText.split(".")[1] || "").length;
  const duration = 1300;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // empieza rápido y frena al final
    el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
    if (progress < 1) requestAnimationFrame(frame);
    else el.textContent = original;
  }
  requestAnimationFrame(frame);
}

if ("IntersectionObserver" in window) {
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  document.querySelectorAll(".stat strong, .case__stats dt").forEach((el) => countObserver.observe(el));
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
