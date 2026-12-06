// From designs/website/legal.html (scripts/port-designs.py). Edit the design, not this file.
  // Legal: one document at a time (Terms or Privacy policy), chosen by the link (#terms, #privacy, or any section
  // inside either); show which section you're in; print button (printing shows both).
  (function () {
    var q = function (s) { return document.querySelector(s); };
    var qa = function (s) { return [].slice.call(document.querySelectorAll(s)); };
    var docs = ['terms', 'privacy'].map(function (id) { return document.getElementById(id); });
    var tabs = qa('.legal-tabs a'), grps = qa('.legal-side .grp');
    var links = qa('.legal-side ol a');
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var cur = 'terms';
    function docFor(hash) {
      var el = hash && document.getElementById(hash);
      var d = el && (el.classList.contains('legal-doc') ? el : el.closest('.legal-doc'));
      return d ? d.id : null;
    }
    function paint() {
      var y = 160, on = null;
      targets.forEach(function (t, i) { if (t && !t.closest('[hidden]') && t.getBoundingClientRect().top < y) on = links[i]; });
      links.forEach(function (a) { a.classList.toggle('on', a === on); });
    }
    function show(id, scrollTo) {
      cur = id;
      docs.forEach(function (d) { d.hidden = d.id !== id; });
      tabs.forEach(function (t) { t.setAttribute('aria-current', String(t.dataset.tab === id)); });
      grps.forEach(function (g) { g.classList.toggle('cur', g.dataset.grp === id); });
      if (scrollTo) { var el = document.getElementById(scrollTo); if (el) el.scrollIntoView(); }
      paint();
    }
    function fromHash() {
      var h = location.hash.slice(1), d = docFor(h);
      if (!d) { show(cur); return; }
      show(d, h === d ? null : h);
      if (h === d && window.scrollY > q('.legal').offsetTop) q('.legal').scrollIntoView();
    }
    addEventListener('scroll', paint, { passive: true });
    addEventListener('hashchange', fromHash);
    fromHash();
    q('[data-print]').addEventListener('click', function () { print(); });
  })();
