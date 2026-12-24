import { h } from '../../design/js/dom.js';
import { icon } from '../../design/js/icon.js';
import { tasks, fmtMonth, fmtTime, sameDay } from '../data.js';
import { statusChip, emptyState } from '../ui.js';

/** Activity list: month header, day label left of the cards, one tap target per row. */
export function calendar() {
  if (!tasks.length) return h('div', { class: 'fx-page' }, h('h1', { class: 'fx-type-headline-medium' }, 'Calendar'), emptyState('event', 'No activities'));
  const sorted = [...tasks].sort((a, b) => a.when - b.when);
  const out = [h('h1', { class: 'fx-type-headline-medium' }, 'Calendar')];
  let month = '';
  let lastDay = null;
  const now = new Date();
  for (const t of sorted) {
    const m = fmtMonth(t.when);
    if (m !== month) {
      month = m;
      out.push(h('h2', { class: 'fx-activity__month' }, m));
    }
    const first = !lastDay || !sameDay(lastDay, t.when);
    lastDay = t.when;
    const isToday = sameDay(t.when, now);
    out.push(
      h('div', { class: 'fx-activity__day' },
        h('div', { class: 'fx-activity__label', 'data-today': isToday ? 'true' : 'false' },
          first && h('span', { class: 'fx-activity__weekday' }, new Intl.DateTimeFormat(document.documentElement.lang, { weekday: 'short' }).format(t.when)),
          first && h('span', { class: 'fx-activity__number' }, String(t.when.getDate()), isToday && h('span', { class: 'fx-sr-only' }, ' today')),
        ),
        h('div', { class: 'fx-activity__cards' },
          h('div', { class: 'fx-card fx-card--link fx-row' },
            icon('event', { className: 'fx-row__icon' }),
            h('div', { class: 'fx-row__body' },
              h('a', { class: 'fx-card__link fx-row__title', href: `#/task/${t.id}` }, t.title),
              h('p', { class: 'fx-row__detail' }, fmtTime(t.when)),
              statusChip(t.status),
            ),
          ),
        ),
      ),
    );
  }
  return h('div', { class: 'fx-page' }, ...out);
}
