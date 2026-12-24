import { h } from '../../design/js/dom.js';
import { backRow } from '../ui.js';

export function about() {
  return h('div', { class: 'fx-page' },
    backRow('#/more'),
    h('h1', { class: 'fx-type-headline-medium' }, 'About this app'),
    h('dl', { class: 'fx-detail-list' },
      h('div', { class: 'fx-detail-row' }, h('dt', {}, 'Name'), h('dd', {}, '{{APP_NAME}}')),
      h('div', { class: 'fx-detail-row' }, h('dt', {}, 'Version'), h('dd', {}, '0.1.0')),
    ),
  );
}
