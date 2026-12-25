import { h } from '../design/js/dom.js';
import { icon } from '../design/js/icon.js';
import { STATUS } from './data.js';
import { isOnline } from '../design/js/connectivity.js';

/** Status chip: icon and text always, colour only reinforces. */
export function statusChip(status) {
  const s = STATUS[status];
  return h('span', { class: 'fx-status', 'data-status': status === 'pending' ? 'pending' : status }, icon(s.icon), s.label);
}

/** "Back" text button with an arrow and a visible label. System back (browser back) works as well. */
export function backRow(fallbackHref = '#/') {
  return h('a', {
    class: 'fx-back',
    href: fallbackHref,
    onclick: (e) => {
      if (history.length > 1) {
        e.preventDefault();
        history.back();
      }
    },
  }, icon('arrow-back'), 'Back');
}

/** A card that is one tap target (at least 56 px): the link stretches over the card. */
export function linkCard({ href, iconName, title, detail }) {
  return h('div', { class: 'fx-card fx-card--link fx-row' },
    iconName && icon(iconName, { className: 'fx-row__icon' }),
    h('div', { class: 'fx-row__body' },
      h('a', { class: 'fx-card__link fx-row__title', href }, title),
      detail && h('p', { class: 'fx-row__detail' }, detail),
    ),
    icon('chevron-right', { className: 'fx-row__chevron' }),
  );
}

export function emptyState(iconName, text) {
  return h('div', { class: 'fx-empty' },
    h('div', { class: 'fx-empty__art' }, icon(iconName)),
    h('p', { class: 'fx-empty__text' }, text),
  );
}

/** The permanent offline notice (Info level, never dismissable, polite), or nothing when online. */
export function connectionNotices() {
  if (isOnline()) return [];
  return [h('div', { class: 'fx-notice', role: 'status' }, icon('cloud-off'),
    h('p', { class: 'fx-notice__text' }, 'Offline. Showing data saved on this device.'))];
}
