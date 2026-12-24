import { h } from '../../design/js/dom.js';
import { linkCard } from '../ui.js';

export function more() {
  return h('div', { class: 'fx-page' },
    h('h1', { class: 'fx-type-headline-medium' }, 'More'),
    h('div', { class: 'app-hub' },
      linkCard({ href: '#/settings', iconName: 'settings', title: 'Settings', detail: 'Theme and haptics' }),
      linkCard({ href: '#/about', iconName: 'info', title: 'About this app', detail: 'Version and licences' }),
    ),
  );
}
