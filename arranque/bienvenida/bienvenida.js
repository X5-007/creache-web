(function () {
  var C = window.ARRANQUE, $ = function (i) { return document.getElementById(i); }, folio = new URLSearchParams(location.search).get("external_reference") || "";
  if (C.videoBienvenida) { $("v").src = C.videoBienvenida; $("v").hidden = false; }
  function pinta(r) {
    var p = r.fecha.split("-"), h = r.hora.split(":"), n = +h[0];
    $("n").textContent = r.negocio;
    $("f").textContent = new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }) + ", " + (n % 12 || 12) + ":" + h[1] + (n < 12 ? " a. m." : " p. m.");
    if (r.brief) { $("s").textContent = "Ya tenemos tus respuestas. Estamos escribiendo tu guion."; $("b").hidden = true; }
    else $("b").href = "../gracias/?" + (C.api ? "external_reference=" + encodeURIComponent(folio) : "prueba=1&c=tecoman&f=" + r.fecha + "&h=" + r.hora);
  }
  if (!C.api) return pinta({ negocio: "Café de prueba", fecha: "2027-01-08", hora: "09:00" });
  if (folio) fetch(C.api + "?accion=estado&folio=" + encodeURIComponent(folio)).then(function (r) { return r.json(); }).then(function (r) { if (r.estado === "pagado") pinta(r); }).catch(function () {});
})();
