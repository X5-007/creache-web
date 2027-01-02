(function () {
  var C = window.ARRANQUE, PRUEBA = window.ARRANQUE_PRUEBA = !C.api;
  var ENSAYO = PRUEBA || /^(localhost$|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);   // vista previa en la Mac o en la misma red: fechas reales, pero nunca aparta ni cobra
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
  function mas(s, n) { var d = dia(s); d.setDate(d.getDate() + n); return iso(d); }
  function hora12(h) { var p = h.split(":"), n = +p[0]; return (n % 12 || 12) + (p[1] === "00" ? "" : ":" + p[1]) + (n < 12 ? "\u00a0am" : "\u00a0pm"); }
  function mayus(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function largo(f) { return dia(f).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }).replace(",", ""); }

  /* Versión por giro (?giro=) */
  var GIRO = new URLSearchParams(location.search).get("giro") || "", G = Object.prototype.hasOwnProperty.call(window.GIROS, GIRO) ? window.GIROS[GIRO] : null;
  if (!G) GIRO = "";
  if (G) {
    var NOMBRE = { "tres-cosas": "Ralo Pizza", "que-te-alcanza": "Taquería Barreto", "problema-solucion": "El Gallito", "tienda-precio": "Fashion K", "del-marvin": "Del Marvin", "cecap": "CECAP", "tienda-prueba": "Gutiérrez Fragances" };
    var h1 = document.querySelector(".prod h1"); h1.textContent = G.h1.replace(/(\d) (d[ií]as|videos)/g, "$1\u00a0$2"); h1.classList.toggle("largo", G.h1.length > 44);
    document.querySelector(".prod__lead").textContent = G.lead;
    document.querySelectorAll("#galeria .reel").forEach(function (f, i) {
      var k = G.galeria[i], b = f.querySelector(".reel__v"), v = f.querySelector("video");
      if (/^damian-/.test(k)) {            // de este caso solo tenemos la portada: enlaza al video
        var a = document.createElement("a"), m = document.createElement("img");
        a.className = "reel__v"; a.target = "_blank"; a.rel = "noopener";
        a.href = "https://www.tiktok.com/@damian.torres2008/video/" + { "damian-1": "7678052690076749076", "damian-3": "7678587070218194197", "damian-4": "7680992130294172949" }[k];
        m.src = "../assets/img/portafolio/" + k + ".jpg"; m.alt = "Ver video de Damián Torres en TikTok"; a.appendChild(m); b.replaceWith(a);
        f.querySelector("figcaption").textContent = i === 1 ? "Damián Torres, de nuestro equipo" : "";
        return;
      }
      v.poster = "video/" + k + ".jpg?v=10"; v.src = "video/" + k + ".mp4?v=9";
      b.setAttribute("aria-label", "Activar sonido del video de " + NOMBRE[k]);
      f.querySelector("figcaption").textContent = NOMBRE[k];
    });
    var CIFRA = { marvin: ["150 mil", "vistas", "Del Marvin"], gallo: ["6 millones", "de vistas", "Hamburguesas El Gallo"], treinta: ["+30", "negocios", "en un año"], gallito: ["531 mil", "vistas", "Hamburguesas El Gallito"], armando: ["179 mil", "vistas", "Tacos Armando Sánchez"] };
    [].forEach.call($("cifras").children, function (li, i) { var c = CIFRA[G.casos[i]]; li.innerHTML = "<b></b><span></span><span></span>"; c.forEach(function (t, k) { li.children[k].textContent = t; }); });
  }

  ponPrecio(precio);
  $("avisoPrueba").hidden = !PRUEBA;
  if (C.bono.activo && hoyColima() <= C.bono.hasta) {
    $("bono").querySelector("span").textContent = mayus(C.bono.texto);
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
    }, { rootMargin: "-30% 0px 0px" });
    barra.observe($("oferta")); barra.observe(form);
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

  /* Reproductor con sonido: la explicación de 46 segundos y Porfirio */
  var cine = $("cine"), cineV = $("cine-video");
  document.querySelectorAll("button.ver").forEach(function (b) {
    b.addEventListener("click", function () { cineV.src = b.dataset.video; cine.showModal(); toca(cineV); });
  });
  cine.addEventListener("click", function (e) { if (e.target === cine) cine.close(); });
  $("cine-x").addEventListener("click", function () { cine.close(); });
  cineV.addEventListener("ended", function () { cine.close(); });
  cine.addEventListener("close", function () { cineV.pause(); cineV.removeAttribute("src"); cineV.load(); });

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
    fecha = hora = null; libres = {}; $("horas").innerHTML = $("pronto").innerHTML = ""; $("cal").hidden = $("mas").hidden = $("pide").hidden = $("fin").hidden = true; cierraPide();
    $("fsDia").hidden = false; resume();
    $("msgDia").hidden = false; $("msgDia").textContent = "Buscando días libres…";
    return (PRUEBA ? ejemplo() : pide(C.api + "?accion=disponibilidad&ciudad=" + c)).then(function (r) {
      if (yo !== pedido) return;
      if (!r.ok) throw new Error(r.error);
      if (r.precio) ponPrecio(r.precio);
      r.dias = r.dias.filter(function (d) { return (C.cerrado || []).indexOf(d.fecha) < 0; });
      r.dias.forEach(function (d) { libres[d.fecha] = d.horas; });
      $("pide").hidden = false; $("pideT").textContent = "¿Tu día no aparece aquí?";
      if (!r.dias.length) { $("msgDia").textContent = "Por ahora no hay días libres en tu ciudad. Dinos qué día y hora te quedan."; return; }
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
      $("msgDia").textContent = "No pudimos cargar los días. Revisa tu conexión y vuelve a tocar tu ciudad."; $("pide").hidden = false;
    });
  }
  function pintaMes() {
    var caja = $("dias"), claves = Object.keys(libres).sort(), a = mes.getFullYear(), m = mes.getMonth();
    caja.innerHTML = "";
    $("mes").textContent = mayus(mes.toLocaleDateString("es-MX", { month: "long", year: "numeric" }));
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
    var t = document.createElement("p"); t.textContent = "¿A qué hora llegamos?"; $("horas").appendChild(t);
    [["Mañana", 0, 12], ["Tarde", 12, 19], ["Noche", 19, 24]].forEach(function (g) {     // mañana, tarde y noche: solo salen los que tienen hora libre
      var l = libres[fecha].filter(function (h) { return parseInt(h, 10) >= g[1] && parseInt(h, 10) < g[2]; }); if (!l.length) return;
      var f = document.createElement("div"); f.className = "turno"; f.innerHTML = "<span></span><div></div>"; f.firstChild.textContent = g[0];
      l.forEach(function (h) { var o = document.createElement("button"); o.type = "button"; o.textContent = hora12(h); o.dataset.h = h; o.setAttribute("aria-pressed", "false"); f.lastChild.appendChild(o); });
      $("horas").appendChild(f);
    });
    $("pide").hidden = false; $("pideT").textContent = "¿Tu hora no aparece aquí?";
    if (!$("pideF").hidden) { $("pideDia").value = fecha; armaPide(); }
    resume(); alcanza($("horas"));
  }
  $("dias").addEventListener("click", eligeDia); $("pronto").addEventListener("click", eligeDia);
  $("mas").addEventListener("click", function () { $("cal").hidden = false; $("mas").hidden = true; alcanza($("cal")); });
  $("horas").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    hora = b.dataset.h; $("fin").hidden = false; cierraPide(); $("pide").hidden = true; cargaFiltro(); medirPaso("hora");
    $("horas").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    resume(); alcanza($("fsDatos"));
  });
  $("antes").addEventListener("click", function () { mes.setMonth(mes.getMonth() - 1); pintaMes(); });
  $("despues").addEventListener("click", function () { mes.setMonth(mes.getMonth() + 1); pintaMes(); });
  $("ciudades").addEventListener("change", cargaDias);

  /* ¿Tu hora no aparece aquí? Abre WhatsApp con la ciudad, el día y la hora ya escritos. Aquí no se guarda quién la pidió */
  for (var k = 7; k <= 22; k++) $("pideHora").add(new Option(hora12(k + ":00"), String(k)));
  $("pideDia").min = mas(hoyColima(), 1); $("pideDia").max = mas(hoyColima(), 90);
  function cierraPide() { $("pideF").hidden = $("pideMal").hidden = true; $("pideB").setAttribute("aria-expanded", "false"); }
  function faltaPide() { var d = $("pideDia"); return !d.value || d.value < d.min || d.value > d.max ? d : !$("pideHora").value ? $("pideHora") : null; }
  function armaPide() {
    var h = $("pideHora").value, a = $("pideWa");
    $("pideMal").hidden = true; $("pideDia").removeAttribute("aria-invalid"); $("pideHora").removeAttribute("aria-invalid");
    if (faltaPide()) { a.href = "#pide"; a.removeAttribute("target"); return; }
    a.target = "_blank";
    a.href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent("Hola, quiero los 3 videos de $" + precio.toLocaleString("es-MX") + " para mi negocio en " + CIUDAD[form.ciudad.value] + ". ¿Pueden grabar el " + largo($("pideDia").value) + " a la" + (h === "13" ? " " : "s ") + hora12(h + ":00").replace("\u00a0", " ") + "?");
  }
  $("pideB").addEventListener("click", function () {
    $("pideF").hidden = false; $("pideB").setAttribute("aria-expanded", "true"); $("pideDia").value = fecha || ""; armaPide(); alcanza($("pide"));
    if (window.pasoVisita) pasoVisita("pide hora");
  });
  $("pideDia").addEventListener("change", armaPide); $("pideHora").addEventListener("change", armaPide);
  $("pideWa").addEventListener("click", function (e) {
    var x = faltaPide();
    if (x) { e.preventDefault(); $("pideMal").textContent = x === $("pideDia") ? "Elige el día que te queda." : "Elige la hora que te queda."; $("pideMal").hidden = false; x.setAttribute("aria-invalid", "true"); x.focus(); return; }
    if (window.pasoVisita) pasoVisita("pide " + form.ciudad.value + " " + dia($("pideDia").value).toLocaleDateString("es-MX", { weekday: "short" }) + " " + $("pideHora").value + "h");
  });

  /* Avance: tres pasos cortos, siempre a la vista */
  function paso() {
    var n = !fecha && !form.ciudad.value ? 1 : !hora ? 2 : 3, P = $("paso");
    P.querySelector("span").textContent = "Paso " + n + " de 3";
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
    $("rGraba").textContent = mayus(t) + ", en " + CIUDAD[form.ciudad.value];
    $("rRecibe").textContent = mayus(largo(mas(fecha, 2)));
    $("rVemos").textContent = "Alrededor del " + dia(mas(fecha, 10)).toLocaleDateString("es-MX", { day: "numeric", month: "long" });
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
    if (ENSAYO) { location.href = "gracias/?prueba=1&m=" + form.pago.value + "&c=" + form.ciudad.value + "&f=" + fecha + "&h=" + hora; return; }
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
  /* La portada puede mandar la ciudad ya elegida: ?ciudad=tecoman#form */
  var pedida = new URLSearchParams(location.search).get("ciudad") || "";
  if (Object.prototype.hasOwnProperty.call(CIUDAD, pedida)) { form.ciudad.value = pedida; cargaDias(); }
  window.addEventListener("pageshow", function (e) { if (e.persisted) { otraPersona(); $("pagar").disabled = false; ponPago(); } });
})();
