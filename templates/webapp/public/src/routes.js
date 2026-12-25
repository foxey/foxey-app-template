import { today } from './views/today.js';
import { calendar } from './views/calendar.js';
import { contact } from './views/contact.js';
import { more } from './views/more.js';
import { settings } from './views/settings.js';
import { about } from './views/about.js';
import { detail } from './views/detail.js';
import { notFound } from './views/not-found.js';

// `tab` marks the main section a route belongs to (its bar item). `flow` pages hide the bar.
export const routes = [
  { path: '/', tab: '/', title: 'Today', view: today },
  { path: '/calendar', tab: '/calendar', title: 'Calendar', view: calendar },
  { path: '/contact', tab: '/contact', title: 'Contact', view: contact },
  { path: '/more', tab: '/more', title: 'More', view: more },
  { path: '/settings', tab: '/more', title: 'Settings', view: settings },
  { path: '/about', tab: '/more', title: 'About this app', view: about },
  { path: '/task/:id', tab: '/', flow: true, title: 'Task', view: detail },
];

export const notFoundRoute = { title: 'Page not found', view: notFound };

export const tabs = [
  { path: '/', label: 'Today', icon: 'home' },
  { path: '/calendar', label: 'Calendar', icon: 'calendar-today' },
  { path: '/contact', label: 'Contact', icon: 'forum' },
  { path: '/more', label: 'More', icon: 'more-horiz' },
];
