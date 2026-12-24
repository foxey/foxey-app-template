import { icon } from '../design/js/icon.js';
import { h } from '../design/js/dom.js';
import { startRouter } from './router.js';
import { home } from './views/home.js';
import { components } from './views/components.js';
import { about } from './views/about.js';
import { notFound } from './views/not-found.js';

const APP_NAME = '{{APP_NAME}}';

const routes = [
  { path: '/', title: 'Home', label: 'Home', view: home },
  { path: '/components', title: 'Components', label: 'Components', view: components },
  { path: '/about', title: 'About', label: 'About', view: about },
];

const nav = document.getElementById('nav');
for (const r of routes) {
  nav.append(h('li', {}, h('a', { class: 'fx-button fx-button--text', href: `#${r.path}`, 'data-path': r.path }, r.label)));
}

// Permanent offline notice: info level, never dismissable, polite live region.
const notices = document.getElementById('notices');
function showConnection() {
  notices.replaceChildren(
    ...(navigator.onLine
      ? []
      : [
          h('div', { class: 'fx-notice', role: 'status' }, icon('cloud-off'), h('p', { class: 'fx-notice__text' }, 'Offline. Showing data saved on this device.')),
        ]),
  );
}
addEventListener('online', showConnection);
addEventListener('offline', showConnection);
showConnection();

startRouter({
  routes,
  notFound: { title: 'Page not found', view: notFound },
  outlet: document.getElementById('main'),
  appName: APP_NAME,
  onChange: (route) => {
    for (const a of nav.querySelectorAll('a')) {
      if (a.dataset.path === route.path) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
  },
});
