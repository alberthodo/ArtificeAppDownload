// From designs/website/redeem.html (scripts/port-designs.py). Edit the design, not this file.
  // This page only: read the code from the link (?code=ARTF-…), say what it gives, and open it in the app
  // (on a computer) or send it to the computer (on a phone, where Artifice doesn't run).
  (function () {
    var $ = function (id) { return document.getElementById(id); };
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var phone = window.SITE && SITE.os === 'phone';
    function clean(v) {
      var c = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (c.indexOf('ARTF') === 0) c = c.slice(4);
      return c.length === 8 ? 'ARTF-' + c.slice(0, 4) + '-' + c.slice(4) : '';
    }
    function months(n) { return n === 1 ? '1 month' : n + ' months'; }
    var form = $('rd-type'), input = $('rd-in'), err = $('rd-err'), sheet = $('rd-sheet');
    var typer = [];

    // the preview: the code typed into the app's sheet, letter by letter
    function showInSheet(code, typed) {
      typer.forEach(clearTimeout); typer = [];
      sheet.classList.toggle('empty', !code);
      if (!code) { sheet.textContent = 'ARTF-XXXX-XXXX'; sheet.classList.remove('typing'); return; }
      if (!typed || still) { sheet.textContent = code; sheet.classList.remove('typing'); return; }
      sheet.textContent = ''; sheet.classList.add('typing');
      code.split('').forEach(function (ch, k) {
        typer.push(setTimeout(function () { sheet.textContent = code.slice(0, k + 1); if (k === code.length - 1) sheet.classList.remove('typing'); }, 500 + k * 70));
      });
    }

    function typeMode(prefill) {
      $('rd-has').hidden = true; form.hidden = false;
      $('rd-title').textContent = 'Have an Artifice code?';
      $('rd-lead').textContent = 'Type your code to see what it gives. Then open it in Artifice with one click.';
      input.value = prefill || ''; err.textContent = '';
      showInSheet(clean(prefill), false);
      history.replaceState(null, '', location.pathname);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = clean(input.value);
      if (!c) { err.textContent = 'Codes look like ARTF-ABCD-2345. Check yours and try again.'; input.focus(); return; }
      history.replaceState(null, '', '?code=' + c);
      codeMode(c);
    });
    // the preview fills in as you type
    input.addEventListener('input', function () { err.textContent = ''; var c = clean(input.value); sheet.classList.toggle('empty', !input.value); sheet.textContent = c || input.value.toUpperCase() || 'ARTF-XXXX-XXXX'; });
    $('rd-other').addEventListener('click', function () { typeMode(''); input.focus(); });

    $('rd-copy').addEventListener('click', function () {
      var b = this, c = $('rd-code').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.resolve()).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); });
    });
    $('rd-copylink').addEventListener('click', function () {
      var b = this, link = 'https://tryartifice.com/redeem?code=' + $('rd-code').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.resolve()).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy the link'; }, 1600); });
    });
    // if the page is still in front a moment after the click, Artifice probably isn't installed yet
    $('rd-open').addEventListener('click', function () {
      var left = false;
      window.addEventListener('blur', function () { left = true; }, { once: true });
      setTimeout(function () { if (!left && document.visibilityState === 'visible') $('rd-hint').classList.add('on'); }, 1800);
    });

    function codeMode(code) {
      form.hidden = true; $('rd-has').hidden = false;
      $('rd-code').textContent = code; $('rd-term').textContent = code;
      $('rd-open').href = 'artifice://redeem?code=' + encodeURIComponent(code);
      var link = 'https://tryartifice.com/redeem?code=' + code;
      $('rd-mail').href = 'mailto:?subject=' + encodeURIComponent('My Artifice code') + '&body=' + encodeURIComponent('Your Artifice code: ' + code + '\n\nOpen this on your Mac or PC, and Artifice is one click away:\n' + link);
      $('rd-desk').hidden = phone; $('rd-phone').hidden = !phone;
      $('rd-hint').classList.remove('on');
      $('rd-title').textContent = 'Your Artifice code is ready.';
      $('rd-lead').textContent = phone
        ? 'Artifice runs on your Mac or PC, not on a phone. Send the code to your computer, and open it there.'
        : 'Open it in Artifice with one click, and it’s yours when you press Redeem.';
      showInSheet(code, true);
      check(code);
    }

    // What the code gives. The lookup never uses the code up; if it can't be reached, the page still works.
    function check(code) {
      var status = $('rd-status'); status.className = 'status'; status.textContent = '';
      var api = window.SITE && SITE.api; if (!api) return;
      fetch(api + '/code-info', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: code }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j.status === 'ok') {
            status.innerHTML = j.kind === 'discount'
              ? '<b>' + j.discount_pct + '% off Artifice Pro.</b> Redeem it, and it’s taken off when you choose Pro.'
              : j.months == null ? '<b>Artifice Pro, free, with no end date.</b>' : '<b>' + months(j.months) + ' of Artifice Pro, free.</b> Everything in Pro, no card needed.';
            status.classList.add('ok');
            return;
          }
          var say = { expired: ['This code has expired.', 'Ask whoever gave it to you for a new one.'],
                      used_up: ['This code has been used up.', 'Ask whoever gave it to you for a new one.'],
                      unknown: ['We don’t recognise this code.', 'Check it against the one you were given, and fix it below.'] }[j.status];
          if (!say) return;
          // the title follows the answer, and the box comes back so a typo is easy to fix
          $('rd-title').textContent = say[0];
          $('rd-lead').textContent = say[1];
          $('rd-has').hidden = true; form.hidden = false;
          input.value = j.status === 'unknown' ? code : '';
          if (j.status !== 'unknown') err.textContent = '';
          showInSheet('', false);
        })
        .catch(function () {});   // offline or not reachable: say nothing, the buttons still work
    }

    var first = clean(new URLSearchParams(location.search).get('code'));
    if (first) codeMode(first);
  })();
