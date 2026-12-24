import { h } from '../../design/js/dom.js';
import { icon } from '../../design/js/icon.js';

export function notFound() {
  return h('div', { class: 'fx-empty' },
    h('div', { class: 'fx-empty__art' }, icon('search')),
    h('h1', { class: 'fx-type-headline-small' }, 'Page not found'),
    h('a', { class: 'fx-button', href: '#/' }, icon('home'), 'Home'),
  );
}
