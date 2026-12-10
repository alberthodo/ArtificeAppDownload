// Why Artifice scenes. ?s=claude|activity|memory|company|playbook|tools
// The Artifice scenes are the markup the app's own pages draw (app/ui 0.1.8: activity.js, memory.js,
// playbooks.js, tools.js, shell.js), styled by the app's own style.css, with demo content.
// Each scene opens finished, plays when the page says so (postMessage), and never plays with reduced motion.
(function () {
  const S = new URLSearchParams(location.search).get('s') || 'activity';
  const BRAND = {{ICONS}};
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ---- the visitor's computer: Mac shows the traffic lights, Windows its own title bar and Ctrl keys ----
  const WIN = (() => { try { const o = parent.document.documentElement.dataset.os; if (o) return o === 'windows'; } catch (_) {} return /Windows/.test(navigator.userAgent); })();
  document.body.classList.toggle('mac-app', !WIN); document.body.classList.toggle('win-app', WIN);
  const KEY = WIN ? 'Ctrl ' : '⌘';
  const WB = '<span class="win-btns"><i><svg viewBox="0 0 10 10"><path d="M0 5h10" stroke="currentColor"/></svg></i><i><svg viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor"/></svg></i><i class="x"><svg viewBox="0 0 10 10"><path d="M.5.5l9 9M9.5.5l-9 9" stroke="currentColor"/></svg></i></span>';
  const frame = title => WIN ? `<div class="winbar${title === 'Claude' ? ' cl-bar' : ''}" aria-hidden="true">${title === 'Claude' ? BRAND.Claude : '<img src="../mark.svg" alt="">'}<span>${title}</span>${WB}</div>` : '<div class="lights" aria-hidden="true"><i></i><i></i><i></i></div>';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---- follow the site's theme switch ----
  const syncTheme = () => { try { const t = parent.document.documentElement.dataset.theme; if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; } catch (_) {} };
  syncTheme(); try { new MutationObserver(syncTheme).observe(parent.document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (_) {}

  // ---- the app's own icons (shell.js) ----
  const IC = {
    updown: '<path d="M8 9l4-4 4 4M8 15l4 4 4-4"></path>', search: '<circle cx="11" cy="11" r="6"></circle><path d="M20 20l-4.5-4.5"></path>',
    home: '<path d="M4 11l8-7 8 7v9H4z"></path><path d="M10 20v-6h4v6"></path>', library: '<path d="M5 4h3v16H5zM10 4h3v16h-3z"></path><path d="M15.5 5.2l2.9-.8 3.6 15-2.9.8z"></path>',
    memory: '<path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1z"></path>', playbooks: '<path d="M9 6h11M9 12h11M9 18h11"></path><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"></path>',
    activity: '<path d="M3 12h4l3-7 4 14 3-7h4"></path>', tools: '<path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0z"></path><path d="M12 16v5"></path>',
    settings: '<circle cx="12" cy="12" r="3"></circle><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"></path>',
    down: '<path d="M6 9l6 6 6-6"></path>', more: '<circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none"></circle><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"></circle><circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none"></circle>',
    plus: '<path d="M12 5v14M5 12h14"></path>', close: '<path d="M6 6l12 12M18 6L6 18"></path>', back: '<path d="M9 6l6 6-6 6"></path>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"></path>',
    up: '<path d="M7 10v10M7 10l4-7a2 2 0 0 1 3 2l-1 5h5a2 2 0 0 1 2 2l-1.5 6a2 2 0 0 1-2 1.5H7"></path>', dn: '<path d="M17 14V4M17 14l-4 7a2 2 0 0 1-3-2l1-5H6a2 2 0 0 1-2-2l1.5-6A2 2 0 0 1 7.5 2.5H17"></path>',
  };
  const I = n => `<svg class="ic " viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
  // library.js: a Mac-style document with the file type on a coloured band
  const BAND = [['#D9453B', /^pdf$/], ['#2B6CD4', /^(docx?|odt|rtf)$/], ['#1F8A4C', /^(xlsx?|csv)$/], ['#D35E2B', /^(pptx?|key)$/], ['#0E8C8C', /^(vsdx?|drawio)$/], ['#8A5A2B', /^epub$/], ['#6E6E73', /^(md|txt)$/]];
  let dn = 0;
  const doc = (path, size = 14) => { const e = path.split('.').pop().toLowerCase(), c = (BAND.find(b => b[1].test(e)) || ['#3D3D40'])[0], l = esc(e.toUpperCase().slice(0, 4)), id = 'sd' + (++dn), bw = Math.max(30, l.length * 11 + 12);
    return `<svg class="docicon" width="${(size * 0.78).toFixed(0)}" height="${size}" viewBox="0 0 78 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#F3F3F1"/></linearGradient></defs><path d="M6 2h48l22 22v70a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="url(#${id})" stroke="rgba(0,0,0,.14)" stroke-width="1.2"/><path d="M54 2v18a4 4 0 0 0 4 4h18" fill="#E9E9E6" stroke="rgba(0,0,0,.12)" stroke-width="1.2"/><rect x="14" y="38" width="48" height="3" rx="1.5" fill="#E2E2DE"/><rect x="14" y="46" width="48" height="3" rx="1.5" fill="#E2E2DE"/><rect x="14" y="54" width="30" height="3" rx="1.5" fill="#E2E2DE"/><rect x="10" y="70" width="${bw}" height="18" rx="4" fill="${c}"/><text x="${10 + bw / 2}" y="83.5" text-anchor="middle" font-family="-apple-system, system-ui, sans-serif" font-size="12" font-weight="700" fill="#fff" letter-spacing=".3">${l}</text></svg>`; };
  const brand = (name, cls = 'tico brand') => `<span class="${cls}">${BRAND[name] || ''}</span>`;

  // ---- the window: macOS controls over the sidebar (shell.js draws the rest) ----
  const side = (place, proj = 'acme', search = 'Search acme') => `<aside class="side" id="side"><div class="pmenu-wrap"><button class="proj"><span class="av">${esc(proj[0])}</span><span style="min-width:0"><div class="n">${esc(proj)}</div></span><span style="margin-left:auto;color:var(--ink3)">${I('updown')}</span></button></div><button class="search-btn">${I('search')}${esc(search)}<kbd>${KEY}K</kbd></button><nav class="nav">${['home', 'library', 'memory', 'playbooks', 'activity'].map(p => `<button class="${p === place ? 'on' : ''}">${I(p)}${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</nav><div class="grow"></div><nav class="nav"><button class="${place === 'tools' ? 'on' : ''}">${I('tools')}AI tools</button><button>${I('settings')}Settings</button></nav><div class="youwrap"><button class="you"><span class="av">ML</span><span class="nm">Maya Lind</span><span class="pl">Pro</span></button></div></aside>`;
  const app = (place, main, proj, search) => { document.body.innerHTML = `${frame('Artifice')}<div class="app">${side(place, proj, search)}<main class="main" id="main"><div><div class="place wide">${main}</div></div></main></div>`; };

  // ---- playing ----
  const STOP = Symbol();
  let run = 0;
  const live = id => id === run;
  const waiter = id => ms => new Promise((res, rej) => setTimeout(() => live(id) ? res() : rej(STOP), ms));
  const typer = w => async (node, text, ms = 38) => { node.textContent = ''; for (const ch of text) { node.textContent += ch; await w(ms); } };
  let SCENE = null;
  const start = async () => { const id = ++run, wait = waiter(id), type = typer(wait); try { await wait(1400); while (live(id)) await SCENE.loop(wait, type); } catch (e) { if (e !== STOP) throw e; } };
  addEventListener('message', e => { if (!e.data || e.data.scene !== true) return; if (e.data.play && !RM) { if (!SCENE.playing) { SCENE.playing = true; start(); } } else { SCENE.playing = false; run++; } });
  const bump = n => { n.classList.remove('tick'); void n.offsetWidth; n.classList.add('tick'); };
  const fresh = n => { n.classList.remove('fresh'); void n.offsetWidth; n.classList.add('fresh'); };

  // ============ 1 · the Claude app: answers from the company's own files ============
  const CL_Q = [
    { t: 'Hotel limit in Geneva', q: "What's our hotel limit in Geneva?", n: '3 passages from 3 files', a: ['Hotels in Geneva are capped at <b>260 CHF a night</b>, breakfast included. <span class="src">travel-policy.docx · Hotels</span>', 'Book through Expensely at least 14 days ahead. <span class="src">handbook.epub · Travel</span>'] },
    { t: 'Q4 marketing budget', q: "What's the Q4 marketing budget?", n: '2 passages from 1 file', a: ['Q4 marketing is budgeted at <b>1.42M EUR</b>, with events as the largest line. <span class="src">budget-2026.xlsx · Opex, rows 41–80</span>'] },
    { t: 'Who talks to the payment provider', q: 'Which service talks to the payment provider?', n: '2 passages from 2 files', a: ['The <b>Payment API</b>. Orders call it, and it writes every charge to the ledger. <span class="src">system.vsdx · Order service → Payment API</span>'] },
  ];
  const ART = '../mark.svg';
  const clSay = ex => `<div class="cl-say">${ex.a.map(p => `<p>${p}</p>`).join('')}</div>`;
  const CI = {
    side: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>', chat: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4z"/>', code: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>', proj: '<path d="M5 7h14M6 4h12M4 10h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/>', art: '<rect x="4" y="4" width="10" height="10" rx="2"/><path d="M10 18h8a2 2 0 0 0 2-2V8"/>',
    down: '<path d="M6 9l6 6 6-6"/>', share: '<path d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    up: IC.up, dn: IC.dn, ret: '<path d="M19 6v6a3 3 0 0 1-3 3H6M9 11l-4 4 4 4"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', chev: '<path d="M9 6l6 6-6 6"/>',
  };
  const ci = n => `<svg class="ci" viewBox="0 0 24 24" aria-hidden="true">${CI[n]}</svg>`;
  const claude = {
    draw(i) {
      const ex = CL_Q[i];
      document.body.innerHTML = `${frame('Claude')}<div class="cl">
        <aside class="cl-side"><div class="cl-brand">${ci('side')}<b>Claude</b><span class="modes"><span class="on">${ci('chat')}</span><span>${ci('code')}</span></span></div>
          <div class="cl-nav">${ci('plus')}New</div><div class="cl-nav">${ci('search')}Search</div><div class="cl-nav">${ci('proj')}Projects</div><div class="cl-nav">${ci('art')}Artifacts</div>
          <div class="cl-h">Recents</div><div class="cl-recents">${CL_Q.map((x, k) => `<div class="cl-chat${k === i ? ' on' : ''}">${esc(x.t)}</div>`).join('')}<div class="cl-chat">Offsite agenda</div><div class="cl-chat">Interview questions for the design role</div></div>
          <div class="cl-me"><span class="av">M</span>Maya <small>· Pro</small></div></aside>
        <section class="cl-main"><div class="cl-top"><span class="ttl">${esc(ex.t)}${ci('down')}</span><span class="share">${ci('share')}Share</span></div>
          <div class="cl-scroll"><div class="cl-col"><div class="cl-you">${esc(ex.q)}</div><div class="cl-tool"><img src="${ART}" alt="">Artifice<span class="st">${esc(ex.n)}</span>${ci('chev')}</div>${clSay(ex)}<div class="cl-acts">${ci('copy')}${ci('up')}${ci('dn')}</div></div></div>
          <div class="cl-compose"><div class="cl-box"><span class="cl-field">Reply…</span>${ci('ret')}</div><div class="cl-under">${ci('plus')}${ci('mic')}<span class="disc" style="margin:0 auto">Claude is AI and can make mistakes.</span><span class="m">Sonnet 5.5<span>Medium</span></span></div></div></section></div>`;
    },
    i: 0,
    async loop(wait, type) {
      this.i = (this.i + 1) % CL_Q.length; const ex = CL_Q[this.i];
      const field = $('.cl-field'), col = $('.cl-col');
      field.classList.add('typing'); await type(field, ex.q, 40); await wait(500);
      field.classList.remove('typing'); field.textContent = 'Reply…';
      $$('.cl-chat').forEach((c, k) => c.classList.toggle('on', k === this.i)); $('.cl-top .ttl').firstChild.textContent = ex.t;
      col.innerHTML = `<div class="cl-you fade-in">${esc(ex.q)}</div>`;
      await wait(700);
      const tool = document.createElement('div'); tool.className = 'cl-tool run fade-in'; tool.innerHTML = `<img src="${ART}" alt="">Artifice<span class="st">Finding the passages…</span>${ci('chev')}`; col.append(tool);
      await wait(1500); tool.classList.remove('run'); $('.st', tool).textContent = ex.n;
      await wait(500); col.insertAdjacentHTML('beforeend', clSay(ex).replace('cl-say', 'cl-say fade-in'));
      await wait(700); col.insertAdjacentHTML('beforeend', `<div class="cl-acts fade-in">${ci('copy')}${ci('up')}${ci('dn')}</div>`);
      await wait(4800);
    },
  };

  // ============ 2 · Activity: what each question saved ============
  const ACT = [
    { q: 'Which clients renew in March?', n: '3 passages from 2 files', who: 'Claude', at: '9:32 am', saved: 9800, p: [['contracts-2026.xlsx', 'Renewals, rows 2–38', 'Client | Renewal date | Value …'], ['renewals.docx', 'March', 'Northwind and Halden & Co renew on March 1 and March 14.']] },
    { q: 'How does the session token get refreshed?', n: '3 passages from 2 files', who: 'Claude Code', at: '9:32 am', saved: 7700, p: [['src/auth/session.ts', 'refreshSession()', 'Swaps the token five minutes before it expires.'], ['config/auth.ts', 'REFRESH_WINDOW', 'export const REFRESH_WINDOW = 5 * 60;']] },
    { q: 'What did the Q3 review say about hiring?', n: '2 passages from 1 file', who: 'Cursor', at: '9:32 am', saved: 6400, p: [['q3-review.pptx', 'Slide 2: Risks', 'Hiring in Berlin is behind plan.'], ['q3-review.pptx', 'Slide 5: Plan', 'Two engineering hires moved to Q1.']] },
  ];
  const ACT_BASE = [['What’s our hotel limit in Geneva?', '3 passages from 3 files', 'Claude · 9:14 am'], ['Where do we round invoice totals?', '4 passages from 3 files', 'Claude Code · 8:50 am'], ['What’s the Q4 marketing budget?', '2 passages from 1 file', 'Claude · 8:31 am'], ['Which services call the payment API?', '3 passages from 2 files', 'Codex · 8:02 am']];
  const a2row = (q, n, r, cls = '') => `<div class="a2row ${cls}"><div class="a2tx"><p class="hl">${esc(q)}</p><span>${esc(n)}</span></div><span class="a2r">${esc(r)}</span></div>`;
  const a2panel = ex => `<button class="insp-x" aria-label="Close">${I('close')}</button><p class="a2pw">${esc(ex.who)} asked · just now</p><h3 class="a2pq">${esc(ex.q)}</h3><div class="a2rate"><span>Did this help your AI?</span><button class="rate-b">${I('up')}</button><button class="rate-b">${I('dn')}</button></div><p class="a2saved">Saved about ${ex.saved.toLocaleString('en-US')} tokens<button class="a2info">ⓘ</button></p><div class="a2sec"><h4>It was given ${esc(ex.n)}</h4>${ex.p.map(([f, at, x]) => `<button class="a2p"><span class="a2p-f">${doc(f)}${esc(f)}<em>${esc(at)}</em></span><span class="a2p-x">${esc(x)}</span></button>`).join('')}</div>`;
  const activity = {
    tot: 53, i: 0,
    draw() {
      const ex = ACT[0];
      app('activity', `<div class="a2 has-insp" id="a2"><div class="a2head"><div><h1 class="t">Activity</h1><p class="a2status">acme${I('down')} · <span class="n-b">8</span> briefings this month · <span class="a2gold">about <span class="n-t">${this.tot + 10}</span>k tokens saved</span><button class="a2info">ⓘ</button></p></div><label class="lsearch a2field">${I('search')}<input placeholder="Search questions" aria-label="Search questions"><kbd>${KEY}F</kbd></label></div><div class="a2col"><div id="a2body"><section class="a2day"><h2 class="a2h">Today</h2><div class="rows">${a2row(ex.q, ex.n, ex.who + ' · ' + ex.at, 'on')}${ACT_BASE.map(r => a2row(...r)).join('')}</div></section></div></div><aside class="insp a2panel" id="a2panel">${a2panel(ex)}</aside></div>`);
      this.tot += 10;
    },
    async loop(wait) {
      const panel = $('#a2panel'), rows = $('.rows'), nb = $('.n-b'), nt = $('.n-t');
      panel.classList.add('hide'); $$('.a2row', rows).forEach(r => r.classList.remove('on'));
      await wait(900);
      this.i = (this.i + 1) % ACT.length; const ex = ACT[this.i];
      rows.insertAdjacentHTML('afterbegin', a2row(ex.q, ex.n, ex.who + ' · ' + ex.at, 'fresh')); while (rows.children.length > 5) rows.lastElementChild.remove();
      nb.textContent = +nb.textContent + 1; this.tot += Math.round(ex.saved / 1000); nt.textContent = this.tot; bump(nb.parentNode); bump($('.a2gold'));
      await wait(1500);
      rows.firstElementChild.classList.add('on'); panel.innerHTML = a2panel(ex); panel.classList.remove('hide');
      await wait(5200);
    },
  };

  // ============ 3 · Memory: kept for every AI, flagged when its file changes ============
  const MROW = (id, text, meta, mk = '') => `<div class="m8row" data-id="${id}"><span class="m8mk ${mk}"></span><p class="m8text">${esc(text)}</p><span class="m8meta">${esc(meta)}</span><button class="m8dots" aria-label="More">${I('more')}</button></div>`;
  const NEWMEM = [['Client invoices are due within 30 days.', 'Claude · just now · billing-terms.docx'], ['The brand colour is wine, on warm white paper.', 'Cursor · just now · brand-guide.pdf'], ['Refunds over 500 euros need a manager’s approval.', 'Codex · just now · refund-policy.docx']];
  const memPanel = (flag, text) => `<button class="insp-x" aria-label="Close">${I('close')}</button><p class="m8kind"><button>Decision</button> · <button>Engineering</button></p><p class="m8big">${esc(text)}</p>${flag ? `<button class="m8chg"><span class="dot attn"></span>release-process.md changed a minute ago<span class="rv">Review</span></button>` : ''}<div class="m8sec"><h4>Comes from</h4><button class="m8pass"><span class="m8pass-f">${doc('release-process.md', 14)}release-process.md</span></button></div><p class="m8hist">${flag ? 'Saved by you · Nov 7' : 'Updated just now · saved by you Nov 7'}</p>`;
  const memory = {
    i: 0,
    draw() {
      app('memory', `<div class="m8 has-insp" id="m8"><div class="m8head"><div><h1 class="t">Memory</h1><p class="m8status"><span class="m-n">9</span> memories · <button class="m8look"><span class="dot attn"></span>1 needs a look</button></p></div><label class="lsearch m8field">${I('search')}<input placeholder="Search memories" aria-label="Search memories"><kbd>${KEY}F</kbd></label></div>
        <div class="m8col"><div class="m8add"><span class="m8mk plus">${I('plus')}</span><input placeholder="What should your AI always know about acme?"></div><div class="m8body">
        <section class="m8grp"><h2 class="m8h">Engineering</h2>${MROW('m3', 'Ledger amounts are stored in cents, never as floats.', 'Claude Code · Nov 24 · ledger.rs')}<div class="slot-dep">${MROW('m4', 'Deploys go out on Tuesdays and Thursdays only.', 'You · Nov 7 · release-process.md', 'attn').replace('m8row"', 'm8row isel"')}</div>${MROW('m5', 'Invoice totals are rounded half up, once, after tax.', 'Cursor · Nov 21 · billing.md')}</section>
        <section class="m8grp"><h2 class="m8h">Finance</h2><div class="slot-new">${MROW('m8', ...NEWMEM[0])}</div>${MROW('m6', 'Trips over 3,000 euros need the finance director’s approval.', 'Claude · Monday · travel-policy.docx')}${MROW('m7', 'Do contractors follow the same expense limits?', 'Claude · Tuesday', 'que').replace('<span class="m8mk que"></span>', '<span class="m8mk que">?</span>')}</section>
        </div></div><aside class="insp m8panel" id="m8panel">${memPanel(true, 'Deploys go out on Tuesdays and Thursdays only.')}</aside></div>`);
    },
    async loop(wait) {
      const panel = $('#m8panel'), m8 = $('#m8'), look = $('.m8look'), n = $('.m-n');
      // reset: the deploy memory as it was, no flag, panel closed
      panel.classList.add('hide'); $('.slot-dep').innerHTML = MROW('m4', 'Deploys go out on Tuesdays and Thursdays only.', 'You · Nov 7 · release-process.md'); look.style.visibility = 'hidden';
      await wait(900);
      // a new memory from one of your AI tools
      this.i = (this.i + 1) % NEWMEM.length; $('.slot-new').innerHTML = MROW('m8', ...NEWMEM[this.i]); fresh($('.slot-new .m8row')); n.textContent = 9 + (this.i % 2); bump(n);
      await wait(3000);
      // release-process.md changes: the memory built on it is flagged
      $('.slot-dep .m8mk').classList.add('attn'); look.style.visibility = 'visible'; bump(look);
      await wait(1600);
      $('.slot-dep .m8row').classList.add('isel'); panel.innerHTML = memPanel(true, 'Deploys go out on Tuesdays and Thursdays only.'); panel.classList.remove('hide');
      await wait(2600);
      $('.m8chg', panel).classList.add('press'); await wait(700);
      // updated: Monday replaces Tuesday, the flag goes
      $('.slot-dep').innerHTML = MROW('m4', 'Deploys go out on Mondays and Thursdays only.', 'You · just now · release-process.md').replace('m8row"', 'm8row isel"'); fresh($('.slot-dep .m8row'));
      panel.innerHTML = memPanel(false, 'Deploys go out on Mondays and Thursdays only.'); look.style.visibility = 'hidden';
      await wait(4200);
    },
  };

  // ============ 4 · company: every project, every team's AI ============
  const CO = [
    ['How does checkout call the payment service?', '3 passages from 2 files', 'Cursor', 'web-app'], ['What discount can we offer on a 3-year renewal?', '3 passages from 2 files', 'Claude', 'Sales'],
    ['Which screens still use the old button?', '3 passages from 2 files', 'Codex', 'mobile-ios'], ['What notice does the Orbis contract need?', '2 passages from 1 file', 'Claude', 'Legal'],
    ['Where is the refund limit enforced?', '3 passages from 2 files', 'Claude Code', 'payments-api'], ['What do we tell customers about late deliveries?', '3 passages from 2 files', 'GitHub Copilot', 'Support'],
    ['What did we spend on travel in Q3?', '2 passages from 1 file', 'Gemini CLI', 'Finance'], ['Which tokens does the new button use?', '2 passages from 2 files', 'Cursor', 'design-system'],
  ];
  const TIMES = ['just now', '9:30 am', '9:08 am', '8:23 am', '7:33 am', '6:33 am'];
  const coRow = (r, t, cls = '') => `<div class="a2row ${cls}"><div class="a2tx"><p class="hl">${esc(r[0])}</p><span>${esc(r[1])}</span></div><span class="a2r"><span class="ask-tool">${BRAND[r[2]] || ''}</span>${esc(r[2])} · <b style="font-weight:500;color:var(--ink)">${esc(r[3])}</b> · ${esc(t)}</span></div>`;
  const company = {
    i: 6, n: 214,
    draw() {
      app('activity', `<div class="a2" id="a2"><div class="a2head"><div><h1 class="t">Activity</h1><p class="a2status">All projects${I('down')} · 9 projects · <span class="n-b">${this.n}</span> briefings this month · <span class="a2gold">about <span class="n-t">1.9</span>M tokens saved</span><button class="a2info">ⓘ</button></p></div><label class="lsearch a2field">${I('search')}<input placeholder="Search questions" aria-label="Search questions"><kbd>${KEY}F</kbd></label></div><div class="a2col"><div id="a2body"><section class="a2day"><h2 class="a2h">Today</h2><div class="rows">${CO.slice(0, 6).map((r, k) => coRow(r, TIMES[k])).join('')}</div></section></div></div></div>`, 'All projects', 'Search all projects');
      $('.side .proj .av').textContent = '9';
    },
    async loop(wait) {
      const rows = $('.rows'), nb = $('.n-b');
      $$('.a2r', rows).forEach((r, k) => { const parts = r.innerHTML.split(' · '); parts[parts.length - 1] = TIMES[Math.min(k + 1, TIMES.length - 1)]; r.innerHTML = parts.join(' · '); });
      const r = CO[this.i % CO.length]; this.i++;
      rows.insertAdjacentHTML('afterbegin', coRow(r, 'just now', 'fresh')); while (rows.children.length > 6) rows.lastElementChild.remove();
      nb.textContent = ++this.n; bump(nb);
      await wait(2600);
    },
  };

  // ============ 5 · a Playbook, run by any AI, every run kept ============
  const PB = { name: 'Release checklist', goal: 'Ship a release with notes, checks and a watch list.', steps: [['Collect the changes', 'List what changed since the last release.', 'CHANGELOG.md'], ['Check the migrations', 'Read the migration notes and flag risks.', 'migrations, deploy.md'], ['Write the release notes', 'Describe each change by what users can now do.', 'release-notes-template.md'], ['List what to watch', 'Alerts and dashboards to check after deploy.', 'runbook.md']] };
  const WHO = ['Claude Code', 'Cursor', 'Codex', 'Claude'];
  const runRow = (who, when, on, cls = '') => `<div class="p9run ${cls}"><span class="p9dotsrow">${[0, 1, 2, 3].map(k => `<i class="${k < on ? 'on' : ''}"></i>`).join('')}</span><span>${esc(who)}</span><span class="p9when">${esc(when)}</span><span class="p9how">${on >= 4 ? 'all steps' : on ? 'running step ' + (on + 1) : 'starting'}</span></div>`;
  const playbook = {
    i: 0,
    draw() {
      app('playbooks', `<div class="p9 p9d" id="p9d"><div class="p9dhead"><button class="lback">${I('back')}Playbooks</button><div class="p9title"><h1 class="t">${PB.name}</h1><button class="p9dots on">${I('more')}</button></div><p class="p9goal">${PB.goal}</p></div>
        <div class="p9main"><div class="p9say"><span class="p9say-l">Ask your AI</span><p>Run the Release checklist playbook for <input class="p9blank" value="2.4.0" size="7">.</p><button class="btn primary">${I('copy')}Copy</button></div>
        <h2 class="p9h">Steps</h2><ol class="p9steps">${PB.steps.map(([b, s, u], k) => `<li class="p9step" data-i="${k}"><span class="p9n">${k + 1}</span><div class="p9st"><b>${b}</b><span>${s} <em class="p9u">${u}</em></span></div><button class="p9gets">What your AI gets</button></li>`).join('')}</ol>
        <h2 class="p9h">Runs</h2><div class="p9runs"><p class="p9runline"><span class="r-n">3</span> runs · every one kept</p><div class="runs">${runRow('Claude Code', 'just now', 4)}${runRow('Codex', 'Friday', 4)}${runRow('Cursor', 'Nov 13', 4)}</div></div></div></div>`);
    },
    async loop(wait) {
      this.i++; const who = WHO[this.i % WHO.length], runs = $('.runs'), steps = $$('.p9step');
      runs.insertAdjacentHTML('afterbegin', runRow(who, 'now', 0, 'fresh')); while (runs.children.length > 3) runs.lastElementChild.remove();
      const rn = $('.r-n'); rn.textContent = +rn.textContent + 1; bump(rn);
      for (let k = 0; k < 4; k++) { steps.forEach((s, j) => s.classList.toggle('now', j === k)); await wait(1300); runs.firstElementChild.outerHTML = runRow(who, 'now', k + 1); }
      steps.forEach(s => s.classList.remove('now')); runs.firstElementChild.outerHTML = runRow(who, 'just now', 4);
      await wait(3600);
    },
  };

  // ============ 6 · AI tools: every team's tool, connected once ============
  const TOOLS = [['Claude', 'Used 2 minutes ago', 61], ['Windsurf', 'Used 9 minutes ago', 48], ['Cursor', 'Used 25 minutes ago', 37], ['Codex', 'Used an hour ago', 22], ['GitHub Copilot', 'Used 3 hours ago', 19]];
  const tRow = (n, s, c, cls = '') => `<div class="t5row ${cls}">${brand(n)}<div class="t5tx"><b>${esc(n)}</b><span>${esc(s)}</span></div><span class="t5n"><b>${c}</b> briefings this month</span><button class="t5dots">${I('more')}</button></div>`;
  const tools = {
    draw() {
      app('tools', `<div class="t5"><div class="t5head"><h1 class="t">AI tools</h1><p class="t5status"><span class="t-n">5</span> tools connected · Claude used it 2 minutes ago</p></div><h2 class="t5h">Connected</h2><div class="t5list con">${TOOLS.map(t => tRow(...t)).join('')}</div>
        <h2 class="t5h">Ready to connect</h2><p class="t5sub">Connect once; it then asks Artifice about every project you add.</p><div class="t5list rdy"><div class="t5row">${brand('Gemini CLI')}<div class="t5tx"><b>Gemini CLI</b><span>On this computer</span></div><button class="btn">Connect</button><span class="t5dots-sp"></span></div></div>
        <p class="t5other">Using an AI app that isn’t listed? <button class="t5link">Connect it…</button></p></div>`);
    },
    async loop(wait) {
      const con = $('.con'), rdy = $('.rdy'), tn = $('.t-n');
      await wait(400);
      const b = $('.btn', rdy); b.classList.add('press'); b.textContent = 'Connecting…';
      await wait(1100);
      rdy.innerHTML = `<p class="t5sub" style="margin:4px 0 0">Every tool on this computer is connected.</p>`;
      con.insertAdjacentHTML('beforeend', tRow('Gemini CLI', 'Connected just now', 0, 'fresh')); tn.textContent = 6; bump(tn);
      await wait(1600);
      // every tool keeps asking: the counts move
      for (let k = 0; k < 6; k++) { const rows = $$('.t5row', con), r = rows[k % rows.length], c = $('.t5n b', r); c.textContent = +c.textContent + 1; bump(c); await wait(700); }
      await wait(2600);
      this.draw();
    },
  };

  SCENE = { claude, activity, memory, company, playbook, tools }[S];
  if (S === 'claude') claude.draw(0); else SCENE.draw();
})();
