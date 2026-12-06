// tryartifice.com · shared page behaviour: header, footer, icons, the visitor's computer,
// theme, search (⌘K), reveal-on-scroll, copy buttons. Pages set <body data-page="…">.
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  root.classList.remove('no-js');
  const store = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };

  // ---------- theme: Auto (system), Light or Dark; remembered per visitor ----------
  const theme = store.get('site.theme') || 'auto';
  if (theme !== 'auto') root.dataset.theme = theme;

  // ---------- the visitor's computer ----------
  // UX Review sets wf.os; otherwise read the browser. Apple silicon can't be told apart from Intel
  // in every browser, so the button says "Mac" and the Download page offers both.
  let os = store.get('wf.os');
  if (!os) {
    const ua = navigator.userAgent, mobile = /iPhone|iPad|Android/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua) && innerWidth < 1100);
    os = mobile ? 'phone' : /Windows/.test(ua) ? 'windows' : /Macintosh|Mac OS/.test(ua) ? 'mac' : 'other';
  }
  root.dataset.os = os;
  const OS = {
    mac: { label: 'Download for Mac', short: 'Mac', icon: 'apple', file: 'Artifice_0.1.8_aarch64.dmg' },
    windows: { label: 'Download for Windows', short: 'Windows', icon: 'windows', file: 'Artifice_0.1.8_x64-setup.exe' },
    other: { label: 'Download Artifice', short: 'Mac and Windows', icon: 'download', file: null },
    phone: { label: 'Get Artifice for your computer', short: 'Mac and Windows', icon: 'download', file: null },
  }[os];
  window.SITE = { os, OS, store };

  // ---------- icons: <svg data-i="name"></svg> ----------
  const icon = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${(window.ICONS || {})[n] || ''}</svg>`;
  window.SITE.icon = icon;
  const paintIcons = (r = document) => $$('svg[data-i]', r).forEach(s => { s.outerHTML = icon(s.dataset.i, s.getAttribute('class') || 'i'); });

  // ---------- header ----------
  const page = document.body.dataset.page || '';
  const LINKS = [['why-artifice.html', 'Why Artifice', 'why'], ['pricing.html', 'Pricing', 'pricing'], ['docs.html', 'Docs', 'docs'], ['changelog.html', "What's new", 'changelog']];
  const dlHref = 'download.html';
  // A new release gets a small gold dot on Changelog for 14 days (gold = "Artifice helped", as in the app).
  const LATEST = { version: '0.1.8', date: '2026-11-10' };
  const fresh = (Date.now() - new Date(LATEST.date + 'T00:00:00Z')) / 864e5 <= 14;
  const linkHtml = (h, t, id) => {
    const isNew = fresh && id === 'changelog';
    return `<a href="${h}"${page === id ? ' aria-current="page"' : ''}${isNew ? ` title="New: Artifice ${LATEST.version}" aria-label="${t}, new release"` : ''}>${t}${isNew ? '<span class="new-dot" aria-hidden="true"></span>' : ''}</a>`;
  };
  const onComputer = os === 'mac' || os === 'windows';
  // the logo: the drawn wordmark (planning/brand/round1-fresh/svg/artifice-wordmark.svg). Letters take the text colour;
  // the first i's dot is wine, var(--logo-dot), lifted in dark mode. Built by source/wordmark_ti.py web_svg().
  const WORDMARK = '<svg class="wm" viewBox="43 -721 3378 731" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="M195 8 176 5 157 -0 140 -7 119 -17 105 -27 88 -40 77 -53 66 -66 58 -80 51 -95 47 -111 44 -132 43 -150 45 -171 49 -189 55 -206 61 -217 68 -227 77 -237 87 -245 103 -255 117 -262 150 -273 189 -281 236 -286 290 -289 366 -290 366 -325 362 -350 358 -361 352 -373 344 -383 337 -389 325 -396 314 -400 298 -403 285 -405 249 -404 211 -399 173 -388 126 -370 114 -368 104 -369 94 -373 87 -378 82 -384 77 -393 74 -403 73 -413 74 -423 77 -434 82 -444 87 -451 95 -457 104 -463 158 -482 184 -488 209 -493 256 -498 302 -498 345 -492 378 -483 397 -475 414 -465 430 -453 443 -439 455 -423 464 -406 472 -387 478 -365 483 -336 485 -296 485 -53 484 -39 480 -26 475 -16 470 -8 462 -1 452 4 440 7 424 8 411 7 400 3 392 -1 384 -8 378 -16 374 -24 369 -44 368 -77 356 -54 342 -36 325 -21 303 -7 278 3 253 8 226 10ZM303 -218 257 -215 222 -210 196 -202 188 -197 179 -190 173 -182 167 -170 165 -159 165 -145 167 -132 171 -121 178 -108 186 -99 201 -88 216 -81 236 -77 259 -76 277 -78 297 -85 315 -95 331 -108 348 -129 355 -142 360 -154 364 -169 365 -182 366 -218ZM2477 7 2449 2 2423 -5 2399 -16 2376 -28 2355 -43 2336 -60 2320 -79 2305 -100 2293 -123 2283 -148 2276 -174 2271 -202 2268 -232 2268 -264 2271 -292 2275 -318 2282 -343 2291 -366 2302 -387 2315 -407 2330 -425 2346 -441 2365 -455 2385 -467 2407 -478 2430 -486 2455 -493 2482 -497 2510 -499 2538 -498 2566 -495 2592 -490 2619 -482 2641 -473 2667 -459 2678 -449 2686 -436 2689 -420 2687 -405 2681 -389 2674 -380 2666 -375 2657 -371 2648 -369 2639 -370 2629 -372 2601 -386 2581 -394 2560 -399 2540 -402 2516 -401 2492 -398 2472 -390 2453 -380 2437 -367 2423 -351 2412 -332 2404 -310 2399 -285 2396 -257 2397 -225 2400 -198 2405 -180 2411 -163 2425 -138 2435 -125 2447 -114 2469 -100 2485 -94 2507 -89 2526 -87 2547 -88 2567 -91 2587 -96 2632 -117 2642 -119 2650 -118 2658 -116 2666 -112 2673 -106 2679 -98 2683 -89 2685 -80 2685 -69 2684 -59 2681 -50 2677 -43 2665 -31 2637 -15 2609 -4 2576 4 2545 9 2513 10ZM2858 -176 2864 -159 2873 -143 2883 -130 2895 -118 2908 -108 2923 -100 2940 -93 2958 -89 2978 -86 3000 -85 3022 -86 3043 -89 3065 -93 3087 -99 3105 -107 3130 -119 3142 -123 3155 -125 3170 -121 3180 -116 3187 -108 3192 -97 3194 -86 3194 -74 3190 -62 3184 -52 3176 -42 3165 -34 3149 -25 3113 -9 3078 1 3034 8 2998 10 2950 7 2914 1 2880 -10 2849 -24 2821 -42 2797 -63 2777 -87 2759 -115 2746 -145 2737 -178 2731 -214 2730 -252 2734 -295 2743 -335 2756 -365 2775 -399 2799 -428 2827 -453 2860 -473 2877 -481 2895 -487 2934 -496 2975 -499 3015 -496 3051 -488 3085 -475 3103 -464 3117 -454 3142 -430 3158 -409 3172 -386 3183 -360 3191 -332 3198 -291 3200 -253 3197 -239 3190 -227 3184 -223 3176 -219 3156 -216 2850 -216 2853 -196ZM3094 -307 3088 -334 3080 -356 3068 -375 3053 -390 3036 -402 3015 -410 2991 -414 2968 -414 2945 -410 2924 -403 2906 -393 2887 -376 2874 -359 2862 -336 2855 -313 2850 -288 3096 -288ZM659 7 649 4 640 -0 632 -5 625 -12 620 -20 616 -29 612 -47 612 -437 614 -454 619 -468 625 -478 633 -485 643 -491 654 -495 667 -497 684 -496 696 -494 707 -489 716 -483 722 -476 727 -468 731 -459 734 -440 734 -402 745 -424 760 -445 779 -462 801 -476 832 -489 862 -496 894 -499 903 -498 912 -495 922 -488 928 -480 933 -469 935 -455 936 -440 934 -427 930 -418 923 -408 913 -400 899 -394 887 -391 839 -386 818 -380 800 -373 784 -363 770 -352 759 -338 752 -326 747 -314 743 -300 739 -274 739 -53 736 -31 731 -20 726 -12 718 -4 710 1 698 5 688 7 673 8ZM1554 -58 1551 -35 1543 -17 1537 -9 1530 -3 1521 2 1512 5 1501 7 1486 7 1475 5 1463 2 1453 -5 1446 -11 1440 -19 1434 -30 1430 -43 1429 -58 1429 -395 1187 -395 1187 -180 1190 -154 1197 -134 1206 -119 1215 -110 1226 -103 1243 -97 1258 -94 1276 -93 1296 -94 1330 -100 1337 -100 1344 -97 1351 -90 1355 -78 1357 -61 1356 -41 1353 -29 1348 -18 1343 -10 1335 -5 1327 -1 1310 3 1268 10 1225 9 1186 2 1156 -8 1143 -14 1127 -24 1106 -42 1098 -53 1087 -68 1075 -94 1066 -129 1063 -152 1062 -176 1062 -395 1001 -396 987 -399 976 -405 971 -410 965 -417 961 -434 960 -444 961 -455 964 -464 967 -470 972 -476 979 -481 995 -488 1008 -489 1062 -489 1062 -583 1063 -597 1067 -610 1075 -624 1088 -634 1103 -640 1122 -643 1144 -641 1160 -635 1173 -625 1181 -612 1185 -600 1187 -586 1187 -489 1717 -489 1718 -510 1720 -537 1725 -563 1732 -586 1742 -607 1754 -626 1768 -643 1784 -658 1803 -670 1823 -681 1846 -690 1879 -699 1906 -704 1955 -708 1972 -706 1985 -700 1993 -694 1998 -687 2001 -679 2003 -670 2003 -660 2001 -650 1998 -640 1993 -632 1985 -623 1976 -618 1968 -616 1928 -612 1905 -607 1886 -600 1868 -587 1856 -571 1847 -550 1843 -524 1842 -489 2109 -489 2122 -487 2134 -483 2144 -476 2153 -466 2158 -457 2162 -448 2164 -434 2165 -422 2165 -58 2162 -35 2154 -17 2143 -5 2128 3 2109 7 2089 6 2074 2 2060 -8 2049 -21 2043 -35 2041 -46 2040 -61 2040 -395 1842 -395 1842 -56 1841 -38 1834 -19 1826 -8 1820 -2 1812 2 1802 5 1780 8 1769 7 1756 5 1747 1 1737 -5 1729 -14 1724 -22 1718 -41 1717 -56 1717 -395 1554 -395ZM2086 -591 2070 -595 2058 -602 2049 -610 2041 -623 2036 -638 2034 -655 2036 -673 2041 -688 2047 -699 2056 -707 2067 -714 2080 -718 2095 -721 2115 -721 2130 -718 2144 -714 2155 -707 2164 -699 2170 -688 2174 -678 2177 -664 2177 -649 2175 -635 2170 -623 2164 -612 2157 -605 2148 -599 2139 -594 2127 -591 2115 -589 2098 -589ZM3236 -696 3236 -712 3310 -712 3310 -696 3282 -696 3282 -624 3264 -624 3264 -696ZM3349 -712 3374 -650 3375 -650 3401 -712 3422 -712 3422 -624 3405 -624 3405 -682 3403 -682 3380 -624 3369 -624 3346 -682 3344 -682 3344 -624 3328 -624 3328 -712Z"/><path fill="var(--logo-dot, #6B1A2B)" d="M1467 -593 1454 -598 1442 -606 1432 -618 1427 -630 1423 -646 1423 -664 1426 -678 1432 -692 1440 -702 1450 -710 1461 -716 1475 -719 1491 -721 1510 -720 1525 -717 1539 -710 1548 -704 1556 -695 1560 -686 1564 -673 1566 -658 1565 -643 1562 -630 1557 -618 1549 -608 1542 -602 1533 -596 1522 -593 1510 -590 1494 -589 1478 -590Z"/></svg>';
  const header = `
  <a class="skip" href="#main">Skip to content</a>
  <header class="nav" id="nav">
    <div class="container nav-in">
      <a class="logo" href="index.html" aria-label="Artifice home"><img src="assets/mark.svg" alt=""><span class="word">${WORDMARK}</span></a>
      <nav class="nav-links" aria-label="Main">${LINKS.map(l => linkHtml(...l)).join('')}</nav>
      <div class="nav-end">
        <a class="btn ghost sm sales" href="mailto:info@tryartifice.com?subject=Artifice%20for%20my%20team"><span class="who" aria-hidden="true"><img src="assets/avatar-placeholder.jpg" alt=""></span>Talk to sales</a>
        ${page === 'download' || page === 'redeem' ? '' : `<a class="btn primary sm" href="${dlHref}" data-dl>${icon(OS.icon)}<span>${onComputer ? OS.label : 'Download'}</span></a>`}
      </div>
      <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="sheet" data-menu>${icon('menu')}</button>
    </div>
  </header>
  <div class="sheet" id="sheet">
    <nav class="menu-list" aria-label="Main">${LINKS.map(l => linkHtml(...l)).join('')}</nav>
    <div class="menu-end">
      ${onComputer ? `<a class="btn primary lg block" href="${dlHref}">${icon(OS.icon)}<span>${OS.label}</span></a>`
                   : `<a class="btn primary lg block" href="download.html#send">${icon('mail')}<span>Get the download link</span></a><p>Artifice runs on Mac and Windows.</p>`}
      <a class="btn lg block" href="mailto:info@tryartifice.com?subject=Artifice%20for%20my%20team" style="margin-top:10px">Talk to sales</a>
    </div>
  </div>`;
  if (!document.body.hasAttribute('data-bare')) document.body.insertAdjacentHTML('afterbegin', header);
  document.querySelectorAll('[data-wordmark]').forEach(el => { el.innerHTML = WORDMARK; });

  // ---------- footer ----------
  const footer = `
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a class="logo" href="index.html" aria-label="Artifice home"><img src="assets/mark.svg" alt="">${WORDMARK}</a>
          <p class="mission">Your AI tools, starting from the right pages of your own work, on your own computer.</p>
          <div class="mail"><a href="mailto:support@tryartifice.com">support@tryartifice.com</a><a href="mailto:info@tryartifice.com">info@tryartifice.com</a></div>
        </div>
        <nav aria-label="Product"><h3>Product</h3><a href="download.html">Download</a><a href="why-artifice.html">Why Artifice</a><a href="pricing.html">Pricing</a><a href="students.html">Students</a><a href="docs.html">Docs</a><a href="changelog.html">What's new</a></nav>
        <nav aria-label="Company"><h3>Company</h3><a href="about.html">About</a><a href="letters.html">Letters</a><a href="mailto:info@tryartifice.com">Contact</a><a href="redeem.html">Redeem a code</a></nav>
        <nav aria-label="Trust"><h3>Trust</h3><a href="privacy-and-data.html">Privacy and data</a><a href="how-we-count.html">How we count</a><a href="legal.html#privacy">Privacy policy</a><a href="legal.html">Terms</a></nav>
      </div>
      <div class="footer-base">
        <span>© 2026 Artifice</span>
        <span>This site sets no cookies and has no tracking.</span>
        <div class="thF-slot"></div>
      </div>
    </div>
  </footer>
  <div class="search-sheet" id="search" role="dialog" aria-label="Search">
    <div class="search-box">
      <input type="search" placeholder="Search docs, changelog and questions" aria-label="Search">
      <div class="res">
        <div class="grp">Docs</div>
        <a href="docs-article.html" class="on">Connect an AI tool <span>Docs › Basics</span></a>
        <a href="docs-article.html">Add a folder <span>Docs › Basics</span></a>
        <a href="docs-article.html">What leaves your computer <span>Docs › Privacy</span></a>
        <div class="grp">Questions</div>
        <a href="pricing.html#faq">What happens when my 14 days end? <span>Pricing</span></a>
        <a href="students.html">Who counts as a student? <span>Students</span></a>
        <div class="grp">Changelog</div>
        <a href="changelog.html">0.1.8 · Reads Word, PDF, Excel and PowerPoint <span>November</span></a>
      </div>
    </div>
  </div>`;
  if (!document.body.hasAttribute('data-bare')) document.body.insertAdjacentHTML('beforeend', footer);
  paintIcons();

  // download labels and file names anywhere on the page
  $$('[data-dl-label]').forEach(e => { e.textContent = OS.label; });
  $$('[data-dl-icon]').forEach(e => { e.outerHTML = icon(OS.icon); });
  $$('[data-os-short]').forEach(e => { e.textContent = OS.short; });
  $$('[data-os-show]').forEach(e => { e.hidden = !e.dataset.osShow.split(' ').includes(os); });

  // ---------- theme buttons ----------
  const paintTheme = t => $$('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeSet === t)));
  paintTheme(theme);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-theme-set]'); if (!b) return;
    const t = b.dataset.themeSet; store.set('site.theme', t);
    if (t === 'auto') delete root.dataset.theme; else root.dataset.theme = t;
    paintTheme(t);
  });

  // ---------- nav: hairline once scrolled; phone menu ----------
  const nav = $('#nav');
  // the nav is always the floating pill (decided 2026-11-19). Only the word "Artifice" moves:
  // it shows at the top of the page and folds away once you scroll, leaving the mark.
  if (nav) {
    nav.classList.add('compact', 'still');
    let ticking = false;
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = scrollY;
        if (y > 24) nav.classList.add('past'); else if (y < 6) nav.classList.remove('past');
      });
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  // phone menu: current page marked, page behind locked, Esc and links close it, focus moves in
  const sheetEl = $('#sheet'), menuBtn = $('[data-menu]');
  const setMenu = open => {
    if (!sheetEl || !menuBtn) return;
    sheetEl.classList.toggle('open', open); root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    menuBtn.innerHTML = icon(open ? 'x' : 'menu');
    if (open) { const a = $('a', sheetEl); a && a.focus({ preventScroll: true }); }
  };
  document.addEventListener('click', e => {
    if (e.target.closest('[data-menu]')) setMenu(!sheetEl.classList.contains('open'));
    else if (sheetEl && e.target.closest('#sheet a')) setMenu(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetEl && sheetEl.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  matchMedia('(min-width: 861px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  // the nav's Download waits while the page's own big Download button is on screen
  const ownDl = $$('main a.btn.primary.lg').find(a => /download/i.test(a.textContent + (a.getAttribute('href') || '')) && a.offsetParent && a.getBoundingClientRect().top < innerHeight);
  if (nav && ownDl && 'IntersectionObserver' in window && ownDl.getBoundingClientRect().top < innerHeight) {
    nav.classList.add('dl-wait');
    new IntersectionObserver(([en]) => nav.classList.toggle('dl-wait', en.isIntersecting), { rootMargin: '-68px 0px 0px 0px' }).observe(ownDl);
  }

  // ---------- search (⌘K / Ctrl K) ----------
  const sheet = $('#search');
  const openSearch = () => { if (!sheet) return; sheet.classList.add('open'); setTimeout(() => $('input', sheet).focus(), 20); };
  const closeSearch = () => sheet && sheet.classList.remove('open');
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); sheet && sheet.classList.contains('open') ? closeSearch() : openSearch(); }
    if (e.key === 'Escape') closeSearch();
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-search]')) openSearch();
    else if (e.target === sheet) closeSearch();
  });

  // ---------- the server, and the monthly letter: one form, wherever it appears (Letters, each letter, What's new) ----------
  // Sends the address to the letter-join function, which emails a confirm link; nothing is added until it's clicked.
  // The live React site reads the same address from VITE_SUPABASE_URL.
  const API = 'https://zfsvffszirpiracrwegw.supabase.co/functions/v1';
  window.SITE.api = API;   // the Redeem page looks codes up here too
  $$('form[data-letter-join]').forEach(form => {
    const input = form.querySelector('input[type=email]'), btn = form.querySelector('button[type=submit]'), note = form.querySelector('.lj-note');
    const label = btn.textContent;
    const say = (state, text) => { form.dataset.state = state; note.textContent = text; };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!input.value || !input.checkValidity()) { input.focus(); say('error', 'That email address doesn\u2019t look right.'); return; }
      btn.disabled = true; btn.textContent = 'Sending\u2026'; say('sending', '');
      try {
        const r = await fetch(API + '/letter-join', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: input.value, source: form.dataset.letterJoin || 'letters' }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.already) say('done', 'You\u2019re already on the list. The next letter is on its way.');
        else if (r.ok && j.sent) { say('done', 'Check your inbox and click the link to confirm. Then the next letter is yours.'); input.value = ''; }
        else say('error', (j.message || 'We couldn\u2019t sign you up just now.') + ' You can also email info@tryartifice.com.');
      } catch (err) {
        say('error', 'We couldn\u2019t reach our server. Try again, or email info@tryartifice.com.');
      }
      btn.disabled = false; btn.textContent = label;
    });
  });

  // ---------- copy buttons ----------
  document.addEventListener('click', e => {
    const b = e.target.closest('.copy'); if (!b) return;
    const pre = b.parentElement.querySelector('pre:not([hidden])');
    const text = pre ? [...pre.childNodes].map(n => n.nodeType === 3 ? n.textContent : n.classList && (n.classList.contains('c') || n.classList.contains('p')) ? '' : n.textContent).join('').replace(/^\s*\n/gm, '').trim() : '';
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.resolve()).finally(() => {
      const ic = !!b.querySelector('svg');   // buttons drawn without an icon stay text only
      b.classList.add('done'); b.innerHTML = (ic ? icon('check') : '') + 'Copied';
      setTimeout(() => { b.classList.remove('done'); b.innerHTML = (ic ? icon('copy') : '') + 'Copy'; }, 1600);
    });
  });

  // ---------- tabs inside code blocks ----------
  document.addEventListener('click', e => {
    const t = e.target.closest('.code-bar button'); if (!t) return;
    const box = t.closest('.code');
    $$('.code-bar button', box).forEach(x => x.setAttribute('aria-selected', String(x === t)));
    $$('pre', box).forEach(p => { p.hidden = p.dataset.tab !== t.dataset.tab; });
  });

  // ---------- reveal once, when seen ----------
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); en.target.dispatchEvent(new CustomEvent('seen')); } }), { rootMargin: '0px 0px -12% 0px' }) : null;
  $$('.reveal, [data-seen]').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  // ---------- version pill: shows the version, widens on hover or focus to say what's new ----------
  $$('.pill-swap').forEach(pill => {
    const box = $('.swap', pill), a = $('.a', box), b = $('.b', box);
    if (!box || !a || !b) return;
    const width = el => Math.ceil(el.getBoundingClientRect().width);
    const fits = () => width(b) <= pill.parentElement.clientWidth - 90;   // never wider than its column
    const set = open => {
      open = open && fits();
      pill.classList.toggle('open', open);
      box.style.width = (open ? width(b) : width(a)) + 10 + 'px';   // 10 = the soft right edge
    };
    set(false);
    if (matchMedia('(hover: hover)').matches) {
      pill.addEventListener('mouseenter', () => set(true));
      pill.addEventListener('mouseleave', () => set(false));
    }
    pill.addEventListener('focus', () => set(true));
    pill.addEventListener('blur', () => set(false));
    addEventListener('resize', () => set(pill.classList.contains('open')));
  });
  window.SITE.ready = true;
})();

// ---------- theme switch (P-053, 2026-11-28): a floating control at the top right. Far from the cursor, a tiny orb in the mode's look;
// near, a round glass button; hover (or tap), Light · Auto · Dark. The shared theme handler above applies the choice. ----------
// 2026-12-04: it lives at the end of the footer's bottom row (.thF-slot), with the same look and motion; pages without a footer (checkout, sign-in) leave it out.
(function () {
  const root = document.documentElement;
  const I = { light: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
              auto: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
              dark: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>' };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
  const cur = () => root.dataset.theme || 'auto';
  const f = document.createElement('div');
  f.className = 'thF'; f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'Appearance');
  f.innerHTML = `<i class="thF-shell" aria-hidden="true"></i><div class="thF-opts">${[['light', 'Light', 'Light'], ['auto', 'Auto', 'Match my computer'], ['dark', 'Dark', 'Dark']].map(([k, l, a], i) =>
      `<button type="button" data-theme-set="${k}" aria-pressed="${k === cur()}" aria-label="${a}" style="--i:${i}">${svg(k)}<span>${l}</span></button>`).join('')}</div>
    <button type="button" class="thF-cur" aria-expanded="false" aria-label="Appearance"><i class="thF-orb" aria-hidden="true"></i><span class="thF-ic">${svg(cur())}</span></button>`;
  // touch screens have no cursor to come near: start as the button, with no bloom at load
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) { f.classList.add('near', 'instant'); requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('instant'))); }
  // pages without a footer (checkout, sign-in) don't show it: nothing should float over a payment or sign-in form
  const slot = document.querySelector('.thF-slot'); if (!slot) return;
  slot.appendChild(f);
  f.dataset.mode = cur();
  const btn = f.querySelector('.thF-cur'), ic = f.querySelector('.thF-ic');
  const set = open => { f.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => set(!f.classList.contains('open')));            // tap on phones
  f.addEventListener('mouseenter', () => matchMedia('(hover: hover)').matches && set(true));
  f.addEventListener('mouseleave', () => matchMedia('(hover: hover)').matches && set(false));
  f.addEventListener('focusout', e => { if (!f.contains(e.relatedTarget)) set(false); });
  document.addEventListener('click', e => { if (!f.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && f.classList.contains('open')) { set(false); btn.focus(); } });
  f.addEventListener('click', e => { const b = e.target.closest('[data-theme-set]'); if (!b) return;
    setTimeout(() => { ic.innerHTML = svg(cur()); f.dataset.mode = cur(); set(false); }); });   // the site applies the theme; then show it and close

  // ---- far: a tiny orb; near (cursor within ~130px) it grows into the button; hover opens it further ----
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let near = false, px = -1e4, py = -1e4, pend = 0;
  const setNear = v => { if (v === near) return; near = v; f.classList.toggle('near', v); };
  const check = () => { pend = 0; if (!fine.matches) return setNear(true);
    const r = btn.getBoundingClientRect(), cx = r.right - 18, cy = r.top + r.height / 2, d = Math.hypot(px - cx, py - cy);
    setNear(f.classList.contains('open') || f.contains(document.activeElement) || (near ? d < 175 : d < 130)); };   // a little hysteresis: no flicker at the edge
  document.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!pend) pend = requestAnimationFrame(check); }, { passive: true });
  document.addEventListener('pointerleave', () => { px = py = -1e4; check(); });
  f.addEventListener('focusin', () => setNear(true)); f.addEventListener('focusout', () => setTimeout(check));
  fine.addEventListener?.('change', check); check();

  // ---- the float: Perlin noise, like p5.js's noise(), two octaves per axis, so it wanders and never repeats ----
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const perm = new Uint8Array(512); { const p = [...Array(256).keys()]; let s = 1337; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
    const fade = t => t * t * t * (t * (t * 6 - 15) + 10);                     // Perlin's quintic ease
    const grad = (h, x) => ((h & 1) ? -1 : 1) * (1 + (h & 7) / 7) * x;          // a random slope at each lattice point
    const noise = x => { const i = Math.floor(x), f = x - i, a = grad(perm[i & 255], f), b = grad(perm[(i + 1) & 255], f - 1); return a + fade(f) * (b - a); };   // about −1…1
    const fbm = (x, seed) => noise(x + seed) * .72 + noise(x * 2.3 + seed * 1.7) * .28;   // a slow drift plus a smaller, livelier one
    let amp = 0, last = performance.now(), t = Math.random() * 100, raf = 0;
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt * .32;            // time through the noise: slow
      amp += ((f.classList.contains('open') ? 0 : 1) - amp) * Math.min(1, dt * 3.5);      // ease out of the float when open, back in when closed
      const y = fbm(t, 11.3) * 7.5 * amp, x = fbm(t * .8, 47.9) * 4 * amp, r = fbm(t * .6, 83.1) * 1.2 * amp;
      f.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg)`;
      raf = requestAnimationFrame(step);
    };
    const go = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(step); } };
    document.addEventListener('visibilitychange', go); go();
  }
})();
