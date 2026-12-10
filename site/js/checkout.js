// Artifice's own payment page: tryartifice.com/checkout?t=…[&period=monthly|&mode=card]
//
// The app opens it with a signed 30-minute link (the `checkout` function). The layout is the design's
// (designs/website/checkout.html); the card and address fields are Stripe's (the Payment Element),
// drawn by Stripe inside the page, so card numbers go from the buyer straight to Stripe and never reach
// this site or our server. The `pay` function does the rest; the stripe-webhook function turns the
// payment into the plan, and the app switches to Pro by itself.
//
// Settings: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (as for sign-in). The Stripe key comes from the server.
import { track, identify } from './analytics.js';
const BASE = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const set = (sel, v) => $$(sel).forEach(e => { e.textContent = v; });
const q = new URLSearchParams(location.search);
// The link is for whoever chose Pro in Artifice. The first browser to open it keeps it (the pay function
// checks `b`, this browser's own random id), and the token leaves the address bar at once, so a copied
// address or a forwarded link can't open their account somewhere else. A reload finds it in this tab.
const B = (() => {
  const fresh = () => (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join(''));
  try { let b = localStorage.getItem('artifice.browser'); if (!b) { b = fresh(); localStorage.setItem('artifice.browser', b); } return b; } catch { return fresh(); }
})();
let t = q.get('t') || '';
try { if (t) sessionStorage.setItem('artifice.pay', t); else t = sessionStorage.getItem('artifice.pay') || ''; } catch { /* private window: the address keeps nothing, a reload asks again */ }
if (q.has('t')) { const rest = new URLSearchParams(q); rest.delete('t'); history.replaceState(history.state, '', location.pathname + (rest.toString() ? '?' + rest : '') + location.hash); }
// the account's email, partly hidden: enough to recognise your own
const maskEmail = e => { const [u, d] = String(e).split('@'); return d ? `${u.slice(0, Math.min(2, Math.max(1, u.length - 1)))}${'\u2022'.repeat(Math.max(3, Math.min(6, u.length - 2)))}@${d}` : e; };
const cardMode = q.get('mode') === 'card';
const returned = q.get('redirect_status');   // back from a bank check that left the page

async function pay(action, body) {
  const r = await fetch(`${BASE}/functions/v1/pay`, { method: 'POST', headers: { apikey: ANON, 'content-type': 'application/json' }, body: JSON.stringify({ action, ...body, b: B }) })
    .catch(() => { throw new Error('Couldn\u2019t reach our server. Check your internet connection, then reload the page.'); });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.message || `HTTP ${r.status}`), { code: j.code });
  return j;
}
function loadStripe(pk) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://js.stripe.com/v3/';
    s.onload = () => resolve(window.Stripe(pk));
    s.onerror = () => reject(new Error('Stripe couldn’t load. Check your connection and reload the page.'));
    document.head.appendChild(s);
  });
}
const money = (cents, cur = 'usd') => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: cur.toUpperCase(), minimumFractionDigits: cents % 100 ? 2 : 0 });
const money2 = (cents, cur = 'usd') => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: cur.toUpperCase(), minimumFractionDigits: 2 });

// Stripe's fields in the site's own colours and type (light and dark)
function appearance() {
  const v = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  return {
    theme: dark ? 'night' : 'stripe',
    variables: {
      colorPrimary: v('--ink'), colorBackground: v('--surface'), colorText: v('--ink'), colorTextSecondary: v('--ink-2'),
      colorTextPlaceholder: v('--ink-3'), colorDanger: v('--err'), fontFamily: v('--sans'), fontSizeBase: '15px', borderRadius: '10px', spacingUnit: '4px',
    },
    rules: { '.Input': { borderColor: v('--line-2'), boxShadow: 'none' }, '.Input:focus': { borderColor: v('--ink'), boxShadow: `0 0 0 1px ${v('--ink')}` }, '.Label': { fontWeight: '500' }, '.Tab': { borderColor: v('--line-2'), boxShadow: 'none' } },
  };
}

document.head.insertAdjacentHTML('beforeend', '<style>.ck-stripe { margin-top: 4px; } .ck-err { margin-top: 12px; font-size: 14px; color: var(--err); }</style>');

// ---------- the design's drawn fields make way for Stripe's ----------
const form = $('#ck-form'), payBtn = $('[data-pay]');
$$('.ck-wallets, .ck-or').forEach(e => e.remove());
[...form.children].forEach(e => { if (e.matches('.ck-f, .ck-row, .ck-sec')) e.remove(); });
payBtn.insertAdjacentHTML('beforebegin', (cardMode ? '' : '<p class="ck-sec">Billing address</p><div id="ck-address" class="ck-stripe"></div><p class="ck-sec">Card</p>') + '<div id="ck-payment" class="ck-stripe"></div><p class="ck-err" role="alert" hidden></p>');
const errLine = $('.ck-err');
const showErr = m => { errLine.textContent = m || ''; errLine.hidden = !m; };
payBtn.disabled = true;

