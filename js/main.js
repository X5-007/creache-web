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
reel.poster = `assets/video/reel-${lado}.jpg?v=4`;
reel.src = `assets/video/reel-${lado}.mp4?v=4`;
const marca = () => {
  pausa.classList.toggle("en-pausa", detenido);
  pausa.setAttribute("aria-label", detenido ? "Reproducir el video" : "Pausar el video");
};
const mueve = () => { if (detenido) reel.pause(); else { const p = reel.play(); if (p) p.catch(() => {}); } };
pausa.addEventListener("click", () => { detenido = !detenido; marca(); mueve(); });
marca();
if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { if (e.isIntersecting) mueve(); else reel.pause(); }).observe(reel);
else mueve();

// ---------- Reproductor: un solo video a la vez, con sonido ----------
const cine = document.getElementById("cine");
const cineVideo = document.getElementById("cine-video");
document.querySelectorAll(".ver").forEach((b) => {
  b.addEventListener("click", () => {
    cineVideo.poster = b.querySelector("img").src;
    cineVideo.src = b.dataset.video;
    cine.showModal();
    reel.pause();
    const p = cineVideo.play();
    if (p) p.catch(() => {});
    window.gtag("event", "ver_video", { video: b.dataset.video.split("/").pop() });
  });
});
cine.addEventListener("click", (e) => { if (e.target === cine) cine.close(); });
document.getElementById("cine-x").addEventListener("click", () => cine.close());
cineVideo.addEventListener("ended", () => cine.close());
cine.addEventListener("close", () => {
  cineVideo.pause();
  cineVideo.removeAttribute("src");
  cineVideo.load();
  if (reel.getBoundingClientRect().bottom > 0) mueve();
});

