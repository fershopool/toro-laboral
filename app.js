
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var nav = document.getElementById('nav');
  var bar = document.getElementById('progress-bar');
  var heroMedia = document.getElementById('hero-media');
  var hero = document.getElementById('inicio');
  var heroFront = document.querySelector('.hero-front');
  var ticking = false;

  /* ---- Intro: espera foto + fuentes y lanza la secuencia ---- */
  var root = document.documentElement, started = false;
  function go() { if (!started) { started = true; root.classList.add('ready'); } }
  var heroImg = document.querySelector('#hero-media img');
  var imgReady = new Promise(function (res) {
    if (!heroImg || heroImg.complete) return res();
    heroImg.addEventListener('load', res); heroImg.addEventListener('error', res);
  });
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.all([imgReady, fontsReady]).then(go, go);
  setTimeout(go, 3500);

  /* ---- Scroll: progreso, navbar y parallax ---- */
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    nav.classList.toggle('scrolled', y > 24 || !hero);
    if (!reduce && heroMedia && y < hero.offsetHeight) {
      heroMedia.style.transform = 'translate3d(0,' + (y * (window.innerWidth < 900 ? 0.12 : 0.32)).toFixed(1) + 'px,0)';
      if (heroFront) heroFront.style.transform = heroMedia.style.transform;
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---- Reveal on scroll ---- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---- Línea de tiempo ---- */
  var tl = document.getElementById('timeline');
  if (tl && !reduce && 'IntersectionObserver' in window) {
    var tio = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { tl.classList.add('in'); tio.disconnect(); }
    }, { threshold: 0.35 });
    tio.observe(tl);
  } else if (tl) {
    tl.classList.add('in');
  }

  /* ---- Contadores ---- */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1600, t0 = null;
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var counters = document.querySelectorAll('[data-count]');
  if (reduce || !('IntersectionObserver' in window)) {
    counters.forEach(function (el) {
      el.textContent = (el.getAttribute('data-prefix') || '') + el.getAttribute('data-count') + (el.getAttribute('data-suffix') || '');
    });
  } else {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---- Tilt suave en tarjetas ---- */
  if (canHover && !reduce) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (px * 3).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-py * 3).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---- Formulario: abre WhatsApp con el mensaje prellenado ---- */
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      status.textContent = 'Completa todos los campos para continuar.';
      return;
    }
    var nombre = form.nombre.value.trim();
    var tel = form.telefono.value.trim();
    var msg = form.mensaje.value.trim();
    var text = 'Hola, soy ' + nombre + '. Mi teléfono es ' + tel + '.\n\n' + msg;
    window.open('https://wa.me/525554624076?text=' + encodeURIComponent(text), '_blank', 'noopener');
    status.textContent = 'Se abrió WhatsApp con tu mensaje. Revisa y envíalo desde la app.';
  });

  /* ---- Embudo de WhatsApp: preguntas cortas y mensaje resumido al licenciado ---- */
  var WA = 'https://wa.me/525554624076?text=';
  // [etiqueta, pregunta, opciones | null = texto libre]
  var P = [
    ['Caso', '¿Qué te pasó?', ['Me despidieron', 'Me obligaron a renunciar', 'No me pagaron mi finiquito', 'Acoso u hostigamiento', 'Otro problema laboral']],
    ['Cuándo', '¿Cuándo pasó?', ['Esta semana', 'Hace menos de un mes', 'Hace 1 a 2 meses', 'Hace más de 2 meses', 'Sigue pasando']],
    ['Firmé', '¿Firmaste algo?', ['Nada', 'Renuncia', 'Finiquito', 'Hoja en blanco', 'No sé qué firmé']],
    ['Antigüedad', '¿Cuánto tiempo trabajaste ahí?', ['Menos de 1 año', '1 a 3 años', '3 a 10 años', 'Más de 10 años']],
    ['Ciudad', '¿Dónde trabajabas?', ['CDMX', 'Querétaro', 'Guadalajara', 'Otra ciudad']],
    ['Nombre', '¿Cómo te llamas?', null]
  ];
  var dlg = document.createElement('dialog');
  if (dlg.showModal) {
    dlg.className = 'funnel';
    dlg.setAttribute('aria-labelledby', 'funnel-q');
    document.body.appendChild(dlg);
    var r = [];

    function el(tag, text, cls) {
      var e = document.createElement(tag);
      if (text) e.textContent = text;
      if (cls) e.className = cls;
      return e;
    }
    function button(text, cls, fn) {
      var b = el('button', text, cls);
      b.type = 'button';
      b.addEventListener('click', fn);
      return b;
    }
    function link(text, cls, msg) {
      var a = el('a', text, cls);
      a.href = WA + encodeURIComponent(msg);
      a.target = '_blank';
      a.rel = 'noopener';
      a.addEventListener('click', function () { dlg.close(); });
      return a;
    }
    function mensaje() {
      var urgente = r[2] === 'Hoja en blanco' ||
        (/despidieron|renunciar/.test(r[0]) && /2 meses/.test(r[1]));
      return (urgente ? '*URGENTE*\n' : '') + 'Hola, quisiera una asesoría gratuita.\n\n' +
        P.map(function (p, i) { return p[0] + ': ' + r[i]; }).join('\n');
    }
    function step(n) {
      var done = n === P.length;
      var q = el('h2', done ? 'Listo, ' + r[n - 1] : P[n][1]);
      q.id = 'funnel-q';
      var close = button('×', 'funnel-x', function () { dlg.close(); });
      close.setAttribute('aria-label', 'Cerrar');
      var box = el('div', '', 'funnel-ops');
      dlg.replaceChildren(close, el('p', done ? 'Último paso' : 'Pregunta ' + (n + 1) + ' de ' + P.length, 'funnel-n'), q, box);

      if (done) {
        box.append(el('p', 'Tu resumen ya va escrito. Solo presiona enviar en WhatsApp.'),
          link('Enviar al licenciado', 'btn btn-navy', mensaje()));
      } else if (P[n][2]) {
        P[n][2].forEach(function (o) {
          box.appendChild(button(o, 'funnel-op', function () { r[n] = o; step(n + 1); }));
        });
      } else {
        var f = el('form'), input = el('input');
        input.required = true;
        input.maxLength = 60;
        input.autocomplete = 'given-name';
        input.setAttribute('aria-labelledby', 'funnel-q');
        var ok = el('button', 'Continuar', 'btn btn-navy');
        f.append(input, ok);
        f.addEventListener('submit', function (e) {
          e.preventDefault();
          r[n] = input.value.trim();
          if (r[n]) step(n + 1);
        });
        box.appendChild(f);
      }
      var foot = el('p', '', 'funnel-foot');
      if (n > 0) foot.appendChild(button('← Atrás', '', function () { step(n - 1); }));
      if (!done) foot.appendChild(link('Escribir sin responder', '', 'Hola, quisiera una asesoría inicial gratuita.'));
      dlg.appendChild(foot);
    }

    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        r = [];
        step(0);
        dlg.showModal();
      });
    });
  }
})();
