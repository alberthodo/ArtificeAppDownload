// Home hero: four short chapters, one benefit each, shown in the real apps one at a time.
//   1. Your plan lasts longer        (a usage card over an example day: the 28% as time before the limit)
//   2. Fewer tokens on code          (Claude Code without and with Artifice, side by side: a real benchmark run)
//   3. Skips the busywork            (your AI with Artifice, then without it, one window: a real benchmark run)
//   4. Always up to date             (a file changes; Artifice flags the memory learned from it, and your AI is told)
// The caption under the desktop states the chapter's benefit and stays put while it plays.
// Artifice's window is built once per chapter and only the parts that change move.
// Chapters can be clicked. The hero pauses when the desktop is clicked (or tapped), while it's off screen or
// in a background tab, and with the pause button at the end of the story bar (WCAG 2.2.2). Every wait, the
// chapter 3 clock, the camera and the progress bars run on one pausable clock.
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#app-main'), stage = $('#stage');
  const thread = $('#cw-thread'), chatTyped = $('#cw-typed'), send = $('.cw-send');
  const cap = $('#story-cap'), chapters = $$('.story .ch');
  if (!main || !thread || !cap || !$('.duo')) return;
  const icon = n => window.SITE.icon(n);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const win = document.documentElement.dataset.os === 'windows';
  $$('[data-cwd]').forEach(e => { e.textContent = win ? 'C:\\Users\\maya\\acme' : '/Users/maya/acme'; });
  // the sidebar items the demo moves between
  $$('.desk .app-nav div').forEach(d => { const t = d.textContent.trim(); if (t === 'Library') d.dataset.nav = 'library'; });

  // ---- a run can be interrupted (a chapter clicked): every wait checks it's still current ----
  let gen = 0;
  const STOP = Symbol('stop');
  // one clock for the whole hero: it stops while the hero is paused
  let isPaused = false, pausedAt = 0, pausedTotal = 0;
  const clock = () => performance.now() - pausedTotal - (isPaused ? performance.now() - pausedAt : 0);
  const wait = (ms, g) => new Promise((res, rej) => {
    const end = clock() + (reduce ? Math.min(ms, 1200) : ms);
    const tick = () => { if (g !== gen) return rej(STOP); const left = end - clock(); if (left <= 0) return res(); setTimeout(tick, isPaused ? 120 : left); };
    tick();
  });
  async function type(el, text, g, ms = 38) { for (let i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); await wait(ms, g); } }

  // ---- content ----

  // ---- the chapters' benefits, said once each ----
  const CAPS = [
    'Keep working when you\'d normally hit your limit. Artifice uses fewer tokens on questions about your code, so <b>the same plan goes about 40% further</b>.',
    'On questions about your code, Claude Code uses <b>28% fewer tokens</b> with Artifice, and still answers accurately.',
    'Artifice has already read your PDFs, spreadsheets and scans, so your AI <b>goes straight to the answer</b>, with far fewer scripts and approval prompts.',
    'When a file changes, Artifice flags anything your AI learned from it and hands over the current version, so your AI answers from <b>today\'s file, not last month\'s</b>.',
  ];
  let capWant = 0, capTimer = 0;
  // each chapter's bar fills over that chapter's real length (LEN, worked out from its own timings below),
  // on the hero's clock, so it stops when the hero is paused and is full exactly when the chapter ends
  let chIdx = 0, chStart = 0, chLen = 1;
  function chapter(i) {
    chapters.forEach((c, k) => {
      c.classList.toggle('on', k === i); c.classList.toggle('done', k < i);
      $('.ch-bar i', c).style.width = k < i ? '100%' : '0';
    });
    chIdx = i; chStart = clock(); chLen = LEN[i]();
    // the latest chapter always wins, even if chapters are clicked quickly
    capWant = i;
    if (cap.dataset.i !== String(i)) {
      cap.classList.add('swap');
      clearTimeout(capTimer);
      capTimer = setTimeout(() => { cap.innerHTML = CAPS[capWant]; cap.dataset.i = String(capWant); cap.classList.remove('swap'); }, 300);
    }
  }

  // ---- which app is in front (on a Mac the menu bar follows it) ----
  const MENUS = { artifice: ['Artifice', 'File Edit View Window Help'], claude: ['Claude', 'File Edit View Window Help'], terminal: ['Terminal', 'Shell Edit View Window Help'], compare: ['Terminal', 'Shell Edit View Window Help'], docs: ['Terminal', 'Shell Edit View Window Help'], plan: ['Finder', 'File Edit View Go Window Help'], memory: ['Artifice', 'File Edit View Window Help'] };
  const mbApp = $('#mb-app'), mbMenus = $('#mb-menus');
  function front(app) {
    $$('.desk .appwin').forEach(w => w.classList.toggle('front', w.dataset.app === app));
    $('.desk').classList.remove('cam'); $('.duo').classList.remove('focus-1', 'focus-2');   // each chapter starts its own camera move
    $('.desk-dim').classList.remove('on', 'dark'); $('.solo-card').classList.remove('on');
    if (app !== 'plan' && mbClock) mbClock.innerHTML = mbClockWas;
    if (mbApp) { mbApp.textContent = MENUS[app][0]; mbMenus.innerHTML = MENUS[app][1].split(' ').map(m => `<span>${m}</span>`).join(''); }
  }
  const nav = which => $$('.desk .window.appwin .app-nav div[data-nav]').forEach(d => d.classList.toggle('on', d.dataset.nav === which));
  const row = (box, cls, html, at = 'end') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; at === 'start' ? box.prepend(d) : box.appendChild(d); return d; };
  const show = (box, cls, html) => { const d = row(box, cls, html); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on'))); return d; };
  async function swapView(html, g) {   // only when Artifice changes page: a short cross-fade, then nothing moves but what changes
    const old = $('.app-view', main);
    if (old) { old.classList.add('out'); await wait(300, g); }
    main.innerHTML = html;
  }

  // ---- 3. Your plan lasts longer: an example day of questions about your code ----
  // A usage widget on the desktop, a clock running from 9 am to 6 pm in quarter hours, and two usage bars
  // for the same steady stream of questions. The only measured number is the 28% (pack-quality benchmark,
  // 144 code questions: with Artifice, Claude Code used 72% of the tokens). Everything else follows from it:
  //   your AI alone reaches its limit at 4 pm in this example; at that moment the same work with Artifice
  //   has used 72%; by 6 pm it has used 0.72 × 9/7 ≈ 93%, so 7% is still left.
  // The widget says it's an example day; the caption carries the measured figure (about 40% further:
  // 1 / 0.72 ≈ 1.39). The menu bar clock follows the widget's clock while this chapter plays.
  const PLAN = { start: 9, end: 18, limitAt: 16, ratio: 0.72, intro: 1100, dayMs: 9000, hold: 1200, end_: 6000 };
  const usage = $('.usage'), uClock = $('.u-clock', usage);
  const uRow = side => $(`.u-row[data-side="${side}"]`, usage);
  const mbClock = $('.menubar .mb-clock'), mbClockWas = mbClock ? mbClock.innerHTML : '';
  const fmtHour = (h, caps) => { const q = Math.floor(h * 4 + 1e-9) / 4, hh = Math.floor(q), mm = Math.round((q - hh) * 60); const h12 = ((hh + 11) % 12) + 1; const ap = hh < 12 ? 'am' : 'pm'; return `${h12}:${String(mm).padStart(2, '0')} ${caps ? ap.toUpperCase() : ap}`; };
  function setClock(h) {
    uClock.textContent = fmtHour(h);
    if (mbClock) mbClock.innerHTML = `Wed 19 Nov&nbsp;&nbsp;${fmtHour(h, true)}`;
  }
  function setRow(side, pct) {
    const r = uRow(side);
    $('.u-track i', r).style.transform = `scaleX(${Math.min(1, pct / 100)})`;
    $('.u-val', r).textContent = `${Math.round(Math.min(100, pct))}%`;
  }
  function resetPlan() {
    usage.classList.remove('limit', 'done');
    $('.u-val', uRow('on')).classList.remove('pulse');
    setClock(PLAN.start); setRow('off', 0); setRow('on', 0);
  }
  async function ch3(g) {
    chapter(0); front('plan');
    const desk = $('.desk');
    resetPlan();
    void desk.offsetWidth; requestAnimationFrame(() => { if (g === gen) desk.classList.add('cam'); });
    await wait(PLAN.intro, g);
    // the day runs on real time, so the chapter lasts exactly as long as its progress bar says;
    // it pauses at 4 pm, when your AI alone reaches its limit
    const hours = PLAN.end - PLAN.start, span = PLAN.limitAt - PLAN.start;
    let t0 = clock(), paused = false;
    for (;;) {
      const k = Math.min(1, (clock() - t0) / PLAN.dayMs);
      let h = PLAN.start + hours * k;
      if (!paused && h >= PLAN.limitAt) h = PLAN.limitAt;
      const alone = (h - PLAN.start) / span * 100;
      setClock(h); setRow('off', alone); setRow('on', alone * PLAN.ratio);
      if (!paused && h >= PLAN.limitAt) {
        paused = true;
        usage.classList.add('limit');
        await wait(250, g);
        $('.u-val', uRow('on')).classList.add('pulse');
        await wait(PLAN.hold - 250, g);
        t0 = clock() - span / hours * PLAN.dayMs;   // the day resumes where it stopped
        continue;
      }
      if (k >= 1) break;
      await wait(40, g);
    }
    const left = 100 - Math.round(span ? (hours / span) * 100 * PLAN.ratio : 0);
    $('.u-note', uRow('on')).textContent = `Still ${left}% left at 6:00 pm`;
    usage.classList.add('done');
    await wait(PLAN.end_, g);
  }

  // ---- 2. Ask like you'd ask a colleague: a question about the company's documents ----
  // A real run from the document benchmark (Nov 4 2026, question company-2-02, Claude Sonnet 5.5, Artifice 0.1.8).
  // The answer is in a scanned contract PDF. One window, two beats:
  //   1. with Artifice: one turn, the answer and its source (the run's own answer, trimmed);
  //   2. the same question without Artifice: the run's own first steps, then the scripts it wrote to open the
  //      spreadsheets, each stopping for your approval. You approve, it thinks, it asks again; at the third
  //      approval the scene fades to dark, and the chapter ends there.
  // The searches, the remark about binary formats and the three commands are the run's own (in the run, four
  // such commands were held for approval and none were approved). What happens after you click Yes is shown
  // only as "Running…", since the run never got that far. Nothing says Claude can't find the answer.
  const DOC = {
    q: 'how much are we paying the port people each month?',
    on: {
      brief: 'Artifice briefed your AI from your documents',
      say: 'According to the Tidewater Ports service agreement, you pay <b>€18,500 a month</b>.',
      more: ['· <b>Term:</b> 24 months from 1 March 2026, so it runs to the end of February 2028.', '· <b>Exit:</b> either side can end it with 90 days\' notice.', 'That is the contractual fee from <code>Legal/scanned-contract.pdf</code>.'],
    },
    off: [
      ['I\'ll search the company docs for anything about port vendors.', 'Bash(ls -la && grep -rIil "port" . 2>/dev/null | head -50)', 'total 0 … +10 lines'],
      [null, 'Bash(find . -type f | head -200; grep -rIiE "port|harbor|terminal|shipping" . | head -50)', './Research/attention.pdf … +45 lines'],
    ],
    binary: 'Most of these are binary formats, so grep missed them. <code>Finance/vendors.ods</code> and <code>Finance/budget-2026.xlsx</code> are the likeliest places, so I\'ll extract their text.',
    scripts: [
      ['mkdir -p /tmp/ods_x /tmp/xlsx_x && cd /tmp/ods_x && unzip -oq Finance/vendors.ods && cd /tmp/xlsx_x && unzip -oq Finance/budget-2026.xlsx && python3 -I - <<\'EOF\' …', 'unzip'],
      ['unzip -p Finance/vendors.ods content.xml | python3 -I -c "import re,sys; s=sys.stdin.read() …"', 'unzip'],
      ['unzip -p Finance/budget-2026.xlsx xl/sharedStrings.xml | python3 -I -c "import re,sys …" | head -100', 'unzip'],
    ],
  };
  const solo = $('.solo'), soloLog = $('.cc-log', solo), soloTyped = $('.cc-typed', solo), soloInput = $('.cc-input', solo);
  const soloName = $('.solo-who', solo), soloIcon = $('.solo-icon', solo), soloDone = $('.duo-name .done', solo);
  const soloTurns = $('.n-turns', solo), soloAppr = $('.n-appr', solo), soloHint = $('.hint-r', solo), soloMore = $('.duo-nums .more', solo);
  const dim = $('.desk-dim'), card = $('.solo-card');
  const DONE_ICON = soloDone.querySelector('svg').outerHTML;
  function soloSide(side) {   // header, footer hint and a fresh terminal for one side
    const on = side === 'on';
    soloName.textContent = on ? 'Your AI with Artifice' : 'Your AI alone';   // chapter 2 names no AI tool: it's about yours
    soloIcon.innerHTML = on ? '<img src="/assets/mark.svg" alt="">' : '<span class="ring"></span>';
    solo.dataset.side = side;
    soloHint.textContent = on ? 'artifice connected' : '';
    soloDone.className = 'done'; soloDone.innerHTML = DONE_ICON + 'Answered';
    soloTurns.textContent = '0'; soloAppr.textContent = '0'; soloMore.classList.remove('on');
    // a coding AI's command line opens with a short welcome and the folder it's working in;
    // this one names no product, since chapter 2 is about whichever AI you use
    const home = win ? 'C:\\Users\\maya\\acme' : '/Users/maya/acme';
    soloLog.innerHTML = `<div class="cc-welcome"><div><span class="cc-star">✻</span> Welcome! Ask anything about this folder.</div><div class="cc-dim">/help for help</div><div class="cc-dim cc-cwd">cwd: ${home}</div></div>`;
    soloTyped.textContent = '';
    $$('.cc-perm', solo).forEach(p => p.remove());
    soloInput.hidden = false;
  }
  const soloAdd = (cls, html, before) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; soloLog.insertBefore(d, before || null); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on'))); return d; };
  function askApproval(cmd, kind) {   // Claude Code's permission prompt takes the place of the input box
    soloInput.hidden = true;
    const perm = document.createElement('div'); perm.className = 'cc-perm';
    perm.innerHTML = `<b>Bash command</b><div class="cmd">${esc(cmd)}</div><div class="ask">Do you want to proceed?</div><div class="opt on">❯ 1. Yes</div><div class="opt">2. Yes, and don't ask again for ${kind} commands</div><div class="opt">3. No, and tell Claude what to do differently <span class="cc-dim">(esc)</span></div>`;
    soloInput.after(perm); requestAnimationFrame(() => requestAnimationFrame(() => perm.classList.add('on')));
    soloDone.className = 'done wait'; soloDone.innerHTML = '<i class="pulse"></i><span class="long">Waiting for your approval</span><span class="short">Waiting for you</span>';   // the short form fits a phone
    requestAnimationFrame(() => requestAnimationFrame(() => soloDone.classList.add('on')));
    return perm;
  }
  async function ch2(g) {
    chapter(2); front('docs');
    const desk = $('.desk');
    soloSide('on'); dim.classList.remove('on', 'dark'); card.classList.remove('on');
    void desk.offsetWidth; requestAnimationFrame(() => { if (g === gen) desk.classList.add('cam'); });
    await wait(900, g);
    // 1. with Artifice
    for (let i = 1; i <= DOC.q.length; i++) { soloTyped.textContent = DOC.q.slice(0, i); await wait(24, g); }
    await wait(400, g); soloTyped.textContent = '';
    soloAdd('ln you', `&gt; <b>${esc(DOC.q)}</b>`);
    soloAdd('ln res', `&nbsp;⎿&nbsp; <span class="art">${DOC.on.brief}</span>`);
    const spin = soloAdd('ln spin', '✻ Thinking…');
    await wait(2300, g);
    spin.remove();
    soloAdd('ln say', `<span class="dot">●</span> ${DOC.on.say}`);
    for (const m of DOC.on.more) { soloAdd('ln more', m); await wait(160, g); }
    soloTurns.textContent = '1';
    await wait(300, g); soloDone.classList.add('on');
    await wait(2600, g);
    // 2. the same question, without Artifice: an intertitle over the dimmed scene, then the run
    dim.classList.add('on'); card.classList.add('on');
    await wait(800, g);
    soloSide('off');
    await wait(1500, g);
    card.classList.remove('on'); dim.classList.remove('on');
    await wait(600, g);
    soloAdd('ln you', `&gt; <b>${esc(DOC.q)}</b>`);
    let spin2 = soloAdd('ln spin', '✻ Thinking…');
    let turns = 0;
    for (const [say, tool, res] of DOC.off) {
      await wait(1300, g);
      if (say) soloAdd('ln say', `<span class="dot">●</span> ${say}`, spin2);
      const m = tool.match(/^(\w+)\((.*)\)$/);
      soloAdd('ln tool', `<span class="dot">●</span> <b>${m[1]}</b>(${esc(m[2])})`, spin2);
      soloAdd('ln res', `&nbsp;⎿&nbsp; ${res}`, spin2);
      soloTurns.textContent = String(++turns);
    }
    await wait(1300, g);
    soloAdd('ln say', `<span class="dot">●</span> ${DOC.binary}`, spin2);
    // three scripts to open the spreadsheets, each one stopping for your approval
    for (let k = 0; k < DOC.scripts.length; k++) {
      await wait(k === 0 ? 1100 : 1400, g);
      spin2.remove();
      const [cmd, kind] = DOC.scripts[k];
      soloAdd('ln tool', `<span class="dot">●</span> <b>Bash</b>(${esc(cmd.length > 70 ? cmd.slice(0, 70) + '…' : cmd)})`);
      const perm = askApproval(cmd, kind);
      soloTurns.textContent = String(++turns); soloAppr.textContent = String(k + 1);
      if (k === DOC.scripts.length - 1) { await wait(900, g); soloMore.classList.add('on'); break; }   // the third one is left waiting, and the count keeps going
      await wait(1900, g);
      // you approve: "Yes" is pressed, the prompt closes, the script runs, Claude thinks again
      $('.opt.on', perm).classList.add('press');
      await wait(420, g);
      perm.remove(); soloInput.hidden = false; soloDone.classList.remove('on');
      soloAdd('ln res', '&nbsp;⎿&nbsp; Running…');
      spin2 = soloAdd('ln spin', '✻ Thinking…');
    }
    // the third approval: it waits, the scene fades to dark, and the chapter ends there
    await wait(1500, g);
    dim.classList.add('dark');
    await wait(4400, g);
  }

  // ---- 1. Fewer tokens on code: the same question, without and with Artifice ----
  // A real run from the pack-quality benchmark (Oct 28 2026, question httpie-3-04, Claude Sonnet 5.5,
  // Artifice 0.1.7). Each pane shows that run's own tool calls in order, its answer trimmed, and its measured
  // totals: 7 turns and 79,351 tokens in 24.2 s without Artifice; 4 turns and 56,781 tokens in 13.1 s with it.
  // Both are replayed at the same speed (SPEED), so the difference in time is the real one.
  // Token counters climb turn by turn and end on the measured totals. Both answers scored 10/10.
  const CMP = {
    q: 'How does the release thank-you snippet decide who to list? Are maintainers and bots left out?',
    off: { ms: 24200, tokens: 79351, steps: [
      ['tool', 'Search(pattern: "thank|contributor", glob: "*.py")', 'Found 2 files'],
      ['tool', 'Search(pattern: "**/*release*")', 'Found 6 files'],
      ['tool', 'Read(docs/contributors/generate.py)', 'Read 54 lines'],
      ['tool', 'Read(docs/contributors/fetch.py)', 'Read 282 lines'],
      ['tool', 'Search(pattern: "dependabot|bot\\b", path: "docs/contributors")', 'Found 3 lines'],
      ['tool', 'Read(docs/contributors/snippet.jinja2)', 'Read 15 lines'],
      ['say', 'Yes, maintainers and bots are both left out. Each exclusion is a hardcoded list of GitHub logins.',
        'The code is in <code>docs/contributors/generate.py:26-38</code>. <code>generate_snippets(release)</code> keeps a person only if both conditions hold…'],
    ] },
    on: { ms: 13100, tokens: 56781, brief: 'Artifice briefed Claude: 3 files, 393 tokens', steps: [
      ['tool', 'Read(docs/contributors/generate.py)', 'Read 54 lines', 'The template only loops over a <code>contributors</code> dict, so the filtering must happen in <code>generate.py</code>. I\'ll read that file.'],
      ['tool', 'Search(pattern: "dependabot", path: "docs/contributors")', 'Found 3 lines'],
      ['tool', 'Search(pattern: "committed|reported|github", path: "docs/contributors/fetch.py")', 'Found 32 lines'],
      ['say', 'Yes, both are left out. The filtering happens in <code>docs/contributors/generate.py</code>, not in the template.',
        'It loads the contributor database (<code>people.json</code>) and keeps a person only if both of these hold…'],
    ] },
  };
  const SPEED = 0.42;   // both runs replayed at the same pace: 24.2 s becomes about 10 s
  const duo = { off: $('.duo-col[data-side="off"]'), on: $('.duo-col[data-side="on"]') };
  const fmt = n => Math.round(n).toLocaleString('en-US');
  function count(el, from, to, ms) {   // a counter that eases to its new value
    const t0 = clock();
    const step = () => { const k = Math.min(1, (clock() - t0) / ms); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function resetPane(col) {
    const home = win ? 'C:\\Users\\maya\\httpie' : '/Users/maya/httpie';
    $('.cc-log', col).innerHTML = `<div class="cc-welcome"><div><span class="cc-star">✻</span> Welcome to <b>Claude Code</b>!</div><div class="cc-dim cc-cwd">cwd: ${home}</div></div>`;
    $('.cc-typed', col).textContent = '';
    $('.n-turns', col).textContent = '0'; $('.n-tok', col).textContent = '0';
    $('.done', col).classList.remove('on');
    // the savings keep their text while hidden, so their space is already taken and nothing shifts when they appear
    $$('.d', col).forEach(d => d.classList.remove('on'));
    const dT = $('.d-turns', col), dK = $('.d-tok', col);
    if (dT) dT.textContent = `−${CMP.off.steps.length - CMP.on.steps.length}`;
    if (dK) dK.textContent = `−${Math.round((1 - CMP.on.tokens / CMP.off.tokens) * 100)}%`;
  }
  async function replay(col, run, g) {
    const box = $('.cc-log', col), turns = $('.n-turns', col), tok = $('.n-tok', col);
    const n = run.steps.length, gap = run.ms * SPEED / n;
    const add = (cls, html, before) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; box.insertBefore(d, before || null); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on'))); return d; };
    const spin = add('ln spin', '✻ Thinking…');
    if (run.brief) add('ln res', `&nbsp;⎿&nbsp; <span class="art">${run.brief}</span>`, spin);
    let used = 0;
    for (let k = 0; k < n; k++) {
      await wait(gap, g);
      const [kind, a, b, first] = run.steps[k];
      if (first) add('ln say', `<span class="dot">●</span> ${first}`, spin);
      if (kind === 'tool') {
        const m = a.match(/^(\w+)\((.*)\)$/);
        add('ln tool', `<span class="dot">●</span> <b>${m[1]}</b>(${esc(m[2])})`, spin);
        add('ln res', `&nbsp;⎿&nbsp; ${b}`, spin);
      } else {
        spin.remove();
        add('ln say', `<span class="dot">●</span> ${a}`);
        add('ln more', b);
      }
      turns.textContent = String(k + 1);
      // each turn re-sends the conversation so far, so later turns cost more; the total is the measured one
      const next = run.tokens * ((k + 1) * (k + 2)) / (n * (n + 1));
      count(tok, used, next, Math.min(900, gap * .8)); used = next;
    }
    await wait(500, g);
    $('.done', col).classList.add('on');
  }
  async function ch0(g) {
    chapter(1); front('compare');
    resetPane(duo.off); resetPane(duo.on);
    // the camera starts from rest each time, then pushes in slowly for the whole chapter
    const desk = $('.desk'), pair = $('.duo');
    desk.classList.remove('cam'); pair.classList.remove('focus-1', 'focus-2');
    void desk.offsetWidth;
    requestAnimationFrame(() => { if (g === gen) desk.classList.add('cam'); });
    await wait(900, g);
    // the same question, typed into both at once
    const tOff = $('.cc-typed', duo.off), tOn = $('.cc-typed', duo.on);
    for (let i = 1; i <= CMP.q.length; i++) { tOff.textContent = tOn.textContent = CMP.q.slice(0, i); await wait(22, g); }
    await wait(450, g);
    tOff.textContent = tOn.textContent = '';
    for (const col of [duo.off, duo.on]) show($('.cc-log', col), 'ln you', `&gt; <b>${esc(CMP.q)}</b>`);
    await wait(300, g);
    // focus pull: when Artifice has answered, the other side settles back a little (it keeps working);
    // when both are done it settles further and the result appears
    const withDone = replay(duo.on, CMP.on, g).then(() => { if (g === gen) pair.classList.add('focus-1'); });
    const both = await Promise.allSettled([replay(duo.off, CMP.off, g), withDone]);
    if (both.some(r => r.status === 'rejected')) throw STOP;   // a chapter was clicked: stop both panes quietly
    pair.classList.add('focus-2');
    await wait(500, g);
    // the savings, beside Artifice's own numbers
    $$('.d', duo.on).forEach(d => d.classList.add('on'));
    await wait(8500, g);   // a long hold on the result, so it can be read and understood
  }

  // ---- 4. Always up to date: a file changes, Artifice flags what was learned from it ----
  // Three windows on the desktop, as in real work: the Artifice app on its Memory page, the policy document,
  // and your AI in a terminal. The behaviour shown is the product's own:
  //   · a memory remembers where it came from (the Memory page shows "from travel-policy.docx");
  //   · when that source changes significantly, the memory is flagged; the app shows "<file> changed today"
  //     with See the change / Still true / Remove (wording and layout from the 0.1.8 redesign);
  //   · the brief your AI gets marks the memory "needs review: its source changed", and since Artifice keeps
  //     its index in step with your files, the passage it sends is the current one.
  // No number is claimed here: the change-detection benchmark compared Artifice with small local models only.
  const MEM = {
    q: 'what\'s our hotel limit in Geneva?',
    brief: 'Artifice briefed your AI: the current travel policy, and 1 memory that needs review (its source changed)',
    say: 'Hotels in Geneva are capped at <b>280 CHF a night</b>, breakfast included.',
    more: ['<code>travel-policy.docx</code> changed today. An earlier memory said 260 CHF; it\'s flagged for review in Artifice.'],
  };
  const mem = $('.mem'), mApp = $('.m4-app', mem), mDoc = $('.m4-doc', mem), mTerm = $('.m4-term', mem);
  const mFlag = $('.m4-flag', mem), mNum = $('.m4-num', mem), mDocTitle = $('.m4-doc .t', mem);
  const mLog = $('.cc-log', mTerm), mTyped = $('.cc-typed', mTerm);
  const MENU4 = { app: ['Artifice', 'File Edit View Window Help'], doc: ['TextEdit', 'File Edit Format View Window Help'], term: ['Terminal', 'Shell Edit View Window Help'] };
  function focusWin(which) {   // the window in front, as on a real desktop; the menu bar follows it
    [['app', mApp], ['doc', mDoc], ['term', mTerm]].forEach(([k, el]) => el.classList.toggle('act', k === which));
    if (mbApp) { mbApp.textContent = MENU4[which][0]; mbMenus.innerHTML = MENU4[which][1].split(' ').map(m => `<span>${m}</span>`).join(''); }
  }
  const mAdd = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; mLog.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on'))); return d; };
  function resetMem() {
    mDoc.classList.remove('show'); mTerm.classList.remove('show'); mFlag.classList.remove('on');
    mNum.textContent = '260'; mNum.classList.remove('sel', 'new'); mDocTitle.textContent = 'travel-policy.docx';
    const home = win ? 'C:\\Users\\maya\\acme' : '/Users/maya/acme';
    mLog.innerHTML = `<div class="cc-welcome"><div><span class="cc-star">✻</span> Welcome! Ask anything about this folder.</div><div class="cc-dim">/help for help</div><div class="cc-dim cc-cwd">cwd: ${home}</div></div>`;
    mTyped.textContent = '';
    focusWin('app');
  }
  async function ch4(g) {
    chapter(3); front('memory');
    const desk = $('.desk');
    resetMem();
    void desk.offsetWidth; requestAnimationFrame(() => { if (g === gen) desk.classList.add('cam'); });
    await wait(1600, g);
    // 1. the policy is edited: 260 becomes 280, and it's saved
    mDoc.classList.add('show'); focusWin('doc');
    await wait(1100, g);
    mNum.classList.add('sel');
    await wait(650, g);
    mNum.classList.remove('sel'); mNum.classList.add('new');
    for (const t of ['2', '28', '280']) { mNum.textContent = t; await wait(140, g); }
    mDocTitle.textContent = 'travel-policy.docx — Edited';
    await wait(900, g);
    mDocTitle.textContent = 'travel-policy.docx';   // saved
    await wait(700, g);
    // 2. Artifice notices: the memory learned from that file is flagged
    focusWin('app'); mDoc.classList.remove('show');
    await wait(700, g);
    mFlag.classList.add('on');
    await wait(2200, g);
    // 3. your AI asks, and is told
    mTerm.classList.add('show'); focusWin('term');
    await wait(700, g);
    for (let i = 1; i <= MEM.q.length; i++) { mTyped.textContent = MEM.q.slice(0, i); await wait(26, g); }
    await wait(400, g); mTyped.textContent = '';
    mAdd('ln you', `&gt; <b>${esc(MEM.q)}</b>`);
    mAdd('ln res', `&nbsp;⎿&nbsp; <span class="art">${MEM.brief}</span>`);
    const spin = mAdd('ln spin', '✻ Thinking…');
    await wait(1700, g);
    spin.remove();
    mAdd('ln say', `<span class="dot">●</span> ${MEM.say}`);
    for (const m of MEM.more) { await wait(160, g); mAdd('ln more', m); }
    await wait(5600, g);
  }

  // ---- each chapter's real length: the sum of its own waits ----
  const LEN = [
    () => PLAN.intro + PLAN.dayMs + PLAN.hold + PLAN.end_,
    () => 900 + CMP.q.length * 22 + 450 + 300 + CMP.off.ms * SPEED + 500 + 500 + 8500,
    () => 900 + DOC.q.length * 24 + 400 + 2300 + DOC.on.more.length * 160 + 300 + 2600 + 800 + 1500 + 600
          + DOC.off.length * 1300 + 1300 + 1100 + (DOC.scripts.length - 1) * (1400 + 1900 + 420) + 900 + 1500 + 4400,
    () => 1600 + 1100 + 650 + 3 * 140 + 900 + 700 + 700 + 2200 + 700 + MEM.q.length * 26 + 400 + 1700 + MEM.more.length * 160 + 5600,
  ];
  (function bars() {
    const b = chapters[chIdx] && $('.ch-bar i', chapters[chIdx]);
    if (b) b.style.width = `${Math.min(100, Math.max(0, (clock() - chStart) / chLen * 100))}%`;
    requestAnimationFrame(bars);
  })();

  // ---- pausing: a click on the desktop or the pause button, or off screen / a background tab ----
  const why = { user: false, hover: false, away: false };
  const pauseBtn = $('.story-pause');
  let byHand = false;   // paused by a click (desktop or button) (not by scrolling away): only that shows the icon
  function updatePause() {
    const p = why.user || why.hover || why.away;
    if (p !== isPaused) {
      if (p) pausedAt = performance.now(); else pausedTotal += performance.now() - pausedAt;
      isPaused = p;
      stage.classList.toggle('paused', p);
    }
    const hand = why.user || why.hover;
    if (hand !== byHand) { byHand = hand; if (!why.away) flashPause(hand); }
    if (pauseBtn) {
      pauseBtn.setAttribute('aria-pressed', String(hand));
      pauseBtn.setAttribute('aria-label', hand ? 'Play the demo' : 'Pause the demo');
      pauseBtn.classList.toggle('is-paused', hand);   // shows the real state, whichever was clicked
    }
  }
  const flash = $('.desk-flash');
  function flashPause(p) {   // like a video player: the icon appears, then fades away
    if (!flash) return;
    flash.classList.toggle('is-play', !p);
    flash.classList.remove('show'); void flash.offsetWidth; flash.classList.add('show');
  }
  const deskEl = $('.desk');
  deskEl.addEventListener('click', () => { why.user = !why.user; updatePause(); });   // click or tap the desktop to pause; again to play
  document.addEventListener('visibilitychange', () => { why.away = document.hidden || !visible; updatePause(); });
  if (pauseBtn) pauseBtn.addEventListener('click', () => { why.user = !why.user; updatePause(); });

  // ---- the loop ----
  const CH = [ch3, ch0, ch2, ch4];   // the order on screen: plan, tokens, busywork, up to date
  let visible = false;
  const waitVisible = g => new Promise((res, rej) => { const t = setInterval(() => { if (g !== gen) { clearInterval(t); rej(STOP); } else if (visible && !document.hidden) { clearInterval(t); res(); } }, 250); });
  async function run(from) {
    const g = ++gen;
    let i = from;
    try {
      for (;;) {
        if (!visible || document.hidden) await waitVisible(g);
        await CH[i](g);
        i = (i + 1) % CH.length;
      }
    } catch (e) { if (e !== STOP) throw e; }
  }
  chapters.forEach((c, k) => c.addEventListener('click', () => { why.user = false; updatePause(); run(k); }));   // choosing a chapter means: play it

  // first frame, before it starts
  resetPane(duo.off); resetPane(duo.on); resetPlan(); chapter(0); front('plan'); nav('library');
  main.innerHTML = `<div class="app-page app-view"><div class="app-title">Library</div><div class="app-meta">Reading… 0 of 214 files</div><div class="app-ask-box">${icon('search')}Search or ask about acme</div><div class="app-files"></div></div>`;
  let started = false;
  const start = () => { if (!started) { started = true; run(0); } };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; why.away = !visible || document.hidden; updatePause(); if (visible) start(); }, { threshold: .25 }).observe(stage);
  } else { visible = true; start(); }
})();

