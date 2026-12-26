import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import { createLiveRouter } from './liveRoutes.js';
import { buildRoomName } from './liveAccess.js';

const data = {
  'users': {
    student: { role: 'student', fullName: 'Asha' }, buyer: { role: 'student' }, refunded: { role: 'student' },
    batchOwner: { role: 'student' }, enrolled: { role: 'student' }, norole: {}, busy: { role: 'student' },
    teacher: { role: 'teacher', fullName: 'Ravi' }, admin: { role: 'admin' }, blocked: { role: 'admin', status: 'blocked' },
  },
  'live_classes': {
    done: { status: 'completed', isFree: true },
    paid: { status: 'live', isFree: false, price: 149, batchId: 'b1', roomName: 'Maths: Speed', streamUrl: 'secret', recordingUrl: 'secret', enrolledStudentIds: ['enrolled'] },
    free: { status: 'live', isFree: true, streamUrl: 'open' },
    batchOnly: { status: 'upcoming', batchId: 'b1', enrolledStudentIds: ['enrolled'] },
    freeBatch: { status: 'upcoming', batchId: 'b2' },
  },
  'courses': { b1: { accessType: 'paid' }, b2: { accessType: 'free' } },
  'purchases': {
    p1: { userId: 'buyer', itemId: 'paid', status: 'active', paymentId: 'pay_1' },
    p2: { userId: 'refunded', itemId: 'b1', status: 'refunded', paymentStatus: 'refunded', paymentId: 'pay_2' },
  },
  'users/refunded/enrollments': { e: { courseId: 'b1', status: 'active', paymentId: 'pay_2' } },
  'users/refunded/purchases': { u: { itemId: 'b1' } },
  'users/batchOwner/enrollments': { e: { courseId: 'b1', status: 'active', paymentId: 'pay_3' } },
};
const collection = (path) => {
  const rows = () => Object.entries(data[path] || {});
  const snap = (list) => ({ docs: list.map(([id, d]) => ({ id, data: () => d })) });
  return {
    get: async () => snap(rows()),
    where: (field, _op, value) => ({ get: async () => snap(rows().filter(([, d]) => d[field] === value)) }),
    doc: (id) => ({
      get: async () => ({ id, exists: !!data[path]?.[id], data: () => data[path]?.[id] }),
      collection: (name) => collection(`${path}/${id}/${name}`),
    }),
  };
};

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' },
});
let jaas = { appId: 'app1', keyId: 'key1', privateKey };
let server;
let base;
before(async () => {
  console.error = () => {};
  const app = express().use(express.json()).use('/api', createLiveRouter({
    db: { collection },
    verifyIdToken: async (t) => { if (t === 'bad') throw new Error('bad'); return { uid: t, email: `${t}@example.com` }; },
    getJaasConfig: () => jaas,
  }));
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://localhost:${server.address().port}/api`;
});
after(() => server.close());

const call = async (path, user, body) => {
  const res = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(user ? { Authorization: `Bearer ${user}` } : {}) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};
const token = (user, classId, extra) => call('/live-token', user, { classId, ...extra });

test('every route needs a valid login', async () => {
  for (const user of [undefined, 'bad']) {
    assert.equal((await call('/live-classes', user)).status, 401);
    assert.equal((await call('/live-classes/free', user)).status, 401);
    assert.equal((await token(user, 'free')).status, 401);
  }
  assert.equal((await token('blocked', 'free')).status, 403);
});

test('claiming to be an instructor or another user is ignored', async () => {
  const { status, body } = await token('student', 'free', { isInstructor: true, role: 'instructor', userId: 'admin', user: { role: 'admin' } });
  assert.equal(status, 200);
  assert.equal(body.isInstructor, false);
  const claims = jwt.verify(body.token, publicKey);
  assert.equal(claims.context.user.moderator, 'false');
  assert.equal(claims.context.features.recording, 'false');
  assert.match(claims.context.user.id, /^student_/);
});

test('teachers and admins are hosts, users without a role are not', async () => {
  for (const user of ['teacher', 'admin']) assert.equal((await token(user, 'paid')).body.isInstructor, true);
  assert.equal((await token('norole', 'free')).body.isInstructor, false);
  assert.equal((await token('norole', 'paid')).status, 403);
});

test('access to paid and batch classes', async () => {
  const expected = [
    ['student', 'paid', 403], ['buyer', 'paid', 200], ['batchOwner', 'paid', 200],
    ['refunded', 'paid', 403], ['refunded', 'batchOnly', 403],
    ['enrolled', 'paid', 403], ['enrolled', 'batchOnly', 200],
    ['student', 'batchOnly', 403], ['student', 'freeBatch', 200], ['student', 'free', 200],
  ];
  for (const [user, id, status] of expected) assert.equal((await token(user, id)).status, status, `${user} -> ${id}`);
});

test('token opens one room, taken from the database', async () => {
  const { body } = await token('buyer', 'paid', { roomId: 'other_room' });
  assert.equal(jwt.verify(body.token, publicKey).room, 'examinant_maths__speed');
  assert.equal(body.roomName, 'app1/examinant_maths__speed');
  assert.equal(buildRoomName({ id: 'AbC1' }), 'examinant_abc1');
  assert.equal(buildRoomName({ id: 'x', roomName: 'examinant_a_b' }), 'examinant_a_b');
});

test('unknown or malformed class IDs answer 404', async () => {
  for (const id of ['missing', '', 'a/b', 5, { a: 1 }, undefined, 'default-live-1']) assert.equal((await token('admin', id)).status, 404);
  assert.equal((await call('/live-classes/missing', 'admin')).status, 404);
});

test('private links are hidden without access', async () => {
  const locked = (await call('/live-classes/paid', 'student')).body.class;
  assert.equal(locked.hasAccess, false);
  for (const f of ['roomName', 'streamUrl', 'recordingUrl', 'enrolledStudentIds']) assert.equal(f in locked, false, f);
  assert.equal((await call('/live-classes/paid', 'buyer')).body.class.streamUrl, 'secret');
  const { classes } = (await call('/live-classes', 'student')).body;
  assert.equal(JSON.stringify(classes).includes('secret'), false);
  assert.deepEqual(classes.map((c) => c.status), ['live', 'live', 'upcoming', 'upcoming', 'completed']);
});

test('503 without 8x8 keys or with a broken key, and no internal details', async () => {
  const good = jaas;
  for (const bad of [{}, { ...good, privateKey: 'broken' }]) {
    jaas = bad;
    const { status, body } = await token('admin', 'free');
    assert.equal(status, 503);
    assert.equal(body.token, undefined);
    assert.doesNotMatch(body.error, /JAAS|key/i);
  }
  jaas = good;
});

test('too many token requests are refused', async () => {
  const statuses = [];
  for (let i = 0; i < 21; i++) statuses.push((await token('busy', 'free')).status);
  assert.equal(statuses[19], 200);
  assert.equal(statuses[20], 429);
});
