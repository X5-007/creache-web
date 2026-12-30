(function () {
  var C = window.ARRANQUE, PRUEBA = window.ARRANQUE_PRUEBA = !C.api;
  var $ = function (id) { return document.getElementById(id); }, form = $("form");
  var CIUDAD = { tecoman: "Tecomán", colima: "Colima", manzanillo: "Manzanillo" };
  var precio = C.precio, libres = {}, mes = null, fecha = null, hora = null, pedido = 0;

  function ponPrecio(p) {
    precio = p;
    document.querySelectorAll("[data-precio]").forEach(function (e) { e.textContent = "$" + p.toLocaleString("es-MX"); });
  }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dia(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
  function hoyColima() { return new Date(Date.now() - 6 * 36e5).toISOString().slice(0, 10); }
  function hora12(h) { var p = h.split(":"), n = +p[0]; return (n % 12 || 12) + ":" + p[1] + (n < 12 ? " a. m." : " p. m."); }
  function largo(f) { return dia(f).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }); }

  /* Versión por giro (?giro=) */
  var GIRO = new URLSearchParams(location.search).get("giro") || "", G = Object.prototype.hasOwnProperty.call(window.GIROS, GIRO) ? window.GIROS[GIRO] : null;
  if (!G) GIRO = "";
  if (G) {
    var NOMBRE = { "tres-cosas": "Ralo Pizza", "que-te-alcanza": "Taquería Barreto", "problema-solucion": "Hamburguesas El Gallito", "tienda-precio": "Fashion K", "del-marvin": "Del Marvin", "cecap": "CECAP", "tienda-prueba": "Gutiérrez Fragances" };
    document.querySelector(".prod h1").textContent = G.h1;
    document.querySelector(".prod__lead").textContent = G.lead;
    document.querySelectorAll("#galeria .reel").forEach(function (f, i) {
      var k = G.galeria[i], b = f.querySelector(".reel__v"), v = f.querySelector("video");
      if (/^damian-/.test(k)) {            // de este caso solo tenemos la portada: enlaza al video
        var a = document.createElement("a"), m = document.createElement("img");
        a.className = "reel__v"; a.target = "_blank"; a.rel = "noopener";
        a.href = "https://www.tiktok.com/@damian.torres2008/video/" + { "damian-1": "7678052690076749076", "damian-3": "7678587070218194197", "damian-4": "7680992130294172949" }[k];
        m.src = "../assets/img/portafolio/" + k + ".jpg"; m.alt = "Ver video de Damián Torres en TikTok"; a.appendChild(m); b.replaceWith(a);
        f.querySelector("figcaption").textContent = "Damián Torres, de nuestro equipo";
        return;
      }
      v.poster = "video/" + k + ".jpg?v=9"; v.src = "video/" + k + ".mp4?v=9";
      b.setAttribute("aria-label", "Activar sonido del video de " + NOMBRE[k]);
      f.querySelector("figcaption").textContent = NOMBRE[k];
    });
    var CIFRA = { marvin: ["150 mil", "Del Marvin"], gallo: ["6 M", "Hamburguesas El Gallo"], treinta: ["+30", "negocios en un año"], gallito: ["531 mil", "Hamburguesas El Gallito"], armando: ["179 mil", "Tacos Armando Sánchez"] };
    [].forEach.call($("cifras").children, function (li, i) { var c = CIFRA[G.casos[i]]; li.innerHTML = "<b></b>"; li.firstChild.textContent = c[0]; li.append(c[1]); });
  }

  ponPrecio(precio);
  $("avisoPrueba").hidden = !PRUEBA;
  if (C.bono.activo && hoyColima() <= C.bono.hasta) {
    $("bono").querySelector("span").textContent = C.bono.texto;
    $("bono").hidden = false;
  }
  medir("ViewContent", precio);

  /* Videos: corren en silencio al verse; tocar uno activa su sonido */
  var videos = [].slice.call(document.querySelectorAll(".reel__v video"));
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function toca(v) { var p = v.play(); if (p) p.catch(function () {}); }
  if ("IntersectionObserver" in window) {
    var ojo = new IntersectionObserver(function (l) {
      l.forEach(function (e) { if (!e.isIntersecting) e.target.pause(); else if (!quieto || !e.target.muted) toca(e.target); });
    }, { threshold: .35 });
    videos.forEach(function (v) { ojo.observe(v); });
    var vio = new IntersectionObserver(function (l) { if (l.some(function (e) { return e.isIntersecting; })) { medirPaso("agenda"); vio.disconnect(); } }); vio.observe($("ciudades"));
    /* La barra de abajo sale solo cuando no hay otro botón de compra a la vista */
    var vistos = 0, barra = new IntersectionObserver(function (l) {
      l.forEach(function (e) { vistos += e.isIntersecting ? 1 : e.target._v ? -1 : 0; e.target._v = e.isIntersecting; });
      $("barra").classList.toggle("fuera", vistos > 0);
    });
    barra.observe($("elige")); barra.observe(form);
  }
  document.querySelectorAll("button.reel__v").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.querySelector("video"), suena = v.muted;
      document.querySelectorAll("button.reel__v").forEach(function (o) {
        o.querySelector("video").muted = true; o.setAttribute("aria-pressed", "false"); o.querySelector(".reel__s").textContent = "Oír";
      });
      if (suena) { v.muted = false; v.currentTime = 0; b.setAttribute("aria-pressed", "true"); b.querySelector(".reel__s").textContent = "Silenciar"; toca(v); }
    });
  });

  /* Agenda */
  function ejemplo() {
    var r = [], d = dia(hoyColima()), H = { tecoman: { 5: ["13:00", "15:30"], 6: ["09:00", "11:00", "16:00"], 0: ["09:00", "11:00"] }, manzanillo: { 1: ["11:00"], 2: ["11:00", "13:00"], 3: ["13:00"], 4: ["11:00", "13:00"] } }[form.ciudad.value] || { 1: ["09:00", "11:00", "16:00"], 2: ["11:00"], 3: ["09:00", "11:00", "13:00"], 4: ["09:00", "16:00"], 5: ["09:00", "11:00"] };
    for (var i = 3; i < 45; i++) {
      var x = new Date(d); x.setDate(d.getDate() + i);
      if (H[x.getDay()] && i % 5) r.push({ fecha: iso(x), horas: H[x.getDay()] });
    }
    return Promise.resolve({ ok: true, precio: C.precio, dias: r, nota: { tecoman: "En Tecomán grabamos de viernes a domingo.", manzanillo: "En Manzanillo grabamos de lunes a jueves.", colima: "En Colima grabamos de lunes a viernes." }[form.ciudad.value] });
  }
  function pide(url, op) {
    var corta = new AbortController(), t = setTimeout(function () { corta.abort(); }, 30000);
    return fetch(url, Object.assign({ signal: corta.signal }, op)).then(function (r) { return r.json(); }).finally(function () { clearTimeout(t); });
  }
  function cargaDias() {
    var c = form.ciudad.value, yo = ++pedido;
    if (c) medirPaso("ciudad", c);
    fecha = hora = null; libres = {}; $("horas").innerHTML = $("pronto").innerHTML = ""; $("cal").hidden = $("mas").hidden = $("otro").hidden = $("fin").hidden = true;
    $("fsDia").hidden = false; resume();
    $("msgDia").hidden = false; $("msgDia").textContent = "Buscando días libres…";
    return (PRUEBA ? ejemplo() : pide(C.api + "?accion=disponibilidad&ciudad=" + c)).then(function (r) {
      if (yo !== pedido) return;
      if (!r.ok) throw new Error(r.error);
      if (r.precio) ponPrecio(r.precio);
      r.dias = r.dias.filter(function (d) { return (C.cerrado || []).indexOf(d.fecha) < 0; });
      r.dias.forEach(function (d) { libres[d.fecha] = d.horas; });
      $("otro").hidden = false;
      if (!r.dias.length) { $("msgDia").textContent = "Por ahora no hay días libres en tu ciudad. Escríbenos por WhatsApp y te avisamos cuando se abra uno."; return; }
      mes = dia(r.dias[0].fecha); mes.setDate(1);
      $("msgDia").textContent = r.nota || ""; $("msgDia").hidden = !r.nota; pintaMes();
      r.dias.slice(0, 4).forEach(function (d) {   // los próximos días libres, a un toque; el mes completo queda en «Ver más días»
        var b = document.createElement("button"), t = dia(d.fecha); b.type = "button"; b.dataset.f = d.fecha; b.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-label", largo(d.fecha)); b.innerHTML = "<small></small><b></b><small></small>";
        b.children[0].textContent = t.toLocaleDateString("es-MX", { weekday: "long" }); b.children[1].textContent = t.getDate(); b.children[2].textContent = t.toLocaleDateString("es-MX", { month: "long" });
        $("pronto").appendChild(b);
      });
      $("mas").hidden = r.dias.length <= 4; alcanza($("pronto"));
    }).catch(function () {
      if (yo !== pedido) return;
      $("msgDia").textContent = "No pudimos cargar los días. Revisa tu conexión y vuelve a tocar tu ciudad.";
    });
  }
  function pintaMes() {
    var caja = $("dias"), claves = Object.keys(libres).sort(), a = mes.getFullYear(), m = mes.getMonth();
    caja.innerHTML = "";
    $("mes").textContent = mes.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
    var hueco = (mes.getDay() + 6) % 7, uno = claves[0].slice(0, 7) === iso(mes).slice(0, 7) ? Math.max(1, Math.floor((+claves[0].slice(8) + hueco - 1) / 7) * 7 - hueco + 1) : 1;   // las semanas que ya pasaron no se pintan
    for (var i = uno > 1 ? 0 : hueco; i > 0; i--) caja.appendChild(document.createElement("span"));
    for (var n = uno, fin = new Date(a, m + 1, 0).getDate(); n <= fin; n++) {
      var f = iso(new Date(a, m, n)), b = document.createElement("button");
      b.type = "button"; b.textContent = n; b.disabled = !libres[f]; b.dataset.f = f;
      b.setAttribute("aria-label", largo(f) + (libres[f] ? "" : ", no disponible"));
      b.setAttribute("aria-pressed", String(f === fecha));
      caja.appendChild(b);
    }
    var este = iso(mes).slice(0, 7);
    $("antes").disabled = claves[0].slice(0, 7) >= este;
    $("despues").disabled = claves[claves.length - 1].slice(0, 7) <= este;
  }
  function eligeDia(e) {
    var b = e.target.closest("button"); if (!b || b.disabled) return;
    fecha = b.dataset.f; hora = null; $("fin").hidden = true; medirPaso("dia");
    document.querySelectorAll("#dias button, #pronto button").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.f === fecha)); });
    $("horas").innerHTML = "";
    libres[fecha].forEach(function (h) {
      var o = document.createElement("button"); o.type = "button"; o.textContent = hora12(h); o.dataset.h = h; o.setAttribute("aria-pressed", "false");
      $("horas").appendChild(o);
    });
    resume(); alcanza($("horas"));
  }
  $("dias").addEventListener("click", eligeDia); $("pronto").addEventListener("click", eligeDia);
  $("mas").addEventListener("click", function () { $("cal").hidden = false; $("mas").hidden = true; alcanza($("cal")); });
  /* Los botones de ciudad de la primera pantalla ya abren los días libres */
  $("elige").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    form.ciudad.value = b.dataset.c; cargaDias();
    form.scrollIntoView({ block: "start", behavior: quieto ? "auto" : "smooth" });
  });
  $("horas").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    hora = b.dataset.h; $("fin").hidden = false; cargaFiltro(); medirPaso("hora");
    [].forEach.call($("horas").children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    resume(); alcanza($("fsDatos"));
  });
  $("antes").addEventListener("click", function () { mes.setMonth(mes.getMonth() - 1); pintaMes(); });
  $("despues").addEventListener("click", function () { mes.setMonth(mes.getMonth() + 1); pintaMes(); });
  $("ciudades").addEventListener("change", cargaDias);

  /* Avance: tres pasos cortos, siempre a la vista */
  function paso() {
    var n = !fecha && !form.ciudad.value ? 1 : !hora ? 2 : 3, P = $("paso");
    P.querySelector("span").textContent = n + " de 3";
    [].forEach.call(P.querySelectorAll("i"), function (x, i) { x.className = i < n ? "on" : ""; });
  }
  /* Forma de pago */
  var gira = Tarjeta3D($("escena"), "../assets/img/"), PAGO = {
    tarjeta: ["Pagar y apartar mi día", "Pagas en Mercado Pago con crédito o débito. Tu día queda apartado al momento."],
    transferencia: ["Apartar y ver los datos", "Te damos la CLABE de nuestra cuenta Nu y guardamos tu día 24 horas."],
    oxxo: ["Apartar y ver mi ficha", "Te damos la ficha para pagar en caja y guardamos tu día hasta mañana."]
  };
  function ponPago() { var m = form.pago.value; gira(m); $("pagar").textContent = PAGO[m][0]; $("pagoTxt").textContent = PAGO[m][1]; }
  $("pagos").addEventListener("change", function () { ponPago(); medirPaso("pago", form.pago.value); });
  ponPago();
  function resume() {
    paso();
    if (!hora) return;
    var t = largo(fecha) + ", " + hora12(hora);
    $("resumen").textContent = t.charAt(0).toUpperCase() + t.slice(1) + ", en " + CIUDAD[form.ciudad.value];
    $("waPago").href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent("Hola, quiero los 3 videos para el " + t + ", en " + CIUDAD[form.ciudad.value] + ". Tengo una duda antes de pagar.");
  }
  /* Cada paso aparece al terminar el anterior: si queda fuera de la pantalla, se acerca solo */
  function alcanza(e) { e.scrollIntoView({ block: "nearest", behavior: quieto ? "auto" : "smooth" }); }
  function error(t, campo) {
    $("error").textContent = t; $("error").hidden = !t;
    if (t) medirPaso("error", campo ? campo.name : "otro");
    if (campo) { campo.setAttribute("aria-invalid", "true"); campo.focus(); }
  }
  form.addEventListener("input", function (e) {
    if (/^(nombre|negocio|telefono|correo)$/.test(e.target.name)) medirPaso("datos");
    e.target.removeAttribute("aria-invalid"); $("error").hidden = true; });

  /* Filtro contra robots: casi nunca se ve; solo pide un toque si algo parece raro */
  var persona = "", filtro = null;
  function cargaFiltro() {
    if (!C.antirobots || PRUEBA || cargaFiltro.ya) return;
    cargaFiltro.ya = true;
    window.listoFiltro = function () {
      filtro = window.turnstile.render("#persona", {
        sitekey: C.antirobots, action: "apartar", appearance: "interaction-only", language: "es", theme: "light", size: "flexible",
        callback: function (t) { persona = t; }, "expired-callback": function () { persona = ""; }, "error-callback": function () { persona = ""; return true; }
      });
    };
    var s = document.createElement("script"); s.async = true; s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=listoFiltro"; document.head.appendChild(s);
  }
  function otraPersona() { persona = ""; if (filtro) window.turnstile.reset(filtro); }

  form.addEventListener("submit", function (e) {
    e.preventDefault(); error("");
    if (!form.ciudad.value) return error("Elige la ciudad de tu negocio.");
    if (!fecha) return error("Elige el día de grabación.");
    if (!hora) return error("Elige la hora de inicio.");
    var q = ["nombre", "negocio", "telefono", "correo"], falta = { nombre: "Escribe tu nombre.", negocio: "Escribe el nombre de tu negocio." };
    var tel = form.telefono.value.replace(/\D/g, "").replace(/^(521|52)(?=\d{10}$)/, "");
    for (var i = 0; i < q.length; i++) {
      var x = form[q[i]];
      if (q[i] === "telefono") { if (tel.length !== 10) return error("El WhatsApp debe tener 10 dígitos.", x); }
      else if (q[i] === "correo") { if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.value.trim())) return error("Revisa tu correo: ahí llega tu comprobante.", x); }
      else if (x.value.trim().length < 2) return error(falta[q[i]], x);
    }

    var b = $("pagar"), texto = b.textContent; b.disabled = true; b.textContent = "Apartando tu día…";
    if (PRUEBA) { location.href = "gracias/?prueba=1&m=" + form.pago.value + "&c=" + form.ciudad.value + "&f=" + fecha + "&h=" + hora; return; }
    // text/plain evita la consulta previa (CORS) que Apps Script no responde
    pide(C.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({
      accion: "crear", ciudad: form.ciudad.value, fecha: fecha, hora: hora, nombre: form.nombre.value.trim(), negocio: form.negocio.value.trim(),
      telefono: tel, correo: form.correo.value.trim(), web: form.web.value, persona: persona, acepto: true, precio: precio, giro: GIRO, metodo: form.pago.value
    }) }).then(function (r) {
      if (r.ok && /^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.mx)?\//.test(r.pago)) {
        medir("InitiateCheckout", precio, r.folio);
        try { sessionStorage.setItem("arranque", r.folio); } catch (_) {}
        setTimeout(function () { location.href = r.pago; }, 250);
        return;
      }
      if (r.ok && r.espera && /^AR-[0-9A-F]{12}$/.test(r.folio)) {      // transferencia u OXXO: los datos para pagar salen en la siguiente página
        medir("InitiateCheckout", precio, r.folio);
        try { sessionStorage.setItem("arranque", r.folio); } catch (_) {}
        setTimeout(function () { location.href = "gracias/?external_reference=" + r.folio; }, 250);
        return;
      }
      b.disabled = false; b.textContent = texto; otraPersona();
      if (r.codigo === "ocupado") { cargaDias(); error("Alguien acaba de apartar ese horario. Elige otro, por favor."); $("fsDia").scrollIntoView({ block: "center" }); }
      else if (r.codigo === "precio") { ponPrecio(r.precio); error("El precio se actualizó. Revísalo y vuelve a tocar el botón."); }
      else error(r.error || "No pudimos apartar tu día. No se te cobró nada; intenta de nuevo o escríbenos.");
    }).catch(function () { b.disabled = false; b.textContent = texto; otraPersona(); error("No pudimos apartar tu día. No se te cobró nada; intenta de nuevo o escríbenos."); });
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) { otraPersona(); $("pagar").disabled = false; ponPago(); } });
})();