// ---- benchmarks: hovering or focusing a row explains it in a sentence (the numbers are on the chart too) ----
(function () {
  const card = document.querySelector('.bm'), tip = document.querySelector('.db-tip');
  if (!card || !tip) return;
  const place = (row, x) => {
    const c = card.getBoundingClientRect(), r = row.getBoundingClientRect();
    tip.textContent = row.dataset.tip; tip.hidden = false;
    const w = tip.offsetWidth, left = Math.max(12, Math.min((x ?? r.left + r.width / 2) - c.left - w / 2, c.width - w - 12));
    tip.style.left = left + 'px'; tip.style.top = (r.top - c.top - tip.offsetHeight - 6) + 'px';
  };
  card.querySelectorAll('.db-row').forEach(row => {
    row.addEventListener('pointermove', e => place(row, e.clientX));
    row.addEventListener('pointerleave', () => { tip.hidden = true; });
    row.addEventListener('focus', () => place(row));
    row.addEventListener('blur', () => { tip.hidden = true; });
  });
})();

// ---- Pro / Business / Students: the section's title is a question finished by three tabs (P-029) ----
// Click or arrow keys pick a plan; each plan has its own address (#pro, #business, #students); the title holds still
// when the plan below changes height. On the way in, the three choices appear one after another, once.
(function () {
  const tabs = document.querySelector('.pro-ch');
  if (!tabs) return;
  const all = [...tabs.querySelectorAll('[role="tab"]')];
  const names = { 'bz-tab-pro': 'pro', 'bz-tab-biz': 'business', 'bz-tab-stu': 'students' };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const choose = (t, user) => {
    const before = tabs.getBoundingClientRect().top;
    all.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    if (user) {
      history.replaceState(null, '', '#' + names[t.id]);
      const moved = tabs.getBoundingClientRect().top - before; if (Math.abs(moved) > 1) scrollBy(0, moved);
    }
  };
  all.forEach((t, i) => {
    t.addEventListener('click', () => choose(t, true));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length];
      choose(n, true); n.focus(); e.preventDefault();
    });
  });
  const fromHash = () => { const want = location.hash.slice(1).toLowerCase(); return all.find(t => names[t.id] === want); };
  const asked = fromHash();
  if (asked) { choose(asked); requestAnimationFrame(() => document.getElementById('pro-q')?.scrollIntoView({ block: 'start' })); }
  addEventListener('hashchange', () => { const t = fromHash(); if (t) choose(t); });

  // the reveal: only if the title is still below the fold when the page is ready, and only once
  if (!calm.matches && 'IntersectionObserver' in window && tabs.getBoundingClientRect().top > innerHeight * .9) {
    tabs.classList.add('wait');
    new IntersectionObserver((es, io) => {
      if (!es[es.length - 1].isIntersecting) return;
      tabs.classList.replace('wait', 'in'); io.disconnect();
    }, { rootMargin: '0px 0px -12% 0px' }).observe(tabs);
  }

})();

