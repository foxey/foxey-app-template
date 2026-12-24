import { h } from '../../design/js/dom.js';
import { icon } from '../../design/js/icon.js';
import { ActionController, ActionState } from '../../design/js/action.js';
import { announce } from '../../design/js/announce.js';
import { haptic } from '../../design/js/haptics.js';

/** A button that follows the action feedback rules: idle, pending, confirmed or failed, never double-submits. */
function actionDemo() {
  const controller = new ActionController();
  const note = h('p', { class: 'fx-action-note', hidden: true });
  const label = h('span', {}, 'Save');
  const button = h('button', { class: 'fx-button fx-button--lg', type: 'button' }, icon('check'), label);

  controller.subscribe((state) => {
    button.setAttribute('aria-busy', String(state === ActionState.Pending));
    note.hidden = state === ActionState.Idle || state === ActionState.Pending;
    if (state === ActionState.Pending) label.textContent = 'Saving';
    if (state === ActionState.Confirmed) {
      label.textContent = 'Saved';
      note.textContent = 'Saved';
      announce('Saved');
      haptic('confirm');
    }
    if (state === ActionState.Failed) {
      label.textContent = 'Save';
      note.textContent = 'Not saved. Nothing changed. Try again.';
      announce('Not saved. Nothing changed.', 'assertive');
      haptic('reject');
    }
  });
  // Replace the timer with a real request. Resolve 'confirmed' only after the server said so.
  button.addEventListener('click', () => controller.run(() => new Promise((ok) => setTimeout(() => ok('confirmed'), 800))));
  return h('div', { class: 'fx-stack fx-stack--sm' }, button, note);
}

export function components() {
  return h('div', { class: 'fx-stack fx-stack--lg' },
    h('h1', { class: 'fx-type-headline-large' }, 'Components'),
    h('p', { class: 'fx-reading' }, 'A short tour. The full list is in design/gallery/.'),
    h('div', { class: 'fx-notice fx-notice--caution', role: 'status' }, icon('warning'), h('p', { class: 'fx-notice__text' }, 'Caution notice with a fixed icon.')),
    h('div', { class: 'fx-cluster' },
      h('span', { class: 'fx-status', 'data-status': 'done' }, icon('check-circle'), 'Done'),
      h('span', { class: 'fx-status', 'data-status': 'pending' }, icon('sync'), 'Saved on this device, not sent'),
    ),
    h('article', { class: 'fx-card fx-stack' }, h('h2', { class: 'fx-card__title' }, 'Action feedback'), actionDemo()),
  );
}