// ---------- El trabajo: una pestaña a la vez ----------
const fichas = [...document.querySelectorAll('[role="tab"]')];
const elige = (t) => fichas.forEach((f) => {
  const si = f === t;
  f.setAttribute("aria-selected", String(si));
  f.tabIndex = si ? 0 : -1;
  document.getElementById(f.getAttribute("aria-controls")).hidden = !si;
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
elige(fichas[0]);

// ---------- Avance de lectura y frase que se enciende al bajar ----------
const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const avance = document.getElementById("avance");
const frase = document.getElementById("frase");
if (!calma) frase.innerHTML = frase.textContent.split(" ").map((p) => `<span>${p}</span>`).join(" ");
const palabras = [...frase.querySelectorAll("span")];
const alBajar = () => {
  const total = document.documentElement.scrollHeight - innerHeight;
  avance.style.transform = `scaleX(${total > 0 ? Math.min(1, scrollY / total) : 0})`;
  const c = frase.getBoundingClientRect();
  const k = (innerHeight * 0.88 - c.top) / (innerHeight * 0.5);
  palabras.forEach((s, i) => { s.style.opacity = k * palabras.length > i ? 1 : 0.16; });
};
window.addEventListener("scroll", alBajar, { passive: true });
window.addEventListener("resize", alBajar);
alBajar();

// ---------- La cifra sube sola la primera vez que se ve ----------
const cifra = document.querySelector("[data-cuenta]");
if (!calma && "IntersectionObserver" in window) {
  const ojo = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    ojo.disconnect();
    const fin = Number(cifra.dataset.cuenta);
    const t0 = performance.now();
    const paso = (t) => {
      const u = Math.min(1, (t - t0) / 1300);
      cifra.textContent = (fin * (1 - Math.pow(1 - u, 4))).toFixed(1);
      if (u < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }, { threshold: 0.4 });
  ojo.observe(cifra);
}

// ---------- Cuenta: con cuántos clientes se paga el servicio ----------
const deja = document.getElementById("deja");
const PRECIO_MES = 14000;
deja.addEventListener("input", () => {
  const v = Number(deja.value);
  const n = v > 0 ? Math.ceil(PRECIO_MES / v) : 0;
  document.getElementById("cuenta").innerHTML = n ? `Se paga con <b>${n.toLocaleString("es-MX")} ${n === 1 ? "cliente nuevo" : "clientes nuevos"}</b> al mes.` : "Escribe una cantidad.";
});

// ---------- Cuatro preguntas que terminan en WhatsApp con todo escrito. No se guarda nada ----------
const PREGUNTAS = [
  ["¿Qué negocio tienes?", "Giro", ["Restaurante o comida", "Tienda", "Salud o belleza", "Gimnasio", "Escuela", "Otro"]],
  ["¿En qué ciudad está?", "Ciudad", ["Colima", "Manzanillo", "Tecomán", "Otra"]],
  ["¿Cuánto vendes al mes?", "Ventas al mes", ["Menos de $50 mil", "$50 a $150 mil", "$150 a $500 mil", "Más de $500 mil", "Prefiero no decir"]],
  ["¿Qué quieres lograr?", "Quiero", ["Más clientes nuevos", "Que mi ciudad me conozca", "Dejar de hacerlo yo"]]
];
const quiz = { t: document.getElementById("quiz-t"), o: document.getElementById("quiz-o"), f: document.getElementById("quiz-f"), r: document.getElementById("quiz-r"), a: [...document.querySelectorAll(".quiz__a i")] };
let dicho = [];
const contacto = (boton) => {
  window.gtag("event", "clic_whatsapp", { boton });
  if (typeof window.fbq === "function") window.fbq("track", "Contact", { content_name: boton });
};
function pregunta(mueve) {
  const n = dicho.length, fin = n === PREGUNTAS.length;
  quiz.a.forEach((x, i) => { x.className = i <= n ? "on" : ""; });
  quiz.r.hidden = !n; quiz.f.hidden = !fin; quiz.o.hidden = fin;
  quiz.o.textContent = quiz.f.textContent = "";
  if (!fin) {
    quiz.t.textContent = PREGUNTAS[n][0];
    PREGUNTAS[n][2].forEach((op) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = op.replace(" mil", "\u00a0mil"); b.dataset.wa = `Pregunta ${n + 1}`;
      b.addEventListener("click", () => { dicho.push(op); window.gtag("event", "pregunta", { numero: n + 1 }); pregunta(true); });
      quiz.o.append(b);
    });
  } else {
    const empieza = dicho[2] === "Menos de $50 mil";   // a quien va empezando le conviene la promoción
    quiz.t.textContent = empieza ? "Empieza con 3 videos por $3,000" : "Listo, ya está tu mensaje";
    const texto = ["Hola Pablo, quiero saber si mi giro está libre.", ...PREGUNTAS.map((q, i) => `${q[1]}: ${dicho[i]}`)].join("\n");
    const p = document.createElement("p");
    p.textContent = empieza ? "Es un solo pago y te dice si funciona para ti. Si prefieres el servicio de 4 meses, escríbeme." : "Se abre WhatsApp con tus respuestas. Tú solo lo mandas.";
    const wa = document.createElement("a");
    wa.href = "https://wa.me/523123035923?text=" + encodeURIComponent(texto); wa.target = "_blank"; wa.rel = "noopener";
    wa.className = empieza ? "btn btn--linea" : "btn"; wa.textContent = empieza ? "Escribir por WhatsApp" : "Mandar por WhatsApp"; wa.dataset.wa = "cuatro preguntas";
    wa.addEventListener("click", () => contacto("cuatro preguntas"));
    const caja = document.createElement("div"); caja.className = "quiz__b";
    if (empieza) { const c = document.createElement("a"); c.className = "btn"; c.href = "arranque/"; c.textContent = "Elegir mi día"; caja.append(c); }
    caja.append(wa);
    const yo = document.createElement("p"); yo.className = "quiz__y";
    const foto = document.createElement("img"); foto.src = "assets/img/pablo-ache.jpg"; foto.alt = ""; foto.width = foto.height = 48;
    yo.append(foto, "Te contesta Pablo, fundador de Creache.");
    quiz.f.append(p, caja, yo);
  }
  if (mueve) quiz.t.focus({ preventScroll: true });
}
quiz.r.addEventListener("click", () => { dicho.pop(); pregunta(true); });
pregunta(false);

// ---------- Bono de la promoción: se muestra y se quita solo, según arranque/config.js ----------
const bono = (window.ARRANQUE || {}).bono;
const hoy = new Date(Date.now() - 6 * 36e5).toISOString().slice(0, 10);
if (bono && bono.activo && hoy <= bono.hasta) document.getElementById("promo-bono").hidden = false;

// ---------- Medición de clics a WhatsApp ----------
document.querySelectorAll("a[data-wa]").forEach((link) => {
  link.addEventListener("click", () => {
    contacto(link.dataset.wa);
  });
});

document.getElementById("year").textContent = new Date().getFullYear();
