// Gallery pages for this single-page app: every route. Add a page for every new view or state.
// Links inside a page open the linked route in the same page.

import { h } from '../design/js/dom.js';
import { match } from '../src/router.js';
import { routes, notFoundRoute } from '../src/routes.js';

function renderPath(path) {
  const found = match(routes, path);
  const { route, params } = found ?? { route: notFoundRoute, params: {} };
  return route.view(params);
}

const page = (id, category, title, path) => ({ id, category, title, path, routes: true, render: (ctx) => renderPath(ctx.path) });

export const appPages = [
  page('home', 'sections', 'Home', '/'),
  page('components', 'sections', 'Components (action feedback demo)', '/components'),
  page('about', 'details', 'About', '/about'),
  page('not-found', 'flows', 'Page not found', '/does-not-exist'),
];

/** The app's page padding, as in index.html. */
export const appFrame = (node) => h('div', { class: 'fx-container app-main' }, node);
