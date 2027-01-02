/* Shared Agentis mobile masthead and navigation. */
(() => {
  const header = document.querySelector('.site-header-inner, .ag-header');
  if (!header || document.querySelector('.ag-mobile-nav')) return;
  const originalLogin = document.querySelector('.site-nav-links .site-middle-cta, .ag-nav .ag-login');
  const login = document.createElement('button');
  login.type = 'button';
  login.className = 'ag-mobile-login';
  login.textContent = 'Log in';
  login.addEventListener('click', () => originalLogin?.click());
  header.append(login);

  const dock = document.createElement('nav');
  dock.className = 'ag-mobile-nav';
  dock.setAttribute('aria-label', 'Mobile navigation');
  dock.innerHTML = "<a class=\"ag-mobile-nav-item\" data-destination=\"home\" href=\"index.html#top\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M2 10.8473L10.7072 3.4703C11.4532 2.8383 12.5468 2.8383 13.2928 3.4703L22 10.8473M4 9.1528L4 19C4 20.1046 4.8954 21 6 21L18 21C19.1046 21 20 20.1046 20 19L20 9.1528M9 21L9 18C9 16.3431 10.3431 15 12 15C13.6569 15 15 16.3431 15 18L15 21\"/></svg><span>Home</span></a><a class=\"ag-mobile-nav-item\" data-destination=\"product\" href=\"features.html\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M4 3H9C9.55228 3 10 3.44772 10 4V11C10 11.55228 9.55228 12 9 12H4C3.44772 12 3 11.55228 3 11V4C3 3.44772 3.44772 3 4 3ZM4 16H9C9.55228 16 10 16.44772 10 17V20C10 20.55228 9.55228 21 9 21H4C3.44772 21 3 20.55228 3 20V17C3 16.44772 3.44772 16 4 16ZM15 3H20C20.55228 3 21 3.44772 21 4V7C21 7.55228 20.55228 8 20 8H15C14.44772 8 14 7.55228 14 7V4C14 3.44772 14.44772 3 15 3ZM15 12H20C20.55228 12 21 12.44772 21 13V20C21 20.55228 20.55228 21 20 21H15C14.44772 21 14 20.55228 14 20V13C14 12.44772 14.44772 12 15 12Z\"/></svg><span>Product</span></a><a class=\"ag-mobile-nav-item\" data-destination=\"customers\" href=\"customers.html\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M8 13H10C13.3137 13 16 15.6863 16 19V20C16 20.5523 15.5523 21 15 21H3C2.44772 21 2 20.5523 2 20V19C2 15.6863 4.68629 13 8 13ZM9 3C10.6569 3 12 4.34315 12 6C12 7.65685 10.6569 9 9 9C7.34315 9 6 7.65685 6 6C6 4.34315 7.34315 3 9 3ZM16 3C17.6569 3 19 4.34315 19 6C19 7.65685 17.6569 9 16 9M18.3333 13.4713C20.554 14.409 22 16.589 22 19V20C22 20.5523 21.5523 21 21 21\"/></svg><span>Customers</span></a><a class=\"ag-mobile-nav-item\" data-destination=\"pricing\" href=\"pricing.html\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M6 9C6 7.3431 7.3431 6 9 6L13.1716 6C13.702 6 14.2107 6.2107 14.5858 6.5858L21.4142 13.4142C22.1952 14.1952 22.1952 15.4616 21.4142 16.2426L16.2426 21.4142C15.4616 22.1952 14.1952 22.1952 13.4142 21.4142L6.5858 14.5858C6.2107 14.2107 6 13.702 6 13.1716ZM2 9L2 5C2 3.3431 3.3431 2 5 2L9 2\"/><path d=\"M12.5 11C12.5 11.8284 11.8284 12.5 11 12.5C10.1716 12.5 9.5 11.8284 9.5 11C9.5 10.1716 10.1716 9.5 11 9.5C11.8284 9.5 12.5 10.1716 12.5 11Z\" fill=\"currentColor\" stroke=\"none\"/></svg><span>Pricing</span></a><a class=\"ag-mobile-nav-item\" data-destination=\"contact\" href=\"contact.html\"><svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M4.5686 16.353C2.915 14.8839 2 12.9769 2 11C2 6.5817 6.4772 3 12 3C17.5228 3 22 6.5817 22 11C22 15.4183 17.5228 19 12 19C11.1845 19 10.3721 18.9202 9.5808 18.7624L5 21L4.5686 16.353Z\"/><path d=\"M8.5 11C8.5 11.8285 7.8285 12.5 7 12.5C6.1716 12.5 5.5 11.8285 5.5 11C5.5 10.1716 6.1716 9.5 7 9.5C7.8285 9.5 8.5 10.1716 8.5 11ZM13.5 11C13.5 11.8285 12.8285 12.5 12 12.5C11.1716 12.5 10.5 11.8285 10.5 11C10.5 10.1716 11.1716 9.5 12 9.5C12.8284 9.5 13.5 10.1716 13.5 11ZM18.5 11C18.5 11.8285 17.8285 12.5 17 12.5C16.1716 12.5 15.5 11.8285 15.5 11C15.5 10.1716 16.1716 9.5 17 9.5C17.8285 9.5 18.5 10.1716 18.5 11Z\" fill=\"currentColor\" stroke=\"none\"/></svg><span>Contact</span></a>";
  document.body.append(dock);
  const links = [...dock.querySelectorAll('a')];
  const route = location.pathname.replace(/\/$/,'').split('/').pop() || 'index';
  const page = route.endsWith('.html') ? route : route + '.html';
  const featurePages = new Set(['features.html','queue.html','channels.html','ai-agents.html','human-review.html','automations.html','approval-limits.html','human-takeover.html','learned-rules.html','knowledge.html','team.html','analytics.html']);
  function sync() {
    const hash = location.hash;
    let active = page === 'contact.html' ? 'contact' : page === 'customers.html' ? 'customers' :
      page === 'pricing.html' ? (hash === '#contact' ? 'contact' : 'pricing') :
      (featurePages.has(page) || hash === '#features' || hash === '#process' ? 'product' : 'home');
    links.forEach(link => {
      if (link.dataset.destination === active) link.setAttribute('aria-current', active === 'product' ? 'location' : 'page');
      else link.removeAttribute('aria-current');
    });
    if (page === 'pricing.html' && hash === '#contact') {
      const dialog = document.querySelector('.ag-dialog');
      if (dialog && !dialog.open) document.querySelector('.ag-choose')?.click();
    }
  }
  if (page === 'pricing.html') {
    document.querySelector('.ag-dialog')?.addEventListener('close', () => {
      if (location.hash === '#contact') {
        history.replaceState(null, '', location.pathname + location.search);
        sync();
      }
    });
  }
  if (page === 'index.html') {
    dock.querySelector('[data-destination="product"]').href = 'features.html';
    dock.querySelector('[data-destination="home"]').href = '#top';
  }

  window.addEventListener('hashchange', sync);
  document.documentElement.classList.add('ag-mobile-ready');
  document.body.classList.add('ag-mobile-ready');
  sync();
})();

