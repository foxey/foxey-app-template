import { home } from './views/home.js';
import { components } from './views/components.js';
import { about } from './views/about.js';
import { notFound } from './views/not-found.js';

export const routes = [
  { path: '/', title: 'Home', label: 'Home', view: home },
  { path: '/components', title: 'Components', label: 'Components', view: components },
  { path: '/about', title: 'About', label: 'About', view: about },
];

export const notFoundRoute = { title: 'Page not found', view: notFound };
