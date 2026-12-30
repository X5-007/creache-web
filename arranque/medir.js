/* Medición: Google Analytics y Pixel de Meta. Solo en creachemarketing.com. */
(function () {
  var C = window.ARRANQUE, yo = false;
  // ?yo=1 marca este aparato como tuyo: tus visitas no cuentan. ?yo=0 lo quita
  try { var m = /[?&]yo=([01])/.exec(location.search); if (m) localStorage.setItem("yo", m[1]); yo = localStorage.getItem("yo") === "1"; } catch (_) {}
  var enVivo = location.hostname.endsWith("creachemarketing.com") && !yo;
  function script(src) { var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  // El folio abre la reservación del cliente: no se manda a Analytics
  function sinFolio(u) {
    try { u = new URL(u); } catch (_) { return ""; }
    ["external_reference", "payment_id", "collection_id", "preference_id", "merchant_order_id", "order_id"].forEach(function (k) { u.searchParams.delete(k); });
    return u.href;
  }
  // El Píxel manda la dirección completa de la página: se limpia antes de cargarlo. gracias.js lee la original de LLEGADA
  window.LLEGADA = location.search;
  if (/external_reference|payment_id|collection_id|preference_id|order_id/.test(location.search)) {
    try { sessionStorage.setItem("llegada", location.search); } catch (_) {}
    history.replaceState(null, "", sinFolio(location.href) || location.pathname);
  }
  if (enVivo && C.analytics) { script("https://www.googletagmanager.com/gtag/js?id=" + C.analytics); gtag("js", new Date()); gtag("config", C.analytics, { page_location: sinFolio(location.href), page_referrer: sinFolio(document.referrer) }); }
  if (enVivo && C.pixel) {
    var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    window._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    script("https://connect.facebook.net/en_US/fbevents.js");
    fbq("set", "autoConfig", false, C.pixel);      // solo lo que mandamos aquí: ni clics ni formularios por su cuenta
    fbq("init", C.pixel); fbq("track", "PageView");
  }
  var GA = { ViewContent: "view_item", InitiateCheckout: "begin_checkout", Purchase: "purchase" };
  // Clave de la venta para no contarla dos veces: sale del folio, pero no sirve para abrirlo
  function clave(folio) {
    try { return crypto.subtle.digest("SHA-256", new TextEncoder().encode("creache:" + folio)).then(function (b) { return [].map.call(new Uint8Array(b).slice(0, 6), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); }
    catch (_) { return Promise.resolve(); }
  }
  // Pasos de la reservación, una vez por visita: dicen dónde se queda la gente. Nunca llevan datos del cliente
  var PASO = { agenda: "VerAgenda", ciudad: "ElegirCiudad", dia: "ElegirDia", hora: "AddToCart", datos: "EscribirDatos", pago: "ElegirPago", error: "ErrorFormulario", whatsapp: "Contact" }, dados = {};
  window.medirPaso = function (p, detalle) {
    var c = p + (detalle || ""); if (dados[c] || window.ARRANQUE_PRUEBA) return; dados[c] = 1; if (window.pasoVisita) pasoVisita(p + (detalle ? ": " + detalle : ""));
    var d = detalle ? { detalle: detalle } : {}, deMeta = p === "hora" || p === "whatsapp";
    if (window.fbq) fbq(deMeta ? "track" : "trackCustom", PASO[p], p === "hora" ? { value: C.precio, currency: "MXN", content_name: "Paquete Inicio de Año" } : d);
    if (enVivo && C.analytics) gtag("event", "paso_" + p, d);
  };
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('a[href*="wa.me/"]')) medirPaso("whatsapp"); });
  window.medir = function (evento, valor, folio) {
    if (window.ARRANQUE_PRUEBA) return;
    if (folio) clave(folio).then(function (k) { manda(evento, valor, k); }); else manda(evento, valor);
  };
  function manda(evento, valor, folio) {
    if (window.pasoVisita && evento !== "ViewContent") pasoVisita(evento === "Purchase" ? "pagó" : "abrió el cobro");
    if (window.fbq) fbq("track", evento, { value: valor, currency: "MXN", content_name: "Paquete Inicio de Año" }, folio ? { eventID: folio } : undefined);
    if (enVivo && C.analytics && GA[evento]) gtag("event", GA[evento], { value: valor, currency: "MXN", transaction_id: folio, items: [{ item_name: "Paquete Inicio de Año", price: valor, quantity: 1 }] });
  }
})();
