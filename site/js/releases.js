// The download links on the designs name the version they were drawn with. Once a newer release is
// out on GitHub, this points them at its installers and updates the version, sizes and date shown.
import { latestRelease, KINDS } from './releases-data.js';

const links = [...document.querySelectorAll('a[href*="/releases/download/"]')];
if (links.length) {
  const drawn = (/\/download\/v([\d.]+)\//.exec(links[0].href) || [])[1];
  latestRelease().then(rel => {
    if (!rel.version || rel.version === drawn) return;
    const mb = bytes => (bytes / 1e6).toFixed(1) + ' MB';
    for (const a of links) {
      const kind = Object.keys(KINDS).find(k => KINDS[k].re.test(a.href));
      const f = kind && rel.files[kind];
      if (!f) continue;
      a.href = f.url;
      // the size shown next to this link: in its table row, its "Intel?" line, or the file line above its button
      const row = a.closest('tr'), alt = a.closest('.dl-alt'), go = a.closest('.actions');
      const size = row ? row.querySelector('.size') : alt ? alt.querySelector('.sz') : go && go.nextElementSibling && go.nextElementSibling.classList.contains('dl-file')
        ? [...go.nextElementSibling.children].find(s => /MB$/.test(s.textContent.trim())) : null;
      if (size) size.textContent = alt ? '(' + mb(f.bytes) + ')' : mb(f.bytes);
    }
    // the version and date in the words around them
    const walk = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) if (n.nodeValue.includes(drawn)) n.nodeValue = n.nodeValue.split(drawn).join(rel.version);
    const when = rel.date && new Date(rel.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    document.querySelectorAll('.builds-meta span').forEach(s => { if (when && /^Released /.test(s.textContent)) s.textContent = 'Released ' + when; });
    document.querySelectorAll(`a[href$="#v${drawn.replace(/\./g, '-')}"]`).forEach(a => { a.href = a.href.replace(/#v[\d-]+$/, '#v' + rel.version.replace(/\./g, '-')); });
  }).catch(() => {});   // the links as drawn still work: they point at a real release
}
