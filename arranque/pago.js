/* Tarjeta 3D de los tres pagos: gira al cambiar de método y se inclina con el dedo o el cursor.
   Los logos de Nu y OXXO solo indican la forma de pago. */
window.Tarjeta3D = function (escena, base) {
  var CHIP = '<i class="t3__chip"></i>', quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function img(n, c, w, h) { return '<img class="' + c + '" src="' + base + n + '" alt="" width="' + w + '" height="' + h + '">'; }
  var CARA = {
    tarjeta: img("logo-word-white.svg", "t3__creache", 104, 26) + CHIP + '<b>Crédito o débito</b>',
    transferencia: img("pago/nu-blanco.svg", "t3__nu", 72, 42) + CHIP + '<b>Transferencia</b>',
    oxxo: img("pago/oxxo.svg", "t3__oxxo", 180, 91) + '<b>Efectivo en caja</b>'
  };
  var capas = ""; for (var z = -3; z <= 3; z++) capas += '<i class="t3__canto" style="transform:translateZ(' + z + 'px)"></i>';
  escena.innerHTML = '<div class="t3"><div class="t3__flota"><div class="t3__gira">' + capas + '<div class="t3__cara"></div><div class="t3__cara t3__cara--b"></div></div></div></div><i class="t3__sombra"></i>';
  escena.setAttribute("aria-hidden", "true");
  var t3 = escena.querySelector(".t3"), gira = escena.querySelector(".t3__gira"), caras = escena.querySelectorAll(".t3__cara"), vuelta = 0, actual = "";
  function pinta(cara, m, extra) {
    cara.dataset.m = m; cara.innerHTML = CARA[m];
    if (extra) { var e = document.createElement("span"); e.className = "t3__num"; e.textContent = extra[0]; cara.appendChild(e); cara.querySelector("b").textContent = extra[1]; }
  }
  if (!quieto) {
    escena.addEventListener("pointermove", function (e) {
      var r = escena.getBoundingClientRect();
      t3.style.setProperty("--x", ((e.clientX - r.left) / r.width - .5) * 26 + "deg"); t3.style.setProperty("--y", (.5 - (e.clientY - r.top) / r.height) * 20 + "deg");
    });
    escena.addEventListener("pointerleave", function () { t3.style.removeProperty("--x"); t3.style.removeProperty("--y"); });
  }
  return function (m, extra) {
    if (m === actual || !CARA[m]) return;
    if (actual) vuelta++;
    pinta(caras[vuelta % 2], m, extra); actual = m; escena.dataset.m = m;
    gira.style.transform = "rotateY(" + vuelta * 180 + "deg)";
  };
};
