/* The previews are illustrative; only the navigation and site dialog act. */
(() => {
  const dialog = document.querySelector('#agentis-card-dialog');
  const mainNav = document.querySelector('.site-menu-toggle');
  const nav = document.querySelector('#site-navigation');
  document.querySelectorAll('[data-card-open]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const content = document.getElementById(trigger.dataset.cardOpen);
      if (!dialog || !content) return;
      dialog.querySelector('.card-dialog-content').replaceChildren(content.content.cloneNode(true));
      if (!dialog.open) dialog.showModal();
    });
  });
  dialog?.querySelector('.card-dialog-close')?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  mainNav?.addEventListener('click', () => {
    const open = mainNav.getAttribute('aria-expanded') !== 'true';
    mainNav.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('is-open', open);
  });
  const rail = document.querySelector('.fp-nav-rail');
  const active = rail?.querySelector('[aria-current="page"]');
  if (rail && active && rail.scrollWidth > rail.clientWidth) {
    rail.scrollLeft = Math.max(0, active.offsetLeft - rail.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2);
  }
})();
