// Gallery pages for this website: every page, shown in a frame that follows the gallery's Dark and Text size
// switches. Add a page for every new HTML page or state. Form states are made by filling in and submitting the real
// form; the contact form has no endpoint, so nothing is sent.

import { h } from '../design/js/dom.js';

/** Copies the gallery's forced theme and text size into the framed page. */
function syncFrame(frame) {
  const doc = frame.contentDocument;
  if (!doc) return;
  const root = document.documentElement;
  if (root.dataset.theme) doc.documentElement.dataset.theme = root.dataset.theme;
  doc.documentElement.style.fontSize = root.style.fontSize;
}

/** A page of the site in a frame. `prepare(doc)` runs after it loaded, to put it in a state. */
function framed(id, category, title, src, prepare) {
  return {
    id, category, title, src,
    render(ctx = {}) {
      const frame = h('iframe', { class: 'g-frame', src: `../${src}`, title: `${title} (framed page)` });
      frame.addEventListener('load', () => {
        syncFrame(frame);
        if (!prepare) return;
        // In the all-pages preview a sample must not take focus or scroll the gallery: produce the state, then give
        // focus and the scroll position back. On its own page the focus move is part of the state being shown.
        const x = window.scrollX;
        const y = window.scrollY;
        prepare(frame.contentDocument);
        if (ctx.preview) {
          frame.contentDocument.activeElement?.blur();
          window.scrollTo(x, y);
        }
      });
      return frame;
    },
  };
}

const submit = (doc) => doc.getElementById('contact-form')?.requestSubmit();
function fillAndSubmit(doc) {
  const set = (id, value) => {
    const el = doc.getElementById(id);
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  set('name', 'Anna Test');
  set('email', 'anna@example.org');
  set('message', 'A test message from the design gallery.');
  submit(doc);
}
function invalidEmail(doc) {
  const el = doc.getElementById('email');
  el.value = 'not-an-address';
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

export const appPages = [
  framed('home', 'sections', 'Home', 'index.html'),
  framed('about', 'details', 'About', 'about.html'),
  framed('contact', 'flows', 'Contact (empty form)', 'contact.html'),
  framed('contact-invalid', 'flows', 'Contact (a filled field breaks a rule: error at once)', 'contact.html', invalidEmail),
  framed('contact-errors', 'flows', 'Contact (Send with empty fields: inline errors, focus on the first)', 'contact.html', submit),
  framed('contact-not-sent', 'flows', 'Contact (Send fails: "not sent" message, nothing saved)', 'contact.html', fillAndSubmit),
  framed('not-found', 'flows', 'Page not found', '404.html'),
];
