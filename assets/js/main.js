/* ==========================================================================
   Andrea Restrepo · CV one-page
   JavaScript vanilla, sin dependencias. Mejora progresiva: sin JS, todo el
   contenido sigue visible y navegable.
   --------------------------------------------------------------------------
   1. Utilidades
   2. Tema claro/oscuro (localStorage con try/catch)
   3. Navegación: estado al hacer scroll, menú móvil, barra de progreso
   4. Sección activa en la navegación
   5. Revelado al hacer scroll
   6. Contadores animados
   7. Diagrama de flujo interactivo
   8. Timeline expandible
   9. Foto de perfil (fallback al monograma)
   10. Impresión
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Utilidades
     ------------------------------------------------------------------------ */
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var prefersReducedMotion = function () { return !!(reduceMotionQuery && reduceMotionQuery.matches); };
  var hasIO = 'IntersectionObserver' in window;

  /* ------------------------------------------------------------------------
     2. Tema claro/oscuro
     ------------------------------------------------------------------------ */
  var THEME_KEY = 'ar-theme';
  var root = document.documentElement;
  var themeBtn = $('.theme-toggle');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (!themeBtn) return;
    var isDark = theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.setAttribute('aria-label', isDark ? 'Activar modo claro' : 'Activar modo oscuro');
  }

  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* almacenamiento no disponible */ }
    });
  }

  /* ------------------------------------------------------------------------
     3. Navegación
     ------------------------------------------------------------------------ */
  var header = $('.site-header');
  var progressBar = $('.progress__bar');
  var navToggle = $('.nav__toggle');
  var navMenu = $('#nav-menu');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 24);

    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      progressBar.style.transform = 'scaleX(' + ratio + ')';
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navMenu.classList.toggle('is-open', open);
    var label = navToggle.querySelector('.sr-only');
    if (label) label.textContent = open ? 'Cerrar menú' : 'Abrir menú';
    if (open && header) header.classList.add('is-scrolled');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    // Cerrar al elegir un enlace
    $$('a', navMenu).forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    // Cerrar con Escape y devolver el foco al botón
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        setMenu(false);
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Sección activa
     ------------------------------------------------------------------------ */
  var navLinks = $$('.nav__links a');
  var linkById = {};
  navLinks.forEach(function (a) { linkById[a.getAttribute('href').slice(1)] = a; });

  function setActive(id) {
    navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
    if (linkById[id]) linkById[id].setAttribute('aria-current', 'true');
  }

  if (hasIO) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id in linkById ? entry.target.id : '');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    $$('main > section[id]').forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ------------------------------------------------------------------------
     5. Revelado al hacer scroll
     ------------------------------------------------------------------------ */
  var reveals = $$('.reveal');

  // Pequeño escalonado entre hermanos para un efecto más orgánico
  reveals.forEach(function (el) {
    var siblings = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
    var idx = siblings.indexOf(el);
    if (idx > 0) el.style.setProperty('--reveal-delay', Math.min(idx, 6) * 60 + 'ms');
  });

  if (!hasIO || prefersReducedMotion()) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ------------------------------------------------------------------------
     6. Contadores animados
     El valor final ya está en el HTML; aquí solo se anima desde data-from.
     ------------------------------------------------------------------------ */
  var counters = $$('.count');
  var easeOutCubic = function (t) { return 1 - Math.pow(1 - t, 3); };

  function setFinal(el) { el.textContent = el.getAttribute('data-to'); }

  function animateCounter(el) {
    var from = parseFloat(el.getAttribute('data-from')) || 0;
    var to = parseFloat(el.getAttribute('data-to')) || 0;
    var duration = 1600;
    var start = null;

    function step(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      el.textContent = Math.round(from + (to - from) * easeOutCubic(t));
      if (t < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  if (hasIO && !prefersReducedMotion() && counters.length) {
    // Pone el valor inicial y anima cuando la métrica entra en pantalla
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-from'); });

    var counterObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  }

  /* ------------------------------------------------------------------------
     7. Diagrama de flujo interactivo
     Hover, foco o clic en una etapa la resalta y muestra su descripción.
     Flechas izquierda/derecha para recorrer las etapas.
     ------------------------------------------------------------------------ */
  var steps = $$('.flow__step');
  var defs = $$('.flow__def');

  function activateStep(index) {
    steps.forEach(function (btn, i) {
      var on = i === index;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    defs.forEach(function (d) {
      d.classList.toggle('is-active', Number(d.getAttribute('data-step')) === index);
    });
  }

  steps.forEach(function (btn, i) {
    btn.addEventListener('mouseenter', function () { activateStep(i); });
    btn.addEventListener('focus', function () { activateStep(i); });
    btn.addEventListener('click', function () { activateStep(i); });
    btn.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % steps.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + steps.length) % steps.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = steps.length - 1;
      if (next !== null) { e.preventDefault(); steps[next].focus(); }
    });
  });

  /* ------------------------------------------------------------------------
     8. Timeline expandible
     ------------------------------------------------------------------------ */
  $$('.job__toggle').forEach(function (btn) {
    var job = btn.closest('.job');
    var text = $('.job__toggle-text', btn);

    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      job.classList.toggle('is-open', open);
      if (text) {
        text.textContent = open
          ? (btn.getAttribute('data-label-open') || 'Ocultar logros')
          : (btn.getAttribute('data-label-closed') || 'Ver logros');
      }
    });
  });

  /* ------------------------------------------------------------------------
     9. Foto de perfil: si no carga, se muestra el monograma elegante
     ------------------------------------------------------------------------ */
  var portrait = $('.portrait');
  var portraitImg = $('.portrait__img');

  if (portrait && portraitImg) {
    var markMissing = function () { portrait.classList.add('is-missing'); };
    if (portraitImg.complete && portraitImg.naturalWidth === 0) markMissing();
    portraitImg.addEventListener('error', markMissing);
  }

  /* ------------------------------------------------------------------------
     10. Impresión: todo visible y con valores finales
     ------------------------------------------------------------------------ */
  function prepareForPrint() {
    counters.forEach(setFinal);
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  window.addEventListener('beforeprint', prepareForPrint);
  if (window.matchMedia) {
    var printQuery = window.matchMedia('print');
    var onPrintChange = function (mq) { if (mq.matches) prepareForPrint(); };
    if (printQuery.addEventListener) printQuery.addEventListener('change', onPrintChange);
    else if (printQuery.addListener) printQuery.addListener(onPrintChange);
  }
})();