// ---- recurring work: the analog dial. The needle only falls, then rests on Low; the light running down the empty track loops ----
(function () {
  const dial = document.querySelector('.rwg');
  if (!dial) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const needle = dial.querySelector('.rwg-needle'), search = dial.querySelector('.rwg-search');
  const glows = [...dial.querySelectorAll('.rwg-glow')], lights = [...dial.querySelectorAll('radialGradient')];
  const cuts = [...dial.querySelectorAll('.rwg-cut')], lead = dial.querySelector('.rwg-lead'), by = dial.querySelector('.rwg-by');
  let wordX = 0, widths = null;
  // centre the line on its average word, pulled left only as far as the longest needs; its start never moves
  function layout() {
    const start = lead.getBBox().width; // the drawn width: getComputedTextLength() leaves out the dx gap
    if (!start) return;                 // inside a hidden tab: nothing to measure yet
    const all = cuts.map(c => c.getComputedTextLength());
    const rest = start + 5 + by.getComputedTextLength(), room = 320 - rest - Math.max(...all);
    const centred = (320 - rest - all.reduce((a, b) => a + b) / all.length) / 2;
    const x = Math.min(centred, Math.max(room / 2, room - 3)); // 3 units of air on the right
    lead.setAttribute('x', x);
    wordX = x + start + 5;
    cuts.forEach(c => c.setAttribute('x', wordX));
    widths = all;
  }
  document.fonts?.ready.then(() => { widths = null; });
  const CX = 160, CY = 148, R = 122;
  const LOW = .34, HIGH = .86;        // needle positions, 0 = Low, 1 = High (illustrative, not measured)
  const SETTLE = 9, SPEED = .8;       // seconds until it is fully at rest (it looks settled by about 6), and how briskly it falls
  const PASS = 5;                     // seconds for one light to run down the track; the two are half a pass apart
  const WORD = PASS / 2, SWAP = .7;   // a new cut with each light: seconds it has, and for the one before to drift out as it drifts in
  const xy = v => [CX - R * Math.cos(Math.PI * v), CY - R * Math.sin(Math.PI * v)];
  // a damped needle: soft start, long soft landing, no overshoot, so it can never move back up
  const damped = t => 1 - (1 + SPEED * t) * Math.exp(-SPEED * t);
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => v * v * (3 - 2 * v);
  const fallen = t => t >= SETTLE ? 1 : damped(t) / damped(SETTLE);

  function draw(t, still) {
    const f = still ? 1 : fallen(t), v = HIGH - (HIGH - LOW) * f;
    needle.setAttribute('transform', `rotate(${180 * v} ${CX} ${CY})`);
    search.setAttribute('d', v - LOW < .0005 ? '' : `M${xy(LOW).join(' ')} A${R} ${R} 0 0 1 ${xy(v).join(' ')}`);
    glows.forEach((glow, i) => {
      const p = (t / PASS + i / 2) % 1, [x, y] = xy(1 - (1 - LOW) * p);
      lights[i].setAttribute('cx', x);
      lights[i].setAttribute('cy', y);
      // each light is dark at both ends of its pass and the pair always adds up to the same, so the loop has no seam
      glow.style.opacity = still ? 0 : f * f * Math.sin(Math.PI * p) ** 2;
    });
    // the cuts drift up and through, like the light: one leaves as the next arrives, and the last hands over to the first
    if (!still && !widths) layout();
    dial.classList.toggle('live', !still && !!widths);
    const step = Math.floor(t / WORD), into = t - step * WORD;
    if (widths) {
      const to = widths[step % cuts.length], from = step ? widths[(step - 1) % cuts.length] : to;
      // a longer word gets its room before it fades in; a shorter one closes up after the last has gone
      const p = to > from ? clamp(into / (SWAP * .5)) : clamp((into - SWAP * .4) / (SWAP * .6));
      by.setAttribute('x', wordX + from + (to - from) * ease(p));
    }
    cuts.forEach((cut, i) => {
      let shown = 0, shift = 0;
      if (!still && i === step % cuts.length) {
        const p = step ? ease(clamp((into - SWAP * .4) / (SWAP * .6))) : 1;
        shown = p; shift = 4 * (1 - p);
      } else if (!still && step && i === (step - 1) % cuts.length && into < SWAP * .6) {
        const p = ease(clamp(into / (SWAP * .6)));
        shown = 1 - p; shift = -4 * p;
      }
      cut.style.opacity = shown;
      cut.setAttribute('transform', `translate(0 ${shift})`);
    });
  }

  let time = 0, last = null, inView = false, started = false, paused = false, frame = 0;
  function tick(now) {
    if (last !== null) time += Math.min(.1, (now - last) / 1000);
    last = now;
    draw(time);
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    last = null;
    if (calm.matches) draw(0, true);      // resting on Low, no light
    else if (inView && started && !paused) frame = requestAnimationFrame(tick);
  }
  dial.parentElement.addEventListener('click', () => { paused = !paused; update(); });
  calm.addEventListener?.('change', update);
  if (!('IntersectionObserver' in window)) return;   // the low position, as written in the page
  if (!calm.matches) draw(0);
  // the fall starts once most of the dial is showing; it is wound back only while none of it can be seen
  new IntersectionObserver(es => {
    const e = es[es.length - 1];
    inView = e.isIntersecting;
    if (!inView && started) {
      started = paused = false;
      time = 0;
      if (!calm.matches) draw(0);
    } else if (e.intersectionRatio >= .6) started = true;
    update();
  }, { threshold: [0, .6] }).observe(dial.parentElement);
})();

