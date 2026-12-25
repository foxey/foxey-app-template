import { icon } from '../design/js/icon.js';
import { h } from '../design/js/dom.js';
import { onConnectivityChange } from '../design/js/connectivity.js';
import { startRouter } from './router.js';
import { routes, notFoundRoute, tabs } from './routes.js';
import { connectionNotices } from './ui.js';

const APP_NAME = '{{APP_NAME}}';

const nav = document.getElementById('nav');
for (const t of tabs) {
  nav.append(h('li', {}, h('a', { class: 'fx-nav__item', href: `#${t.path}`, 'data-path': t.path },
    h('span', { class: 'fx-nav__indicator' }, icon(t.icon)), t.label)));
}

const shell = document.getElementById('shell');
const notices = document.getElementById('notices');
const showConnection = () => notices.replaceChildren(...connectionNotices());

const router = startRouter({
  routes,
  notFound: notFoundRoute,
  outlet: document.getElementById('main'),
  appName: APP_NAME,
  onChange: (route) => {
    shell.dataset.nav = route.flow ? 'hidden' : 'visible';
    for (const a of nav.querySelectorAll('a')) {
      if (a.dataset.path === route.tab) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
  },
});
showConnection();
onConnectivityChange(() => {
  showConnection();
  router.refresh();
});

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
