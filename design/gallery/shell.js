// Design gallery shell, analogous to the Trombone design gallery.
//
// - Five categories (Tokens, Components, Details, Sections, Flows) behind a navigation bar with always-visible labels.
// - A fixed top row with the Dark, Offline and font-size switches. They only affect the gallery: nothing is saved
//   to the app's own theme setting.
// - A category shows its inline samples (sections) and one card per full-screen sample page. The bar is hidden while
//   a page is open; "Back" and browser back return to the same category at the same scroll position.
// - Pages render the real components and views on synthetic data. Nothing is sent anywhere.
// - #/all renders every page one after the other: a quick check that nothing fails to render.
//
// A gallery is started with:
//   startGallery({ title, sections, pages, frame })
//   section: { id, category, title, render: () => Node }
//   page:    { id, category, title, render: (ctx) => Node | Promise<Node>, routes?: true, path?: '/' }
//            A Promise (a view that loads a library first) shows a loading indicator until it settles.
//            ctx = { path, entered, preview }. With routes: true, links to '#/...' inside the page open that path in the same page
//            (render gets the new ctx.path), so a list row opens its detail page like in the app.
//   frame:   optional (node, page) => Node that wraps every page in the app's own chrome (for example its notices).

import { h } from '../js/dom.js';
import { icon, spriteHref } from '../js/icon.js';
import { announce } from '../js/announce.js';
import { setOnlineOverride } from '../js/connectivity.js';

export const CATEGORIES = [
  { id: 'tokens', label: 'Tokens', icon: 'palette' },
  { id: 'components', label: 'Components', icon: 'widgets' },
  { id: 'details', label: 'Details', icon: 'description' },
  { id: 'sections', label: 'Sections', icon: 'dashboard' },
  { id: 'flows', label: 'Flows', icon: 'timeline' },
];
const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));
const KEY = 'fx.gallery.';

/** Checks a gallery definition. Returns a list of problems (empty when fine). Pure, used by the tests too. */
export function validateGallery({ sections = [], pages = [] }) {
  const problems = [];
  const seen = new Set();
  for (const item of [...sections, ...pages]) {
    if (!item.id || !/^[a-z0-9-]+$/.test(item.id)) problems.push(`bad id: ${item.id}`);
    if (seen.has(item.id)) problems.push(`duplicate id: ${item.id}`);
    seen.add(item.id);
    if (!CATEGORY_IDS.has(item.category)) problems.push(`${item.id}: unknown category ${item.category}`);
    if (!item.title) problems.push(`${item.id}: no title`);
    if (typeof item.render !== 'function') problems.push(`${item.id}: no render function`);
  }
  return problems;
}

