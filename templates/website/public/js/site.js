import { getTheme, setTheme } from '../design/js/theme.js';

// Theme toggle: system -> light -> dark. The button shows the current choice in words.
const button = document.getElementById('theme-toggle');
const order = ['system', 'light', 'dark'];
const names = { system: 'System', light: 'Light', dark: 'Dark' };

function show() {
  button.querySelector('span').textContent = `Theme: ${names[getTheme()]}`;
}
button.addEventListener('click', () => {
  setTheme(order[(order.indexOf(getTheme()) + 1) % order.length]);
  show();
});
show();
