import { latestRelease, myKind } from './releases-data.js';
const status=document.getElementById('release-status');
const links=[...document.querySelectorAll('a[data-installer]')];
if (links.length) {
  Promise.all([latestRelease(),myKind()]).then(([rel,kind]) => {
    // Prefer an explicit CPU hint. Always leave the other architecture visible.
    if (kind==='mac-intel' || kind==='win-arm') {
      const intel=kind==='mac-intel';
      const panel=document.querySelector(intel?'[data-os-show="mac"] .dl-go':'[data-os-show="windows"] .dl-go');
      const main=panel.querySelector('.actions [data-installer]');
      const alt=panel.querySelector('.dl-alt [data-installer]');
      alt.dataset.installer=main.dataset.installer;
      main.dataset.installer=kind;
      main.textContent=intel?'Download for Intel Mac':'Download for Windows Arm';
      panel.querySelector('.dl-file span').textContent=intel?'Intel Mac':'Windows Arm64';
      alt.parentNode.firstChild.textContent=intel?'Mac with Apple silicon? ':'Using an x64 PC? ';
      alt.textContent=intel?'Download for Apple silicon':'Download for x64';
    }
    try { localStorage.setItem('artifice.release',JSON.stringify({version:rel.version,date:rel.date})); } catch {}
    document.querySelectorAll('[data-current-release]').forEach(el=>el.textContent='What’s new in '+rel.version);
    const mb = bytes => (bytes / 1e6).toFixed(1) + ' MB';
    for (const a of links) {
      const kind = a.dataset.installer;
      const f = kind && rel.files[kind];
      if (!f) {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled','true');
        a.textContent='Unavailable';
        continue;
      }
      a.dataset.version=f.version;
      a.href = f.url;
      a.removeAttribute('aria-disabled');
      // the size shown next to this link: in its table row, its "Intel?" line, or the file line above its button
      const row = a.closest('tr'), alt = a.closest('.dl-alt'), go = a.closest('.actions');
      const size = row ? row.querySelector('.size') : alt ? alt.querySelector('.sz') : go && go.nextElementSibling && go.nextElementSibling.classList.contains('dl-file')
        ? [...go.nextElementSibling.children].find(s => /MB$/.test(s.textContent.trim())) : null;
      if (size) size.textContent = alt ? '(' + mb(f.bytes) + ')' : mb(f.bytes);
    }
    for(const [panel,os] of [['mac','darwin'],['windows','windows']]){
      const el=document.querySelector('[data-os-show="'+panel+'"] .dl-file span:last-child');
      if(el) el.textContent=rel.versions[os]?'Version '+rel.versions[os]:'Unavailable';
    }
    const {darwin,windows}=rel.versions;
    const same=darwin && darwin===windows;
    const label=document.querySelector('.builds-meta .version');
    if(label) label.textContent=same?darwin:[darwin&&'Mac '+darwin,windows&&'Windows '+windows].filter(Boolean).join(' · ');
    const when=new Date(rel.date).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
    document.querySelectorAll('.builds-meta span').forEach(s=>{
      if(/^Released /.test(s.textContent)) s.textContent=same?'Released '+when:'';
    });
    document.querySelectorAll('.builds-meta a[href="/changelog"]').forEach(a=>{
      a.hash='v'+rel.version.replaceAll('.','-');
      a.textContent='What’s new in '+rel.version;
    });
    if(status){
      status.hidden=!rel.missing.length;
      if(rel.missing.length) status.textContent=rel.missing.join(' and ')+' downloads are temporarily unavailable. Please retry shortly.';
    }
  }).catch(()=>{
    if(status) status.innerHTML='Downloads are temporarily unavailable. <a href="/download">Try again</a>';
  });
}
