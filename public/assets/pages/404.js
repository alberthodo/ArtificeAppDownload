// From designs/website/404.html (scripts/port-designs.py). Edit the design, not this file.
  if (window.SITE && SITE.os === 'windows') document.querySelectorAll('[data-kbd]').forEach(k => { k.textContent = 'Ctrl K'; });

  // 404: show the address that was followed and correct it to the closest page, letter by letter.
  // On a real wrong address it corrects that address once. Opened as a page on its own (this design, or no
  // address to read), it cycles through a few common typos to show what it does.
  (function () {
    const PAGES = [
      ['download', '/download', 'Download', 'mac windows install get app'],
      ['pricing', '/pricing', 'Pricing', 'price prices plans plan pro buy cost trial'],
      ['students', '/students', 'Students', 'student school edu education'],
      ['docs', '/docs', 'Docs', 'doc help guide guides manual'],
      ['changelog', '/changelog', "What's new", 'whats-new release releases notes updates'],
      ['letters', '/letters', 'Letters', 'letter blog news newsletter'],
      ['about', '/about', 'About', 'company team contact us'],
      ['why-artifice', '/why-artifice', 'Why Artifice', 'why features'],
      ['how-we-count', '/how-we-count', 'How we count', 'benchmark benchmarks results numbers'],
      ['privacy-and-data', '/privacy-and-data', 'Privacy and data', 'privacy data security'],
      ['legal', '/legal', 'Terms and Privacy policy', 'terms tos legal policy'],
      ['redeem', '/redeem', 'Redeem a code', 'code coupon promo gift'],
      ['sign-in', '/sign-in', 'Sign in', 'login log-in signin account'],
    ].map(p => ({ slug: p[0], href: p[1], t: p[2], k: [p[0]].concat(p[3].split(' ')) }));
    const lev = (a, b) => {
      const r = Array.from({ length: b.length + 1 }, (_, j) => j);
      for (let i = 1; i <= a.length; i++) { let prev = r[0]; r[0] = i;
        for (let j = 1; j <= b.length; j++) { const tmp = r[j]; r[j] = Math.min(r[j] + 1, r[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = tmp; } }
      return r[b.length];
    };
    const words = s => s.toLowerCase().replace(/\.html?$/, '').split(/[\/\-_.\s]+/).filter(t => t.length > 1);
    function closest(path) {
      let best = null, score = 9;
      for (const p of PAGES) for (const t of words(path)) for (const k of p.k) {
        const s = t === k ? 0 : (t.length >= 3 && k.startsWith(t)) ? .12 : lev(t, k) / Math.max(t.length, k.length);
        if (s < score) { score = s; best = p; }
      }
      return score <= .34 ? best : null;
    }

    const $ = s => document.querySelector(s);
    const path = $('[data-path]'), q = $('[data-q]'), act = $('.nf-act'), go = $('[data-go]'), lead = $('[data-lead]');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    async function type(text, ms) { for (let i = path.textContent.length; i < text.length; i++) { path.textContent = text.slice(0, i + 1); await wait(ms); } }
    async function erase(ms) { while (path.textContent.length) { path.textContent = path.textContent.slice(0, -1); await wait(ms); } }
    function suggest(p) {
      q.innerHTML = 'Did you mean <b></b>?'; q.querySelector('b').textContent = p.t;
      go.classList.add('swap');
      setTimeout(() => { go.href = p.href; go.querySelector('span').textContent = 'Go to ' + p.t; go.classList.remove('swap'); }, 180);
      act.classList.add('on');
    }
    async function fix(bad, p) {
      path.className = 'path bad'; path.textContent = bad;
      if (calm) { path.className = 'path'; path.textContent = p.slug; suggest(p); return; }
      await wait(1300);
      path.className = 'path'; await erase(38);
      await type(p.slug, 62);
      suggest(p);
    }

    const asked = new URLSearchParams(location.search).get('path');
    const here = asked || (/(^|\/)404(\.html)?$/.test(location.pathname) ? '' : location.pathname);
    const shown = here.replace(/^\/+/, '').replace(/\.html$/, '');

    if (shown) {                                   // a real wrong address: correct it once, if anything is close
      const p = closest(shown);
      if (p) { lead.textContent = 'Nothing lives at this address. It looks like a typo, or an old link.'; fix(shown, p); }
      else path.textContent = shown;
      return;
    }

    // no address to read: show what it does with a few common typos, one after another
    const TYPOS = ['pricng', 'studnets', 'dowload', 'chnagelog', 'abot', 'leters', 'docz', 'redem'];
    (async function cycle() {
      for (let n = 0; ; n = (n + 1) % TYPOS.length) {
        const bad = TYPOS[n], p = closest(bad);
        if (n || path.textContent) {               // clear the last one, then type the next typo
          act.classList.remove('on');
          await erase(30);
          path.className = 'path bad';
          await type(bad, 70);
        }
        await fix(bad, p);
        if (calm) return;
        await wait(3200);
      }
    })();
  })();
