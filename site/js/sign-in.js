// The sign-in page Artifice opens in the person's browser (the app's side is account.rs). The page
// never sees the PKCE verifier, only the challenge the app sent. Supabase sends the browser back here
// with a one-time code, which goes to the app through artifice://, or is shown to copy (terminal).
// The steps are the design's (designs/website/sign-in.html); this does them for real.
//
// Settings (Vercel → Project → Environment Variables): VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (public by design).
import { track } from './analytics.js';
const BASE = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const $ = s => document.querySelector(s);
const q = new URLSearchParams(location.search);
const to = q.get('to') === 'cli' ? 'cli' : 'app';
const state = (q.get('state') || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 64);
const challenge = (q.get('challenge') || '').replace(/[^A-Za-z0-9_-]/g, '');

const steps = [...document.querySelectorAll('[data-step]')];
const trial = $('[data-trial]');
function show(name) {
  steps.forEach(s => { s.hidden = s.dataset.step !== name; });
  trial.hidden = name !== 'choose' && name !== 'sent';
}
function say(step, text) {   // the message line in a step (the error step's, or the choose step's error)
  const p = $(`[data-step="${step}"] .si-sub`);
  if (p) p.textContent = text;
}

async function auth(path, body) {
  const r = await fetch(BASE + path, { method: 'POST', headers: { apikey: ANON, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.msg || j.error_description || j.message || `HTTP ${r.status}`), { status: r.status });
  return j;
}
const friendly = e => e.status === 429 ? 'Too many tries. Wait a minute, then try again.'
  : /fetch|network/i.test(e.message) ? 'Couldn’t reach the sign-in server. Check your internet connection.'
  : e.message;

function copyButtons() {
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-copy-code]'); if (!c) return;
    const text = document.getElementById(c.dataset.copyCode || 'si-code').textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.resolve()).catch(() => {}).finally(() => {
      c.querySelector('span').textContent = 'Copied';
      setTimeout(() => { c.querySelector('span').textContent = 'Copy code'; }, 1500);
    });
  });
}

// ---------- back from Google, Microsoft or the email link ----------
function done() {
  const code = (q.get('code') || '').replace(/[^A-Za-z0-9_-]/g, '');
  if (!code) {
    const why = q.get('error_description') || new URLSearchParams(location.hash.slice(1)).get('error_description');
    say('error', (why ? why.replace(/\.?$/, '. ') : 'The sign-in didn’t finish, or the link has expired. ') + 'Go back to Artifice and sign in again.');
    track('web_sign_in_failed', { to, reason: q.get('error') || (why ? 'provider' : 'expired') });
    show('error');
    return;
  }
  history.replaceState(null, '', `/sign-in?done=1&to=${to}`);   // the code shouldn't stay in the address bar or history
  copyButtons();
  if (to === 'cli') {
    $('#si-code-t').textContent = code;
    track('web_sign_in_done', { to: 'cli' });
    show('terminal');
    return;
  }
  const open = `artifice://auth/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`;
  $('#si-code').textContent = code;
  $('[data-step="done"] a.si-primary').href = open;
  const fallback = $('[data-step="done"] .si-fallback');
  fallback.hidden = true;
  show('done');
  track('web_sign_in_done', { to: 'app' }, true);
  location.href = open;
  setTimeout(() => { fallback.hidden = false; }, 2500);   // Artifice didn't open: the code to paste
}

// ---------- choosing a way in ----------
function choose() {
  const doneUrl = `${location.origin}/sign-in?done=1&to=${to}&state=${state}`;
  const pkce = { code_challenge: challenge, code_challenge_method: 's256' };
  const email = $('#si-email'), err = $('#si-err'), send = $('[data-send]');
  const fail = text => { err.textContent = text; err.hidden = false; email.setAttribute('aria-invalid', 'true'); };

  // Google, then Microsoft, as drawn. (Apple comes later: its Supabase provider isn't on yet.)
  const idps = [...document.querySelectorAll('[data-step="choose"] .si-idp')];
  const providers = idps.map(b => /Microsoft/.test(b.textContent) ? 'azure' : /Apple/.test(b.textContent) ? 'apple' : 'google');
  idps.forEach((b, k) => b.addEventListener('click', () => {
    const p = providers[k];
    track('web_sign_in_method', { method: p, to }, true);
    location.href = `${BASE}/auth/v1/authorize?provider=${p}&redirect_to=${encodeURIComponent(doneUrl)}&code_challenge=${challenge}&code_challenge_method=s256${p === 'azure' ? '&scopes=email' : ''}`;
  }));

  const label = send.textContent;
  async function sendLink() {
    const v = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { fail('That email address doesn’t look right.'); email.focus(); return; }
    err.hidden = true; email.removeAttribute('aria-invalid');
    send.disabled = true; send.textContent = 'Sending…';
    try {
      await auth(`/auth/v1/otp?redirect_to=${encodeURIComponent(doneUrl)}`, { email: v, create_user: true, ...pkce });
      $('[data-email]').textContent = v;
      show('sent');
      track('web_sign_in_method', { method: 'email_link', to });
    } catch (e) { fail(friendly(e)); track('web_sign_in_failed', { to, reason: 'email_link', status: e.status }); }
    send.disabled = false; send.textContent = label;
  }
  send.addEventListener('click', sendLink);
  email.addEventListener('keydown', e => { if (e.key === 'Enter') sendLink(); });

  // single sign-on: hidden until teams launch; the step still works if it's shown
  const work = $('#si-work'), ssoGo = $('[data-step="sso"] .si-primary');
  ssoGo && ssoGo.addEventListener('click', async () => {
    const domain = (work.value.trim().split('@')[1] || '').toLowerCase();
    if (!domain) { work.focus(); return; }
    ssoGo.disabled = true;
    try {
      const r = await auth('/auth/v1/sso', { domain, redirect_to: doneUrl, skip_http_redirect: true, ...pkce });
      if (r.url) { track('web_sign_in_method', { method: 'sso', to }, true); location.href = r.url; } else throw new Error('No sign-in page came back.');
    } catch (e) {
      say('sso', e.status === 404 || /provider/i.test(e.message) ? 'Your company hasn’t set up single sign-on with Artifice. Use another way to sign in.' : friendly(e));
      ssoGo.disabled = false;
    }
  });

  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) { show(go.dataset.go); if (go.dataset.go === 'choose') email.focus(); }
  });
  show('choose');
  track('web_sign_in_viewed', { to });
}

if (q.get('done') === '1') done();
else if (!challenge || !state) { show('direct'); track('web_sign_in_viewed', { to: 'none' }); }                // opened on its own, not from the app
else if (!BASE || !ANON) { say('error', 'Sign-in isn’t open yet. Check back soon.'); show('error'); }
else choose();
