import { h } from '../../design/js/dom.js';
import { icon } from '../../design/js/icon.js';

export function home() {
  return h('div', { class: 'fx-stack fx-stack--lg' },
    h('h1', { class: 'fx-type-display-small' }, '{{APP_DESCRIPTION}}'),
    h('p', { class: 'fx-reading' }, 'Replace this view. Views are plain functions that return a DOM node.'),
    h('div', { class: 'fx-cluster' },
      h('a', { class: 'fx-button fx-button--lg', href: '#/components' }, icon('arrow-forward'), 'See the components'),
    ),
  );
}
