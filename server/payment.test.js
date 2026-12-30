import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import express from 'express';
import { createPaymentRouter } from './paymentRoutes.js';
import { couponDiscount } from './paymentItems.js';

let data;
let orders;
let payments;
let calls;
let config;
const seed = () => {
  data = {
    'users': { asha: { role: 'student', fullName: 'Asha', email: 'asha@example.com' }, ravi: {}, blocked: { status: 'blocked' } },
    'courses': {
      paid: { title: 'JEE', status: 'published', accessType: 'paid', pricing: { amount: 499 }, examCategory: 'JEE', stats: { totalEnrollments: 4, rating: 5 } },
      draft: { title: 'D', status: 'draft', accessType: 'paid', pricing: { amount: 499 } },
      free: { title: 'F', status: 'published', accessType: 'free', pricing: { amount: 499 } },
    },
    'testSeries': {
      s299: { name: 'Mocks', status: 'published', pricing: { type: 'paid', amount: 299 } },
      batchOnly: { name: 'B', status: 'published', pricing: { type: 'paid', amount: 99 }, batchOnlyId: 'paid' },
    },
    'resources': {
      r1: { title: 'Notes', isApproved: true, isFree: false, price: 49.5 },
      pending: { title: 'P', isApproved: false, isFree: false, price: 49 },
      packed: { title: 'P', isApproved: true, isFree: false, price: 49, packageId: 'pack' },
    },
    'resource_packages': { pack: { title: 'Pack', status: 'published', isFree: false, price: 199 } },
    'purchases': {},
  };
  orders = {};
  payments = {};
  calls = [];
  config = { keyId: 'key', keySecret: 'secret', webhookSecret: 'hook' };
};

const merge = (a, b) => ({ ...a, ...Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v?.constructor === Object ? merge(a?.[k] || {}, v) : v])) });
const docRef = (path, id) => ({
  path, id,
  get: async () => ({ id, exists: !!data[path]?.[id], data: () => data[path]?.[id] }),
  collection: (name) => collection(`${path}/${id}/${name}`),
});
const collection = (path) => {
  const snap = (list) => ({ docs: list.map(([id, d]) => ({ id, data: () => d })) });
  const rows = () => Object.entries(data[path] || {});
  return {
    get: async () => snap(rows()),
    where: (field, _op, value) => ({ get: async () => snap(rows().filter(([, d]) => d[field] === value)) }),
    doc: (id) => docRef(path, id),
  };
};
const db = {
  collection,
  runTransaction: (run) => run({
    get: (ref) => ref.get(),
    set: (ref, value, options) => {
      data[ref.path] ||= {};
      data[ref.path][ref.id] = options?.merge ? merge(data[ref.path][ref.id], value) : value;
    },
  }),
};

const callApi = async (url, { method, body }) => {
  const path = url.replace('https://api.razorpay.com/v1', '');
  const input = body && JSON.parse(body);
  calls.push(`${method} ${path}`);
  const [, kind, id, action] = path.split('/');
  let result;
  if (method === 'POST' && kind === 'orders') {
    result = { id: `order_${Object.keys(orders).length + 1}`, ...input };
    orders[result.id] = result;
  } else if (action === 'capture') {
    result = payments[id] = { ...payments[id], status: 'captured' };
  } else {
    result = (kind === 'orders' ? orders : payments)[id];
  }
  return { ok: !!result, status: result ? 200 : 404, json: async () => result || {} };
};

let server;
let base;
before(async () => {
  console.error = () => {};
  const app = express()
    .use(express.json({ verify: (req, _res, buffer) => { req.rawBody = buffer; } }))
    .use('/api', createPaymentRouter({
      db, callApi, callsPerMinute: 1000, timestamp: () => 'now', getConfig: () => config,
      verifyIdToken: async (t) => { if (t === 'bad') throw new Error('bad'); return { uid: t }; },
    }));
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://localhost:${server.address().port}/api/payments`;
});
after(() => server.close());
beforeEach(seed);

const post = async (path, user, body, headers = {}) => {
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(user ? { Authorization: `Bearer ${user}` } : {}), ...headers },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};
const order = (itemType, itemId, extra, user = 'asha') => post('/order', user, { itemType, itemId, ...extra });
const sign = (text, secret) => createHmac('sha256', secret).update(text).digest('hex');
const pay = (orderId, id = 'pay_1', extra = {}) => {
  payments[id] = { id, order_id: orderId, amount: orders[orderId].amount, currency: 'INR', status: 'captured', ...extra };
};
const verify = (orderId, paymentId = 'pay_1', user = 'asha', signature = sign(`${orderId}|${paymentId}`, 'secret')) =>
  post('/verify', user, { orderId, paymentId, signature });

test('login is required and blocked accounts cannot pay', async () => {
  assert.equal((await order('course', 'paid', {}, null)).status, 401);
  assert.equal((await order('course', 'paid', {}, 'bad')).status, 401);
  assert.equal((await order('course', 'paid', {}, 'blocked')).status, 403);
  assert.equal((await post('/verify', null, {})).status, 401);
});

