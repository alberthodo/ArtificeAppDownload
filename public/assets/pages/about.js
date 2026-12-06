// From designs/website/about.html (scripts/port-designs.py). Edit the design, not this file.
  // This page only: the logo rises in, and the release line draws itself, each once it's on screen.
  (function () {
    var name = document.getElementById('name'), rel = document.getElementById('rel');
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { name.classList.add('in'); rel.classList.add('in'); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    io.observe(name); io.observe(rel);
  })();

  // What we believe: a wheel. While the section holds still, scrolling turns the beliefs past like a slot wheel.
  (function () {
    var sec = document.getElementById('believe'), its = [].slice.call(sec.querySelectorAll('.bel-it'));
    if (!its.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // a plain list
    sec.classList.add('wheel');
    var scroller = sec.querySelector('.bel-scroll'), N = its.length, raf = 0;
    function span() { return scroller.offsetHeight - innerHeight; }
    function draw() {
      raf = 0;
      var p = Math.max(0, Math.min(1, -scroller.getBoundingClientRect().top / Math.max(1, span())));
      var f = p * (N - 1), H = innerWidth < 640 ? 220 : innerWidth < 1080 ? 215 : 250;
      its.forEach(function (it, i) {
        var d = i - f, a = Math.abs(d);
        // whole pixels, and no tilt at all on the centred one, so its text stays sharp
        var y = Math.round(d * H - it.offsetHeight / 2);
        it.style.transform = a < 0.01 ? 'translateY(' + y + 'px)' : 'translateY(' + y + 'px) rotateX(' + (-d * 24).toFixed(2) + 'deg)';
        it.style.opacity = Math.max(0, 1 - a * 0.55).toFixed(3);
        it.style.visibility = a > 2.2 ? 'hidden' : 'visible';
        var rest = it.querySelector('.rest'); if (rest) rest.style.opacity = Math.max(0, 1 - a * 2.2).toFixed(3);
        it.style.pointerEvents = a < 0.5 ? 'auto' : 'none';
        it.setAttribute('aria-hidden', a < 0.5 ? 'false' : 'true');
      });
    }
    function ask() { if (!raf) raf = requestAnimationFrame(draw); }
    // Settling: once you stop scrolling inside the wheel, it eases onto the nearest belief, like a slot wheel coming to rest.
    // It never acts at the ends or outside the section, so scrolling on into the page is never held back.
    var rest = 0, settling = false;
    function settle() {
      var top = scroller.getBoundingClientRect().top, s = span(), p = -top / Math.max(1, s);
      if (p <= 0.02 || p >= 0.98) return;                       // at an end, or outside: leave the page alone
      var target = Math.round(p * (N - 1)) / (N - 1), dy = (target - p) * s;
      if (Math.abs(dy) < 2) return;
      settling = true;
      window.scrollTo({ top: scrollY + dy, behavior: 'smooth' });
      setTimeout(function () { settling = false; }, 700);
    }
    addEventListener('scroll', function () {
      ask();
      if (settling) return;
      clearTimeout(rest); rest = setTimeout(settle, 160);
    }, { passive: true });
    addEventListener('resize', ask);
    draw();
  })();