// Business, "Run it from one place": the admin's switches and six computers. The settings that are on step round the
// computers, fading in place (nothing slides). Switch one off and it leaves every computer; switch it on and every
// computer shows it before the loop carries on. Without motion all show one setting, as written in the page.
(() => {
  const vis = document.querySelector('#bz-biz .opl-vis');
  if (!vis) return;
  const ring = [0, 1, 2, 5, 4, 3];          // clockwise through the grid
  const N = 6, EVERY = 3200, HOLD = 2600;   // ms between changes, and while a setting just switched on shows everywhere
  const all = vis.querySelector('.opl-all'), list = [...vis.querySelectorAll('.opl-rule')];
  const pcs = vis.querySelectorAll('.opl-scr'), screens = ring.map(k => [...pcs[k].children]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const mod = v => ((v % N) + N) % N;
  let step = 0, pushed = -1, seen = false, timer = 0;

  const switchedOn = () => list.flatMap((r, i) => r.getAttribute('aria-checked') === 'true' ? [i] : []);
  function draw() {
    const on = switchedOn();
    let lit = on.length ? on[Math.floor(step / N) % on.length] : -1;   // one setting stays lit for a whole lap
    if (pushed >= 0) lit = pushed;
    else if (calm.matches && on.length) lit = on[0];
    const everywhere = pushed >= 0 || calm.matches || !on.length;
    list.forEach((r, i) => r.classList.toggle('lit', i === lit));
    screens.forEach((icons, at) => {
      const show = everywhere ? lit : on[mod(at - step) % on.length];  // with none on, the screens are empty
      icons.forEach((el, i) => {
        // only the arriving icon takes a colour, so the one leaving fades out in the colour it had
        if (i === show) el.classList.toggle('lit', i === lit);
        el.style.opacity = i === show ? 1 : 0;
      });
    });
  }
  function next() {
    clearTimeout(timer);
    if (!seen) return;
    if (pushed < 0 && (calm.matches || !switchedOn().length)) return;
    timer = setTimeout(() => {
      all.classList.remove('quick');
      if (pushed >= 0) pushed = -1; else step++;
      draw();
      next();
    }, pushed >= 0 ? HOLD : EVERY);
  }
  list.forEach((row, i) => {
    row.disabled = false;                   // without script the switches stay as drawn
    row.addEventListener('click', () => {
      const on = row.getAttribute('aria-checked') !== 'true';
      row.setAttribute('aria-checked', String(on));
      pushed = on ? i : -1;
      all.classList.add('quick');
      draw();
      next();
    });
  });
  draw();
  calm.addEventListener?.('change', () => { draw(); next(); });
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; next(); }).observe(vis);
})();

