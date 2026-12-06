// The search sheet (⌘K / Ctrl K, drawn by assets/site.js) searches the docs for real.
// It runs in the browser over the docs' own text; nothing is sent anywhere.
import { searchDocs, SECTIONS } from './docs-data.js';

const sheet = document.getElementById('search');
const input = sheet && sheet.querySelector('input');
const res = sheet && sheet.querySelector('.res');
if (input && res) {
  const group = Object.fromEntries(SECTIONS.flatMap(s => s.pages.map(([slug]) => [slug, s.title])));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const START = [
    ['/docs/getting-started', 'Getting started', 'Docs › Basics'],
    ['/docs/ai-tools', 'Connecting AI tools', 'Docs › Basics'],
    ['/privacy-and-data', 'What leaves your computer', 'Privacy and data'],
    ['/docs/troubleshooting', 'Troubleshooting', 'Docs › Guides'],
  ];
  let sel = 0;
  const rows = () => [...res.querySelectorAll('a')];
  const mark = () => rows().forEach((a, i) => a.classList.toggle('on', i === sel));
  function draw() {
    const q = input.value.trim();
    sel = 0;
    if (q.length < 2) {
      res.innerHTML = '<div class="grp">Start here</div>' + START.map(([to, t, where]) => `<a href="${to}">${esc(t)} <span>${esc(where)}</span></a>`).join('');
    } else {
      const hits = searchDocs(q, 8);
      res.innerHTML = hits.length
        ? '<div class="grp">Docs</div>' + hits.map(h => `<a href="${h.to}">${h.titleHtml} <span>${esc(h.head ? h.page : 'Docs › ' + (group[h.to.split('/')[2].split('#')[0]] || 'Docs'))}</span></a>`).join('')
        : `<div class="grp">Nothing found for “${esc(q)}”</div><a href="/docs">Browse all the docs <span>Docs</span></a><a href="mailto:support@tryartifice.com">Ask us at support@tryartifice.com <span>Email</span></a>`;
    }
    mark();
  }
  input.placeholder = 'Search the docs';
  input.addEventListener('input', draw);
  input.addEventListener('keydown', e => {
    const r = rows();
    if (e.key === 'ArrowDown' && r.length) { e.preventDefault(); sel = (sel + 1) % r.length; mark(); r[sel].scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'ArrowUp' && r.length) { e.preventDefault(); sel = (sel - 1 + r.length) % r.length; mark(); r[sel].scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter' && r[sel]) { e.preventDefault(); location.href = r[sel].href; }
  });
  res.addEventListener('mousemove', e => { const a = e.target.closest('a'); if (a) { sel = rows().indexOf(a); mark(); } });
  // a link to a section on the page you're on closes the sheet
  res.addEventListener('click', e => { if (e.target.closest('a')) sheet.classList.remove('open'); });
  draw();
}
