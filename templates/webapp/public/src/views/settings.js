import { h } from '../../design/js/dom.js';
import { getTheme, setTheme } from '../../design/js/theme.js';
import { hapticsEnabled, setHapticsEnabled } from '../../design/js/haptics.js';
import { backRow } from '../ui.js';

export function settings() {
  const radio = (value, label) =>
    h('label', { class: 'fx-choice-row' },
      h('input', { type: 'radio', name: 'theme', value, checked: getTheme() === value, onchange: () => setTheme(value) }), label);
  return h('div', { class: 'fx-page' },
    backRow('#/more'),
    h('h1', { class: 'fx-type-headline-medium' }, 'Settings'),
    h('fieldset', { class: 'fx-stack fx-stack--sm', style: 'border:0;padding:0;margin:0' },
      h('legend', { class: 'fx-type-title-large' }, 'Theme'),
      radio('system', 'Follow the system'), radio('light', 'Light'), radio('dark', 'Dark')),
    h('label', { class: 'fx-switch-row' },
      h('span', {}, h('span', { class: 'fx-switch-row__title' }, 'Haptics'), h('span', { class: 'fx-switch-row__hint' }, 'A short vibration when something is saved or fails.')),
      h('input', { class: 'fx-switch', type: 'checkbox', role: 'switch', checked: hapticsEnabled(), onchange: (e) => setHapticsEnabled(e.target.checked) })),
  );
}
