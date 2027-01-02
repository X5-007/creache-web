/* =========================================================
   CREACHE: funciones de la página principal
   ========================================================= */
const id = (n) => document.getElementById(n);
const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Encabezado: al bajar aparece el botón de compra ----------
const tope = id("tope");
const inicio = id("inicio");
const alBajar = () => tope.classList.toggle("baja", inicio.getBoundingClientRect().bottom < 120);
window.addEventListener("scroll", alBajar, { passive: true });
window.addEventListener("resize", alBajar);
alBajar();

// ---------- Entrada: cuatro negocios reales, uno a la vez ----------
// Los otros tres se cargan cuando la página ya abrió, para no hacer esperar a nadie.
const negocios = inicio.dataset.negocios.split(";").map((n) => n.split("|"));
const capas = [inicio.querySelector(".abre__f"), inicio.querySelector(".abre__g")];
const pausa = id("pausa");
let turno = 0;
let detenido = quieto;
let ala = true;
const carga = (n) => capas.map((capa, i) => {
  if (capa.children[n]) return capa.children[n];
  const foto = new Image(1080, 1680);
  foto.src = `assets/img/negocios/${negocios[n][0]}${i ? "-p" : ""}.webp?v=1`;
  foto.alt = i ? `Persona de ${negocios[n][1]} en su negocio` : "";
  capa.append(foto);
  return foto;
});
const muestra = (n) => {
  const fotos = carga(n);
  Promise.all(fotos.map((f) => f.decode())).then(() => {
    turno = n;
    capas.forEach((capa, i) => [...capa.children].forEach((f) => f.classList.toggle("on", f === fotos[i])));
    id("quien").textContent = `En la foto: ${negocios[n][1]}`;
  }).catch(() => {});
};
const marca = () => {
  pausa.classList.toggle("en-pausa", detenido);
  pausa.setAttribute("aria-label", detenido ? "Seguir cambiando las fotos" : "Detener el cambio de fotos");
};
pausa.addEventListener("click", () => { detenido = !detenido; marca(); if (!detenido) muestra((turno + 1) % negocios.length); });
marca();
if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { ala = e.isIntersecting; }).observe(inicio);
window.addEventListener("load", () => setInterval(() => {
  if (!detenido && ala && !document.hidden) muestra((turno + 1) % negocios.length);
}, 4600));

// ---------- Reproductor: un solo video a la vez, con sonido ----------
const cine = id("cine");
const video = id("cine-video");
document.querySelectorAll("button.ver").forEach((b) => b.addEventListener("click", () => {
  video.src = b.dataset.video;
  cine.showModal();
  const p = video.play();
  if (p) p.catch(() => {});
  window.gtag("event", "ver_video", { video: b.dataset.video.split("/").pop() });
}));
cine.addEventListener("click", (e) => { if (e.target === cine) cine.close(); });
id("cine-x").addEventListener("click", () => cine.close());
video.addEventListener("ended", () => cine.close());
cine.addEventListener("close", () => { video.pause(); video.removeAttribute("src"); video.load(); });

// ---------- Negocios: una pestaña a la vez ----------
const fichas = [...document.querySelectorAll('[role="tab"]')];
const elige = (t) => fichas.forEach((f) => {
  const si = f === t;
  f.setAttribute("aria-selected", String(si));
  f.tabIndex = si ? 0 : -1;
  id(f.getAttribute("aria-controls")).hidden = !si;
});
fichas.forEach((f, i) => {
  f.addEventListener("click", () => elige(f));
  f.addEventListener("keydown", (e) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    const otra = fichas[(i + paso + fichas.length) % fichas.length];
    elige(otra);
    otra.focus();
  });
});

// ---------- Bono de la promoción: se muestra y se quita solo, según arranque/config.js ----------
const bono = (window.ARRANQUE || {}).bono;
const hoy = new Date(Date.now() - 6 * 36e5).toISOString().slice(0, 10);
if (bono && bono.activo && hoy <= bono.hasta) id("promo-bono").hidden = false;

// ---------- Aviso a Google cuando alguien toca WhatsApp (a Meta le avisa arranque/medir.js) ----------
document.querySelectorAll("a[data-wa]").forEach((a) => a.addEventListener("click", () => {
  window.gtag("event", "clic_whatsapp", { boton: a.dataset.wa });
}));

id("year").textContent = new Date().getFullYear();
