// Search the docs: ⌘K (Ctrl K on Windows) from any page, or the search button on the docs.
// Runs in the browser over the docs' own text; nothing is sent anywhere.
import { useEffect, useRef, useState } from 'react';
import { navigate } from './router.jsx';
import { searchDocs, ALL } from './docs.js';

export const openSearch = () => window.dispatchEvent(new Event('artifice:search'));
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export function SearchButton({ className = '' }) {
  return (
    <button type="button" className={'docs-find ' + className} onClick={openSearch} aria-label="Search the docs">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
      <span>Search the docs</span>
      <kbd>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
    </button>
  );
}

// a few pages to start from before anything is typed
const START = ['getting-started', 'ai-tools', 'troubleshooting', 'cli-reference']
  .map(s => ALL.find(([p]) => p === s)).filter(Boolean)
  .map(([slug, title]) => ({ to: `/docs/${slug}`, page: title, titleHtml: title, snipHtml: '' }));

export default function DocsSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef(null), list = useRef(null);
  const hits = q.trim().length > 1 ? searchDocs(q) : START;

  useEffect(() => {
    const show = () => { setOpen(true); setQ(''); setSel(0); };
    const key = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(o => { if (!o) { setQ(''); setSel(0); } return !o; }); }
    };
    window.addEventListener('artifice:search', show);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('artifice:search', show); window.removeEventListener('keydown', key); };
  }, []);
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 10); }, [open]);
  useEffect(() => { list.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);

  if (!open) return null;
  const go = h => {
    if (!h) return;
    setOpen(false);
    const [path, hash] = h.to.split('#');
    if (location.pathname === path) { history.replaceState(null, '', h.to); }
    else navigate(h.to);
    // the page draws first, then we jump to the section
    setTimeout(() => { hash ? document.getElementById(hash)?.scrollIntoView({ block: 'start' }) : window.scrollTo(0, 0); }, 30);
  };
  const onKey = e => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(s + 1, hits.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(s - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(hits[sel]); }
  };

  return (
    <div className="search-sheet" onMouseDown={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="search-box" role="dialog" aria-label="Search the docs">
        <div className="search-in">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input ref={input} autoFocus type="search" value={q} placeholder="Search the docs" aria-label="Search the docs"
            aria-controls="search-results" aria-activedescendant={hits[sel] ? `sr-${sel}` : undefined}
            onChange={e => { setQ(e.target.value); setSel(0); }} onKeyDown={onKey} />
          <kbd>Esc</kbd>
        </div>
        <div className="search-res" id="search-results" role="listbox" ref={list}>
          {!hits.length && <p className="search-none">Nothing matches “{q.trim()}”. Try another word, or write to <a href="mailto:support@tryartifice.com">support@tryartifice.com</a>.</p>}
          {q.trim().length <= 1 && <div className="search-grp">Start here</div>}
          {hits.map((h, i) => (
            <a key={h.to + i} id={`sr-${i}`} href={h.to} role="option" aria-selected={i === sel}
              onMouseMove={() => setSel(i)} onClick={e => { e.preventDefault(); go(h); }}>
              <span className="t" dangerouslySetInnerHTML={{ __html: h.titleHtml }} />
              {h.head && <span className="p">{h.page}</span>}
              {h.snipHtml && <span className="s" dangerouslySetInnerHTML={{ __html: h.snipHtml }} />}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
