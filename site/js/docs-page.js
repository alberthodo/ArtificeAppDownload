// /docs/<page>: the docs article design (designs/website/docs-article.html), filled in from the
// Markdown in content/docs. The menu, the breadcrumb, "On this page", the reading time and
// Previous / Next all come from the page itself.
import { marked } from 'marked';
import { md, SECTIONS, ALL, slugify } from './docs-data.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const strip = h => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

const slug = decodeURIComponent(location.pathname.replace(/\/+$/, '').split('/')[2] || 'getting-started');
const i = ALL.findIndex(([s]) => s === slug);
const src = i >= 0 ? md(slug) : null;
const sectionOf = s => SECTIONS.find(g => g.pages.some(([p]) => p === s));
const group = sectionOf(slug);
const groupId = g => ({ Basics: 'basics', Guides: 'guides', 'Account and more': 'more', 'For developers': 'developers' })[g.title] || slugify(g.title);

// ---------- the menu: every page, by group; this one marked ----------
const nav = $('#doc-nav');
nav.innerHTML = '<a class="home" href="/docs">Docs home</a>' + SECTIONS.map(g =>
  `<details${g === group || !group ? ' open' : ''}><summary>${esc(g.title)}</summary><ul>${g.pages.map(([p, t]) =>
    `<li><a href="/docs/${p}"${p === slug ? ' aria-current="page"' : ''}>${esc(t)}</a></li>`).join('')}</ul></details>`).join('');
const small = $('[data-doc-menu] small');
if (small) small.textContent = group ? group.title : 'Docs';

document.head.insertAdjacentHTML('beforeend', '<style>.doc-help { font-size: 15px; color: var(--ink-2); } .doc-help a { color: var(--ink); }</style>');
const article = $('.doc-main');
if (!src) {
  document.title = 'Not in the docs | Artifice';
  article.innerHTML = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/docs">Docs</a></nav>
    <h1 class="doc-title">That page isn't in the docs.</h1>
    <p class="lead doc-lead">It may have moved. Start with <a href="/docs/getting-started">Getting started</a>, or search the docs.</p>`;
  $('.doc-toc') && ($('.doc-toc').hidden = true);
} else {
  // ---------- the page: its title, its first paragraph as the lead, then the rest ----------
  let html = marked.parse(src);
  let title = ALL[i][1];
  html = html.replace(/^\s*<h1[^>]*>([\s\S]*?)<\/h1>\s*/, (_, t) => { title = strip(t); return ''; });
  let lead = '';
  html = html.replace(/^\s*<p>([\s\S]*?)<\/p>\s*/, (_, p) => { lead = p; return ''; });
  const heads = [];
  html = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, n, t) => {
    const id = slugify(t.replace(/`/g, ''));
    heads.push({ n: +n, id, t: strip(t) });
    return `<h${n} id="${id}">${t}<a class="anchor" href="#${id}" aria-label="Link to ${esc(strip(t))}">#</a></h${n}>`;
  });
  const words = strip(src).split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 220));
  const tocItems = heads.map(h => `<li${h.n === 3 ? ' class="sub"' : ''}><a href="#${h.id}">${esc(h.t)}</a></li>`).join('');
  const prev = ALL[i - 1], next = ALL[i + 1];

  article.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/docs">Docs</a><span class="sep" aria-hidden="true">/</span><a href="/docs#${groupId(group)}">${esc(group.title)}</a><span class="sep" aria-hidden="true">/</span><span aria-current="page">${esc(title)}</span></nav>
    <h1 class="doc-title">${esc(title)}</h1>
    ${lead ? `<p class="lead doc-lead">${lead}</p>` : ''}
    <div class="doc-meta"><span>${minutes} minute${minutes === 1 ? '' : 's'} to read</span></div>
    ${heads.length > 1 ? `<details class="toc-inline"><summary>On this page</summary><ol>${heads.filter(h => h.n === 2).map(h => `<li><a href="#${h.id}">${esc(h.t)}</a></li>`).join('')}</ol></details>` : ''}
    <div class="prose doc-body">${html}</div>
    <footer class="doc-foot">
      <p class="doc-help">Something missing or unclear? Write to <a href="mailto:support@tryartifice.com">support@tryartifice.com</a>.</p>
      <nav class="pager" aria-label="Previous and next">
        ${prev ? `<a class="prev" href="/docs/${prev[0]}"><span class="k">Previous</span><span class="t">${esc(prev[1])}</span></a>` : '<span></span>'}
        ${next ? `<a class="next" href="/docs/${next[0]}"><span class="k">Next</span><span class="t">${esc(next[1])}</span></a>` : '<span></span>'}
      </nav>
    </footer>`;
  const toc = $('.doc-toc');
  if (toc) {
    if (heads.length > 1) toc.innerHTML = `<span class="label">On this page</span><ol>${tocItems}</ol><a class="top" href="#top">Back to top</a>`;
    else toc.hidden = true;
  }

  // ---------- the page's name everywhere it's shown ----------
  const plainLead = strip(lead);
  document.title = `${title} | Artifice docs`;
  const meta = (sel, attr, v) => { const m = $(sel); if (m) m.setAttribute(attr, v); };
  meta('meta[name="description"]', 'content', plainLead || title);
  meta('meta[property="og:title"]', 'content', `${title} | Artifice docs`);
  meta('meta[property="og:description"]', 'content', plainLead || title);
}

// ---------- the design's own behaviour: the phone menu, and the section being read ----------
const btn = $('[data-doc-menu]');
btn && btn.addEventListener('click', () => btn.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
const links = $$('.doc-toc a[href^="#"]:not(.top)');
const targets = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
const paint = () => {
  if (!targets.length) return;
  let cur = targets[0];
  for (const h of targets) if (h.getBoundingClientRect().top < 140) cur = h;
  links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
};
addEventListener('scroll', paint, { passive: true }); paint();

// a link to a section: go there now that the page is drawn
if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); t && t.scrollIntoView(); }
