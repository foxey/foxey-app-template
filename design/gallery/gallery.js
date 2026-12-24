import { ActionController, ActionState } from '../js/action.js';
import { announce } from '../js/announce.js';
import { haptic } from '../js/haptics.js';
import { getTheme, setTheme, isDark } from '../js/theme.js';
const tokens = await (await fetch('../tokens/tokens.json')).json();

const root = document.documentElement;
const $ = (id) => document.getElementById(id);
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

// Dark switch: forces a theme and remembers it.
const dark = $('g-dark');
dark.checked = getTheme() === 'dark' || (getTheme() === 'system' && isDark());
dark.addEventListener('change', () => {
  setTheme(dark.checked ? 'dark' : 'light');
  renderSwatches();
});

// Offline switch: the permanent notice above everything.
$('g-offline').addEventListener('change', (e) => {
  $('g-offline-notice').hidden = !e.target.checked;
});

// Font size: the whole page is in rem, so it must reflow at 200%.
$('g-scale').addEventListener('change', (e) => {
  root.style.fontSize = `${e.target.value}%`;
});

function renderSwatches() {
  const host = $('g-swatches');
  host.replaceChildren();
  const style = getComputedStyle(root);
  for (const role of Object.keys(tokens.color.light)) {
    const v = `--md-sys-color-${kebab(role)}`;
    const swatch = document.createElement('div');
    swatch.className = 'g-swatch';
    const chip = document.createElement('div');
    chip.className = 'g-swatch__chip';
    chip.style.background = `var(${v})`;
    const name = document.createElement('div');
    name.className = 'g-swatch__name';
    name.textContent = role;
    const code = document.createElement('code');
    code.textContent = style.getPropertyValue(v).trim();
    name.append(code);
    swatch.append(chip, name);
    host.append(swatch);
  }
}
renderSwatches();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', renderSwatches);

for (const [name, v] of Object.entries(tokens.typography.scale)) {
  const p = document.createElement('p');
  p.className = `fx-type-${name}`;
  p.textContent = `${name} ${v.size}/${v.line} Aa Bb 123`;
  $('g-type').append(p);
}

for (const [name, px] of Object.entries(tokens.space)) {
  const row = document.createElement('div');
  row.className = 'g-space';
  const bar = document.createElement('span');
  bar.className = 'g-space__bar';
  bar.style.inlineSize = `var(--fx-space-${name})`;
  const label = document.createElement('span');
  label.textContent = `${name} ${px}`;
  row.append(bar, label);
  $('g-spacing').append(row);
}

// Dialog
const dialog = $('g-dialog');
$('g-open-dialog').addEventListener('click', () => dialog.showModal());
dialog.addEventListener('click', (e) => {
  if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
});

// Action feedback demo
const action = new ActionController();
const button = $('g-action');
const note = $('g-action-note');
const text = $('g-action-text');
const label = button.querySelector('span');
const iconUse = button.querySelector('use');
const originalIcon = iconUse.getAttribute('href');

action.subscribe((state) => {
  button.setAttribute('aria-busy', String(state === ActionState.Pending));
  note.hidden = state === ActionState.Idle;
  switch (state) {
    case ActionState.Pending:
      label.textContent = 'Sending';
      note.textContent = '';
      break;
    case ActionState.Confirmed:
      label.textContent = 'Done';
      text.textContent = 'Done. The server has it.';
      note.textContent = 'Confirmed';
      announce('Confirmed');
      haptic('confirm');
      break;
    case ActionState.Saved:
      label.textContent = 'Saved';
      text.textContent = 'Saved on this device, not sent yet.';
      note.textContent = 'Saved on this device, not sent yet';
      announce('Saved on this device, not sent yet');
      haptic('confirm');
      break;
    case ActionState.Failed:
      label.textContent = 'Mark as done';
      note.textContent = 'Not sent. Nothing changed. Try again.';
      announce('Not sent. Nothing changed.', 'assertive');
      haptic('reject');
      break;
    default:
      label.textContent = 'Mark as done';
      iconUse.setAttribute('href', originalIcon);
  }
});

button.addEventListener('click', () =>
  action.run(
    () =>
      new Promise((resolve, reject) => {
        const outcome = $('g-outcome').value;
        setTimeout(() => (outcome === 'failed' ? reject(new Error('demo')) : resolve(outcome)), 900);
      }),
  ),
);
