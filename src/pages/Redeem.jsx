import { useEffect, useState } from 'react';
import { Link } from '../lib/router.jsx';

// Landing page for code links (events, creators, classes): /redeem?code=ARTF-…
// Says what the code gives (code-info, read-only), then opens it in the app with one click:
// artifice://redeem?code=… opens the code sheet with the code filled in. Nothing is used up
// until the person presses Redeem there.
const BASE = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');

function clean(v) {
  let c = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (c.startsWith('ARTF')) c = c.slice(4);
  return c.length === 8 ? `ARTF-${c.slice(0, 4)}-${c.slice(4)}` : '';
}
const months = n => (n === 1 ? '1 month' : `${n} months`);
// Artifice runs on Macs and PCs: on a phone, the code is sent to the computer instead of opened
const onPhone = () => /iPhone|iPad|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent) && innerWidth < 1100);

export default function Redeem() {
  const code = clean(new URLSearchParams(location.search).get('code'));
  const [copied, setCopied] = useState(false);
  const [info, setInfo] = useState(null);       // what the server says the code gives
  const [hint, setHint] = useState(false);      // the app didn't seem to open
  const [typed, setTyped] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!code || !BASE) return;
    fetch(`${BASE}/functions/v1/code-info`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) })
      .then(r => r.json()).then(setInfo).catch(() => {});   // unreachable: say nothing, the button still works
  }, [code]);

  if (!code) {
    const go = e => {
      e.preventDefault();
      const c = clean(typed);
      if (!c) return setErr('Codes look like ARTF-ABCD-2345. Check yours and try again.');
      location.search = `?code=${c}`;
    };
    return (
      <div className="narrow">
        <h1>Have an Artifice code?</h1>
        <p className="sub">Codes from the Artifice team give free time on everything in Pro. Type yours, see what it gives, and open it in Artifice.</p>
        <form className="redeem-code" onSubmit={go} noValidate>
          <input className="inline-code" value={typed} onChange={e => { setTyped(e.target.value); setErr(''); }} placeholder="ARTF-XXXX-XXXX" autoComplete="off" spellCheck="false" aria-label="Your code" />
          <button className="btn primary" type="submit">Check this code</button>
        </form>
        {err && <p className="note" role="alert">{err}</p>}
      </div>
    );
  }

  const bad = info && info.status !== 'ok' && { expired: 'This code has expired. Ask whoever gave it to you for a new one.', used_up: 'This code has been used up. Ask whoever gave it to you for a new one.', unknown: 'We don’t recognise this code. Check it against the one you were given.' }[info.status];
  const gives = info && info.status === 'ok' && (info.kind === 'discount'
    ? `${info.discount_pct}% off Artifice Pro. Redeem it, and it’s taken off when you choose Pro.`
    : info.months == null ? 'Artifice Pro, free, with no end date.' : `${months(info.months)} of Artifice Pro, free. Everything in Pro, no card needed.`);

  // if the page is still in front a moment after the click, Artifice probably isn't installed yet
  const opened = () => {
    let left = false;
    window.addEventListener('blur', () => { left = true; }, { once: true });
    setTimeout(() => { if (!left && document.visibilityState === 'visible') setHint(true); }, 1800);
  };

  return (
    <div className="narrow">
      <h1>{{ expired: 'This code has expired.', used_up: 'This code has been used up.', unknown: 'We don’t recognise this code.' }[bad && info.status] || 'Your Artifice code is ready.'}</h1>
      <p className="sub">Open it in Artifice with one click. The app shows it to you first, and it’s yours when you press Redeem.</p>
      <div className="redeem-code">
        <span className="inline-code">{code}</span>
        <button className="btn" onClick={() => navigator.clipboard.writeText(code).then(() => setCopied(true))}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      {gives && <p className="sub" role="status"><b>{gives}</b></p>}
      {bad && <p className="note" role="alert">{bad}</p>}
      {!bad && !onPhone() && (
        <p>
          <a className="btn primary" href={`artifice://redeem?code=${encodeURIComponent(code)}`} onClick={opened}>Open in Artifice</a>{' '}
          <Link to="/download">Don’t have Artifice yet? Download it</Link>
        </p>
      )}
      {!bad && onPhone() && (
        <>
          <p className="sub">Artifice runs on your Mac or PC, not on a phone. Send the code to your computer, and open it there.</p>
          <p>
            <a className="btn primary" href={`mailto:?subject=${encodeURIComponent('My Artifice code')}&body=${encodeURIComponent(`Your Artifice code: ${code}\n\nOpen this on your Mac or PC, and Artifice is one click away:\nhttps://tryartifice.com/redeem?code=${code}`)}`}>Email it to yourself</a>{' '}
            <button className="btn" onClick={() => navigator.clipboard.writeText(`https://tryartifice.com/redeem?code=${code}`).then(() => setCopied(true))}>Copy the link</button>
          </p>
        </>
      )}
      <p className="note">Nothing is used up until you press Redeem in the app.</p>
      {hint && <p className="note" role="status">Artifice didn’t open? Download it, sign in, then come back and press Open in Artifice again. Or paste the code in <b>Account › Plan › Have a code?</b></p>}
      <p className="note">In a terminal instead: <code className="inline-code">artifice plan code {code}</code></p>
    </div>
  );
}