/** Parses the gallery hash. Pure. */
export function parseGalleryHash(hash) {
  const h0 = (hash || '').replace(/^#/, '');
  if (h0 === '/all') return { kind: 'all' };
  const page = /^\/p\/([a-z0-9-]+)(?:@(.*))?$/.exec(h0);
  if (page) return { kind: 'page', id: page[1], path: page[2] ? decodeURIComponent(page[2]) : null };
  const cat = /^\/c\/([a-z]+)$/.exec(h0);
  if (cat && CATEGORY_IDS.has(cat[1])) return { kind: 'category', id: cat[1] };
  return { kind: 'category', id: 'tokens' };
}

const store = {
  get(k) {
    try {
      return sessionStorage.getItem(KEY + k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      sessionStorage.setItem(KEY + k, v);
    } catch {
      /* storage unavailable */
    }
  },
};

export function startGallery({ title, sections = [], pages = [], frame = (node) => node }) {
  const problems = validateGallery({ sections, pages });
  if (problems.length) throw new Error(`Gallery definition: ${problems.join('; ')}`);

  const root = document.documentElement;
  const shell = document.getElementById('gallery-shell');
  const nav = document.getElementById('gallery-nav');
  const main = document.getElementById('main');
  const back = document.getElementById('gallery-back');
  document.getElementById('gallery-title').textContent = title;

  // ----- Switches (gallery only) -----
  const dark = document.getElementById('gallery-dark');
  const offline = document.getElementById('gallery-offline');
  const scale = document.getElementById('gallery-scale');

  const savedTheme = store.get('theme');
  if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
  const drawnDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  dark.checked = drawnDark();
  offline.checked = store.get('offline') === 'true';
  scale.value = store.get('scale') || '100';
  setOnlineOverride(offline.checked ? false : null);
  root.style.fontSize = `${scale.value}%`;

  dark.addEventListener('change', () => {
    root.dataset.theme = dark.checked ? 'dark' : 'light';
    store.set('theme', root.dataset.theme);
    rerender();
  });
  offline.addEventListener('change', () => {
    store.set('offline', String(offline.checked));
    setOnlineOverride(offline.checked ? false : null);
    announce(offline.checked ? 'Offline on' : 'Offline off');
    rerender();
  });
  scale.addEventListener('change', () => {
    store.set('scale', scale.value);
    root.style.fontSize = `${scale.value}%`;
  });

  // ----- Navigation bar -----
  for (const c of CATEGORIES) {
    nav.append(
      h('li', {},
        h('a', { class: 'fx-nav__item', href: `#/c/${c.id}`, 'data-category': c.id },
          h('span', { class: 'fx-nav__indicator' }, icon(c.icon)), c.label)),
    );
  }

  // ----- Rendering -----
  const failed = (item, error) =>
    h('div', { class: 'fx-notice fx-notice--critical', role: 'alert', 'data-gallery-failure': item.id }, icon('error'),
      h('p', { class: 'fx-notice__text' }, `"${item.title}" failed to render: ${error?.message ?? error}`));

  // Pages that render asynchronously (a view that loads a library first) are collected here while #all renders, so
  // its summary counts their failures too.
  let pending = null;

  /** Renders a sample. A render may return a Promise of a Node: then a loading indicator shows until it settles. */
  function renderSafely(item, ctx) {
    let result;
    try {
      result = item.render(ctx);
    } catch (error) {
      console.error(error);
      return failed(item, error);
    }
    if (!result || typeof result.then !== 'function') return result;
    const host = h('div', { 'data-gallery-async': item.id },
      h('p', { role: 'status', class: 'fx-cluster' }, h('span', { class: 'fx-loading', 'aria-hidden': 'true' }), 'Loading'));
    const settled = result.then(
      (node) => host.replaceChildren(node),
      (error) => {
        console.error(error);
        host.replaceChildren(failed(item, error));
      },
    );
    pending?.push(settled);
    return host;
  }

  function categoryView(id) {
    const cat = CATEGORIES.find((c) => c.id === id);
    const own = sections.filter((s) => s.category === id);
    const list = pages.filter((p) => p.category === id);
    const body = h('div', { class: 'fx-container g-category' }, h('h1', { class: 'fx-type-headline-medium' }, cat.label));
    for (const s of own) {
      body.append(h('section', { class: 'g-section', 'aria-labelledby': `s-${s.id}` },
        h('h2', { id: `s-${s.id}` }, s.title), renderSafely(s, {})));
    }
    if (list.length) {
      body.append(h('section', { class: 'g-section', 'aria-labelledby': `pages-${id}` },
        h('h2', { id: `pages-${id}` }, own.length ? 'Pages' : 'Pages in this category'),
        h('div', { class: 'fx-stack fx-stack--sm' },
          ...list.map((p) => h('div', { class: 'fx-card fx-card--link fx-row' },
            icon('description', { className: 'fx-row__icon' }),
            h('div', { class: 'fx-row__body' }, h('a', { class: 'fx-card__link fx-row__title', href: `#/p/${p.id}` }, p.title)),
            icon('chevron-right', { className: 'fx-row__chevron' }))))));
    }
    if (!own.length && !list.length) {
      body.append(h('div', { class: 'fx-empty' },
        h('div', { class: 'fx-empty__art' }, icon(cat.icon)),
        h('p', { class: 'fx-empty__text' }, 'No samples in this category yet.')));
    }
    return body;
  }

  function pageView(page, path, { preview = false } = {}) {
    // entered: the page was opened from the gallery (not by following a link inside it), so fixtures start fresh.
    // preview: shown inside #/all among other pages, so it must not open dialogs or move focus by itself.
    const ctx = { path: path ?? page.path ?? '/', entered: path == null, preview };
    const container = h('div', { class: 'g-page', 'data-page': page.id });
    container.append(frame(renderSafely(page, ctx), page));
    // Links inside a sample page: follow app routes inside the same page, never leave the gallery.
    container.addEventListener('click', (event) => {
      const a = event.target.closest('a[href^="#"]');
      if (!a || event.defaultPrevented || a.closest('.g-page') !== container) return;
      const href = a.getAttribute('href');
      if (href === '#main') return;
      event.preventDefault();
      if (page.routes && href.startsWith('#/')) {
        location.hash = `#/p/${page.id}@${encodeURIComponent(href.slice(1))}`;
      } else {
        announce(`Not followed in the gallery: ${href}`);
      }
    });
    return container;
  }

  /** Every section and page one after the other, with a summary at the top: a quick render check. */
  function allView() {
    pending = [];
    const summary = h('p', { class: 'fx-status', 'data-status': 'stale', role: 'status' });
    const body = h('div', { class: 'fx-container g-category' },
      h('h1', { class: 'fx-type-headline-medium' }, 'All samples'), summary);
    for (const item of [...sections, ...pages]) {
      const isPage = pages.includes(item);
      body.append(h('section', { class: 'g-section', 'aria-labelledby': `all-${item.id}` },
        h('h2', { id: `all-${item.id}` }, isPage ? h('a', { href: `#/p/${item.id}` }, item.title) : item.title),
        isPage ? pageView(item, null, { preview: true }) : renderSafely(item, {})));
    }
    const waiting = pending;
    pending = null;
    const report = () => {
      const failures = body.querySelectorAll('[data-gallery-failure]').length;
      summary.dataset.status = failures ? 'overdue' : 'done';
      summary.replaceChildren(icon(failures ? 'warning' : 'check-circle'),
        `${sections.length} sections and ${pages.length} pages rendered, ${failures} failed`);
    };
    summary.replaceChildren(h('span', { class: 'fx-loading', 'aria-hidden': 'true' }), 'Rendering');
    // Count once every asynchronous page has settled (render failures become notices, so this never rejects).
    Promise.all(waiting).then(report);
    return body;
  }

  let current = null;
  function render({ keepScroll = false } = {}) {
    const route = parseGalleryHash(location.hash);
    const y = window.scrollY;
    if (current?.kind === 'category' && !keepScroll) store.set(`scroll.${current.id}`, String(y));

    let view;
    let catId = 'tokens';
    if (route.kind === 'page') {
      const page = pages.find((p) => p.id === route.id);
      if (!page) {
        location.replace('#/c/tokens');
        return;
      }
      catId = page.category;
      view = pageView(page, route.path);
      document.title = `${page.title} - ${title}`;
    } else if (route.kind === 'all') {
      view = allView();
      document.title = `All pages - ${title}`;
    } else {
      catId = route.id;
      view = categoryView(route.id);
      document.title = `${CATEGORIES.find((c) => c.id === route.id).label} - ${title}`;
    }

    const isPage = route.kind === 'page';
    shell.dataset.nav = isPage ? 'hidden' : 'visible';
    back.hidden = !isPage;
    back.href = `#/c/${catId}`;
    back.querySelector('span').textContent = `Back to ${CATEGORIES.find((c) => c.id === catId).label}`;
    for (const a of nav.querySelectorAll('a')) {
      if (a.dataset.category === catId && route.kind === 'category') a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    main.replaceChildren(view);

    if (keepScroll) {
      window.scrollTo(0, y);
    } else if (route.kind === 'category') {
      window.scrollTo(0, Number(store.get(`scroll.${route.id}`) || 0));
      main.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      const heading = main.querySelector('h1');
      if (heading) heading.tabIndex = -1;
      (heading ?? main).focus({ preventScroll: true });
    }
    current = route;
  }
  const rerender = () => render({ keepScroll: true });

  addEventListener('hashchange', () => render());
  render();
  return { rerender, spriteHref };
}