test('the price comes from the database, not from the browser', async () => {
  const { status, body } = await order('course', 'paid', { amount: 1, price: 1 });
  assert.equal(status, 200);
  assert.equal(body.amount, 49900);
  assert.equal(body.keyId, 'key');
  assert.equal(JSON.stringify(body).includes('secret'), false);
  assert.equal((await order('resource', 'r1')).body.amount, 4950);
  assert.equal((await order('resource', 'pack')).body.amount, 19900);
});

test('coupons are checked on the server', async () => {
  assert.equal((await order('testSeries', 's299', { coupon: 'ex14931jul' })).body.amount, 14900);
  assert.equal((await order('testSeries', 's299', { coupon: 'SAVE50' })).body.amount, 29900);
  assert.equal((await order('course', 'paid', { coupon: 'EX14931JUL' })).body.amount, 49900);
  assert.equal(couponDiscount('EX14931JUL', 499), 250);
});

test('items that are not for sale get no order', async () => {
  for (const [type, id] of [['course', 'draft'], ['course', 'free'], ['course', 'nope'], ['testSeries', 'batchOnly'],
    ['resource', 'pending'], ['resource', 'packed'], ['resource', 'res-5']]) {
    assert.equal((await order(type, id)).status, 404, `${type}/${id}`);
  }
  for (const [type, id] of [['constructor', 'x'], ['users', 'asha'], ['course', 'a/b'], ['course', '']]) {
    assert.equal((await order(type, id)).status, 400, `${type}/${id}`);
  }
  assert.deepEqual(calls, []);
});

test('a confirmed payment gives access once', async () => {
  const { body } = await order('course', 'paid');
  pay(body.orderId);
  for (let i = 0; i < 2; i += 1) assert.equal((await verify(body.orderId)).status, 200);

  const enrollment = data['users/asha/enrollments'].pay_1;
  assert.equal(enrollment.courseId, 'paid');
  assert.equal(enrollment.amountPaid, 499);
  assert.equal(data['users/asha/purchases'].pay_1.itemId, 'paid');
  assert.equal(data.purchases.pay_1.studentName, 'Asha');
  assert.equal(data.purchases.pay_1.userId, 'asha');
  assert.deepEqual(data.courses.paid.stats, { totalEnrollments: 5, rating: 5 });
  assert.equal((await order('course', 'paid')).status, 409);
});

test('a faked or changed payment gives nothing', async () => {
  const { body } = await order('course', 'paid');
  pay(body.orderId);
  assert.equal((await verify(body.orderId, 'pay_1', 'asha', 'f'.repeat(64))).status, 400);
  assert.equal((await verify(body.orderId, 'pay_1', 'asha', null)).status, 400);
  assert.equal((await verify(body.orderId, 'pay_1', 'ravi')).status, 400);
  pay(body.orderId, 'pay_low', { amount: 100 });
  assert.equal((await verify(body.orderId, 'pay_low')).status, 400);
  pay(body.orderId, 'pay_other', { order_id: 'order_x' });
  assert.equal((await verify(body.orderId, 'pay_other')).status, 400);
  for (const status of ['failed', 'created', 'refunded']) {
    pay(body.orderId, `pay_${status}`, { status });
    assert.equal((await verify(body.orderId, `pay_${status}`)).status, 400, status);
  }
  assert.deepEqual(data.purchases, {});
  assert.equal(data['users/asha/enrollments'], undefined);
});

test('an authorized payment is captured before access is given', async () => {
  const { body } = await order('testSeries', 's299');
  pay(body.orderId, 'pay_1', { status: 'authorized' });
  assert.equal((await verify(body.orderId)).status, 200);
  assert.ok(calls.includes('POST /payments/pay_1/capture'));
  const saved = data['users/asha/purchases'].pay_1;
  assert.equal(saved.seriesId, 's299');
  assert.equal(saved.type, 'series');
  assert.equal(data['users/asha/enrollments'], undefined);
});

test('a refunded purchase is not switched back on', async () => {
  const { body } = await order('resource', 'pack');
  pay(body.orderId);
  await verify(body.orderId);
  data.purchases.pay_1.status = 'refunded';
  await verify(body.orderId);
  assert.equal(data.purchases.pay_1.status, 'refunded');
});

test('the webhook gives access, and only when Razorpay signed it', async () => {
  const { body } = await order('resource', 'pack');
  pay(body.orderId);
  const event = { event: 'payment.captured', payload: { payment: { entity: { id: 'pay_1', order_id: body.orderId } } } };
  const send = (payload, secret) => post('/webhook', null, payload, { 'x-razorpay-signature': sign(JSON.stringify(payload), secret) });

  assert.equal((await send(event, 'wrong')).status, 400);
  assert.equal((await post('/webhook', null, event)).status, 400);
  assert.deepEqual(data.purchases, {});
  assert.equal((await send(event, 'hook')).status, 200);
  assert.equal(data.purchases.pay_1.resourceId, 'pack');
  // The app's own payments have no order
  assert.equal((await send({ ...event, payload: { payment: { entity: { id: 'pay_app' } } } }, 'hook')).status, 200);
  config = { ...config, webhookSecret: undefined };
  assert.equal((await send(event, 'hook')).status, 400);
});

test('missing Razorpay keys give a clear error', async () => {
  config = {};
  assert.equal((await order('course', 'paid')).status, 503);
  assert.equal((await verify('order_1')).status, 503);
});
