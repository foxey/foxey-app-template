import { h } from '../../design/js/dom.js';
import { icon } from '../../design/js/icon.js';
import { getTask, setStatus, fmtDate, fmtTime } from '../data.js';
import { statusChip, backRow } from '../ui.js';
import { markTask } from './today.js';
import { notFound } from './not-found.js';

/** Full-screen flow: back row, title, hero with status, detail rows, one primary action anchored at the bottom.
 *  Only facts that exist are shown: no dash, no placeholder. */
export function detail({ id }) {
  const task = getTask(id);
  if (!task) return notFound();

  const content = h('div', { class: 'fx-flow__content' });
  const actions = h('div', { class: 'fx-flow__actions' });
  const dialog = h('dialog', { class: 'fx-dialog', 'aria-labelledby': 'undo-title' },
    h('h2', { class: 'fx-dialog__title', id: 'undo-title' }, 'Undo?'),
    h('p', {}, 'This marks the task as not done again.'),
    h('div', { class: 'fx-dialog__actions' },
      h('button', { class: 'fx-button', type: 'button', onclick: () => { setStatus(task.id, 'due'); dialog.close(); draw(); } }, icon('check'), 'Yes, undo'),
      h('button', { class: 'fx-button fx-button--text', type: 'button', onclick: () => dialog.close() }, icon('close'), 'Cancel')));

  function draw() {
    content.replaceChildren(
      backRow('#/'),
      h('h1', { class: 'fx-type-headline-small' }, 'Task'),
      h('p', { class: 'fx-type-headline-medium' }, task.title),
      statusChip(task.status),
      h('dl', { class: 'fx-detail-list' },
        h('div', { class: 'fx-detail-row' }, h('dt', {}, 'Date'), h('dd', {}, fmtDate(task.when))),
        h('div', { class: 'fx-detail-row' }, h('dt', {}, 'Time'), h('dd', {}, fmtTime(task.when))),
        task.note && h('div', { class: 'fx-detail-row' }, h('dt', {}, 'Note'), h('dd', {}, task.note)),
      ),
    );
    const open = task.status === 'due' || task.status === 'overdue';
    // Undoing changes what others see, so it always asks first. Marking a routine task does not.
    actions.replaceChildren(
      open
        ? markTask(task, draw)
        : h('button', { class: 'fx-button fx-button--lg fx-button--outlined', type: 'button', onclick: () => dialog.showModal() }, icon('refresh'), 'Undo'),
    );
  }
  draw();
  return h('div', { class: 'fx-flow' }, content, actions, dialog);
}
