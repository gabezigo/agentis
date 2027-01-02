/* Feature cards: native scroll snap and the existing Benefits mobile tab rail. */
(() => {
  const grid = document.querySelector('.q-capabilities .grid-layout');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.quadrant')];
  const labels = cards.every(c => c.dataset.featureTab) ? cards.map(c => c.dataset.featureTab) : ['Status', 'Assignment', 'Response times', 'Request history'];
  const feature = grid.dataset.featureName || 'Queue';
  if (cards.length !== labels.length) return;
  const mobile = matchMedia('(max-width:38em)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const nav = document.createElement('div');
  nav.className = 'benefit-index';
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', 'Explore ' + feature + ' features');
  let active = 0, frame = 0;
  const behavior = () => reduced.matches ? 'instant' : 'smooth';
  const buttons = labels.map((label, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    cards[i].id = feature.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-card-' + (i + 1);
    b.setAttribute('aria-controls', cards[i].id);
    b.addEventListener('click', () => select(i)); nav.append(b);
    return b;
  });
  function mark(i) {
    active = i;
    buttons.forEach((b,j) => b.setAttribute('aria-pressed', String(j === i)));
    if (!mobile.matches) return;
    const r = buttons[i].getBoundingClientRect(), n = nav.getBoundingClientRect();
    if (r.left < n.left || r.right > n.right)
      nav.scrollTo({ left: nav.scrollLeft + r.left - n.left - (n.width-r.width)/2, behavior: behavior() });
  }
  function select(i) {
    i = (i + cards.length) % cards.length;
    mark(i);
    grid.scrollTo({ left: grid.scrollLeft + cards[i].getBoundingClientRect().left - grid.getBoundingClientRect().left - grid.clientLeft, behavior: behavior() });
  }
  grid.before(nav); grid.classList.add('has-benefit-index'); mark(0);
  grid.addEventListener('scroll', () => {
    if (!mobile.matches || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const x = grid.getBoundingClientRect().left + grid.clientLeft;
      const distances = cards.map(c => Math.abs(c.getBoundingClientRect().left - x));
      const i = distances.indexOf(Math.min(...distances));
      if (i !== active) mark(i);
    });
  }, {passive:true});
  mobile.addEventListener('change', () => { if (mobile.matches) { grid.scrollLeft = 0; mark(0); } });
  nav.addEventListener('keydown', e => {
    if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
    e.preventDefault(); select(active + (e.key === 'ArrowRight' ? 1 : -1)); buttons[active].focus();
  });
})();
