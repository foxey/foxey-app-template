// Samples of the design system itself: tokens and components, plus two generic example pages. Every gallery includes
// these; a template adds its own Sections, Details and Flows pages on top (see templates/*/public/gallery/pages.js).
//
// The markup strings below are static, written here, and never contain data from outside the file.

import { h } from '../js/dom.js';
import { icon, spriteHref } from '../js/icon.js';
import { ActionController, ActionState } from '../js/action.js';
import { announce } from '../js/announce.js';
import { haptic } from '../js/haptics.js';
import { isOnline } from '../js/connectivity.js';

const tokensUrl = new URL('../tokens/tokens.json', import.meta.url).href;
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** Builds nodes from a static markup string; `{S}` becomes the icon sprite URL. */
function markup(html) {
  const t = document.createElement('template');
  t.innerHTML = html.replaceAll('{S}', spriteHref);
  return t.content;
}
const use = (name) => `<svg class="fx-icon" aria-hidden="true"><use href="{S}#icon-${name}"/></svg>`;

let tokensPromise;
const loadTokens = () => (tokensPromise ??= fetch(tokensUrl).then((r) => r.json()));

/** A placeholder that fills itself once tokens.json is loaded. */
function withTokens(build) {
  const host = h('div', { class: 'fx-stack fx-stack--sm' });
  loadTokens().then((tokens) => host.replaceChildren(build(tokens)), (e) => host.replaceChildren(`Could not load tokens.json: ${e.message}`));
  return host;
}

// ---------- Tokens ----------

function colourRoles() {
  return withTokens((tokens) => {
    const grid = h('div', { class: 'g-swatches' });
    const style = getComputedStyle(document.documentElement);
    for (const role of Object.keys(tokens.color.light)) {
      const v = `--md-sys-color-${kebab(role)}`;
      grid.append(h('div', { class: 'g-swatch' },
        h('div', { class: 'g-swatch__chip', style: `background: var(${v})` }),
        h('div', { class: 'g-swatch__name' }, role, h('code', {}, style.getPropertyValue(v).trim()))));
    }
    return h('div', { class: 'fx-stack fx-stack--sm' },
      h('p', { class: 'fx-card__text' }, 'Use the roles, never a hex value. Values are read from the active theme.'), grid);
  });
}

function statusColours() {
  return markup(`
    <p class="fx-card__text">Every status has an icon and a text label. Colour only reinforces.</p>
    <div class="fx-cluster">
      <span class="fx-status" data-status="due">${use('schedule')}Due</span>
      <span class="fx-status" data-status="done">${use('check-circle')}Done</span>
      <span class="fx-status" data-status="overdue">${use('warning')}Overdue</span>
      <span class="fx-status" data-status="stale">${use('history')}Data from 3 days ago</span>
      <span class="fx-status" data-status="pending">${use('sync')}Saved on this device, not sent</span>
      <span class="fx-status" data-status="inverse">${use('hourglass-top')}In progress</span>
    </div>`);
}

function typography() {
  return withTokens((tokens) => {
    const list = h('div', { class: 'fx-stack fx-stack--sm' });
    for (const [name, v] of Object.entries(tokens.typography.scale)) {
      list.append(h('p', { class: `fx-type-${name}` }, `${name} ${v.size}/${v.line} Aa Bb 123`));
    }
    return list;
  });
}

function shapeAndSpace() {
  const node = markup(`
    <div class="fx-cluster">
      <div class="g-shape" style="border-radius: var(--fx-radius-card)">card 14</div>
      <div class="g-shape" style="border-radius: var(--fx-radius-chip)">chip 8</div>
      <div class="g-shape" style="border-radius: var(--fx-radius-dialog)">dialog 28</div>
      <div class="g-shape" style="border-radius: var(--fx-radius-pill)">pill</div>
    </div>`);
  const wrap = h('div', { class: 'fx-stack' }, node);
  wrap.append(withTokens((tokens) => h('div', { class: 'fx-stack fx-stack--sm' },
    ...Object.entries(tokens.space).map(([name, px]) => h('div', { class: 'g-space' },
      h('span', { class: 'g-space__bar', style: `inline-size: var(--fx-space-${name})` }), `${name} ${px}`)))));
  return wrap;
}

