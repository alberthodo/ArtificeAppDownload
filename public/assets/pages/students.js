// From designs/website/students.html (scripts/port-designs.py). Edit the design, not this file.
  // FAQ: the rest of the questions open on hover (computers) or with "Show all" (phones and keyboards); answers slide. As on Pricing.
  (function () {
    var faq = document.querySelector('.faq'); if (!faq) return;
    var btn = faq.querySelector('.faq-all'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, t = 0;
    var pinned = false;
    function all() { faq.classList.add('all'); btn.setAttribute('aria-expanded', 'true'); }
    function fewer() { faq.classList.remove('all'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function () { pinned = true; all(); });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      faq.addEventListener('mouseenter', function () { clearTimeout(t); t = setTimeout(all, 150); });
      faq.addEventListener('mouseleave', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          if (pinned || faq.querySelector('.faq-more details[open]') || faq.querySelector(':focus-visible')) return;
          fewer();
        }, 500);
      });
    }
    faq.querySelectorAll('details').forEach(function (d) {
      var s = d.querySelector('summary'), a = d.querySelector('.a');
      s.addEventListener('click', function (e) {
        if (still || !a.animate) return;
        e.preventDefault();
        var ease = 'cubic-bezier(.25,.8,.25,1)';
        if (d.open) {
          a.animate([{ height: a.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 480, easing: ease }).onfinish = function () { d.open = false; };
        } else {
          d.open = true; var h = a.offsetHeight;
          a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 600, easing: ease });
        }
      });
    });
  })();
