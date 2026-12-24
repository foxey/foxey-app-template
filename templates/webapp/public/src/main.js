import { icon } from '../design/js/icon.js';
import { h } from '../design/js/dom.js';
import { startRouter } from './router.js';
import { today } from './views/today.js';
import { calendar } from './views/calendar.js';
import { contact } from './views/contact.js';
import { more } from './views/more.js';
import { settings } from './views/settings.js';
import { about } from './views/about.js';
import { detail } from './views/detail.js';
import { notFound } from './views/not-found.js';

const APP_NAME = '{{APP_NAME}}';

// `tab` marks a main section (shown in the bar, labels always visible). `flow` pages hide the bar.
const routes = [
  { path: '/', tab: '/', title: 'Today', view: today },
  { path: '/calendar', tab: '/calendar', title: 'Calendar', view: calendar },
  { path: '/contact', tab: '/contact', title: 'Contact', view: contact },
  { path: '/more', tab: '/more', title: 'More', view: more },
  { path: '/settings', tab: '/more', title: 'Settings', view: settings },
  { path: '/about', tab: '/more', title: 'About this app', view: about },
  { path: '/task/:id', tab: '/', flow: true, title: 'Task', view: detail },
];
const tabs = [
  { path: '/', label: 'Today', icon: 'home' },
  { path: '/calendar', label: 'Calendar', icon: 'calendar-today' },
  { path: '/contact', label: 'Contact', icon: 'forum' },
  { path: '/more', label: 'More', icon: 'more-horiz' },
];

const nav = document.getElementById('nav');
for (const t of tabs) {
  nav.append(h('li', {}, h('a', { class: 'fx-nav__item', href: `#${t.path}`, 'data-path': t.path },
    h('span', { class: 'fx-nav__indicator' }, icon(t.icon)), t.label)));
}

const shell = document.getElementById('shell');
const notices = document.getElementById('notices');
function showConnection() {
  notices.replaceChildren(
    ...(navigator.onLine ? [] : [h('div', { class: 'fx-notice', role: 'status' }, icon('cloud-off'),
      h('p', { class: 'fx-notice__text' }, 'Offline. Showing data saved on this device.'))]),
  );
}

const router = startRouter({
  routes,
  notFound: { title: 'Page not found', view: notFound },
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
addEventListener('online', () => { showConnection(); router.refresh(); });
addEventListener('offline', () => { showConnection(); router.refresh(); });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