function icons() {
  const host = h('div', { class: 'g-icons' });
  fetch(spriteHref).then((r) => r.text()).then((svg) => {
    const names = [...svg.matchAll(/id="icon-([a-z0-9-]+)"/g)].map((m) => m[1]);
    host.replaceChildren(...names.map((n) => h('div', { class: 'g-icon' }, icon(n), h('code', {}, n))));
  });
  return h('div', { class: 'fx-stack fx-stack--sm' },
    h('p', { class: 'fx-card__text' }, 'Material Symbols Rounded. An icon that carries meaning has a visible label next to it.'), host);
}

function logo() {
  return markup(`
    <p class="fx-card__text">Placeholder marks, drawn in three theme roles (fill, accent, line) so they follow light and dark.</p>
    <div class="fx-cluster">
      <figure class="fx-stack fx-stack--sm" style="align-items:center;margin:0"><svg viewBox="0 0 56 56" width="96" height="96" role="img" aria-label="Fox, front view"><use href="{S}#mark"/></svg><figcaption class="fx-card__text">mark</figcaption></figure>
      <figure class="fx-stack fx-stack--sm" style="align-items:center;margin:0"><svg viewBox="0 0 56 56" width="96" height="96" role="img" aria-label="Fox, side view"><use href="{S}#mark-side"/></svg><figcaption class="fx-card__text">mark-side</figcaption></figure>
    </div>`);
}

// ---------- Components ----------

function buttons() {
  return markup(`
    <div class="fx-cluster">
      <button class="fx-button" type="button">${use('check')}Primary</button>
      <button class="fx-button fx-button--tonal" type="button">${use('edit')}Tonal</button>
      <button class="fx-button fx-button--outlined" type="button">${use('refresh')}Outlined</button>
      <button class="fx-button fx-button--text" type="button">Text</button>
      <button class="fx-button fx-button--danger" type="button">${use('delete')}Remove</button>
      <button class="fx-button" type="button" disabled>${use('send')}Inactive</button>
      <button class="fx-button" type="button" aria-busy="true"><span class="fx-loading" aria-hidden="true"></span>Sending</button>
    </div>
    <button class="fx-button fx-button--lg fx-button--block" type="button">Large, full width</button>
    <a class="fx-back" href="#main">${use('arrow-back')}Back</a>
    <p class="fx-card__text">App-bar actions are the one place an icon can stand alone (label and tooltip say the same):</p>
    <div class="fx-cluster">
      <button class="fx-icon-button" type="button" aria-label="Choose date" title="Choose date">${use('calendar-today')}</button>
      <button class="fx-icon-button" type="button" aria-label="More" title="More">${use('more-horiz')}</button>
    </div>`);
}

function actionFeedback() {
  const outcome = h('select', { class: 'fx-field__control', id: 'g-outcome', style: 'inline-size:auto;min-block-size:3rem' },
    h('option', { value: 'confirmed' }, 'Confirmed'), h('option', { value: 'saved' }, 'Saved on this device'), h('option', { value: 'failed' }, 'Failed'));
  const text = h('p', { class: 'fx-card__text' }, 'Not done yet.');
  const label = h('span', {}, 'Mark as done');
  const button = h('button', { class: 'fx-button fx-button--lg', type: 'button' }, icon('check'), label);
  const note = h('p', { class: 'fx-action-note', hidden: true });
  const reset = h('button', { class: 'fx-button fx-button--text', type: 'button' }, icon('refresh'), 'Start again');
  let controller;
  const wire = () => {
    controller = new ActionController();
    label.textContent = 'Mark as done';
    text.textContent = 'Not done yet.';
    note.hidden = true;
    button.setAttribute('aria-busy', 'false');
    controller.subscribe((state) => {
      button.setAttribute('aria-busy', String(state === ActionState.Pending));
      note.hidden = state === ActionState.Pending;
      if (state === ActionState.Pending) label.textContent = 'Sending';
      if (state === ActionState.Confirmed) {
        label.textContent = 'Done';
        text.textContent = 'Done. The server has it.';
        note.textContent = 'Confirmed';
        announce('Confirmed');
        haptic('confirm');
      }
      if (state === ActionState.Saved) {
        label.textContent = 'Saved';
        text.textContent = 'Saved on this device, not sent yet.';
        note.textContent = 'Saved on this device, not sent yet';
        announce('Saved on this device, not sent yet');
        haptic('confirm');
      }
      if (state === ActionState.Failed) {
        label.textContent = 'Mark as done';
        note.textContent = 'Not sent. Nothing changed. Try again.';
        announce('Not sent. Nothing changed.', 'assertive');
        haptic('reject');
      }
    });
  };
  wire();
  reset.addEventListener('click', wire);
  button.addEventListener('click', () => controller.run(() => new Promise((ok, fail) => {
    // The Offline switch makes a success end as "saved on this device".
    const result = outcome.value === 'confirmed' && !isOnline() ? 'saved' : outcome.value;
    setTimeout(() => (result === 'failed' ? fail(new Error('demo')) : ok(result)), 900);
  })));
  return h('div', { class: 'fx-stack' },
    h('p', { class: 'fx-card__text' }, 'Idle, pending, then the chosen outcome. A second press while pending does nothing.'),
    h('label', { class: 'fx-field', style: 'flex-direction:row;align-items:center;gap:.5rem' }, h('span', { class: 'fx-field__label' }, 'Next outcome'), outcome),
    h('div', { class: 'fx-card fx-stack' }, h('h3', { class: 'fx-card__title' }, "Today's task"), text, button, note),
    h('div', {}, reset));
}

