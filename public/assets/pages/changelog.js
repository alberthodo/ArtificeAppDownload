// From designs/website/changelog.html (scripts/port-designs.py). Edit the design, not this file.
  // Rail: mark the release in view. Signup: show the confirmation step in place.
  (function () {
    // a link to a release folded into Details (e.g. #v0-1-6, inside 0.1.7) opens it first
    function openTarget() {
      var t = location.hash && document.getElementById(location.hash.slice(1)); if (!t) return;
      var d = t.closest('details'); if (d && !d.open) { d.open = true; setTimeout(function () { t.scrollIntoView(); }, 30); }
    }
    openTarget(); window.addEventListener('hashchange', openTarget);
    var links = [].slice.call(document.querySelectorAll('.cl-rail a'));
    var byId = {}; links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          var a = byId[e.target.id]; if (a) a.setAttribute('aria-current', 'true');
        });
      }, { rootMargin: '-20% 0px -70% 0px' });
      document.querySelectorAll('.cl-entry').forEach(function (el) { io.observe(el); });
    }
  })();