// Students bento (P-028C): answers you can verify, room for every idea, the plan. The markup is complete as written
// (the first answer, the bloom, all sixteen questions); this only adds the motion, the clicks and the reveal.
(() => {
  const panel = document.querySelector('#bz-stu');
  const makeVis = panel?.querySelector('.stm-vis'), ansVis = panel?.querySelector('.sta-vis'), planVis = panel?.querySelector('.stq-vis');
  if (!makeVis || !ansVis || !planVis || !('IntersectionObserver' in window)) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (v, s) => [...v.querySelectorAll(s)];
  const pick = (els, i) => els.forEach((e, k) => e.classList.toggle('on', k === i));
  const press = (btns, i) => { pick(btns, i); btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); };

  // the answers: History, Literature, Biology, each with the same sentence lit on its page; a click picks one
  {
    const tabs = $(ansVis, '.sta-tab'), says = $(ansVis, '.sta-says > div'), pages = $(ansVis, '.sta-page');
    let at = 0, seen = false, timer = 0;
    const show = i => { at = i; press(tabs, i); pick(says, i); pick(pages, i); };
    const next = () => { clearTimeout(timer); if (seen && !calm.matches) timer = setTimeout(() => { show((at + 1) % tabs.length); next(); }, 6000); };
    tabs.forEach((b, i) => b.addEventListener('click', () => { show(i); next(); }));
    calm.addEventListener?.('change', next);
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; next(); }, { threshold: .25 }).observe(ansVis);
  }

  // room for every idea: one set of 48 strokes. Each form is abstract, and every stroke has a place in every form
  const N = 48, TAU = Math.PI * 2, cos = Math.cos, sin = Math.sin;
  const at = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)];
  const forms = [
    // Imagine: a bloom opening out of one point
    ['Imagine', (i, t) => {
      const a = i / N * TAU + t * .07, r = 116 + 9 * sin(i / N * TAU * 6 + t * .5);
      return [...at(180, 130, 13, a), ...at(180, 130, 52, a + .85), ...at(180, 130, 92, a - .38), ...at(180, 130, r, a + .12)];
    }],
    // Write: pages opening from a spine
    ['Write', (i, t) => {
      const half = N / 2, side = i < half ? -1 : 1, v = (i < half ? i : N - 1 - i) / (half - 1), y = 72 + v * 134, lift = 30 + 5 * sin(t * .8 + v * 3);
      return [180 + side * 3, y, 180 + side * 42, y - lift, 180 + side * 106, y - lift - 4, 180 + side * 158, y - 12];
    }],
    // Compose: a phrase rising and falling
    ['Compose', (i, t) => {
      const u = i / (N - 1), x = 16 + u * 328, mid = 130 + 20 * sin(u * TAU - t * .6), h = 9 + 98 * sin(Math.PI * u) * (.56 + .44 * sin(u * TAU * 2.5 - t * .9)), lean = 9 * sin(u * TAU - t * .4);
      return [x, mid - h, x + lean, mid - h / 3, x - lean, mid + h / 3, x, mid + h];
    }],
    // Design: a dome, drawn rib by rib
    ['Design', (i, t) => {
      const a = i / N * TAU + t * .1, c = cos(a), s = sin(a);
      return [180 + 140 * c, 204 + 30 * s, 180 + 144 * c, 120 + 24 * s, 180 + 80 * c, 34 + 10 * s, 180 + 7 * c, 30 + 2 * s];
    }],
    // Discover: threads turning through one another
    ['Discover', (i, t) => {
      const a = i / N * TAU + t * .12, b = a + 2.25, x0 = 180 + 124 * cos(a), y0 = 38 + 27 * sin(a), x1 = 180 + 124 * cos(b), y1 = 218 + 27 * sin(b);
      return [x0, y0, x0 + (x1 - x0) / 3, y0 + (y1 - y0) / 3, x0 + (x1 - x0) * 2 / 3, y0 + (y1 - y0) * 2 / 3, x1, y1];
    }],
  ];
  const d = p => { const n = p.map(v => v.toFixed(1)); return `M${n[0]} ${n[1]}C${n[2]} ${n[3]} ${n[4]} ${n[5]} ${n[6]} ${n[7]}`; };
  // making: a slow change from form to form, and each form keeps breathing while it holds
  {
    const HOLD = 3.6, MORPH = 2.2;
    const paths = $(makeVis, '.stm-art path'), words = $(makeVis, '.stm-word'), ease = v => v * v * v * (v * (v * 6 - 15) + 10);
    let t = 0, since = 0, from = null, to = 0, last = null, seen = false, raf = 0, lit = 0, now = [];
    const render = () => {
      const p = from ? Math.min(1, since / MORPH) : 1;
      now = paths.map((el, i) => {
        // the strokes set off a little after one another, so a form unfolds instead of sliding over
        const q = ease(Math.max(0, Math.min(1, p * 1.3 - i / N * .3))), b = forms[to][1](i, t);
        const pts = from && p < 1 ? b.map((v, k) => from[i][k] + (v - from[i][k]) * q) : b;
        el.setAttribute('d', d(pts));
        return pts;
      });
      if (lit !== to) { lit = to; press(words, to); }
    };
    const go = i => { from = now.length ? now : null; to = i; since = 0; };
    const tick = ms => {
      if (last !== null) { const dt = Math.min(.1, (ms - last) / 1000); t += dt; since += dt; }
      last = ms;
      if (since > MORPH + HOLD) go((to + 1) % forms.length);
      render();
      raf = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(raf); last = null;
      if (calm.matches) { from = null; render(); } else if (seen) raf = requestAnimationFrame(tick);
    };
    words.forEach((b, i) => b.addEventListener('click', () => { if (i === to) return; go(i); if (calm.matches) { from = null; } render(); press(words, i); lit = i; }));
    render();
    calm.addEventListener('change', update);
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; update(); }, { threshold: .25 }).observe(makeVis);
    // a frame for testing: form i, part way (p) from the one before it
    makeVis.seek = (i, p = 1, at = 2) => {
      cancelAnimationFrame(raf); seen = false; t = at; to = i;
      from = paths.map((el, k) => forms[(i + forms.length - 1) % forms.length][1](k, at)); since = p * MORPH; render();
    };
  }
  // the sixteen more wait out of sight, and arrive one by one once the tile is in view (all there without motion)
  const stq = planVis.firstElementChild;
  if (!calm.matches && 'IntersectionObserver' in window) {
    stq.classList.add('wait');
    new IntersectionObserver((es, io) => {
      if (!es[es.length - 1].isIntersecting) return;
      stq.classList.replace('wait', 'run'); io.disconnect();
    }, { threshold: .6 }).observe(planVis);
  }
  calm.addEventListener('change', () => { if (calm.matches) stq.classList.remove('wait'); });

})();

