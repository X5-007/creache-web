/* Medición: Google Analytics y Pixel de Meta. Solo en creachemarketing.com. */
(function () {
  var C = window.ARRANQUE, enVivo = location.hostname.endsWith("creachemarketing.com");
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
  if (enVivo && C.analytics) { script("https://www.googletagmanager.com/gtag/js?id=" + C.analytics); gtag("js", new Date()); gtag("config", C.analytics, { page_location: sinFolio(location.href), page_referrer: sinFolio(document.referrer) }); }
  if (enVivo && C.pixel) {
    var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    window._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    script("https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", C.pixel); fbq("track", "PageView");
  }
  var GA = { ViewContent: "view_item", InitiateCheckout: "begin_checkout", Purchase: "purchase" };
  // Clave de la venta para no contarla dos veces: sale del folio, pero no sirve para abrirlo
  function clave(folio) {
    try { return crypto.subtle.digest("SHA-256", new TextEncoder().encode("creache:" + folio)).then(function (b) { return [].map.call(new Uint8Array(b).slice(0, 6), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); }
    catch (_) { return Promise.resolve(); }
  }
  window.medir = function (evento, valor, folio) {
    if (window.ARRANQUE_PRUEBA) return;
    if (folio) clave(folio).then(function (k) { manda(evento, valor, k); }); else manda(evento, valor);
  };
  function manda(evento, valor, folio) {
    if (window.fbq) fbq("track", evento, { value: valor, currency: "MXN", content_name: "Paquete Inicio de Año" }, folio ? { eventID: folio } : undefined);
    if (enVivo && C.analytics && GA[evento]) gtag("event", GA[evento], { value: valor, currency: "MXN", transaction_id: folio, items: [{ item_name: "Paquete Inicio de Año", price: valor, quantity: 1 }] });
  }
})();