function view(v) {
  $$('[data-view]').forEach(e => { e.hidden = e.dataset.view !== v; });
  document.title = v === 'done' ? (cardMode ? 'Your new card is saved | Artifice' : 'You’re on Pro | Artifice') : 'Checkout: pay for Artifice Pro | Artifice';
  scrollTo(0, 0);
}
// a message instead of the form: the "done" card with its own words
function message(title, text) {
  const card = $('.ck-done-card');
  card.querySelector('h1').textContent = title;
  card.querySelector('.sub').textContent = text;
  card.querySelectorAll('.btn, .ck-receipt, .note').forEach(e => { e.style.display = 'none'; });
  $('.ck-who') && ($('.ck-who').hidden = true);
  view('done');
}
function doneCard() {
  if (cardMode) { message('Your new card is saved', 'Artifice Pro is charged to it from now on. You can close this page.'); return; }
  view('done');
}

const S = { period: q.get('period') === 'monthly' ? 'monthly' : 'yearly' };
function paint() {
  const p = S.info.prices[S.period], qq = S.quote;
  const per = S.period === 'yearly' ? 'year' : 'month';
  const total = qq ? qq.total : p.amount;
  $$('[data-period]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.period === S.period)));
  for (const k of ['yearly', 'monthly']) {
    const b = $(`[data-period="${k}"] span`), pk = S.info.prices[k];
    if (b && pk) b.textContent = `${money(pk.amount, pk.currency)} a ${k === 'yearly' ? 'year' : 'month'}`;
  }
  set('[data-price]', money(p.amount, p.currency)); set('[data-per]', 'a ' + per);
  set('[data-note]', S.period === 'yearly' ? `That’s ${money2(Math.round(p.amount / 12), p.currency)} a month, billed once a year.` : 'Billed every month. Switch to yearly anytime.');
  set('[data-line]', `Artifice Pro, ${S.period}`);
  set('[data-sub]', money2(qq ? qq.subtotal : p.amount, p.currency));
  const off = qq && qq.discount > 0;
  $('[data-discount-row]').hidden = !off;
  if (off) set('[data-discount]', '−' + money2(qq.discount, p.currency));
  const taxRow = $('[data-tax]').parentElement;
  taxRow.hidden = !S.info.tax;
  set('[data-tax]', qq ? money2(qq.tax, p.currency) : 'From your billing address');
  set('[data-total]', money2(total, p.currency));
  set('[data-unit]', per);
  if (!S.paying) payBtn.textContent = 'Subscribe · ' + money(total, p.currency);
  set('[data-done-plan]', `Artifice Pro, ${S.period}`); set('[data-done-paid]', money2(total, p.currency)); set('[data-done-renew]', `Every ${per}, until you cancel`);
}

async function requote() {
  const a = S.address;
  if (!a || !a.address) return;
  try {
    S.quote = await pay('quote', { t, period: S.period, address: a.address });
    S.elements.update({ amount: S.quote.total });
    paint();
  } catch (e) { showErr(e.message); }
}
function choose(per) {
  if (per === S.period) return;
  S.period = per; S.quote = null;
  track('checkout_period_changed', { period: per });
  S.elements && S.elements.update({ amount: S.info.prices[per].amount });
  paint(); requote();
}

async function start() {
  if (returned === 'succeeded') {
    const si = q.get('setup_intent');
    if (cardMode && si) pay('card_done', { t, setup_intent: si }).catch(e => message('Update your card', e.message));
    track(cardMode ? 'card_updated' : 'checkout_succeeded', { after_bank_check: true });
    doneCard();
    return;
  }
  if (returned) { showErr('The payment wasn’t completed. Try again, or use another card.'); track('checkout_failed', { stage: 'bank_check', reason: returned }); }
  if (!t) { message('Artifice Pro', 'This page opens from Artifice. Open Artifice and choose Pro there.'); return; }
  if (!BASE || !ANON) { message('Artifice Pro', 'Paying isn’t open yet. Check back soon.'); return; }
  try {
    S.info = await pay('info', { t });
    identify(S.info.account, { email: S.info.email || undefined });
    track('checkout_viewed', { mode: cardMode ? 'card' : 'checkout', period: S.period, paying: !!S.info.paying, founding: !!S.info.founding, discount_pct: S.info.discount_pct, tax: !!S.info.tax });
    if (!cardMode && S.info.paying) { message('Artifice Pro', 'You already have Pro. Manage it in Artifice, under Account › Plan › Manage billing.'); return; }
    const who = $('.ck-who b');
    if (who && S.info.email) { who.textContent = maskEmail(S.info.email); $('.ck-who').hidden = false; }
    const stripe = S.stripe = await loadStripe(S.info.publishable_key);
    const p = S.info.prices[S.period];
    S.elements = cardMode
      ? stripe.elements({ mode: 'setup', currency: p.currency, appearance: appearance() })
      : stripe.elements({ mode: 'subscription', amount: p.amount, currency: p.currency, appearance: appearance() });
    if (cardMode) {
      $('#ck-h').textContent = 'Update your card';
      $('.ck-sum .lede').textContent = 'Add the card Artifice Pro should be charged to.';
      $$('.ck-periods, .ck-price, .ck-price-note, .ck-lines, .ck-renew, .ck-inc').forEach(e => { e.hidden = true; });
      payBtn.textContent = 'Save card';
    } else {
      paint();
      const address = S.elements.create('address', { mode: 'billing', defaultValues: { address: { country: (navigator.language.split('-')[1] || 'US').toUpperCase() } } });
      address.mount('#ck-address');
      address.on('change', e => { S.address = e.value; if (e.complete) requote(); });
    }
    const payment = S.elements.create('payment', { layout: 'tabs', fields: cardMode ? {} : { billingDetails: { address: 'never', name: 'never' } }, wallets: { applePay: 'auto', googlePay: 'auto', link: 'never' } });
    payment.mount('#ck-payment');
    payment.on('ready', () => { payBtn.disabled = false; });
  } catch (e) {
    track('checkout_failed', { stage: 'load', reason: e.code || 'error' });
    message(cardMode ? 'Update your card' : 'Artifice Pro', e.message || 'This page couldn’t load.');
  }
}

$$('[data-period]').forEach(b => b.addEventListener('click', () => S.info && choose(b.dataset.period)));
const group = $('.ck-periods');
group.addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) || !S.info) return;
  e.preventDefault(); const next = S.period === 'yearly' ? 'monthly' : 'yearly';
  choose(next); group.querySelector(`[data-period="${next}"]`).focus();
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!S.elements) return;
  showErr('');
  const { error: invalid } = await S.elements.submit();
  if (invalid) return;
  S.paying = true; payBtn.disabled = true;
  track(cardMode ? 'card_update_submitted' : 'checkout_submitted', { period: S.period, country: S.address?.address?.country, total: S.quote?.total, currency: S.info?.prices?.[S.period]?.currency });
  const label = payBtn.textContent;
  payBtn.textContent = cardMode ? 'Saving…' : 'Paying…';
  const back = `${location.origin}/checkout?t=${encodeURIComponent(t)}${cardMode ? '&mode=card' : ''}`;
  try {
    if (cardMode) {
      const s = await pay('card', { t });
      const r = await S.stripe.confirmSetup({ elements: S.elements, clientSecret: s.client_secret, redirect: 'if_required', confirmParams: { return_url: back } });
      if (r.error) throw r.error;
      await pay('card_done', { t, setup_intent: r.setupIntent.id });
    } else {
      const a = S.address || {};
      const s = await pay('subscribe', { t, period: S.period, address: a.address, name: a.name });
      if (s.type !== 'none') {
        const confirm = s.type === 'setup' ? S.stripe.confirmSetup : S.stripe.confirmPayment;
        // the card fields don't ask for name and address (the address section above does)
        const billing_details = { name: a.name || undefined, address: { line1: '', line2: '', city: '', state: '', postal_code: '', country: '', ...(a.address || {}) } };
        const r = await confirm.call(S.stripe, { elements: S.elements, clientSecret: s.client_secret, redirect: 'if_required', confirmParams: { return_url: back, payment_method_data: { billing_details } } });
        if (r.error) throw r.error;
      }
    }
    track(cardMode ? 'card_updated' : 'checkout_succeeded', { period: S.period, total: S.quote?.total, currency: S.info?.prices?.[S.period]?.currency, country: S.address?.address?.country });
    doneCard();
  } catch (x) {
    track('checkout_failed', { stage: 'pay', reason: x.code || x.decline_code || x.type || 'error', decline: x.decline_code, period: S.period });
    showErr(x.message || 'The payment didn’t go through. Try again, or use another card.');
    payBtn.textContent = label;
  }
  S.paying = false; payBtn.disabled = false;
});

start();