// ---- Business, "One library for every team" (P-040): one team's AI at a time, slowly ----
// 1 Support's answer is flagged and corrected from the refund policy; 2 Business relations' answer updates when
// Engineering ships; 3 every AI draws on one source of truth. The page holds scene one finished; this plays the rest.
(function () {
  const vis = document.querySelector('#bz-biz .an4-vis');
  if (!vis) return;
  const els = [...vis.querySelectorAll('.an4-row')], dots = [...vis.querySelectorAll('.an4-dots i')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const EACH = 9, CYCLE = EACH * els.length;
  // each scene: the answer, then its note (2s), then the correction or update (4.5s), held; then the next
  const draw = u => {
    const i = Math.floor(u / EACH) % els.length, k = u - Math.floor(u / EACH) * EACH, live = k < EACH - .7;
    els.forEach((r, n) => {
      const me = n === i && live;
      r.classList.toggle('on', me);
      if (r.classList.contains('many')) { r.classList.toggle('s1', me && k > 2); return; }
      r.classList.toggle('s1', me && k > 2 && k <= 4.5); r.classList.toggle('s2', me && k > 4.5);
    });
    dots.forEach((d, n) => d.classList.toggle('on', n === i));
  };
  let t = 0, last = null, seen = false, raf = 0;
  const tick = ms => { if (last !== null) t += Math.min(.1, (ms - last) / 1000); last = ms; draw(t % CYCLE); raf = requestAnimationFrame(tick); };
  const update = () => { cancelAnimationFrame(raf); last = null; if (calm.matches) draw(6); else if (seen) raf = requestAnimationFrame(tick); };
  calm.addEventListener?.('change', update);
  if (calm.matches || !('IntersectionObserver' in window)) { draw(6); return; }
  draw(0);
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; update(); }, { threshold: .25 }).observe(vis);
})();

