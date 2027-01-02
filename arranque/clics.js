/* Qué hace la gente en la página: qué ve, dónde pica y hasta dónde llega. Lo lee el agente de marketing.
   No guarda nombres, teléfonos ni nada de lo que se escribe en el formulario. Con ?yo=1 este aparato deja de contar. */
(function () {
  var C = window.ARRANQUE, PRUEBA = window.CLICS_PRUEBA;
  var yo = false; try { yo = localStorage.getItem("yo") === "1"; } catch (_) {}
  if (!PRUEBA && (!C.api || !location.hostname.endsWith("creachemarketing.com") || yo || navigator.webdriver || /bot|crawl|spider|externalhit|headless|lighthouse/i.test(navigator.userAgent))) return;

  function memo(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (_) {} return null; }
  function azar() { var s = ""; while (s.length < 14) s += Math.random().toString(36).slice(2); return s.slice(0, 14); }
  // Una visita (sid) puede ver varias páginas: cada página lleva su número
  var sid = memo("sid") || azar(), hoja = Math.min(99, Number(memo("hoja") || 0) + 1); memo("sid", sid); memo("hoja", String(hoja));
  var q = new URLSearchParams(location.search), origen = q.get("utm_source") || (q.get("fbclid") ? "facebook" : "") || memo("origen") || "", anuncio = q.get("utm_content") || memo("anuncio") || "";
  if (!origen && document.referrer) { try { var h = new URL(document.referrer).hostname; if (h !== location.hostname) origen = h.replace(/^(www|l|lm|m)\./, ""); } catch (_) {} }
  memo("origen", origen); memo("anuncio", anuncio);
  var movil = /Mobi|Android|iPhone/i.test(navigator.userAgent);
  var v = { segundos: 0, bajo: 0, zonas: {}, clics: {}, videos: {}, pasos: [] }, n = 0, ultimo = "", espera = 0, parte = "";

  /* ---------- Nombres claros para cada parte ---------- */
  var ZONA = { inicio: "Portada", pensamos: "Cómo pensamos", casos: "Casos", negocios: "Negocios", parte: "Tu parte y la nuestra", explica: "Video de 46 segundos", recibes: "Qué recibes", sigue: "Qué sigue", trabajo: "Trabajo", experiencias: "Experiencias", servicios: "Servicio y precio", empieza: "Cuatro preguntas", promocion: "Promoción $3,000", preguntas: "Preguntas", equipo: "Equipo", agenda: "Agenda" };
  function limpio(t, k) { return String(t || "").replace(/\s+/g, " ").trim().slice(0, k || 60); }
  function zona(e) {
    var s = e && e.closest && e.closest("section, header, footer, .barra, #barra"); if (!s) return "Otra parte";
    if (s._z) return s._z;
    var t = s.querySelector("h1, h2");
    return (s._z = ZONA[s.id] || (s.id === "barra" ? "Barra de abajo" : s.matches(".prod") ? "Oferta" : s.matches("header") ? "Menú" : s.matches("footer") ? "Pie de página" : limpio(t && t.textContent, 40) || "Otra parte"));
  }
  function nombre(e) {
    if (e.matches("input, textarea, select")) return "Campo: " + limpio(e.name || e.type, 20);
    if (e.closest("#dias")) return "Un día del calendario";
    if (e.closest("#horas")) return "Hora " + limpio(e.textContent, 12);
    if (e.id === "pideB") return "¿Tu hora no aparece? Solicitar horario";
    if (e.matches("label")) { var i = e.querySelector("input"); return i && i.type === "radio" ? ({ ciudad: "Ciudad: ", pago: "Pago: " }[i.name] || "Respuesta: ") + limpio(e.textContent, 20) : "Campo: " + limpio(i && i.name, 20); }
    var w = e.closest('a[href*="wa.me/"]'); if (w) return "WhatsApp (" + (w.dataset.wa || zona(e)) + ")";
    if (e.matches(".reel__v")) return "Video: " + limpio((e.getAttribute("aria-label") || "").replace(/^.*video de /, "") || "resultado", 40);
    var im = e.querySelector("img[alt]");
    return limpio(e.dataset.wa || e.textContent || e.getAttribute("aria-label") || (im && im.alt) || e.getAttribute("href"), 48);
  }
  function suma(o, k, x) { if (k && (o[k] || Object.keys(o).length < 40)) o[k] = (o[k] || 0) + (x || 1); }

  document.addEventListener("click", function (ev) {
    if (!ev.isTrusted && !PRUEBA) return;
    var e = ev.target.closest && ev.target.closest("a, button, summary, label, input, textarea, select, video");
    if (e && e.matches("input[type=radio]")) return;                  // ya se contó la etiqueta
    suma(v.clics, e ? nombre(e) : "Fuera de botón: " + zona(ev.target)); pronto();
  }, true);
  document.addEventListener("play", function (e) { if (e.target.tagName === "VIDEO" && !e.target.muted) suma(v.videos, nombre(e.target.closest(".reel__v") || e.target)); }, true);
  document.addEventListener("volumechange", function (e) { if (e.target.tagName === "VIDEO" && !e.target.muted && !e.target._o) { e.target._o = 1; suma(v.videos, nombre(e.target.closest(".reel__v") || e.target)); } }, true);
  window.addEventListener("scroll", function () { var t = document.documentElement.scrollHeight - innerHeight; if (t > 0) v.bajo = Math.max(v.bajo, Math.min(100, Math.round(scrollY / t * 100))); }, { passive: true });
  // Cada segundo a la vista: qué parte está al centro de la pantalla
  setInterval(function () {
    if (document.hidden) return; v.segundos++;
    var c = document.elementFromPoint(innerWidth / 2, innerHeight * .45); if (c) { parte = zona(c); suma(v.zonas, parte); }
    if (v.segundos === 10) manda();
  }, 1000);
  window.pasoVisita = function (p) { if (v.pasos.indexOf(p) < 0 && v.pasos.length < 14) { v.pasos.push(p); pronto(); } };

  /* ---------- Mandar: siempre va el total de esta página, así que si uno se pierde no pasa nada ---------- */
  function pares(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }).slice(0, 40).map(function (k) { return [k, o[k]]; }); }
  function pronto() { if (!espera) espera = setTimeout(function () { espera = 0; manda(); }, 6000); }
  function manda() {
    if (n >= 15) return;
    var d = { t: v.segundos, b: v.bajo, u: parte, z: pares(v.zonas), c: pares(v.clics), v: pares(v.videos), q: v.pasos }, k = JSON.stringify([d.b, d.c, d.v, d.q, Math.floor(d.t / 10)]);
    if (k === ultimo) return; ultimo = k; n++;
    var t = JSON.stringify(Object.assign({ accion: "visita", id: sid + "-" + hoja, n: n, p: location.pathname, o: origen, a: anuncio, d: movil ? "celular" : "computadora" }, d));
    try { if (!navigator.sendBeacon(C.api, new Blob([t], { type: "text/plain;charset=utf-8" }))) throw 0; }
    catch (_) { fetch(C.api, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: t }).catch(function () {}); }
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) manda(); });
  window.addEventListener("pagehide", manda);
})();
