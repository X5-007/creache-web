/* Medición: Google Analytics y Pixel de Meta. Solo en creachemarketing.com. */
(function () {
  var C = window.ARRANQUE, enVivo = location.hostname.endsWith("creachemarketing.com");
  function script(src) { var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  if (enVivo && C.analytics) { script("https://www.googletagmanager.com/gtag/js?id=" + C.analytics); gtag("js", new Date()); gtag("config", C.analytics); }
  if (enVivo && C.pixel) {
    var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    window._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    script("https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", C.pixel); fbq("track", "PageView");
  }
  var GA = { ViewContent: "view_item", InitiateCheckout: "begin_checkout", Purchase: "purchase" };
  window.medir = function (evento, valor, folio) {
    if (window.ARRANQUE_PRUEBA) return;
    if (window.fbq) fbq("track", evento, { value: valor, currency: "MXN", content_name: "Paquete Inicio de Año" }, folio ? { eventID: folio } : undefined);
    if (enVivo && C.analytics && GA[evento]) gtag("event", GA[evento], { value: valor, currency: "MXN", transaction_id: folio, items: [{ item_name: "Paquete Inicio de Año", price: valor, quantity: 1 }] });
  };
})();