// ---- The Pro bento (P-043, 2026-11-27): the receipt prints, the memory check, the answer race, and your project as a globe ----
(function () {
  const P = document.getElementById('bz-pro'); if (!P) return;
  const V = sel => P.querySelector(sel);
  const rc = (V('.prc-vis') || {}).firstElementChild;

  const mn = (V('.pmn-vis') || {}).firstElementChild;

  const wt = (V('.prace-vis') || {}).firstElementChild;

  const KIND = 'kbG-k';
  const st = (V('.kb-vis') || {}).firstElementChild;

  // the globe: a dotted sphere; your project's topics are regions on it, joined by their nearest neighbours
  if (st) (function () {
    const field = st.querySelector('.kbG-field'), cv = st.querySelector('.kbG-c'), lab = st.querySelector('.kbG-labels');
    const ctx = cv.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rnd = 7; const R = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
    const sph = (lat, lon) => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
    // the sphere itself: evenly spread faint dots (Fibonacci sphere)
    const base = []; const NB = 1500, ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < NB; i++) { const y = 1 - (i / (NB - 1)) * 2, r = Math.sqrt(1 - y * y), t = ga * i; base.push([Math.cos(t) * r, y, Math.sin(t) * r]); }
    // regions: [name, lat, lon, points, used]
    // it turns once every three chat rounds (37.8 s); each round's two regions sit together, placed to face you while that round's answer is up (8.8 s in)
    const SPIN = 2 * Math.PI / 37.8, FACE = SPIN * 8.8, lonOf = i => -(FACE + i * 2 * Math.PI / 3);
    const regs = [['Notes', .34, lonOf(0) - .34, 19], ['Tasks', -.22, lonOf(0) + .3, 15],
                  ['Clients', .38, lonOf(1) - .32, 21], ['Deadlines', -.18, lonOf(1) + .34, 14],
                  ['Decisions', .3, lonOf(2) - .33, 17], ['Invoices', -.26, lonOf(2) + .3, 12]];
    const pts = [], edges = [];
    regs.forEach((g, gi) => {
      const first = pts.length;
      pts.push({ p: sph(g[1], g[2]), g: gi, hub: 1, d: 0 });
      for (let k = 1; k < g[3]; k++) { const a = R() * 6.283, r = .05 + Math.pow(R(), .85) * .24; pts.push({ p: sph(g[1] + Math.sin(a) * r, g[2] + Math.cos(a) * r / Math.cos(g[1])), g: gi, hub: 0, d: .15 + R() * .85 }); }
      for (let i = first; i < pts.length; i++) {
        const near = [];
        for (let j = first; j < pts.length; j++) if (j !== i) { const a = pts[i].p, b = pts[j].p; near.push([(a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2, j]); }
        near.sort((x, y) => x[0] - y[0]); near.slice(0, 2).forEach(([, j]) => i < j && edges.push([i, j]));
        if (!pts[i].hub && R() < .3) edges.push([first, i]);
      }
    });
    const hubs = regs.map((_, gi) => pts.findIndex(p => p.g === gi && p.hub));
    [[0, 1], [2, 3], [4, 5], [1, 2], [3, 4], [5, 0]].forEach(([a, b]) => edges.push([hubs[a], hubs[b], 1]));
    const ang = (u, v) => Math.acos(Math.max(-1, Math.min(1, u[0]*v[0] + u[1]*v[1] + u[2]*v[2])));
    const cen = regs.map(g => sph(g[1], g[2]));
    const land = base.map(v => { let best = -1, bd = 9; cen.forEach((c, gi) => { const d = ang(v, c); if (d < bd) { bd = d; best = gi; } });
      const c = cen[best], th = Math.atan2(v[1] - c[1], v[0] - c[0] + v[2] - c[2]);
      const edge = .34 * (1 + .22 * Math.sin(3 * th + best * 1.7) + .14 * Math.sin(5 * th + best));
      return bd < edge ? best : -1; });
    const labels = regs.map(g => { const s = document.createElement('span'); s.className = 'kbG-lb'; s.innerHTML = g[0] + '<em> · ' + g[3] + '</em>'; lab.appendChild(s); return s; });
    let W = 0, H = 0, dpr = 1, col = {};
    const size = () => { const r = field.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      const cs = getComputedStyle(st); col = { dot: cs.getPropertyValue('--ink-3').trim() || '#999', pt: cs.getPropertyValue('--ink-2').trim() || '#555', hub: cs.getPropertyValue('--ink').trim() || '#222', use: cs.getPropertyValue('--ready').trim() || '#2e7d4f' }; };
    size(); addEventListener('resize', size);
    let build = 0, built = 0, usem = 0, t0 = performance.now(), seenNow = false, raf = 0;
    const has = c => st.classList.contains(c);
    const U = gi => (st.dataset.use || 'Notes,Tasks').split(',').includes(regs[gi][0]);   // regions the current chat draws on
    const frame = now => {
      const t = (now - t0) / 1000;
      // state from the card's story classes
      if (!has('k0')) built = 1;   // builds once, then stays
      const tb = built, tu = (has('k3') || has('done')) ? 1 : 0;
      build += (tb - build) * .025; usem += (tu - usem) * .06;
      const yaw = reduce ? FACE : SPIN * (st._t0 ? (now - st._t0) / 1000 : 0), tilt = -.12;   // turns steadily on its axis
      const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), stt = Math.sin(tilt);
      const rad = Math.min(W * .44, H * .47), ox = W / 2, oy = H / 2;
      const P = v => { const x = v[0] * cy + v[2] * sy, z0 = -v[0] * sy + v[2] * cy, y = v[1] * ct - z0 * stt, z = v[1] * stt + z0 * ct; return [ox + x * rad, oy - y * rad, z]; };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      // the sphere's outline and dots
      ctx.fillStyle = col.dot;
      base.forEach((v, k) => { const [x, y, z] = P(v); if (z < 0) return; const g = land[k];
        if (g < 0) { ctx.fillStyle = col.dot; ctx.globalAlpha = (.1 + z * .22) * Math.min(1, build * 1.6); ctx.beginPath(); ctx.arc(x, y, .9, 0, 6.283); ctx.fill(); return; }
        const used = U(g); ctx.fillStyle = used && usem > .02 ? mix(col.pt, col.use, usem) : col.pt;
        ctx.globalAlpha = (.3 + z * .55) * Math.min(1, build * 1.4) * (used ? 1 : 1 - usem * .5); ctx.beginPath(); ctx.arc(x, y, 1.5, 0, 6.283); ctx.fill(); });
      // regions
      const pr = pts.map(p => P(p.p));
      const regionA = gi => { const used = U(gi); return used ? 1 : 1 - usem * .62; };
      ctx.lineWidth = 1;
      for (const [i, j, x] of edges) {
        const a = pr[i], b = pr[j]; if (a[2] < -.05 || b[2] < -.05) continue;
        const gi = pts[i].g, u = U(gi) && U(pts[j].g);
        ctx.globalAlpha = Math.max(0, Math.min(1, (build - .55) / .45)) * (x ? .22 : .38) * Math.min(1, (a[2] + b[2]) * .9 + .2) * (u ? 1 : regionA(gi));
        ctx.strokeStyle = u && usem > .5 ? col.use : col.pt; if (x) ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
      }
      pts.forEach((p, i) => {
        const [x, y, z] = pr[i]; if (z < -.05) return;
        const grow = Math.max(0, Math.min(1, (build - p.d * .6) / .4)), u = U(p.g);
        const r = (p.hub ? 4.2 : 2.1 + (i % 3) * .5) * grow * (u ? 1 + usem * (p.hub ? .25 : .1) : 1);
        if (r <= 0) return;
        ctx.globalAlpha = (.35 + z * .65) * regionA(p.g);
        ctx.fillStyle = u ? (usem > .02 ? mix(col.hub, col.use, usem) : (p.hub ? col.hub : col.pt)) : (p.hub ? col.hub : col.pt);
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
        if (p.hub) { ctx.globalAlpha *= .25; ctx.beginPath(); ctx.arc(x, y, r + 3.5, 0, 6.283); ctx.fill(); }
      });
      // labels follow their region while it faces you
      regs.forEach((g, gi) => { const [x, y, z] = pr[hubs[gi]]; const s = labels[gi];
        s.style.transform = `translate(${x.toFixed(1)}px, ${(y - 16).toFixed(1)}px) translate(-50%, -100%)`;
        s.style.opacity = (Math.max(0, Math.min(1, (z - .1) / .3)) * Math.max(0, Math.min(1, (build - .7) / .3)) * (U(gi) ? 1 : 1 - usem * .5)).toFixed(2);
        s.classList.toggle('use', U(gi) && usem > .5); });
      ctx.globalAlpha = 1;
      if (seenNow && !reduce) raf = requestAnimationFrame(frame);
    };
    function mix(a, b, k) { const h = c => c.startsWith('#') ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : (c.match(/\d+/g) || [0, 0, 0]).slice(0, 3).map(Number);
      const A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; }
    if (reduce || !('IntersectionObserver' in window)) { build = 1; usem = 1; requestAnimationFrame(frame); return; }
    new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting; if (v && !seenNow) { seenNow = true; raf = requestAnimationFrame(frame); } else if (!v) { seenNow = false; cancelAnimationFrame(raf); } }).observe(field);
    requestAnimationFrame(frame);
  })();

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = (el, fn, t = .45) => { if (!el) return; if (calm || !('IntersectionObserver' in window)) { el.classList.add('run', 'calm'); return; }
    el.classList.add('arm'); new IntersectionObserver((es, io) => { if (es[es.length - 1].isIntersecting) { fn(); io.disconnect(); } }, { threshold: t }).observe(el); };
  seen(wt, () => wt.classList.add('run'));
  if (st && !calm && 'IntersectionObserver' in window) {
    // Artifice builds it; you ask; your AI draws on exactly what it needs; hold; again
    let timers = [], on = false, live = false;
    const later = (f, t) => timers.push(setTimeout(f, t));
    const ph = (...c) => { st.className = 'kb ' + KIND + ' ' + c.join(' '); };
    const SCENES = [
      ['Where did we leave off?', 'You finished the export fix for <b>Halden &amp; Co.</b> Next up: the search review, due <b>March 10</b>.', 'Notes', 'Tasks'],
      ['Draft the client update.', 'Here\'s the update for <b>Halden &amp; Co.</b>: the export work is done, and the deadline moves to <b>March 10</b>.', 'Clients', 'Deadlines'],
      ['What did we decide about invoices?', 'Invoices go out on the <b>1st</b>, in <b>euros</b> for EU clients. You decided that last month.', 'Decisions', 'Invoices']];
    let scene = 0;
    const you = st.querySelector('.kb-you'), ans = st.querySelector('.kb-ans'), s1 = st.querySelector('.kb-src .s1'), s2 = st.querySelector('.kb-src .s2');
    const show = i => { const c = SCENES[i]; you.textContent = c[0]; ans.innerHTML = c[1]; s1.textContent = c[2]; s2.textContent = c[3]; st.dataset.use = c[2] + ',' + c[3]; };
    const ROUND = 12600;   // rounds are pinned to the clock, so the turning globe and the chat stay in step
    const run = () => {
      timers.forEach(clearTimeout); timers = []; live = true;
      const T = performance.now(); if (!st._t0) st._t0 = T;
      const k = Math.round((T - st._t0) / ROUND); scene = k % SCENES.length;
      ph('k0'); show(scene);
      later(() => ph('k1'), 300);                  // built, piece by piece
      later(() => ph('k1', 'k2'), 3000);                    // a new chat: your message
      later(() => ph('k1', 'k2', 'kt'), 4100);              // a beat later, your AI starts typing
      later(() => ph('k1', 'k2', 'kt', 'k3'), 4700);        // as it types, it draws on what it needs
      later(() => ph('k1', 'k2', 'k3', 'k4'), 6500);        // the answer replaces the dots
      later(() => ph('k1', 'k2', 'k3', 'k4', 'k5'), 7300);  // then where it came from
      later(() => ph('k1', 'k2', 'k3', 'k4', 'k5', 'out'), 11900);
      later(() => (on ? run() : (live = false)), st._t0 + (k + 1) * ROUND - performance.now());
    };
    ph('k0');
    new IntersectionObserver(es => { on = es[es.length - 1].isIntersecting;
      if (on && !live) { if (!st._t0) return run(); live = true; const wait = st._t0 + Math.ceil((performance.now() - st._t0) / ROUND) * ROUND - performance.now(); timers.push(setTimeout(run, wait)); } }, { threshold: .4 }).observe(st);
  }
  if (rc) {
    // print one line after another, hold, clear, next stage; slow and calm
    const lines = [...rc.querySelectorAll('.prc-p')];
    let st = 0, timers = [], on = false, live = false;
    const later = (f, t) => timers.push(setTimeout(f, t));
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const print = () => {
      stop(); live = true;
      rc.classList.remove('st0', 'st1', 'st2'); rc.classList.add('st' + st);
      lines.forEach((l, i) => later(() => l.classList.add('prc-on'), 300 + i * 750));
      const end = 300 + lines.length * 750 + 5200;
      later(() => rc.classList.add('clear'), end);                                   // fade the printout
      later(() => lines.forEach(l => l.classList.remove('prc-on')), end + 800);     // re-hide it while invisible
      later(() => { rc.classList.remove('clear'); st = (st + 1) % 3; on ? print() : (live = false); }, end + 1600);
    };
    if (!calm && 'IntersectionObserver' in window) {
      rc.classList.add('arm'); rc.classList.remove('st0');
      new IntersectionObserver(es => { on = es[es.length - 1].isIntersecting; if (on && !live) print(); }, { threshold: .45 }).observe(rc);
    }
  }
  if (mn) {
    // all current; a file is edited; the memory that came from it is flagged; hold; again
    if (!calm && 'IntersectionObserver' in window) {
      let timers = [], on = false, live = false;
      const later = (f, t) => timers.push(setTimeout(f, t));
      const st = (...c) => { mn.className = 'pmc ' + c.join(' '); };
      const run = () => {
        timers.forEach(clearTimeout); timers = []; live = true;
        st('calm0');
        later(() => st('edit'), 2200);          // the cause: notes.md was edited
        later(() => st('edit', 'flag'), 3600);  // the effect: its memory is flagged
        later(() => st('flag', 'told'), 6000);  // header: 1 to check
        later(() => st('calm0'), 10500);
        later(() => (on ? run() : (live = false)), 11300);
      };
      st('calm0');
      new IntersectionObserver(es => { on = es[es.length - 1].isIntersecting; if (on && !live) run(); }, { threshold: .4 }).observe(mn);
    }
  }
})();

