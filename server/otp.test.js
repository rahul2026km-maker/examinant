import test from 'node:test';
import assert from 'node:assert/strict';
import { createOtpStore } from './otpStore.js';

const setup = () => {
  const clock = { now: 0 };
  return { clock, store: createOtpStore({ now: () => clock.now }) };
};
const wrongFor = (otp) => (otp === '111111' ? '222222' : '111111');

test('the right code works until it is removed', () => {
  const { store } = setup();
  const { otp } = store.issue('a@x.in');
  assert.match(otp, /^\d{6}$/);
  assert.equal(store.check('a@x.in', ` ${otp} `), null);
  assert.equal(store.check('a@x.in', otp), null);
  store.remove('a@x.in');
  assert.equal(store.check('a@x.in', otp).status, 400);
});

test('five wrong attempts cancel the code, even if the next one is right', () => {
  const { store } = setup();
  const { otp } = store.issue('a@x.in');
  for (let left = 4; left > 0; left -= 1) assert.match(store.check('a@x.in', wrongFor(otp)).error, new RegExp(`${left} attempt`));
  assert.equal(store.check('a@x.in', wrongFor(otp)).status, 429);
  assert.equal(store.check('a@x.in', otp).status, 400);
});

test('one email cannot affect another', () => {
  const { store } = setup();
  const a = store.issue('a@x.in');
  const b = store.issue('b@x.in');
  for (let i = 0; i < 5; i += 1) store.check('a@x.in', wrongFor(a.otp));
  assert.equal(store.check('b@x.in', b.otp), null);
});

test('codes expire after 10 minutes', () => {
  const { store, clock } = setup();
  const { otp } = store.issue('a@x.in');
  clock.now = 10 * 60_000;
  assert.equal(store.check('a@x.in', otp).status, 400);
});

test('five codes per hour, and a new code replaces the old one', () => {
  const { store, clock } = setup();
  const first = store.issue('a@x.in').otp;
  let last;
  for (let i = 0; i < 4; i += 1) last = store.issue('a@x.in').otp;
  if (first !== last) assert.equal(store.check('a@x.in', first).status, 400);
  assert.equal(store.issue('a@x.in').status, 429);
  clock.now = 60 * 60_000;
  assert.ok(store.issue('a@x.in').otp);
});
