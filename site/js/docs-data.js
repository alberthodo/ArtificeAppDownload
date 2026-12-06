// The docs pages: Markdown files in content/docs, their order, and the search over them.
// Shared by the docs page (which shows them) and the search panel (which finds things in them).

const FILES = import.meta.glob('../../content/docs/*.md', { query: '?raw', import: 'default', eager: true });
export const md = slug => FILES[`../../content/docs/${slug}.md`];

// The same groups and order as the Docs home (designs/website/docs.html).
export const SECTIONS = [
  { title: 'Basics', pages: [
    ['getting-started', 'Getting started'],
    ['the-app', 'The app'],
    ['projects', 'Projects'],
    ['ai-tools', 'Connecting AI tools'],
  ] },
  { title: 'Guides', pages: [
    ['memory-and-playbooks', 'Memory and playbooks'],
    ['updates-and-uninstalling', 'Updates and uninstalling'],
    ['troubleshooting', 'Troubleshooting'],
  ] },
  { title: 'Account and more', pages: [
    ['account', 'Your account'],
    ['privacy-and-data', 'Privacy and your data'],
  ] },
  { title: 'For developers', pages: [
    ['cli', 'Command line'],
    ['cli-reference', 'Command reference'],
  ] },
];
export const ALL = SECTIONS.flatMap(s => s.pages);

/// Headings get ids from their text, so pages can link to a section (#playbooks).
export const slugify = t => t.replace(/<[^>]+>/g, '').toLowerCase().replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Markdown to plain words: what a reader sees, without the marks.
const plain = s => s
  .replace(/```[\s\S]*?```/g, m => m.replace(/```\w*/g, ' '))
  .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/<[^>]+>/g, ' ')
  .replace(/[`*_]/g, '')
  .replace(/[>#|]/g, ' ')
  .replace(/^-{3,}$/gm, ' ')
  .replace(/^\s*[-+]\s+/gm, ' ')
  .replace(/\s+/g, ' ')
  .trim();

// One entry for each page's opening and for each of its ## / ### sections.
const INDEX = ALL.flatMap(([slug, title]) => {
  const out = [];
  let head = '', id = '', body = [];
  const push = () => { const text = plain(body.join('\n')); if (text || head) out.push({ slug, title, head, id, text, low: text.toLowerCase(), lowHead: head.toLowerCase() }); };
  for (const line of (md(slug) || '').split('\n')) {
    const m = /^(#{1,3})\s+(.*)$/.exec(line);
    if (m && m[1].length === 1) continue;            // the page title itself
    if (m) { push(); head = plain(m[2]); id = slugify(m[2].replace(/`/g, '')); body = []; }
    else body.push(line);
  }
  push();
  return out;
});

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mark = (s, terms) => terms.reduce((h, t) => h.replace(new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '\u0001$1\u0002'), esc(s))
  .replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>');

/// Pages and sections that contain every word typed, best first.
/// A word in a section's heading counts most, then in the page's title, then in the text.
export function searchDocs(query, limit = 8) {
  const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 1);
  if (!terms.length) return [];
  const hits = [];
  for (const e of INDEX) {
    const lowTitle = e.title.toLowerCase();
    let score = 0, ok = true;
    for (const t of terms) {
      const inTitle = lowTitle.includes(t), inHead = e.lowHead.includes(t), n = e.low.split(t).length - 1;
      if (!inTitle && !inHead && !n) { ok = false; break; }
      score += (inHead ? 6 : 0) + (inTitle ? 2 : 0) + Math.min(n, 4);
    }
    if (!ok) continue;
    // a few words either side of the first match in the text
    const at = terms.map(t => e.low.indexOf(t)).filter(i => i >= 0).sort((a, b) => a - b)[0];
    let snip = e.text;
    if (at !== undefined) { const from = Math.max(0, at - 50); snip = (from ? '…' : '') + e.text.slice(from, from + 140) + (from + 140 < e.text.length ? '…' : ''); }
    else snip = e.text.slice(0, 140) + (e.text.length > 140 ? '…' : '');
    hits.push({ score, to: `/docs/${e.slug}${e.id ? '#' + e.id : ''}`, page: e.title, head: e.head, titleHtml: mark(e.head || e.title, terms), snipHtml: mark(snip, terms) });
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, limit);
}
