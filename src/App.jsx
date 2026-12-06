import { useEffect } from 'react';
import { useRoute, Link } from './lib/router.jsx';
import Home from './pages/Home.jsx';
import Download from './pages/Download.jsx';
import SignIn from './pages/SignIn.jsx';
import Docs from './pages/Docs.jsx';
import Changelog from './pages/Changelog.jsx';
import { Privacy, Terms } from './pages/Legal.jsx';
import Pricing from './pages/Pricing.jsx';
import Student from './pages/Student.jsx';
import Redeem from './pages/Redeem.jsx';
import Checkout from './pages/Checkout.jsx';
import DocsSearch, { openSearch } from './lib/DocsSearch.jsx';

const PAGES = {
  '/': { el: Home, title: 'Artifice', bare: true },
  '/download': { el: Download, title: 'Download Artifice' },
  '/sign-in': { el: SignIn, title: 'Sign in to Artifice', bare: true, hidden: true },
  '/changelog': { el: Changelog, title: 'Changelog · Artifice', hidden: true },
  '/privacy': { el: Privacy, title: 'Privacy · Artifice' },
  '/terms': { el: Terms, title: 'Terms · Artifice' },
  // paid plans: hidden from search and not linked until they're announced
  '/pricing': { el: Pricing, title: 'Plans · Artifice', hidden: true },
  '/pricing/thanks': { el: Pricing, title: 'Thank you · Artifice', hidden: true },
  '/student': { el: Student, title: 'Artifice for students', hidden: true },
  '/redeem': { el: Redeem, title: 'Redeem a code · Artifice', hidden: true },
  // our own payment page, opened from the app (Stripe's card fields inside)
  '/checkout': { el: Checkout, title: 'Artifice Pro · Checkout', bare: true, hidden: true },
};

export default function App() {
  const { path } = useRoute();
  const docs = path === '/docs' || path.startsWith('/docs/');
  const page = docs ? { el: Docs, title: 'Docs · Artifice', hidden: true } : PAGES[path];

  // Pages that shouldn't be found by search engines say so (stealth).
  useEffect(() => {
    let m = document.querySelector('meta[name=robots]');
    if (!m) { m = document.createElement('meta'); m.name = 'robots'; document.head.appendChild(m); }
    m.content = !page || page.hidden ? 'noindex, nofollow' : 'index, follow';
    if (page && !docs) document.title = page.title;
  }, [path]);

  if (!page) return <><Frame><NotFound /></Frame><DocsSearch /></>;
  const El = page.el;
  // ⌘K opens the docs search from any page
  return <>{page.bare ? <El /> : <Frame wide={docs}><El /></Frame>}<DocsSearch /></>;
}

export function Mark({ size = 28 }) {
  return <img className="mark" src="/logo.svg" width={size} height={size} alt="" />;
}

function Frame({ children, wide }) {
  return (
    <div className="frame">
      <header className={'top' + (wide ? ' wide' : '')}>
        <Link to="/" className="brand"><Mark size={22} />Artifice</Link>
        <nav><Link to="/docs">Docs</Link><Link to="/download">Download</Link></nav>
      </header>
      <main className={wide ? 'wide' : ''}>{children}</main>
      <Footer />
    </div>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <Link to="/docs">Docs</Link><Link to="/changelog">Changelog</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link>
      <span>© {new Date().getFullYear()} Artifice</span>
    </footer>
  );
}

function NotFound() {
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  return (
    <div className="narrow nf">
      <h1>This page doesn’t exist.</h1>
      <p className="sub">The link may be old, or the address may have a typo. Search for what you were after, or start from one of these.</p>
      <button type="button" className="docs-find nf-find" onClick={openSearch} aria-label="Search the docs">
        <span>Search the docs</span><kbd>{mac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      <nav className="nf-links" aria-label="Places to go">
        <Link to="/download">Download</Link><Link to="/pricing">Pricing</Link><Link to="/docs">Docs</Link><Link to="/">Home</Link>
      </nav>
      <p className="nf-help">Followed a link that should work? Tell us at <a href="mailto:support@tryartifice.com">support@tryartifice.com</a>.</p>
    </div>
  );
}
