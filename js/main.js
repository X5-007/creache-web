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

// =========================================================
// LOGO Y BOTÓN QUE "VUELAN" AL MENÚ
// Al bajar, la calavera, la palabra CREACHE y el botón
// "Ver paquetes y precios" del inicio se encogen y viajan
// hasta su lugar en el menú flotante. Al subir, regresan.
// El movimiento sigue al scroll (si te detienes, se detienen).
// Solo se usa transform y opacity: es lo más ligero posible.
// =========================================================
(function () {
  const html = document.documentElement;
  const brandLink = document.querySelector(".header .brand");
  const brandIcon = document.querySelector(".header .brand__icon");
  const mainCta = document.querySelector(".header .nav-cta--main");
  const ghostCta = document.querySelector(".header .nav-cta--ghost");

  // range: en qué parte del recorrido se mueve cada pieza (0 = arriba, 1 = llegó).
  // "Ver paquetes" llega un poco antes y "Ver resultados" un poco después,
  // para que los dos botones no se toquen en el camino.
  const pieces = [
    { src: document.querySelector(".hero__icon"), dst: brandIcon, show: brandLink, fit: "width", range: [0, 1] },
    { src: document.querySelector(".hero__title img"), dst: document.querySelector(".header .brand__word"), show: brandLink, fit: "width", range: [0, 1] },
    { src: document.querySelector(".fly-cta"), dst: mainCta, show: mainCta, fit: "height", range: [0, 0.85] },
    { src: document.querySelector(".fly-cta-2"), dst: ghostCta, show: ghostCta, fit: "height", range: [0.15, 1] },
  ];
  if (pieces.some((p) => !p.src || !p.dst || !p.show)) return;
  const targets = [brandLink, mainCta, ghostCta];

  // Sin animación de recorrido: teléfonos sencillos o "reducir movimiento"
  const simple = () =>
    html.classList.contains("lite") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let distance = 400; // pixeles de scroll que dura el viaje
  let ready = false;
  let ticking = false;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  // Mide dónde está cada pieza (sin movimiento) y dónde debe llegar
  function measure() {
    pieces.forEach((p) => {
      p.src.style.transform = "";
      p.src.style.opacity = "";
    });
    const y = window.scrollY;
    pieces.forEach((p) => {
      const s = p.src.getBoundingClientRect();
      let d = p.dst.getBoundingClientRect();
      p.sx = s.left + s.width / 2;
      p.sy = s.top + y + s.height / 2; // posición en la página
      p.sw = s.width;
      p.sh = s.height;
      // En celular la palabra CREACHE no cabe en el menú:
      // viaja hacia la calavera y se funde con ella.
      p.merge = d.width === 0;
      if (p.merge) d = brandIcon.getBoundingClientRect();
      p.dx = d.left + d.width / 2; // posición fija en la pantalla (menú)
      p.dy = d.top + d.height / 2;
      p.dw = p.merge ? s.width * 0.08 : d.width;
      p.dh = p.merge ? s.height * 0.08 : d.height;
    });
    // Si los dos botones del inicio están uno encima del otro (celular),
    // "Ver paquetes" sale un poco antes que "Ver resultados" para no encimarse.
    // Si están lado a lado (computadora), suben juntos en paralelo.
    const stacked = Math.abs(pieces[2].sy - pieces[3].sy) > pieces[2].sh * 0.5;
    pieces[2].range = stacked ? [0, 0.8] : [0, 1];
    pieces[3].range = stacked ? [0.2, 1] : [0, 1];
    distance = clamp(window.innerHeight * 0.55, 220, 460);
    ready = true;
    update();
  }

  function update() {
    ticking = false;
    if (!ready) return;
    const y = window.scrollY;
    const progress = clamp(y / distance, 0, 1);
    const docked = new Set(); // elementos de la barra que ya deben verse
    let anyFlying = false;

    pieces.forEach((p) => {
      const [a, b] = p.range;
      const local = clamp((progress - a) / (b - a), 0, 1);
      const e = simple() ? (progress >= 1 ? 1 : 0) : ease(local);
      // Nunca se ven dos copias a la vez: la pieza que vuela es la única visible
      // y, justo al llegar, se cambia de golpe por la de la barra.
      p.docked = e >= 0.985;
      if (progress > 0) anyFlying = true;

      if (e === 0) {
        p.src.style.transform = "";
        p.src.style.opacity = "";
        p.src.style.pointerEvents = "";
        return;
      }
      const naturalY = p.sy - y;
      // Los botones primero se alinean de lado y después suben (no rozan al vecino)
      const ex = p.fit === "height" && !simple() ? 1 - Math.pow(1 - local, 2) : e;
      const tx = (p.dx - p.sx) * ex;
      const ty = (p.dy - naturalY) * e;
      // Los botones se encogen hasta caber en su lugar de la barra
      const ratio = p.fit === "width" ? p.dw / p.sw : Math.min(p.dw / p.sw, p.dh / p.sh);
      // Los botones se encogen primero y luego viajan (ocupan menos espacio en el camino)
      const se = p.fit === "height" ? 1 - Math.pow(1 - local, 3) : e;
      const scale = 1 + (ratio - 1) * (simple() ? e : se);
      p.src.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      // La palabra que se funde con la calavera se desvanece un poco antes
      const hidden = p.merge ? clamp((e - 0.55) / 0.35, 0, 1) : p.docked ? 1 : 0;
      p.src.style.opacity = String(1 - hidden);
      p.src.style.pointerEvents = p.docked ? "none" : "";
    });

    // El logo de la barra aparece cuando llegan la calavera y la palabra
    if (pieces[0].docked && pieces[1].docked) docked.add(brandLink);
    if (pieces[2].docked) docked.add(mainCta);
    if (pieces[3].docked) docked.add(ghostCta);

    targets.forEach((t) => {
      const on = docked.has(t);
      t.style.opacity = on ? "1" : "0";
      t.style.pointerEvents = on ? "auto" : "none";
    });
    html.classList.toggle("is-flying", anyFlying);
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  // Las animaciones de entrada del inicio mueven las piezas; se mide al terminar.
  // Se quita la clase "anim" para que las piezas puedan pasar por encima del menú.
  document.querySelectorAll(".hero .anim").forEach((el) => {
    el.addEventListener("animationend", (ev) => {
      if (ev.target !== el) return;
      el.classList.remove("anim");
      measure();
    });
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => requestAnimationFrame(measure));
  window.addEventListener("load", measure);
  // Por si las animaciones de entrada están desactivadas
  setTimeout(measure, 3200);
})();
