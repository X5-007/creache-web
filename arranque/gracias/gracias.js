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
  function ayuda(texto, titulo) { if (titulo) $("wa").textContent = titulo; $("wa").href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(texto); $("ayuda").hidden = false; }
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
  /* Apartó por transferencia u OXXO: datos para pagar y hasta cuándo */
  function fila(donde, x, copia) {
    var d = document.createElement("div"), a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = x[0]; b.textContent = x[1]; d.append(a, b);
    if (copia) {
      d.className = "con";
      var c = document.createElement("button"); c.type = "button"; c.className = "copia"; c.textContent = "Copiar"; c.setAttribute("aria-label", "Copiar " + x[0]); d.append(c);
      c.addEventListener("click", function () {
        var ok = function () { c.textContent = "Copiado"; setTimeout(function () { c.textContent = "Copiar"; }, 1800); };
        var mano = function () { var s = getSelection(), g = document.createRange(); g.selectNodeContents(b); s.removeAllRanges(); s.addRange(g); try { if (document.execCommand("copy")) ok(); } catch (_) {} };
        try { navigator.clipboard.writeText(copia).then(ok, mano); } catch (_) { mano(); }
      });
    }
    donde.append(d);
  }
  function cuando(d) { return d.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Mexico_City" }).replace(",", "") + ", " + d.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "America/Mexico_City" }); }
  function espera(r, prueba) {
    var tr = r.metodo === "transferencia", pesos = "$" + r.precio.toLocaleString("es-MX"), limite = cuando(new Date(r.vence)), caja = $("cuenta"), dia = cuando(new Date(r.fecha + "T" + r.hora + ":00-06:00"));
    caja.textContent = ""; $("espera").hidden = false;
    var gira = Tarjeta3D($("escena"), "../../assets/img/");
    if (tr) {
      var k = r.cuenta.clabe;
      gira("transferencia", [k.slice(0, 3) + " " + k.slice(3, 6) + " " + k.slice(6, 17) + " " + k.slice(17), r.cuenta.nombre]);
      fila(caja, ["CLABE", k], k); fila(caja, ["Banco", r.cuenta.banco]); fila(caja, ["A nombre de", r.cuenta.nombre], r.cuenta.nombre);
      fila(caja, ["Monto", pesos], String(r.precio)); fila(caja, ["Concepto", r.concepto], r.concepto);
    } else {
      gira("oxxo"); fila(caja, ["Monto", pesos]);
      if (r.ficha.referencia) fila(caja, ["Referencia", r.ficha.referencia], r.ficha.referencia);
      if (/^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.mx)?\//.test(r.ficha.url || "")) $("ficha").href = r.ficha.url; else $("ficha").removeAttribute("href");
      $("ficha").hidden = false;
    }
    fila(caja, ["Tu grabación", dia + ", " + CIUDAD[r.ciudad]]);
    function avisado() { di("Gracias, estamos revisando tu pago", "Tu día sigue guardado. En cuanto lo veamos en la cuenta te llega la confirmación por correo."); $("hecho").hidden = true; ayuda("Hola, ya transferí " + pesos + " del Paquete Inicio de Año. Concepto " + r.concepto + ". Aquí va mi comprobante.", "Mándanos tu comprobante por WhatsApp"); }
    if (tr && r.transfirio) return avisado();
    di("Guardamos tu día", (tr ? "Tienes" : "Enseña tu ficha en cualquier OXXO. Tienes") + " hasta el " + limite + " para " + (tr ? "transferir " : "pagar ") + pesos + ". " + (tr ? "" : "La confirmación puede tardar unas horas. ") + (prueba ? "Es una prueba: no se apartó nada." : "También te mandamos estos datos por correo."));
    ayuda("Hola, aparté mi grabación y tengo una duda para pagar. Folio " + r.folio);
    if (!tr) return;
    $("hecho").hidden = false;
    $("hecho").onclick = function () {
      var b = $("hecho"); if (prueba) return avisado(); b.disabled = true; b.textContent = "Avisando…";
      fetch(C.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion: "transferi", folio: r.folio }) }).then(function (x) { return x.json(); }).then(function (x) { if (!x.ok) throw 0; avisado(); scrollTo(0, 0); })
        .catch(function () { b.disabled = false; b.textContent = "Intentar de nuevo"; });
    };
  }
  function sigue() {
    fetch(C.api + "?accion=estado&folio=" + encodeURIComponent(folio) + "&pago=" + encodeURIComponent(pago)).then(function (r) { return r.json(); }).then(function (r) {
      if (r.estado === "pagado") return confirma(r);
      if (r.estado === "reagendar") { di("Recibimos tu pago", "El horario que elegiste se ocupó mientras pagabas. Escríbenos y te damos otro día."); return ayuda("Hola, pagué el Paquete Inicio de Año y necesito elegir otro día. Folio " + folio); }
      if (r.estado === "espera") return espera(r);
      if (r.estado === "vencido") { di("Tu fecha se liberó", "No nos llegó el pago a tiempo. Elige otro día, o escríbenos si ya pagaste."); otraFecha(); return ayuda("Hola, se venció mi apartado del Paquete Inicio de Año. Folio " + folio); }
      if (r.estado === "rechazado" || r.estado === "desconocido") return falla();
      otra();
    }).catch(otra);
  }
  function otra() {
    if (++vueltas < 10) return setTimeout(sigue, 3000);
    di("Tu pago sigue en revisión", "Mercado Pago todavía no lo confirma. En cuanto lo haga te llega un correo. No vuelvas a pagar.");
    ayuda("Hola, pagué el Paquete Inicio de Año y sigue en revisión. Folio " + folio);
  }
  function otraFecha() { $("cal").textContent = "Volver a elegir fecha"; $("cal").removeAttribute("download"); $("cal").href = "../#agenda"; $("acciones").hidden = false; }
  function falla() {
    di("El pago no se completó", "Tu fecha no quedó apartada. Vuelve a elegirla y paga con tarjeta, por transferencia o en OXXO.");
    otraFecha();
    ayuda("Hola, tuve un problema al pagar el Paquete Inicio de Año.");
  }
  // sin agenda, o viendo la muestra en la Mac o en la misma red: confirmación de ejemplo
  if (!C.api || q.get("prueba") === "1" && /^(localhost$|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)) {
    if (/^(transferencia|oxxo)$/.test(q.get("m") || "")) return espera({ metodo: q.get("m"), folio: "PRUEBA", concepto: "PRUEBA00", fecha: q.get("f"), hora: q.get("h"), ciudad: q.get("c"), precio: C.precio, vence: new Date(Date.now() + 864e5).toISOString(), cuenta: { banco: "Nu", clabe: "000000000000000000", nombre: "Nombre de prueba" }, ficha: { url: "https://www.mercadopago.com.mx/", referencia: "0000000000" } }, true);
    if (/^\d{4}-\d\d-\d\d$/.test(q.get("f") || "") && /^\d\d:\d\d$/.test(q.get("h") || "")) return confirma({ fecha: q.get("f"), hora: q.get("h"), ciudad: q.get("c"), folio: "PRUEBA", precio: C.precio }, true);
    return falla();
  }
  if (!folio) return falla();
  sigue();
})();
