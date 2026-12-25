// Gallery pages for this webapp: every route on synthetic data. Add a page for every new screen or state.
// Fixtures are made here and never sent anywhere. Links inside a page open the linked route in the same page.

import { h } from '../design/js/dom.js';
import { match } from '../src/router.js';
import { routes, notFoundRoute } from '../src/routes.js';
import { replaceTasks, dayAt } from '../src/data.js';
import { connectionNotices } from '../src/ui.js';

const task = (id, title, offsetDays, hour, status, note) => ({ id, title, when: dayAt(offsetDays, hour), status, note });

const fixtures = {
  due: () => [
    task('a', 'Water the plants', -2, 9, 'overdue', 'Kitchen and living room.'),
    task('b', "Today's task", 0, 9, 'due', 'The one thing that matters today.'),
    task('c', 'Check the post', 1, 14, 'due', 'Planned for tomorrow.'),
    task('d', 'Appointment', 9, 10, 'due', 'Bring the form.'),
  ],
  done: () => fixtures.due().map((t) => (t.id === 'b' ? { ...t, status: 'done' } : t)),
  saved: () => fixtures.due().map((t) => (t.id === 'b' ? { ...t, status: 'pending' } : t)),
  nothingToday: () => fixtures.due().filter((t) => t.id !== 'b'),
  noOverdue: () => fixtures.due().filter((t) => t.id !== 'a'),
  noNote: () => fixtures.due().map((t) => (t.id === 'b' ? { ...t, note: undefined } : t)),
  empty: () => [],
};

/** Renders an app route like the router does. */
function renderPath(path) {
  const found = match(routes, path);
  const { route, params } = found ?? { route: notFoundRoute, params: {} };
  return route.view(params);
}

function page(id, category, title, path, fixture = 'due', after) {
  return {
    id, category, title, path, routes: true,
    render(ctx) {
      if (ctx.entered) replaceTasks(fixtures[fixture]());
      const node = renderPath(ctx.path);
      if (after && ctx.entered && !ctx.preview) requestAnimationFrame(() => node.isConnected && after(node));
      return node;
    },
  };
}

const openDialog = (node) => node.querySelector('dialog')?.showModal();

export const appPages = [
  page('today-due', 'sections', 'Today (task due, one overdue, two upcoming)', '/'),
  page('today-done', 'sections', 'Today (task done)', '/', 'done'),
  page('today-saved', 'sections', 'Today (saved on this device, not sent)', '/', 'saved'),
  page('today-nothing', 'sections', 'Today (nothing planned today)', '/', 'nothingToday'),
  page('today-no-overdue', 'sections', 'Today (no overdue tasks: no count line)', '/', 'noOverdue'),
  page('calendar', 'sections', 'Calendar (rows open their detail page)', '/calendar'),
  page('calendar-empty', 'sections', 'Calendar (no activities)', '/calendar', 'empty'),
  page('contact', 'sections', 'Contact (turn on Offline for the offline instruction)', '/contact'),
  page('more', 'sections', 'More (cards open Settings and About)', '/more'),
  page('settings', 'sections', 'Settings', '/settings'),
  page('about', 'sections', 'About this app', '/about'),
  page('detail-due', 'details', 'Task detail (due)', '/task/b'),
  page('detail-overdue', 'details', 'Task detail (overdue)', '/task/a'),
  page('detail-done', 'details', 'Task detail (done: Undo asks first)', '/task/b', 'done'),
  page('detail-saved', 'details', 'Task detail (saved on this device, not sent)', '/task/b', 'saved'),
  page('detail-no-note', 'details', 'Task detail (no note: the row is left out)', '/task/b', 'noNote'),
  page('flow-mark', 'flows', 'Mark as done (pending, then done; with Offline: saved on this device)', '/task/b'),
  page('flow-undo', 'flows', 'Undo dialog (open)', '/task/b', 'done', openDialog),
  page('not-found', 'flows', 'Page not found', '/does-not-exist'),
];

/** The app's chrome around every page: the permanent offline notice, as in index.html. */
export function appFrame(node) {
  const notices = connectionNotices();
  return h('div', {}, notices.length ? h('div', { class: 'app-notices' }, ...notices) : null, node);
}
