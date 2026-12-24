import { h } from '../../design/js/dom.js';

export function about() {
  return h('div', { class: 'fx-stack fx-stack--lg fx-reading' },
    h('h1', { class: 'fx-type-headline-large' }, 'About'),
    h('dl', { class: 'fx-detail-list' },
      h('div', { class: 'fx-detail-row' }, h('dt', {}, 'Version'), h('dd', {}, '0.1.0')),
    ),
  );
}
