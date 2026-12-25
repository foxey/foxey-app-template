import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ActionController, ActionState } from '../design/js/action.js';
import { match } from '../templates/spa/public/src/router.js';
import { match as matchWebapp } from '../templates/webapp/public/src/router.js';
import { safeJoin, parseArgs } from '../scripts/dev-server.mjs';
import { contrast } from '../scripts/check-contrast.mjs';

test('action: pending -> confirmed, and a second run while pending does nothing', async () => {
  const c = new ActionController();
  const seen = [];
  c.subscribe((s) => seen.push(s));
  let calls = 0;
  const task = () => new Promise((ok) => setTimeout(() => (calls++, ok('confirmed')), 10));
  const first = c.run(task);
  await c.run(task);
  assert.equal(await first, ActionState.Confirmed);
  assert.equal(calls, 1);
  assert.deepEqual(seen, [ActionState.Pending, ActionState.Confirmed]);
  assert.equal(await c.run(task), ActionState.Confirmed, 'after done nothing runs again');
  assert.equal(calls, 1);
});

test('action: saved on device is its own state, failure allows an explicit retry', async () => {
  const saved = new ActionController();
  assert.equal(await saved.run(async () => 'saved'), ActionState.Saved);
  const failing = new ActionController();
  assert.equal(await failing.run(async () => { throw new Error('x'); }), ActionState.Failed);
  assert.equal(await failing.run(async () => 'confirmed'), ActionState.Confirmed);
});

for (const [name, m] of [['spa', match], ['webapp', matchWebapp]]) {
  test(`${name} router matches paths, params and trailing slashes`, () => {
    const routes = [{ path: '/' }, { path: '/about' }, { path: '/task/:id' }];
    assert.equal(m(routes, '')?.route.path, '/');
    assert.equal(m(routes, '#/')?.route.path, '/');
    assert.equal(m(routes, '#/about/')?.route.path, '/about');
    assert.deepEqual(m(routes, '#/task/a%20b?x=1')?.params, { id: 'a b' });
    assert.equal(m(routes, '#/nope'), null);
  });
}

test('dev server refuses paths outside its folder', () => {
  assert.equal(safeJoin('/srv/site', '../etc/passwd'), null);
  assert.equal(safeJoin('/srv/site', '%2e%2e/etc/passwd'), null);
  assert.equal(safeJoin('/srv/site', '/a/../../etc/passwd'), '/srv/site/etc/passwd', 'stays inside the folder');
  assert.equal(safeJoin('/srv/site', '/css/a.css'), '/srv/site/css/a.css');
  assert.deepEqual(parseArgs(['--root', 'x', '--mount', '/design=design', '--port', '1']), { root: 'x', mounts: [{ prefix: '/design', dir: 'design' }], spa: false, port: 1, host: '127.0.0.1' });
});

test('contrast helper: black on white is 21:1', () => {
  assert.equal(Math.round(contrast('#000000', '#ffffff')), 21);
});

test('dev server listens on localhost unless --host is given', () => {
  assert.equal(parseArgs([]).host, '127.0.0.1');
  assert.equal(parseArgs(['--host', '0.0.0.0']).host, '0.0.0.0');
});