// ---- AI tools (P-048, 2026-11-27): fades in once, then both rings orbit Artifice slowly (inner every 2 min, outer every 3.5 min) ----
(function () {
  const sec = document.getElementById('ai-tools'); if (!sec || !sec.querySelector('.r8w')) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = (el, fn, t = .35) => { if (calm || !('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver((es, io) => { if (es[es.length - 1].isIntersecting) { io.disconnect(); fn(false); } }, { threshold: t }).observe(el); };
  const box = sec.querySelector('.r8w');
  // hidden from the start (when it will animate), so the first view is only ever a fade in
  if (!calm && 'IntersectionObserver' in window) box.classList.add('arm'); else box.classList.add('done');
  seen(box.querySelector('[data-run]'), still => { if (still) return; requestAnimationFrame(() => box.classList.add('run')); }, .3);
  // the orbit: both rings turn slowly the same way, the inner one a little faster; icons stay upright
  if (!calm) (function () {
    const r8 = box.querySelector('.r8'), ts = [...r8.querySelectorAll('.r8-t')];
    const inner = ts.filter(n => n.classList.contains('in')), outer = ts.filter(n => n.classList.contains('out'));
    const ringA = r8.querySelector('.r8-ring.a'), ringB = r8.querySelector('.r8-ring.b');
    const BASE = { in: 238, out: 342 }, R = { in: 23, out: 40 }, PERIOD = { in: 120, out: 210 };   // seconds per turn
    let raf = 0, t0 = 0, spent = 0, on = false;
    // moved with a GPU translate from the centre, not left/top, so they glide between pixels instead of stepping
    let W = r8.offsetWidth; new ResizeObserver(() => { W = r8.offsetWidth; }).observe(r8);
    ts.forEach(n => { n.style.left = '50%'; n.style.top = '50%'; n.style.willChange = 'translate'; });
    const place = (list, base, r, step) => list.forEach((n, k) => { const a = (base + step * k) * Math.PI / 180, d = W * r / 100; n.style.translate = (d * Math.cos(a)).toFixed(2) + 'px ' + (d * Math.sin(a)).toFixed(2) + 'px'; });
    const frame = now => { const s = (spent + now - t0) / 1000;
      const ai = BASE.in + 360 * s / PERIOD.in, ao = BASE.out + 360 * s / PERIOD.out;
      place(inner, ai, R.in, 360 / inner.length); place(outer, ao, R.out, 360 / outer.length);
      ringA.style.transform = `translate(-50%, -50%) rotate(${(ai - BASE.in).toFixed(3)}deg)`; ringB.style.transform = `translate(-50%, -50%) rotate(${(ao - BASE.out).toFixed(3)}deg)`;
      if (on) raf = requestAnimationFrame(frame); };
    { const n0 = performance.now(); t0 = n0; frame(n0); }   // in orbit position from the first paint, so nothing jumps when it starts
    new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting;
      if (v && !on) { on = true; t0 = performance.now(); raf = requestAnimationFrame(frame); }
      else if (!v && on) { on = false; cancelAnimationFrame(raf); spent += performance.now() - t0; } }).observe(r8);
  })();
})();

// Hero headline: "Make ___ go further." The first name, "your AI", is what loads (and all a screen reader,
// a page without JavaScript or reduced motion ever shows); then the tools take turns, one each, round and round.
// Best practice for moving text (WCAG 2.2.2): it pauses while the pointer is on it, when tapped (tap again
// to go on), while the headline is off screen and while the tab is hidden.
// Each name's width is measured once into an array and measured again only when the headline's size
// changes (fonts loading, a breakpoint), so a turn reads no layout: it swaps two classes and sets one width.
(function () {
  const rot = document.querySelector('[data-rot]');
  if (!rot || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const words = [...rot.children], HOLD = 2200;
  let cur = 0, widths = [], timer = 0;
  const why = { hover: false, tapped: false, away: false, hidden: document.hidden };

  const measure = () => {
    rot.style.setProperty('--w', 'auto');     // let every name show at its natural width, in one cell
    widths = words.map(w => w.getBoundingClientRect().width);
    rot.style.setProperty('--w', widths[cur] + 'px');
  };
  const show = next => {
    const was = words[cur];
    was.classList.replace('on', 'out');
    setTimeout(() => was.classList.remove('out'), 600);
    words[next].classList.remove('out'); words[next].classList.add('on');
    rot.style.setProperty('--w', widths[next] + 'px');
    cur = next;
  };
  // the tools are words[1..]: after the last, back to the first tool ("your AI" doesn't come round again)
  const step = () => { show(cur % (words.length - 1) + 1); schedule(); };
  const paused = () => why.hover || why.tapped || why.away || why.hidden;
  function schedule() { clearTimeout(timer); if (!paused()) timer = setTimeout(step, HOLD); }
  const update = k => v => { why[k] = v; schedule(); };

  rot.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') update('hover')(true); });
  rot.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') update('hover')(false); });
  rot.addEventListener('click', () => update('tapped')(!why.tapped));
  document.addEventListener('visibilitychange', () => update('hidden')(document.hidden));
  new IntersectionObserver(([e]) => update('away')(!e.isIntersecting)).observe(rot);

  // measure once the real font is in, and again whenever the headline changes size
  const h1 = rot.closest('h1');
  let lastFont = '';
  new ResizeObserver(() => {
    const f = getComputedStyle(h1).fontSize;
    if (f !== lastFont) { lastFont = f; measure(); }
  }).observe(h1);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { measure(); schedule(); });
})();
