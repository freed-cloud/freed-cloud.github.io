'use strict';
// Clickjacking-bescherming: niet laten draaien in een frame van een andere site
if (window.top !== window.self) { document.documentElement.hidden = true; try { window.top.location = window.self.location; } catch (e) {} }

// Beweging op de voorpagina. Wie in zijn instellingen "minder beweging" heeft gekozen, ziet alles stilstaan.
(function () {
  var stage = document.querySelector('.hero .stage');
  if (!stage) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // 1. Onderdelen schuiven in beeld tijdens het scrollen
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (it.isIntersecting) { it.target.classList.add('in'); io.unobserve(it.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    ['main h2', 'main .intro', '.tickets > .ticket', '.feature', '.steps > li', '.route > li', '.levels > .level', '.contact .actions'].forEach(function (sel) {
      var els = document.querySelectorAll(sel);
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.getBoundingClientRect().top < window.innerHeight) continue; // staat al in beeld: niet verbergen
        el.classList.add('reveal');
        var plek = Array.prototype.indexOf.call(el.parentNode.children, el) % 4; // buren komen kort na elkaar
        if (plek) el.classList.add('d' + plek);
        io.observe(el);
      }
    });
  }

  // 2. De 3D-laptop, alleen als het apparaat dat aankan. Anders blijft de afbeelding staan.
  var verbinding = navigator.connection;
  if (verbinding && verbinding.saveData) return;
  if (navigator.deviceMemory && navigator.deviceMemory < 2) return;
  if (!window.WebGL2RenderingContext) return;
  var s = document.createElement('script');
  s.type = 'module';
  s.src = 'assets/js/hero3d.js';
  document.head.appendChild(s);
})();
