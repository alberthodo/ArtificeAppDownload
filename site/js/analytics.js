// Website analytics: PostHog, in the EU, in the same project as the app, so one funnel runs from the first
// visit to the download, the sign-in and the Pro payment.
//
// Two levels, so nobody sees a banner before they are counted and nobody is followed without saying yes:
//   - before any answer, and after "Only necessary": cookieless. Nothing is stored in the browser; PostHog
//     counts visitors from a daily hash on its own servers. Page views, clicks, scroll depth, heatmaps,
//     page speed, errors and the events below all still come in.
//   - after "Accept all": PostHog may remember the visitor (returning visits, the same person across pages
//     and days) and record sessions. Recordings mask everything typed, and never run on sign-in or checkout.
// The answer is kept in this browser; "Cookie choices" in the footer of Terms and Privacy asks again.
//
// Requests go through this site (/a7r, vercel.json), so ad blockers that block PostHog's address don't
// leave holes in the numbers, and the security policy needs no outside host.
import posthog from 'posthog-js';
import { KINDS } from './releases-data.js';

const TOKEN = 'phc_tWvnihuecLqBreSPLj8PmJg8aetygHmmVFXi9iXnabv6';   // PostHog's project token: public by design (it can only send events)
const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
// on this computer nothing is sent, unless a page was opened once with ?ph_test (then for this tab)
if (local && new URLSearchParams(location.search).has('ph_test')) sessionStorage.setItem('ph_test', '1');
const on = !local || sessionStorage.getItem('ph_test') === '1';
const path = location.pathname.replace(/\/+$/, '') || '/';
const sensitive = /^\/(sign-in|checkout|redeem)$/.test(path);   // codes, emails and payment: never recorded

