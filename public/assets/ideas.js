// "Room for every idea": 48 strokes that turn from one abstract form into the next (Imagine, Write, Compose, Design, Discover).
// The same forms as the homepage's student bento (home.js, P-028C). Any .stm-vis on a page gets the strokes drawn and played;
// a click on a word goes to its form. Without motion it shows one still form.
// Instead of the list of words, a .stm-morph line can name the form: its word melts into the next one as the strokes change.
(() => {
  const N = 48, TAU = Math.PI * 2, cos = Math.cos, sin = Math.sin;
  const at = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)];
  const forms = [
    // Imagine: a bloom opening out of one point
    ['Imagine', (i, t) => {
      const a = i / N * TAU + t * .07, r = 116 + 9 * sin(i / N * TAU * 6 + t * .5);
      return [...at(180, 130, 13, a), ...at(180, 130, 52, a + .85), ...at(180, 130, 92, a - .38), ...at(180, 130, r, a + .12)];
    }],
    // Write: pages opening from a spine
    ['Write', (i, t) => {
      const half = N / 2, side = i < half ? -1 : 1, v = (i < half ? i : N - 1 - i) / (half - 1), y = 72 + v * 134, lift = 30 + 5 * sin(t * .8 + v * 3);
      return [180 + side * 3, y, 180 + side * 42, y - lift, 180 + side * 106, y - lift - 4, 180 + side * 158, y - 12];
    }],
    // Compose: a phrase rising and falling
    ['Compose', (i, t) => {
      const u = i / (N - 1), x = 16 + u * 328, mid = 130 + 20 * sin(u * TAU - t * .6), h = 9 + 98 * sin(Math.PI * u) * (.56 + .44 * sin(u * TAU * 2.5 - t * .9)), lean = 9 * sin(u * TAU - t * .4);
      return [x, mid - h, x + lean, mid - h / 3, x - lean, mid + h / 3, x, mid + h];
    }],
    // Design: a dome, drawn rib by rib
    ['Design', (i, t) => {
      const a = i / N * TAU + t * .1, c = cos(a), s = sin(a);
      return [180 + 140 * c, 204 + 30 * s, 180 + 144 * c, 120 + 24 * s, 180 + 80 * c, 34 + 10 * s, 180 + 7 * c, 30 + 2 * s];
    }],
    // Discover: threads turning through one another
    ['Discover', (i, t) => {
      const a = i / N * TAU + t * .12, b = a + 2.25, x0 = 180 + 124 * cos(a), y0 = 38 + 27 * sin(a), x1 = 180 + 124 * cos(b), y1 = 218 + 27 * sin(b);
      return [x0, y0, x0 + (x1 - x0) / 3, y0 + (y1 - y0) / 3, x0 + (x1 - x0) * 2 / 3, y0 + (y1 - y0) * 2 / 3, x1, y1];
    }],
  ];
  const d = p => { const n = p.map(v => v.toFixed(1)); return `M${n[0]} ${n[1]}C${n[2]} ${n[3]} ${n[4]} ${n[5]} ${n[6]} ${n[7]}`; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = v => v * v * v * (v * (v * 6 - 15) + 10);
  const HOLD = 3.6, MORPH = 2.2;

  document.querySelectorAll('.stm-vis').forEach(vis => {
    const svg = vis.querySelector('.stm-art'), words = [...vis.querySelectorAll('.stm-word')];
    // the melting word: two copies of the line's word, blurred in and out under a threshold filter so they flow into each other
    const morph = vis.querySelector('.stm-morph'), mA = morph?.querySelector('.ma'), mB = morph?.querySelector('.mb');
    const said = i => (morph?.dataset.words || '').split(',')[i] || forms[i][0].toLowerCase();
    const melt = (a, b, f) => {
      if (!morph) return;
      morph.classList.toggle('melting', f < 1 && a !== b);   // the threshold only while it melts, so the word at rest stays crisp
      if (f >= 1 || a === b) { mB.textContent = said(b); mB.style.filter = ''; mB.style.opacity = '1'; mA.style.opacity = '0'; return; }
      mA.textContent = said(a); mB.textContent = said(b);
      // the incoming word sharpens as the outgoing one blurs away
      mB.style.filter = `blur(${Math.min(8 / Math.max(f, .001) - 8, 100)}px)`; mB.style.opacity = `${Math.pow(f, .4) * 100}%`;
      const g = 1 - f;
      mA.style.filter = `blur(${Math.min(8 / Math.max(g, .001) - 8, 100)}px)`; mA.style.opacity = `${Math.pow(g, .4) * 100}%`;
    };
    let fromForm = 0;
    if (!svg.querySelector('path')) {
      // each stroke's colour runs from wine to gold and back round the set
      for (let i = 0; i < N; i++) {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.style.setProperty('--m', ((1 - cos(i / N * TAU)) / 2 * 100).toFixed(1) + '%');
        svg.appendChild(p);
      }
    }
    const paths = [...svg.querySelectorAll('path')];
    const press = i => words.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
    let t = 0, since = 0, from = null, to = 0, last = null, seen = false, raf = 0, lit = -1, now = [];
    const render = () => {
      const p = from ? Math.min(1, since / MORPH) : 1;
      now = paths.map((el, i) => {
        // the strokes set off a little after one another, so a form unfolds instead of sliding over
        const q = ease(Math.max(0, Math.min(1, p * 1.3 - i / N * .3))), b = forms[to][1](i, t);
        const pts = from && p < 1 ? b.map((v, k) => from[i][k] + (v - from[i][k]) * q) : b;
        el.setAttribute('d', d(pts));
        return pts;
      });
      if (lit !== to) { lit = to; press(to); }
      // the word changes over the middle of the strokes' change
      melt(fromForm, to, from ? ease(Math.max(0, Math.min(1, (p - .15) / .6))) : 1);
    };
    const go = i => { from = now.length ? now : null; fromForm = to; to = i; since = 0; };
    const tick = ms => {
      if (last !== null) { const dt = Math.min(.1, (ms - last) / 1000); t += dt; since += dt; }
      last = ms;
      if (since > MORPH + HOLD) go((to + 1) % forms.length);
      render();
      raf = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(raf); last = null;
      if (calm.matches) { from = null; render(); } else if (seen) raf = requestAnimationFrame(tick);
    };
    words.forEach((b, i) => b.addEventListener('click', () => { if (i === to) return; go(i); if (calm.matches) from = null; render(); }));
    render();
    calm.addEventListener?.('change', update);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; update(); }, { threshold: .25 }).observe(vis);
  });
})();
