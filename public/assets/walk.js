// The walk-through (Download, Students): plays through the steps while it's on screen; a click or the arrow keys pick one;
// the cursor over it pauses it. Each .walk can set its own pace with data-step-ms. Text in [data-type] is typed in when its frame shows.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.walk').forEach(function (walk) {
    var tabs = [].slice.call(walk.querySelectorAll('.ws'));
    var frames = [].slice.call(walk.querySelectorAll('.fr'));
    var STEP = +walk.dataset.stepMs || 4200, i = 0, timer = null, seen = false, hover = false, typers = [];
    walk.style.setProperty('--step-ms', STEP + 'ms');
    // how far the app icon travels to the Applications folder, at this width (Download)
    function measure() {
      walk.querySelectorAll('.dmg-in').forEach(function (d) {
        var a = d.querySelector('img'), b = d.querySelector('.fold'); if (!a || !b || !a.offsetWidth) return;
        d.style.setProperty('--dx', (b.closest('div').getBoundingClientRect().left - a.parentElement.getBoundingClientRect().left) + 'px');
      });
    }
    addEventListener('resize', measure);
    function type(f) {
      typers.forEach(clearTimeout); typers = [];
      f.querySelectorAll('[data-type]').forEach(function (el) {
        var text = el.dataset.type, at = +el.dataset.typeAt || 500, per = +el.dataset.typePer || 55;
        if (still) { el.textContent = text; return; }
        el.textContent = ''; el.classList.add('typing');
        for (var k = 1; k <= text.length; k++) (function (k) {
          typers.push(setTimeout(function () { el.textContent = text.slice(0, k); if (k === text.length && !el.hasAttribute('data-keep-caret')) el.classList.remove('typing'); }, at + k * per));
        })(k);
      });
    }
    function show(n) {
      i = (n + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      frames.forEach(function (f, k) {
        f.classList.remove('on');
        if (k === i) { void f.offsetWidth; f.classList.add('on'); type(f); }   // restart the frame's little animation
      });
      var bar = tabs[i].querySelector('.bar i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    }
    function play() {
      clearTimeout(timer);
      if (still || !seen || hover) { walk.classList.remove('playing'); return; }
      walk.classList.add('playing');
      timer = setTimeout(function () { show(i + 1); play(); }, STEP);
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { show(k); play(); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return; e.preventDefault(); show(i + d); tabs[i].focus(); play();
      });
    });
    walk.addEventListener('mouseenter', function () { hover = true; walk.classList.add('paused'); clearTimeout(timer); });
    walk.addEventListener('mouseleave', function () { hover = false; walk.classList.remove('paused'); show(i); play(); });
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen = e.isIntersecting; if (seen) { measure(); show(i); play(); } else { clearTimeout(timer); walk.classList.remove('playing'); } });
    }, { threshold: 0.35 }).observe(walk);
  });
})();
