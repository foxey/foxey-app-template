// Client-side validation with inline errors: icon, text in the error colour, shown at the field, announced
// assertively (the error paragraph is role=alert).
// Nothing is sent: connect `send()` to your endpoint. Never show "sent" before the server has said 200.

const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');
const message = document.getElementById('message');
const counter = document.getElementById('message-counter');

const rules = {
  name: (v) => (v.trim() ? '' : 'This field is required.'),
  email: (v) => (!v.trim() ? 'This field is required.' : /^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter a valid email address.'),
  message: (v) => (v.trim() ? '' : 'This field is required.'),
};

function setError(input, text) {
  const box = document.getElementById(`${input.id}-error`);
  box.hidden = !text;
  box.querySelector('span').textContent = text;
  input.setAttribute('aria-invalid', String(Boolean(text)));
}

message.addEventListener('input', () => {
  counter.textContent = `${message.value.length} of 2000`;
});
for (const input of form.elements) {
  if (input.id in rules) {
    // A filled field that breaks a rule shows its error at once; the error goes when the field is valid again.
    input.addEventListener('input', () => input.value && setError(input, rules[input.id](input.value)));
    input.addEventListener('blur', () => input.value && setError(input, rules[input.id](input.value)));
  }
}

async function send(data) {
  // Replace with a real request. Resolve only after the server answered with success.
  throw new Error(`No endpoint configured (${Object.keys(data).length} fields)`);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  let first = null;
  for (const [id, rule] of Object.entries(rules)) {
    const input = document.getElementById(id);
    const text = rule(input.value);
    setError(input, text);
    if (text && !first) first = input;
  }
  if (first) {
    first.focus();
    return;
  }
  status.hidden = false;
  try {
    await send(Object.fromEntries(new FormData(form)));
    status.textContent = 'Message sent.';
  } catch {
    status.textContent = 'The message was not sent. Nothing was saved. Try again later.';
  }
});
