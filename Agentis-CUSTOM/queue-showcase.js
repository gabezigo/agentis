(() => {
 const page = document.querySelector('.q-fragments');
 if (!page) return;
 const filters = [...page.querySelectorAll('[data-filter]')];
 const rows = [...page.querySelectorAll('.q-request')];
 filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  rows.forEach(row => row.hidden = button.dataset.filter !== 'All' && row.dataset.status !== button.dataset.filter);
 }));
 const owners = [...page.querySelectorAll('[data-owner]')];
 owners.forEach(button => button.addEventListener('click', () => {
  owners.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  const display = page.querySelector('[data-owner-display]');
  const arrow = display.querySelector('svg').cloneNode(true);
  display.replaceChildren(button.querySelector('.q-avatar').cloneNode(true), document.createTextNode(' '+button.dataset.owner+' '), arrow);
 }));
})();