function notices() {
  return markup(`
    <div class="fx-notice-stack">
      <div class="fx-notice" role="status">${use('info')}<p class="fx-notice__text">Info: offline, cache age, sync pending. Not dismissable.</p></div>
      <div class="fx-notice fx-notice--caution" role="status">${use('warning')}<p class="fx-notice__text">Caution: a reduced mode or an advisory.</p></div>
      <div class="fx-notice fx-notice--critical" role="alert">${use('error')}<p class="fx-notice__text">Critical: something failed and needs attention.</p></div>
      <div class="fx-notice fx-notice--stale" role="status">${use('history')}<p class="fx-notice__text">Data older than 48 hours.</p></div>
    </div>`);
}

function cardsAndRows() {
  return markup(`
    <div class="fx-grid">
      <article class="fx-card"><h3 class="fx-card__title">Plain card</h3><p class="fx-card__text">14 px corners, 24 px padding. Actions sit inside the card.</p><div class="fx-card__actions"><button class="fx-button fx-button--tonal" type="button">Action</button></div></article>
      <article class="fx-card fx-card--tonal"><h3 class="fx-card__title">Tonal card</h3><p class="fx-card__text">Higher surface container.</p></article>
      <article class="fx-card fx-card--outlined"><h3 class="fx-card__title">Outlined card</h3><p class="fx-card__text">Outline variant border.</p></article>
    </div>
    <div class="fx-card fx-card--link fx-row">
      <svg class="fx-icon fx-row__icon" aria-hidden="true"><use href="{S}#icon-medication"/></svg>
      <div class="fx-row__body"><a class="fx-card__link fx-row__title" href="#main">Row that is one tap target</a><p class="fx-row__detail">Second line with one detail</p></div>
      <svg class="fx-icon fx-row__chevron" aria-hidden="true"><use href="{S}#icon-chevron-right"/></svg>
    </div>`);
}

function activityList() {
  return markup(`
    <div>
      <h3 class="fx-activity__month">November 2026</h3>
      <div class="fx-activity__day">
        <div class="fx-activity__label"><span class="fx-activity__weekday">Mon</span><span class="fx-activity__number">23</span></div>
        <div class="fx-activity__cards">
          <div class="fx-card fx-card--link fx-row"><svg class="fx-icon fx-row__icon" aria-hidden="true"><use href="{S}#icon-medication"/></svg><div class="fx-row__body"><a class="fx-card__link fx-row__title" href="#main">First thing of the day</a><p class="fx-row__detail"><span class="fx-status" data-status="done">${use('check-circle')}Done</span></p></div></div>
          <div class="fx-card fx-card--link fx-row"><svg class="fx-icon fx-row__icon" aria-hidden="true"><use href="{S}#icon-event"/></svg><div class="fx-row__body"><a class="fx-card__link fx-row__title" href="#main">Second thing</a><p class="fx-row__detail">10:30</p></div></div>
        </div>
      </div>
      <div class="fx-activity__day">
        <div class="fx-activity__label" data-today="true"><span class="fx-activity__weekday">Tue</span><span class="fx-activity__number">24<span class="fx-sr-only"> today</span></span></div>
        <div class="fx-activity__cards">
          <div class="fx-card fx-card--link fx-row"><svg class="fx-icon fx-row__icon" aria-hidden="true"><use href="{S}#icon-forum"/></svg><div class="fx-row__body"><a class="fx-card__link fx-row__title" href="#main">Today's item</a><p class="fx-row__detail">The day also says "today": never colour alone</p></div></div>
        </div>
      </div>
    </div>`);
}

