/* ACJ intro v3 (~2.3 s, 2026-12-04). Loaded in <head>, no defer, after the Google Fonts CSS and acj-intro.css.
   Sequence (same ember language as the Hero's GPU embers):
     the full name ALVARO CAVERO JARNE appears in the logo lettering (Saira italic 900), the initials A C J in green →
     the other letters burn into embers, left to right, while A, C and J slide together and grow into the ACJ mark →
     the mark lights up with a sweep → the black backdrop burns away from the bottom up revealing the page, while the
     mark flies onto the navbar's ACJ (#acj-marca-nav) and hands over to it.
   The navbar skips its own entrance when the intro hands over: window.__acjRelevo = true (lib/intro.ts).
   Once per visit (sessionStorage); ?intro forces it, &lento=4 plays it 4× slower. Click or any key skips it.
   Reduced motion: the name and a short fade only. */
(function () {
  var CLAVE = "acjIntroVista";
  var forzar = /[?&]intro\b/.test(location.search);
  try {
    if (!forzar && sessionStorage.getItem(CLAVE)) return;
    sessionStorage.setItem(CLAVE, "1");
  } catch (e) { /* no sessionStorage: the intro always plays */ }

  var html = document.documentElement;
  var reducido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LENTO = parseFloat((location.search.match(/[?&]lento=([\d.]+)/) || [])[1]) || 1;
  var NOMBRE = "ALVARO CAVERO JARNE";
  var INICIALES = [0, 7, 14];               // A, C, J
  var FUENTE = '"Saira", "Arial Black", sans-serif';
  html.classList.add("acj-intro-activa");
  window.__acjRelevo = false;

  // times in ms
  var T = { aparece: 0, apareceStag: 22, apareceDur: 420,
            disuelve: 820, disVar: 320, junta: 900, juntaDur: 640,
            destello: 1560, web: 1700, revela: 1740, revelaDur: 620 };
  T.fin = T.revela + T.revelaDur;

  var capa, fondo, canvas, ctx, nombreEl, logoEl, letras = [], W, H, dpr;
  var terminado = false, avisado = false, raf = 0, t0 = 0;
  var granos = [], chispas = [], borde = -1;

  function mostrarWeb() {
    if (avisado) return;
    avisado = true;
    html.classList.remove("acj-intro-activa");
    window.dispatchEvent(new Event("acj-intro-fin"));
  }
  function quitar() {
    if (terminado) return;
    terminado = true;
    cancelAnimationFrame(raf);
    mostrarWeb();
    if (capa) capa.remove();
    document.removeEventListener("keydown", saltar);
  }
  function saltar() {
    if (terminado) return;
    window.__acjRelevo = false;
    mostrarWeb();
    capa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: "ease-in", fill: "forwards" }).onfinish = quitar;
  }

  function montar() {
    capa = document.createElement("div");
    capa.className = "acj-intro";
    capa.setAttribute("aria-hidden", "true");
    var spans = "";
    for (var i = 0; i < NOMBRE.length; i++) {
      spans += '<span' + (INICIALES.indexOf(i) >= 0 ? ' class="acj-ini"' : '') + '>' + NOMBRE[i] + '</span>';
    }
    capa.innerHTML = '<div class="acj-fondo"></div><canvas class="acj-polvo"></canvas>' +
      '<p class="acj-nombre">' + spans + '</p>' +
      '<p class="acj-logo"><span>A</span><span>C</span><span>J</span></p><span class="acj-destello"></span>';
    document.body.appendChild(capa);
    fondo = capa.querySelector(".acj-fondo");
    canvas = capa.querySelector(".acj-polvo");
    nombreEl = capa.querySelector(".acj-nombre");
    logoEl = capa.querySelector(".acj-logo");
    letras = Array.prototype.slice.call(nombreEl.children);
    capa.addEventListener("click", saltar);
    document.addEventListener("keydown", saltar);
    setTimeout(quitar, 8000 * LENTO);        // safety net: the page is never left covered

    if (reducido) {
      letras.forEach(function (l) { l.style.opacity = 1; });
      mostrarWeb();
      capa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 700, fill: "forwards" }).onfinish = quitar;
      return;
    }
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = Math.round(innerWidth * dpr);
    H = canvas.height = Math.round(innerHeight * dpr);
    ctx = canvas.getContext("2d");

    // wait for the lettering (Google Fonts CSS is already parsed: this script runs after it); never more than 1.5 s
    var listo = false;
    function empezar() { if (!listo) { listo = true; preparar(); } }
    if (document.fonts && document.fonts.load) {
      document.fonts.load("italic 900 80px Saira").then(empezar, empezar);
      setTimeout(empezar, 1500);
    } else empezar();
  }

  // one ember per few pixels of every letter that burns (all but the initials), aimed at its own letter
  function preparar() {
    // the mark: centred on the screen, measured once, hidden until the flight
    var lr = logoEl.getBoundingClientRect();
    logoEl.style.left = Math.round((innerWidth - lr.width) / 2) + "px";
    logoEl.style.top = Math.round((innerHeight - lr.height) / 2) + "px";
    var rectsLogo = Array.prototype.map.call(logoEl.children, function (s) { return s.getBoundingClientRect(); });
    // the initials' resting spots, measured before any animation moves them
    var rectsIni = INICIALES.map(function (i) { return letras[i].getBoundingClientRect(); });

    var fs = parseFloat(getComputedStyle(nombreEl).fontSize);
    var c0 = document.createElement("canvas"), x0 = c0.getContext("2d");
    var pad = Math.ceil(fs * 0.35);
    var paso = Math.max(1.5, fs / 42);
    var pequeno = innerWidth < 768, max = pequeno ? 1600 : 3400;
    var quemar = [];
    letras.forEach(function (l, i) { if (INICIALES.indexOf(i) < 0 && l.textContent !== " ") quemar.push(l); });

    var cand = [];
    quemar.forEach(function (l, n) {
      var r = l.getBoundingClientRect();
      c0.width = Math.ceil(r.width + 2 * pad); c0.height = Math.ceil(r.height + 2 * pad);
      x0.font = "italic 900 " + fs + "px " + FUENTE;
      var m = x0.measureText(l.textContent);
      var asc = m.fontBoundingBoxAscent || fs * 0.8, desc = m.fontBoundingBoxDescent || fs * 0.2;
      var base = (r.height - (asc + desc)) / 2 + asc;          // line-height 1: half-leading + ascent
      x0.fillStyle = "#fff";
      x0.fillText(l.textContent, pad, pad + base);
      var px = x0.getImageData(0, 0, c0.width, c0.height).data;
      var tl = T.disuelve + n / Math.max(1, quemar.length - 1) * T.disVar + Math.random() * 50;
      l._t = tl;
      for (var y = 0; y < c0.height; y += paso) for (var x = 0; x < c0.width; x += paso) {
        var xx = Math.min(c0.width - 1, Math.round(x + Math.random() * paso)), yy = Math.min(c0.height - 1, Math.round(y + Math.random() * paso));
        if (px[(yy * c0.width + xx) * 4 + 3] > 128)
          cand.push({ x: r.left - pad + xx, y: r.top - pad + yy, t1: tl + xx / c0.width * 90 + Math.random() * 70 });
      }
    });
    var sel = Math.max(1, cand.length / max), cx = innerWidth / 2;
    for (var k = 0; k < cand.length; k += sel) {
      var c = cand[Math.floor(k)];
      granos.push({
        x: c.x * dpr, y: c.y * dpr, t1: c.t1,
        vx: ((Math.random() - 0.5) * 70 + (c.x - cx) * 0.06) * dpr,
        vy: -(30 + Math.random() * 170) * dpr,
        vida: 650 + Math.random() * 600, s: (1.2 + Math.random() * 1.3) * dpr, fase: Math.random() * 6.28
      });
    }

    // 1. the name appears, letter by letter
    letras.forEach(function (l, i) {
      l.animate([{ opacity: 0, transform: "translateY(0.18em)", filter: "blur(8px)" },
                 { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }],
                { duration: T.apareceDur * LENTO, delay: (T.aparece + i * T.apareceStag) * LENTO,
                  easing: "cubic-bezier(.23,1,.32,1)", fill: "forwards" });
    });
    // 2a. the burning letters fade as their embers break off
    quemar.forEach(function (l) {
      l.animate([{ opacity: 1, filter: "brightness(1)" }, { opacity: 0.9, filter: "brightness(2.4)", offset: 0.35 },
                 { opacity: 0, filter: "brightness(3)" }],
                { duration: 220 * LENTO, delay: l._t * LENTO, easing: "ease-in", fill: "forwards" });
    });
    // 2b. A, C and J slide together and grow into the mark
    INICIALES.forEach(function (i, n) {
      var l = letras[i], r = rectsIni[n], t = rectsLogo[n], s = t.height / r.height;
      l.style.transformOrigin = "0 0";
      l.animate([{ transform: "translate(0,0) scale(1)" },
                 { transform: "translate(" + (t.left - r.left) + "px," + (t.top - r.top) + "px) scale(" + s + ")" }],
                { duration: T.juntaDur * LENTO, delay: (T.junta + n * 40) * LENTO,
                  easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" });
      // from its relief (acj-intro.css) to a flat glow, as flat as the mark it becomes (implicit first keyframe)
      l.animate([{ textShadow: "0 0 0.35em rgba(90,202,134,0.55)", offset: 0.6 },
                 { textShadow: "0 0 0.12em rgba(90,202,134,0.25)", offset: 1 }],
                { duration: (T.juntaDur + 400) * LENTO, delay: T.junta * LENTO, fill: "forwards" });
    });
    // 3. the mark lights up with a green sweep
    var d = capa.querySelector(".acj-destello"), lr2 = logoEl.getBoundingClientRect();
    d.style.left = lr2.left + "px"; d.style.top = lr2.top + "px";
    d.style.width = lr2.width + "px"; d.style.height = lr2.height + "px";
    d.animate([{ transform: "translateX(-60%)", opacity: 0 }, { opacity: 1, offset: 0.3 },
               { transform: "translateX(60%)", opacity: 0 }],
              { duration: 420 * LENTO, delay: T.destello * LENTO, easing: "ease-in-out", fill: "forwards" });

    t0 = performance.now();
    raf = requestAnimationFrame(cuadro);
    setTimeout(salida, T.web * LENTO);
  }

  // the page shows up underneath (React mounts the navbar already in place), then the mark flies onto its ACJ
  function salida() {
    if (terminado) return;
    window.__acjRelevo = true;
    mostrarWeb();
    // two frames so React has mounted and laid out the navbar
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      if (terminado) return;
      // the gathered initials sit exactly on the mark: swap them for it and fly it as one piece
      logoEl.style.visibility = "visible";
      INICIALES.forEach(function (i) { letras[i].style.visibility = "hidden"; });
      var destino = document.getElementById("acj-marca-nav");
      var dr = destino && destino.getBoundingClientRect(), lr = logoEl.getBoundingClientRect();
      if (dr && dr.height > 4) {
        var s = dr.height / lr.height;
        logoEl.animate([{ transform: "translate(0,0) scale(1)" },
                        { transform: "translate(" + (dr.left - lr.left) + "px," + (dr.top - lr.top) + "px) scale(" + s + ")" }],
                       { duration: T.revelaDur * 0.9 * LENTO, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" });
      } else {
        logoEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T.revelaDur * LENTO, fill: "forwards" });
      }
    }); });
  }

  function cuadro(ahora) {
    if (terminado) return;
    var t = (ahora - t0) / LENTO;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";

    // 2. embers breaking off the burning letters: white-hot, cooling to the logo green, rising
    for (var n = 0; n < granos.length; n++) {
      var g = granos[n], e = t - g.t1;
      if (e < 0 || e > g.vida) continue;
      var f = e / g.vida, sec = e / 1000;
      var x = g.x + g.vx * sec + Math.sin(e * 0.012 + g.fase) * 3 * dpr * f;
      var y = g.y + g.vy * sec - 70 * dpr * sec * sec;           // heat: they speed up as they rise
      var cal = Math.max(0, 1 - f * 2.2);
      var r = (90 + 154 * cal) | 0, gg = (202 + 42 * cal) | 0, b = (134 + 108 * cal) | 0;
      ctx.fillStyle = "rgba(" + r + "," + gg + "," + b + "," + (0.95 * (1 - f * f)) + ")";
      var s = g.s * (1 - 0.4 * f);
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }

    // 4. the black backdrop burns away bottom → top; embers break off the burning edge
    if (t >= T.revela) {
      var p = Math.min(1, (t - T.revela) / T.revelaDur);
      p = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var bordeY = (1 - p) * 118 - 9;             // % from the top: below the screen → above it
      var mascara = "linear-gradient(to top, transparent " + (100 - bordeY - 6) + "%, black " + (100 - bordeY + 6) + "%)";
      fondo.style.webkitMaskImage = mascara;
      fondo.style.maskImage = mascara;
      borde = bordeY / 100 * H;
      for (var k = 0; k < (innerWidth < 768 ? 10 : 22); k++) {
        chispas.push({ x: Math.random() * W, y: borde + (Math.random() - 0.5) * 30 * dpr,
                       vx: (Math.random() - 0.5) * 60 * dpr, vy: -(120 + Math.random() * 380) * dpr,
                       vida: 0, dura: 450 + Math.random() * 600, s: (1 + Math.random() * 2) * dpr });
      }
      // glowing edge
      if (borde > -20 * dpr && borde < H + 20 * dpr) {
        var gr = ctx.createLinearGradient(0, borde - 14 * dpr, 0, borde + 14 * dpr);
        gr.addColorStop(0, "rgba(90,202,134,0)");
        gr.addColorStop(0.5, "rgba(170,255,205,0.55)");
        gr.addColorStop(1, "rgba(90,202,134,0)");
        ctx.fillStyle = gr;
        ctx.fillRect(0, borde - 14 * dpr, W, 28 * dpr);
      }
    }
    var dt = 16;
    for (var c = chispas.length - 1; c >= 0; c--) {
      var ch = chispas[c];
      ch.vida += dt;
      if (ch.vida > ch.dura) { chispas.splice(c, 1); continue; }
      ch.x += ch.vx * dt / 1000; ch.y += ch.vy * dt / 1000; ch.vy *= 0.985;
      var v = 1 - ch.vida / ch.dura;
      ctx.fillStyle = "rgba(" + (90 + 140 * v | 0) + ",255," + (134 + 80 * v | 0) + "," + (0.85 * v) + ")";
      ctx.fillRect(ch.x, ch.y, ch.s, ch.s);
    }

    if (t >= T.fin) {
      // hand over: the mark now sits on the navbar's ACJ; the capa goes in a blink
      capa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).onfinish = quitar;
      return;
    }
    raf = requestAnimationFrame(cuadro);
  }

  if (document.body) montar();
  else document.addEventListener("DOMContentLoaded", montar);
})();
