// From designs/website/docs.html (scripts/port-designs.py). Edit the design, not this file.
  // Docs: the developer pages open on hover (computers, closing again when you leave) or with the button (stays open).
  (function () {
    var g = document.querySelector('.cgroup.dev'); if (!g) return;
    var btn = g.querySelector('.dev-all'), pinned = false, t = 0;
    function open() { g.classList.add('all'); btn.setAttribute('aria-expanded', 'true'); }
    function close() { g.classList.remove('all'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function () { pinned = true; open(); });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      g.addEventListener('mouseenter', function () { clearTimeout(t); t = setTimeout(open, 150); });
      g.addEventListener('mouseleave', function () { clearTimeout(t); t = setTimeout(function () { if (!pinned && !g.querySelector(':focus-visible')) close(); }, 500); });
    }
  })();
