// Minimal hash router. Routes look like { path: '/about', title: 'About', view: () => Node }.
// `:name` segments are parameters. The pure `match` is unit-tested.

const segments = (p) => p.split('/').filter(Boolean);

/** @returns {{route: object, params: Record<string,string>} | null} */
export function match(routes, path) {
  const parts = segments(path.replace(/^#/, '').split('?')[0]);
  for (const route of routes) {
    const want = segments(route.path);
    if (want.length !== parts.length) continue;
    const params = {};
    const ok = want.every((seg, i) => {
      if (seg.startsWith(':')) {
        params[seg.slice(1)] = decodeURIComponent(parts[i]);
        return true;
      }
      return seg === parts[i];
    });
    if (ok) return { route, params };
  }
  return null;
}

/**
 * Starts the router. After each navigation it renders the view, sets document.title, scrolls to the top and moves
 * focus to the page heading (or the main element), so keyboard and screen-reader users land at the new content.
 */
export function startRouter({ routes, notFound, outlet, appName, onChange }) {
  /** @param {boolean} navigated false re-renders in place (connectivity change): no scroll or focus move. */
  async function render(navigated = true) {
    const found = match(routes, location.hash || '#/');
    const { route, params } = found ?? { route: notFound, params: {} };
    outlet.replaceChildren(await route.view(params));
    document.title = route.title ? `${route.title} - ${appName}` : appName;
    if (navigated) {
      window.scrollTo(0, 0);
      const heading = outlet.querySelector('h1');
      if (heading) heading.tabIndex = -1;
      (heading ?? outlet).focus({ preventScroll: true });
    }
    onChange?.(route, params);
  }
  addEventListener('hashchange', () => render(true));
  render(true);
  return { refresh: () => render(false) };
}
