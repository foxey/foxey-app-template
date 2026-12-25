import { icon } from '../design/js/icon.js';
import { h } from '../design/js/dom.js';
import { isOnline, onConnectivityChange } from '../design/js/connectivity.js';
import { startRouter } from './router.js';
import { routes, notFoundRoute } from './routes.js';

const APP_NAME = '{{APP_NAME}}';

const nav = document.getElementById('nav');
for (const r of routes) {
  nav.append(h('li', {}, h('a', { class: 'fx-button fx-button--text', href: `#${r.path}`, 'data-path': r.path }, r.label)));
}

// Permanent offline notice: info level, never dismissable, polite live region.
const notices = document.getElementById('notices');
function showConnection() {
  notices.replaceChildren(
    ...(isOnline()
      ? []
      : [h('div', { class: 'fx-notice', role: 'status' }, icon('cloud-off'), h('p', { class: 'fx-notice__text' }, 'Offline. Showing data saved on this device.'))]),
  );
}
onConnectivityChange(showConnection);
showConnection();

startRouter({
  routes,
  notFound: notFoundRoute,
  outlet: document.getElementById('main'),
  appName: APP_NAME,
  onChange: (route) => {
    for (const a of nav.querySelectorAll('a')) {
      if (a.dataset.path === route.path) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
  },
});
