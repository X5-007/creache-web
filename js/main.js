/* =========================================================
   CREACHE: funciones de la página principal
   ========================================================= */

// ---------- Pantalla de entrada (se puede saltar tocándola) ----------
const intro = document.getElementById("intro-screen");
if (intro) {
  intro.addEventListener("click", () => intro.classList.add("is-skipping"));
  intro.addEventListener("animationend", (e) => {
    if (e.target === intro && e.animationName === "introOut") intro.remove();
  });
}

// ---------- Menú ----------
const header = document.getElementById("header");
const nav = document.getElementById("nav");
const navToggle = document.getElementById("nav-toggle");

const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}
navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("click", (e) => { if (!header.contains(e.target)) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// ---------- Reel de entrada: horizontal en computadora, vertical en celular ----------
const reel = document.getElementById("reel");
const pausa = document.getElementById("reel-pausa");
const lado = window.matchMedia("(max-aspect-ratio: 1/1)").matches ? "v" : "h";
let detenido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
reel.poster = `assets/video/reel-${lado}.jpg`;
reel.src = `assets/video/reel-${lado}.mp4`;
const marca = () => {
  pausa.classList.toggle("en-pausa", detenido);
  pausa.setAttribute("aria-label", detenido ? "Reproducir el video" : "Pausar el video");
};
const mueve = () => { if (detenido) reel.pause(); else { const p = reel.play(); if (p) p.catch(() => {}); } };
pausa.addEventListener("click", () => { detenido = !detenido; marca(); mueve(); });
marca();
if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { if (e.isIntersecting) mueve(); else reel.pause(); }).observe(reel);
else mueve();

// ---------- Videos: corren en silencio al verse; tocar uno activa su sonido ----------
const clips = [...document.querySelectorAll(".clip__v")];
const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const toca = (v) => { const p = v.play(); if (p) p.catch(() => {}); };

if ("IntersectionObserver" in window) {
  const ojo = new IntersectionObserver((lista) => {
    lista.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) target.pause();
      else if (!quieto || !target.muted) toca(target);
    });
  }, { threshold: 0.35 });
  clips.forEach((b) => ojo.observe(b.querySelector("video")));
}

clips.forEach((boton) => {
  boton.addEventListener("click", () => {
    const video = boton.querySelector("video");
    const suena = video.muted;
    clips.forEach((b) => {
      b.querySelector("video").muted = true;
      b.setAttribute("aria-pressed", "false");
      b.querySelector(".clip__s").textContent = b.dataset.oir || "Oír";
    });
    if (!suena) return;
    video.muted = false;
    video.currentTime = 0;
    boton.setAttribute("aria-pressed", "true");
    boton.querySelector(".clip__s").textContent = "Silenciar";
    toca(video);
  });
});

// ---------- Bono de la promoción: se muestra y se quita solo, según arranque/config.js ----------
const bono = (window.ARRANQUE || {}).bono;
const hoy = new Date(Date.now() - 6 * 36e5).toISOString().slice(0, 10);
if (bono && bono.activo && hoy <= bono.hasta) document.getElementById("promo-bono").hidden = false;

// ---------- Medición de clics a WhatsApp ----------
document.querySelectorAll("a[data-wa]").forEach((link) => {
  link.addEventListener("click", () => {
    window.gtag("event", "clic_whatsapp", { boton: link.dataset.wa });
    if (typeof window.fbq === "function") window.fbq("track", "Contact", { content_name: link.dataset.wa });
  });
});

document.getElementById("year").textContent = new Date().getFullYear();
