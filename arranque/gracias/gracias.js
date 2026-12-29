(function () {
  // medir.js quita el folio de la dirección; aquí se recupera, también si recargan la página
  function llegada() {
    var a = window.LLEGADA || location.search;
    if (/external_reference|payment_id/.test(a)) return a;
    try { return sessionStorage.getItem("llegada") || a; } catch (_) { return a; }
  }
  var C = window.ARRANQUE, q = new URLSearchParams(llegada()), $ = function (id) { return document.getElementById(id); };
  var CIUDAD = { tecoman: "Tecomán", colima: "Colima", manzanillo: "Manzanillo" }, guardado = "";
  try { guardado = sessionStorage.getItem("arranque") || ""; } catch (_) {}
  var folio = q.get("external_reference") || guardado, pago = q.get("payment_id") || q.get("collection_id") || "", vueltas = 0;

  function di(t, p) { $("t").textContent = t; $("p").textContent = p; }
  function ayuda(texto) { $("wa").href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(texto); $("ayuda").hidden = false; }
  function confirma(r, prueba) {
    var p = r.fecha.split("-"), h = r.hora.split(":"), n = +h[0];
    var dia = new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });
    di(prueba ? "Así se verá la confirmación" : "Tu fecha está apartada", prueba ? "Es una prueba: no se cobró ni se apartó nada." : "Recibimos tu pago. Te mandamos los detalles por correo y te escribimos por WhatsApp antes de la grabación.");
    [["Día", dia], ["Hora", (n % 12 || 12) + ":" + h[1] + (n < 12 ? " a. m." : " p. m.")], ["Ciudad", CIUDAD[r.ciudad] || ""], ["Folio", r.folio]].forEach(function (x) {
      var d = document.createElement("div"), a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = x[0]; b.textContent = x[1]; d.append(a, b); $("datos").append(d);
    });
    $("datos").hidden = false;
    var ini = new Date(r.fecha + "T" + r.hora + ":00-06:00"), z = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ""); };
    $("cal").href = "data:text/calendar;charset=utf-8," + encodeURIComponent(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Creache//Arranque//ES", "BEGIN:VEVENT", "UID:" + r.folio + "@creachemarketing.com", "DTSTAMP:" + z(new Date()), "DTSTART:" + z(ini), "DTEND:" + z(new Date(+ini + 90 * 6e4)), "SUMMARY:Grabación con Creache", "DESCRIPTION:Folio " + r.folio, "END:VEVENT", "END:VCALENDAR"].join("\r\n"));
    $("acciones").hidden = false;
    ayuda("Hola, ya aparté mi grabación. Folio " + r.folio);
    brief(r, prueba);
    if (!prueba && q.get("confirmar") && !r.confirmado) {
      var c = $("confirmar"), b = c.querySelector("button");
      di("¿Todo listo para tu grabación?", "Confírmanos que nos vemos en el lugar y la hora de abajo. Si algo cambió, escríbenos por WhatsApp."); c.hidden = false;
      b.addEventListener("click", function () {
        b.disabled = true; b.textContent = "Confirmando…";
        fetch(C.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion: "confirmar", folio: r.folio }) }).then(function (x) { return x.json(); }).then(function (x) {
          if (!x.ok) throw 0; c.hidden = true; di("Confirmado", "Nos vemos en tu negocio. Ten listo tu producto; lo demás lo llevamos nosotros.");
        }).catch(function () { b.disabled = false; b.textContent = "Intentar de nuevo"; });
      });
    }
    if (!prueba) {
      var ya = false; try { ya = localStorage.getItem("compra-" + r.folio); localStorage.setItem("compra-" + r.folio, "1"); } catch (_) {}
      if (!ya) medir("Purchase", r.precio, r.folio);
    }
  }
  function brief(r, prueba) {
    var f = $("brief");
    if (r.brief) { listo(); return; }
    f.hidden = false;
    f.addEventListener("input", function (e) { e.target.removeAttribute("aria-invalid"); $("error").hidden = true; });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = { accion: "brief", folio: r.folio }, falta = null;
      ["direccion", "perfil", "vende", "diferente", "alcanza", "problema", "cliente", "evitar"].forEach(function (c) {
        d[c] = f[c].value.trim();
        if (f[c].required && d[c].length < 3 && !falta) falta = f[c];
      });
      function error(t) { $("error").textContent = t; $("error").hidden = false; }
      if (falta) { falta.setAttribute("aria-invalid", "true"); error("Falta una respuesta. La necesitamos para preparar tu grabación."); falta.focus(); return; }
      d.sale = f.sale.value; d.tono = f.tono.value;
      if (!d.sale || !d.tono) return error("Elige quién sale en los videos y cómo quieres que se sienta.");
      if (prueba) return listo();
      var b = $("enviar"); b.disabled = true; b.textContent = "Enviando…";
      fetch(C.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) }).then(function (x) { return x.json(); }).then(function (x) {
        if (!x.ok) throw 0; listo();
      }).catch(function () { b.disabled = false; b.textContent = "Enviar mi brief"; error("No se pudo enviar. Tus respuestas siguen aquí; intenta de nuevo."); });
    });
  }
  function listo() {
    var p = document.createElement("div"); p.className = "brief"; p.tabIndex = -1;
    p.innerHTML = "<h2>Brief recibido</h2><p>Ya podemos escribir tu guion. Nos vemos el día de tu grabación.</p>";
    $("brief").replaceWith(p); if (vueltas || document.activeElement !== document.body) p.focus();
  }
  function sigue() {
    fetch(C.api + "?accion=estado&folio=" + encodeURIComponent(folio) + "&pago=" + encodeURIComponent(pago)).then(function (r) { return r.json(); }).then(function (r) {
      if (r.estado === "pagado") return confirma(r);
      if (r.estado === "reagendar") { di("Recibimos tu pago", "El horario que elegiste se ocupó mientras pagabas. Escríbenos y te damos otro día."); return ayuda("Hola, pagué el Paquete Inicio de Año y necesito elegir otro día. Folio " + folio); }
      if (r.estado === "rechazado" || r.estado === "desconocido") return falla();
      otra();
    }).catch(otra);
  }
  function otra() {
    if (++vueltas < 10) return setTimeout(sigue, 3000);
    di("Tu pago sigue en revisión", "Mercado Pago todavía no lo confirma. En cuanto lo haga te llega un correo. No vuelvas a pagar.");
    ayuda("Hola, pagué el Paquete Inicio de Año y sigue en revisión. Folio " + folio);
  }
  function falla() {
    di("El pago no se completó", "No apartamos la fecha. Puedes intentarlo de nuevo con otra tarjeta.");
    $("cal").textContent = "Volver a elegir fecha"; $("cal").removeAttribute("download"); $("cal").href = "../#agenda"; $("acciones").hidden = false;
    ayuda("Hola, tuve un problema al pagar el Paquete Inicio de Año.");
  }
  if (!C.api) {
    if (/^\d{4}-\d\d-\d\d$/.test(q.get("f") || "") && /^\d\d:\d\d$/.test(q.get("h") || "")) return confirma({ fecha: q.get("f"), hora: q.get("h"), ciudad: q.get("c"), folio: "PRUEBA", precio: C.precio }, true);
    return falla();
  }
  if (!folio) return falla();
  sigue();
})();
