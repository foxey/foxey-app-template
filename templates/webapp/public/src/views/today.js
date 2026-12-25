import { h } from '../../design/js/dom.js';
import { isOnline } from '../../design/js/connectivity.js';
import { icon } from '../../design/js/icon.js';
import { ActionController, ActionState } from '../../design/js/action.js';
import { announce } from '../../design/js/announce.js';
import { haptic } from '../../design/js/haptics.js';
import { tasks, setStatus, fmtDate, sameDay } from '../data.js';
import { statusChip, linkCard } from '../ui.js';

export function greeting(now = new Date()) {
  const hour = now.getHours();
  return hour >= 6 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 18 ? 'Good afternoon' : 'Good evening';
}

/** Marks a task. Offline the result is "saved on this device", never "done": the server has not confirmed it. */
export function markTask(task, done) {
  const controller = new ActionController();
  const label = h('span', {}, 'Mark as done');
  const button = h('button', { class: 'fx-button fx-button--lg', type: 'button' }, icon('check'), label);
  const note = h('p', { class: 'fx-action-note', hidden: true });

  controller.subscribe((state) => {
    button.setAttribute('aria-busy', String(state === ActionState.Pending));
    if (state === ActionState.Pending) label.textContent = 'Saving';
    if (state === ActionState.Failed) {
      label.textContent = 'Mark as done';
      note.hidden = false;
      note.textContent = 'Not saved. Nothing changed. Try again.';
      announce('Not saved. Nothing changed.', 'assertive');
      haptic('reject');
    }
    if (state === ActionState.Confirmed || state === ActionState.Saved) {
      haptic('confirm');
      announce(state === ActionState.Saved ? 'Saved on this device, not sent' : 'Done');
      done(state);
    }
  });
  button.addEventListener('click', () =>
    controller.run(async () => {
      await new Promise((ok) => setTimeout(ok, 600)); // replace with the real request
      const result = isOnline() ? 'confirmed' : 'saved';
      setStatus(task.id, result === 'saved' ? 'pending' : 'done');
      return result;
    }),
  );
  return h('div', { class: 'fx-stack fx-stack--sm' }, button, note);
}

export function today() {
  const now = new Date();
  const todays = tasks.find((t) => sameDay(t.when, now));
  const others = tasks.filter((t) => t !== todays && t.when > now);

  const card = () => {
    if (!todays) return h('div', { class: 'fx-card' }, h('p', {}, 'Nothing planned for today.'));
    const body = h('article', { class: 'fx-card fx-stack' });
    const draw = () => {
      const open = todays.status === 'due' || todays.status === 'overdue';
      body.replaceChildren(
        h('h2', { class: 'fx-card__title' }, todays.title),
        h('p', { class: 'fx-card__text' }, fmtDate(todays.when)),
        statusChip(todays.status),
        open ? markTask(todays, draw) : h('a', { class: 'fx-button fx-button--tonal', href: `#/task/${todays.id}` }, icon('arrow-forward'), 'Details'),
      );
    };
    draw();
    return body;
  };

  const overdue = tasks.filter((t) => t.status === 'overdue');
  return h('div', { class: 'fx-page' },
    // Greeting first, then notices, then the card that matters today. Nothing else may sit above it.
    h('h1', { class: 'fx-type-headline-medium' }, greeting(now)),
    card(),
    ...others.map((t) => linkCard({ href: `#/task/${t.id}`, iconName: 'event', title: t.title, detail: fmtDate(t.when) })),
    overdue.length ? h('p', { class: 'fx-row' }, icon('warning'), `${overdue.length} overdue below`) : null,
    ...overdue.map((t) => linkCard({ href: `#/task/${t.id}`, iconName: 'warning', title: t.title, detail: fmtDate(t.when) })),
  );
}
