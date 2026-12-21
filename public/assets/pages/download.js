// From designs/website/download.html (scripts/port-designs.py). Edit the design, not this file.
// This page only: mark the build that fits this computer, the "download started" note and the phone's copy button.
(function () {
  var os = window.SITE ? window.SITE.os : 'other';
  var row = document.querySelector('[data-build="' + os + '"]');
  if (row) row.classList.add('mine');

  // After a download link is clicked, the head says what happens next.
  var last = null;
  document.querySelectorAll('[data-start]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!a.hasAttribute('href')) return;
      last = a.href;
      var go = a.closest('.dl-go') || document.querySelector('[data-os-show~="' + os + '"] .dl-go') || document.querySelector('.dl-go');
      if (go) setTimeout(function () { go.classList.add('started'); }, 150);
    });
  });
  document.querySelectorAll('[data-again]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var href = last || (a.closest('.dl-go').querySelector('[data-start]') || {}).href;
      if (href) location.href = href;
    });
  });

  // a copy button that copies a fixed text, not a code block
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy-text]'); if (!b) return;
    e.stopImmediatePropagation();
    var label = b.innerHTML;
    var done = function () { b.classList.add('done'); b.innerHTML = SITE.icon('check') + 'Copied'; setTimeout(function () { b.classList.remove('done'); b.innerHTML = label; }, 1600); };
    (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copyText) : Promise.resolve()).then(done, done);
  }, true);
})();