function formFields() {
  return markup(`
    <div class="fx-grid">
      <div class="fx-field"><label class="fx-field__label" for="g-f-name">Name (required)</label><input class="fx-field__control" id="g-f-name" type="text" autocomplete="off"><p class="fx-field__hint">Helper text sits under the field.</p></div>
      <div class="fx-field"><label class="fx-field__label" for="g-f-err">Value (required)</label><input class="fx-field__control" id="g-f-err" type="text" value="abc" aria-invalid="true" aria-describedby="g-f-err-msg"><p class="fx-field__error" id="g-f-err-msg">${use('error')}Enter a valid number.</p></div>
      <div class="fx-field"><label class="fx-field__label" for="g-f-msg">Message (optional)</label><textarea class="fx-field__control" id="g-f-msg" rows="3" maxlength="2000"></textarea><p class="fx-field__counter">1850 of 2000</p></div>
    </div>`);
}

function choices() {
  return markup(`
    <div class="fx-stack fx-stack--sm">
      <label class="fx-switch-row"><span><span class="fx-switch-row__title">Notifications</span><span class="fx-switch-row__hint">The whole row toggles. The state is spoken.</span></span><input class="fx-switch" type="checkbox" role="switch" checked></label>
      <label class="fx-switch-row"><span><span class="fx-switch-row__title">Haptics</span></span><input class="fx-switch" type="checkbox" role="switch"></label>
      <label class="fx-choice-row"><input type="checkbox"> A checkbox is for multiple choice</label>
      <label class="fx-choice-row"><input type="radio" name="g-radio" checked> A radio is for one of a few</label>
    </div>`);
}

function detailRows() {
  return markup(`
    <dl class="fx-detail-list">
      <div class="fx-detail-row"><dt>Label above value</dt><dd>Long values wrap at 200% font size and are never truncated, even a very long address or description.</dd></div>
      <div class="fx-detail-row"><dt>Another fact</dt><dd>Only facts that exist are shown. A missing fact has no row.</dd></div>
    </dl>`);
}

function dialog() {
  const frag = markup(`
    <div><button class="fx-button fx-button--outlined" type="button" data-open>Open dialog</button></div>
    <dialog class="fx-dialog" aria-labelledby="g-dialog-title">
      <h3 class="fx-dialog__title" id="g-dialog-title">Mark as done afterwards?</h3>
      <p>Actions are stacked at full width, safest first, each with icon and visible label. A tap outside or Escape is Cancel.</p>
      <div class="fx-dialog__actions">
        <button class="fx-button" type="button" data-close>${use('forum')}Contact</button>
        <button class="fx-button fx-button--outlined" type="button" data-close>${use('check-circle')}Yes, mark as done</button>
        <button class="fx-button fx-button--text" type="button" data-close>${use('close')}Cancel</button>
      </div>
    </dialog>`);
  const box = h('div', {}, frag);
  const d = box.querySelector('dialog');
  box.querySelector('[data-open]').addEventListener('click', () => d.showModal());
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('[data-close]')) d.close();
  });
  return box;
}

function emptyState() {
  return markup(`
    <div class="fx-empty" style="min-block-size:16rem">
      <div class="fx-empty__art">${use('search')}</div>
      <p class="fx-empty__text">No activities. The text carries the meaning; the picture is decoration.</p>
    </div>`);
}

function navigation() {
  return markup(`
    <p class="fx-card__text">Bottom bar on compact windows, rail from 600 px. Labels always visible. This gallery uses the same bar.</p>
    <nav class="fx-nav" aria-label="Example" style="position:static;block-size:auto;inline-size:auto;border-radius:var(--fx-radius-card)">
      <ul class="fx-nav__list" role="list" style="flex-direction:row;padding-block:.5rem">
        <li><a class="fx-nav__item" href="#main" aria-current="page"><span class="fx-nav__indicator">${use('home-fill')}</span>Today</a></li>
        <li><a class="fx-nav__item" href="#main"><span class="fx-nav__indicator">${use('calendar-today')}</span>Calendar</a></li>
        <li><a class="fx-nav__item" href="#main"><span class="fx-nav__indicator">${use('forum')}</span><span class="fx-badge" aria-hidden="true">3</span>Contact<span class="fx-sr-only">, 3 unread</span></a></li>
        <li><a class="fx-nav__item" href="#main"><span class="fx-nav__indicator">${use('more-horiz')}</span>More</a></li>
      </ul>
    </nav>`);
}

