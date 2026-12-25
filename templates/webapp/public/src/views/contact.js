import { h } from '../../design/js/dom.js';
import { isOnline } from '../../design/js/connectivity.js';
import { icon } from '../../design/js/icon.js';
import { emptyState } from '../ui.js';

const MAX = 2000;

/** Sending needs a connection: offline there is an instruction instead of a disabled form. */
export function contact() {
  const heading = h('h1', { class: 'fx-type-headline-medium' }, 'Contact');
  if (!isOnline()) {
    return h('div', { class: 'fx-page' }, heading,
      h('div', { class: 'fx-notice fx-notice--caution', role: 'status' }, icon('cloud-off'),
        h('p', { class: 'fx-notice__text' }, 'Messages cannot be sent without a connection. Contact us by another way.')));
  }
  const input = h('textarea', { class: 'fx-field__control', id: 'msg', rows: '4', 'aria-describedby': 'msg-counter' });
  const counter = h('p', { class: 'fx-field__counter', id: 'msg-counter', 'aria-live': 'polite' });
  const send = h('button', { class: 'fx-button fx-button--lg', type: 'button', disabled: true }, icon('send'), 'Send');
  // Inactive (disabled, same size, icon and label) while the text is empty or too long. Enter is a line break.
  const update = () => {
    const n = [...input.value.trim()].length;
    send.disabled = n === 0 || n > MAX;
    counter.textContent = n >= 1800 ? `${n} of ${MAX}` : '';
  };
  input.addEventListener('input', update);
  return h('div', { class: 'fx-page' }, heading,
    emptyState('forum', 'No messages yet'),
    h('div', { class: 'fx-field' }, h('label', { class: 'fx-field__label', for: 'msg' }, 'Message'), input, counter),
    h('div', {}, send),
  );
}
