// From designs/website/why-artifice.html (scripts/port-designs.py). Edit the design, not this file.
// Why Artifice: each stage holds a scene (/assets/scenes/scene.html). It is sized to its stage, a narrow
// window on phones, and told to play only while it is on screen.
(function () {
  const stages = [...document.querySelectorAll('.stage')];
  const size = st => {
    const narrow = st.clientWidth < 560, f = st.querySelector('iframe'), shot = st.querySelector('.shot');
    st.classList.toggle('narrow', narrow);
    const want = `/assets/scenes/scene.html?s=${f.dataset.s}${narrow ? '&n=1' : ''}`;
    if (f.dataset.src !== want) { f.dataset.src = want; f.src = want; }
    shot.style.setProperty('--k', (shot.clientWidth / (narrow ? 480 : 1100)).toFixed(4));
  };
  const ro = new ResizeObserver(es => es.forEach(e => size(e.target)));
  const tell = (f, play) => { try { f.contentWindow.postMessage({ scene: true, play }, location.origin); } catch (_) {} };
  const io = new IntersectionObserver(es => es.forEach(e => { const f = e.target.querySelector('iframe'); f.dataset.on = e.isIntersecting ? '1' : ''; tell(f, e.isIntersecting); }), { threshold: 0.45 });
  stages.forEach(st => { size(st); ro.observe(st); io.observe(st); const f = st.querySelector('iframe'); f.addEventListener('load', () => tell(f, f.dataset.on === '1')); });
})();
