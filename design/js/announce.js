// Live-region announcements for status changes that have no visible focus change.
// polite: status, sync, saved. assertive: errors and critical notices.

const regions = {};

function region(politeness) {
  if (regions[politeness]) return regions[politeness];
  const el = document.createElement('div');
  el.className = 'fx-sr-only';
  el.setAttribute('aria-live', politeness);
  el.setAttribute('aria-atomic', 'true');
  if (politeness === 'assertive') el.setAttribute('role', 'alert');
  document.body.append(el);
  regions[politeness] = el;
  return el;
}

/** @param {string} message  @param {'polite'|'assertive'} [politeness] */
export function announce(message, politeness = 'polite') {
  const el = region(politeness);
  el.textContent = '';
  // A new text node on the next frame makes screen readers repeat identical messages.
  requestAnimationFrame(() => {
    el.textContent = message;
  });
}