// One-time codes in addresses (the payment link's t, which carries the account id; sign-in's code and
// tokens) never leave the page: blanked in every address PostHog would send, including $set ones.
const SECRET_PARAMS = /([?&#])(t|code|token|token_hash|access_token|refresh_token)=[^&#]*/g;
const scrub = v => (typeof v === 'string' && /^https?:\/\//.test(v) ? v.replace(SECRET_PARAMS, '$1$2=') : v);
const scrubAll = o => { if (o) for (const k of Object.keys(o)) o[k] = scrub(o[k]); };
const beforeSend = e => { if (e) { scrubAll(e.properties); scrubAll(e.$set); scrubAll(e.$set_once); } return e; };

if (on) posthog.init(TOKEN, {
  api_host: '/a7r',
  ui_host: 'https://eu.posthog.com',
  defaults: '2026-08-29',
  cookieless_mode: 'on_reject',        // no storage until "Accept all"
  opt_out_capturing_by_default: true,  // ...and until then, count cookielessly instead of not at all
  person_profiles: 'identified_only',
  autocapture: true,                   // clicks, links, form submits, with the element's text
  capture_pageview: 'history_change',
  capture_pageleave: true,             // time on page and how far down people scrolled
  capture_heatmaps: true,
  capture_dead_clicks: true,           // clicks on things that look clickable but aren't
  capture_performance: { web_vitals: true, network_timing: true },
  capture_exceptions: true,            // script errors on the site, for Error Tracking
  disable_session_recording: sensitive,
  session_recording: { maskAllInputs: true, maskTextSelector: '.ph-mask' },
  persistence: 'localStorage+cookie',
  cross_subdomain_cookie: false,
  debug: local,
  before_send: beforeSend,
  // bots and crawlers that run scripts are kept, marked $browser_type: 'bot' (people: 'browser'), so the
  // dashboard can count them and leave them out of visitor numbers. Without this they're dropped unseen.
  opt_out_useragent_filter: true,
  loaded: ph => {
    ph.register({ site: 'tryartifice.com', page: path, theme: document.documentElement.dataset.theme || 'system' });
    if (local) ph.register({ environment: 'local' });
  },
});

// now: for an event just before the page leaves (a redirect to Google, or into the app)
export const track = (event, props, now) => { if (!on) return; try { posthog.capture(event, props, now ? { send_instantly: true, transport: 'sendBeacon' } : undefined); } catch { /* never break the page */ } };
// the account the app uses as its PostHog id, so website and app events land on one person
export const identify = (account, props) => { if (!on) return; try { if (account) posthog.identify(account, props); } catch { /* never break the page */ } };

// ---------- the banner: asked once, small, at the bottom of the page ----------
function banner() {
  if (document.querySelector('.ck-consent')) return;
  document.head.insertAdjacentHTML('beforeend', `<style>
    .ck-consent { position: fixed; z-index: 90; left: 20px; bottom: 20px; width: min(380px, calc(100vw - 40px)); padding: 18px 18px 16px;
      background: var(--raised); color: var(--ink); border: 1px solid var(--line); border-radius: var(--r-l); box-shadow: var(--shadow-l);
      font: 14px/1.5 var(--sans); animation: ck-consent-in .4s var(--ease) both; }
    .ck-consent p { margin: 0; color: var(--ink-2); }
    .ck-consent p b { display: block; margin-bottom: 4px; color: var(--ink); font-weight: 600; font-size: 15px; }
    .ck-consent a { color: inherit; text-underline-offset: 3px; text-decoration-color: var(--line-2); }
    .ck-consent .actions { margin-top: 14px; gap: 8px; justify-content: flex-end; }
    @keyframes ck-consent-in { from { opacity: 0; transform: translateY(8px); } }
    @media (prefers-reduced-motion: reduce) { .ck-consent { animation: none; } }
  </style>`);
  document.body.insertAdjacentHTML('beforeend', `<section class="ck-consent" role="dialog" aria-label="Cookie choice">
    <p><b>Cookies on this site</b>We count visits anonymously to see which pages help. Accept all also lets us remember your visits and see where pages get in the way, never what you type. <a href="/legal#cookies">More</a></p>
    <div class="actions"><button class="btn sm ghost" data-consent="no">Only necessary</button><button class="btn sm primary" data-consent="yes">Accept all</button></div>
  </section>`);
  const box = document.querySelector('.ck-consent');
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-consent]');
    if (!b) return;
    if (b.dataset.consent === 'yes') posthog.opt_in_capturing(); else posthog.opt_out_capturing();
    box.remove();
  });
}
const ask = () => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', banner) : banner());
if (on && posthog.get_explicit_consent_status() === 'pending' && !/^\/checkout$/.test(path)) ask();
// "Cookie choices" links (data-cookie-choices) ask again
document.addEventListener('click', e => {
  if (!e.target.closest('[data-cookie-choices], a[href$="#cookie-choices"]')) return;
  e.preventDefault();
  banner();
});

// ---------- what autocapture can't tell on its own ----------
// downloads: which installer, which version, from which page and which part of it
const kindOf = href => Object.keys(KINDS).find(k => KINDS[k].re.test(href)) || 'other';
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="/releases/download/"]');
  if (!a) return;
  const section = a.closest('section[id], [data-section], header, footer');
  track('download_clicked', {
    file: kindOf(a.href),
    version: (/\/download\/v([\d.]+)\//.exec(a.href) || [])[1],
    where: section ? section.id || section.dataset.section || section.tagName.toLowerCase() : 'page',
    label: a.textContent.trim().slice(0, 60),
  });
}, true);

// docs search: what people look for (a pause in typing counts as one search)
let searchTimer;
document.addEventListener('input', e => {
  const input = e.target.closest('#search input, input[type="search"]');
  if (!input) return;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    const q = input.value.trim();
    if (q.length > 1) track('site_searched', { query: q.slice(0, 80), results: (input.closest('#search') || document).querySelectorAll('.res a').length });
  }, 1200);
});

// a missing page: Vercel serves 404.html at the address that wasn't found
if (/^This page doesn.t exist/.test(document.title)) {
  track('page_not_found', { path: location.pathname, from: document.referrer ? new URL(document.referrer).host : null });
}
