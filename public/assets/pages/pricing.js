// From designs/website/pricing.html (scripts/port-designs.py). Edit the design, not this file.
  // This page only: monthly / yearly prices.
  (function () {
    var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
    function group(attr, show) {
      $$('[data-set-' + attr + ']').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-' + attr) === show)); });
      $$('[data-' + attr + ']').forEach(function (el) { el.hidden = el.getAttribute('data-' + attr) !== show; });
    }
    document.addEventListener('click', function (e) {
      var p = e.target.closest('[data-set-period]'); if (p) group('period', p.getAttribute('data-set-period'));
    });
    if (/[?&]period=yearly/.test(location.search)) group('period', 'yearly');
  })();

  // FAQ: the rest of the questions open on hover (computers) or with "Show all" (phones and keyboards); answers slide.
  (function () {
    var faq = document.querySelector('.faq'); if (!faq) return;
    var btn = faq.querySelector('.faq-all'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, t = 0;
    var pinned = false;   // opened with the button (phones, keyboards): stays open
    function all() { faq.classList.add('all'); btn.setAttribute('aria-expanded', 'true'); }
    function fewer() { faq.classList.remove('all'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function () { pinned = true; all(); });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      faq.addEventListener('mouseenter', function () { clearTimeout(t); t = setTimeout(all, 150); });   // a short pause, so passing over it doesn't open it
      faq.addEventListener('mouseleave', function () {
        clearTimeout(t);
        // closes again a moment after the cursor leaves, unless you opened one of the extra answers or are moving through the list with the keyboard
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
