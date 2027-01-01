/* ============================================================
   FANFOLD — policy page: table of contents synced to scroll
   (hash-linkable: /policy#privacy, #brands, #creators, #disclosure, #sample)
   ============================================================ */
(function () {
  'use strict';
  var H = window.Market;
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-toc]'));
  if (!links.length) return;
  function mark(id) {
    links.forEach(function (a) {
      var on = a.getAttribute('data-toc') === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var sections = links.map(function (a) { return document.getElementById(a.getAttribute('data-toc')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) mark(en.target.id); });
    }, { rootMargin: '-20% 0px -65% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }
  links.forEach(function (a) {
    a.addEventListener('click', function () {
      var id = a.getAttribute('data-toc');
      mark(id);
      var s = document.getElementById(id);
      if (s) window.setTimeout(function () { try { s.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }, 0);
    });
  });
  function fromHash() {
    var h = (window.location.hash || '').replace('#', '');
    if (h && document.getElementById(h) && links.some(function (a) { return a.getAttribute('data-toc') === h; })) mark(h);
    else mark(links[0].getAttribute('data-toc'));
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
  if (H) H.icons();
})();