function loading() {
  return markup('<p role="status" class="fx-cluster"><span class="fx-loading" aria-hidden="true"></span> Loading</p>');
}

export const baseSections = [
  { id: 'colour-roles', category: 'tokens', title: 'Colour roles', render: colourRoles },
  { id: 'status-colours', category: 'tokens', title: 'Status colours', render: statusColours },
  { id: 'typography', category: 'tokens', title: 'Typography (Figtree, Material 3 scale)', render: typography },
  { id: 'shape-space', category: 'tokens', title: 'Shape and spacing', render: shapeAndSpace },
  { id: 'icons', category: 'tokens', title: 'Icons', render: icons },
  { id: 'logo', category: 'tokens', title: 'Logo', render: logo },
  { id: 'buttons', category: 'components', title: 'Buttons', render: buttons },
  { id: 'action-feedback', category: 'components', title: 'Action feedback', render: actionFeedback },
  { id: 'notices', category: 'components', title: 'Notices', render: notices },
  { id: 'cards-rows', category: 'components', title: 'Cards and rows', render: cardsAndRows },
  { id: 'activity-list', category: 'components', title: 'Activity list', render: activityList },
  { id: 'form-fields', category: 'components', title: 'Form fields', render: formFields },
  { id: 'choices', category: 'components', title: 'Switches and choices', render: choices },
  { id: 'detail-rows', category: 'components', title: 'Detail rows', render: detailRows },
  { id: 'dialog', category: 'components', title: 'Dialog', render: dialog },
  { id: 'empty-state', category: 'components', title: 'Empty state', render: emptyState },
  { id: 'navigation', category: 'components', title: 'Navigation', render: navigation },
  { id: 'loading', category: 'components', title: 'Loading', render: loading },
];

// ---------- Generic example pages ----------

function exampleDetail() {
  return markup(`
    <div class="fx-flow">
      <div class="fx-flow__content">
        <h1 class="fx-type-headline-small">Detail page</h1>
        <p class="fx-type-headline-medium">One hero fact</p>
        <span class="fx-status" data-status="due">${use('schedule')}Not done yet</span>
        <dl class="fx-detail-list">
          <div class="fx-detail-row"><dt>Date</dt><dd>Tuesday 24 November</dd></div>
          <div class="fx-detail-row"><dt>Note</dt><dd>Label above value. A fact the data does not have gets no row.</dd></div>
        </dl>
      </div>
      <div class="fx-flow__actions"><button class="fx-button fx-button--lg" type="button">${use('check')}One primary action</button></div>
    </div>`);
}

/** Three steps that share one action area: the buttons do not move whatever the content height. */
function exampleFlow() {
  const steps = [
    ['Step 1 of 3', 'Short text.'],
    ['Step 2 of 3', 'Much longer text that takes several lines, so the content area grows. The action area below stays exactly where it was on the previous step, because only the content varies between steps of one flow.'],
    ['Step 3 of 3', 'Done. The buttons were in the same place on every step.'],
  ];
  let i = 0;
  const content = h('div', { class: 'fx-flow__content' });
  const nextLabel = h('span', {}, 'Next');
  const next = h('button', { class: 'fx-button fx-button--lg', type: 'button' }, icon('arrow-forward'), nextLabel);
  const restart = h('button', { class: 'fx-button fx-button--lg fx-button--text', type: 'button' }, icon('refresh'), 'Start again');
  // Both actions are always there and always do something, so the action area is identical on every step.
  const draw = () => {
    content.replaceChildren(h('h1', { class: 'fx-type-headline-small' }, steps[i][0]), h('p', {}, steps[i][1]));
    nextLabel.textContent = i === steps.length - 1 ? 'Finish' : 'Next';
  };
  next.addEventListener('click', () => {
    i = i === steps.length - 1 ? 0 : i + 1;
    draw();
    announce(i === 0 ? 'Finished. Back at step 1 of 3' : steps[i][0]);
  });
  restart.addEventListener('click', () => { i = 0; draw(); announce(steps[0][0]); });
  draw();
  return h('div', { class: 'fx-flow' }, content, h('div', { class: 'fx-flow__actions' }, next, restart));
}

export const basePages = [
  { id: 'example-detail', category: 'details', title: 'Detail page (example layout)', render: exampleDetail },
  { id: 'example-flow', category: 'flows', title: 'Full-screen flow (three steps, buttons do not move)', render: exampleFlow },
];
