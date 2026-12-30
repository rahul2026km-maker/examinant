import express from 'express';
import { createHmac, timingSafeEqual } from 'crypto';
import { getOwnedIds } from './liveAccess.js';
import { ITEM_COLLECTIONS, buildPurchase, priceItem } from './paymentItems.js';
import { createRateLimit, createRequireUser } from './requireUser.js';

const toRecords = (snapshot) => snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
const isId = (value) => typeof value === 'string' && value.length > 0 && value.length <= 200 && !value.includes('/');

/** Compare an HMAC-SHA256 signature without leaking how much of it matched. */
export const isValidSignature = (body, signature, secret) => {
  if (!secret || typeof signature !== 'string') return false;
  const expected = Buffer.from(createHmac('sha256', secret).update(body).digest('hex'));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
};

/**
 * The price is read from the database and access is given only after Razorpay confirms the payment.
 *
 * @param db             Firestore from the Admin SDK
 * @param verifyIdToken  checks a Firebase ID token and returns its claims
 * @param getConfig      returns { keyId, keySecret, webhookSecret }
 * @param timestamp      returns the server time value stored on records
 * @param callApi        replaces fetch in tests
 * @param callsPerMinute limit for each user
 */
export const createPaymentRouter = ({ db, verifyIdToken, getConfig, timestamp, callApi = fetch, callsPerMinute = 20 }) => {
  const router = express.Router();
  const requireUser = createRequireUser({ db, verifyIdToken });
  const rateLimit = createRateLimit(callsPerMinute);

  const razorpay = async (path, body) => {
    const { keyId, keySecret } = getConfig();
    const response = await callApi(`https://api.razorpay.com/v1${path}`, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(15_000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`Razorpay ${path.split('/')[1]}: ${data.error?.description || response.status}`);
    return data;
  };

  const requireKeys = (req, res, next) => {
    const { keyId, keySecret } = getConfig();
    if (keyId && keySecret) return next();
    console.error('RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is missing');
    res.status(503).json({ success: false, error: 'Payments are not available right now. Please try again later.' });
  };

  const findItem = async (itemType, itemId) => {
    for (const collection of ITEM_COLLECTIONS[itemType]) {
      const snapshot = await db.collection(collection).doc(itemId).get();
      if (snapshot.exists) return { collection, data: snapshot.data() };
    }
    return { collection: null, data: null };
  };

  const ownsItem = async (uid, itemId) => {
    const user = db.collection('users').doc(uid);
    const [globalPurchases, userPurchases, enrollments] = await Promise.all([
      db.collection('purchases').where('userId', '==', uid).get(),
      user.collection('purchases').get(),
      user.collection('enrollments').get(),
    ]);
    return getOwnedIds({
      globalPurchases: toRecords(globalPurchases),
      userPurchases: toRecords(userPurchases),
      enrollments: toRecords(enrollments),
    }).has(itemId);
  };

  /** Check the payment with Razorpay and give access. Safe to run twice: records use the payment ID as their ID. */
  const completePurchase = async ({ orderId, paymentId, expectedUid }) => {
    let [order, payment] = await Promise.all([razorpay(`/orders/${orderId}`), razorpay(`/payments/${paymentId}`)]);
    const { uid, itemType, itemId } = order.notes || {};
    if (!isId(uid) || !isId(itemId) || !Object.hasOwn(ITEM_COLLECTIONS, itemType || '')) return { ignored: true };
    if (expectedUid && uid !== expectedUid) return { error: 'This payment belongs to another account.' };
    if (payment.order_id !== orderId || payment.amount !== order.amount || payment.currency !== order.currency) {
      return { error: 'This payment does not match the order.' };
    }
    if (payment.status === 'authorized') {
      try {
        payment = await razorpay(`/payments/${paymentId}/capture`, { amount: order.amount, currency: order.currency });
      } catch (error) {
        // The webhook or Razorpay's auto-capture may have captured it in the meantime
        payment = await razorpay(`/payments/${paymentId}`);
        if (payment.status !== 'captured') throw error;
      }
    }
    if (payment.status !== 'captured') return { error: 'This payment is not complete.' };

    const { data } = await findItem(itemType, itemId);
    const title = data?.title || data?.name || order.notes.title || 'Untitled';
    const category = data?.examCategory || (itemType === 'resource' ? 'Resource' : 'General');
    const price = order.amount / 100;
    const purchase = buildPurchase({
      itemType, itemId, title, category, subCategory: data?.examSubCategory, price, paymentId, orderId,
    });

    const userRef = db.collection('users').doc(uid);
    const globalRef = db.collection('purchases').doc(paymentId);
    const courseRef = itemType === 'course' ? db.collection('courses').doc(itemId) : null;
    await db.runTransaction(async (tx) => {
      const [existing, profileSnap, courseSnap] = await Promise.all([
        tx.get(globalRef), tx.get(userRef), courseRef ? tx.get(courseRef) : null,
      ]);
      if (existing.exists) return;
      const profile = profileSnap.data() || {};
      const now = timestamp();

      tx.set(globalRef, {
        ...purchase,
        purchaseDate: now,
        userId: uid,
        studentName: profile.fullName || profile.displayName || profile.name || 'Student',
        studentEmail: profile.email || payment.email || '',
        studentMobile: profile.mobile || profile.phone || payment.contact || '',
      });
      tx.set(userRef.collection('purchases').doc(paymentId), { ...purchase, purchaseDate: now });
      if (courseRef) {
        tx.set(userRef.collection('enrollments').doc(paymentId), {
          id: paymentId,
          userId: uid,
          courseId: itemId,
          courseTitle: title,
          thumbnailUrl: data?.thumbnailUrl || '',
          source: 'purchase',
          paymentId,
          amountPaid: price,
          status: 'active',
          enrolledAt: now,
          progressPercent: 0,
        });
        if (courseSnap.exists) {
          const total = Number(courseSnap.data().stats?.totalEnrollments) || 0;
          tx.set(courseRef, { stats: { totalEnrollments: total + 1 } }, { merge: true });
        }
      }
    });
    return { itemType, itemId };
  };

  router.post('/payments/order', requireUser, rateLimit, requireKeys, async (req, res) => {
    const { itemType, itemId, coupon } = req.body || {};
    if (!Object.hasOwn(ITEM_COLLECTIONS, String(itemType)) || !isId(itemId)) {
      return res.status(400).json({ success: false, error: 'Invalid item.' });
    }
    try {
      const { collection, data } = await findItem(itemType, itemId);
      const item = priceItem({ itemType, collection, data, coupon });
      if (item.error) return res.status(404).json({ success: false, error: item.error });
      if (await ownsItem(req.user.uid, itemId)) {
        return res.status(409).json({ success: false, error: 'You already have access to this item.' });
      }

      const order = await razorpay('/orders', {
        amount: Math.round(item.amount * 100),
        currency: 'INR',
        receipt: `ex_${Date.now()}`,
        notes: { uid: req.user.uid, itemType, itemId, title: String(item.title).slice(0, 200) },
      });
      res.json({
        success: true, orderId: order.id, amount: order.amount, currency: order.currency,
        keyId: getConfig().keyId, title: item.title,
      });
    } catch (error) {
      console.error('Could not create the payment order:', error.message);
      res.status(502).json({ success: false, error: 'Could not start the payment. You have not been charged. Please try again.' });
    }
  });

  router.post('/payments/verify', requireUser, rateLimit, requireKeys, async (req, res) => {
    const { orderId, paymentId, signature } = req.body || {};
    if (!isId(orderId) || !isId(paymentId)
      || !isValidSignature(`${orderId}|${paymentId}`, signature, getConfig().keySecret)) {
      return res.status(400).json({ success: false, error: 'This payment could not be verified.' });
    }
    try {
      const result = await completePurchase({ orderId, paymentId, expectedUid: req.user.uid });
      if (result.error || result.ignored) {
        return res.status(400).json({ success: false, error: result.error || 'This payment could not be verified.' });
      }
      res.json({ success: true, ...result });
    } catch (error) {
      console.error('Could not confirm the payment:', paymentId, error.message);
      res.status(502).json({ success: false, error: 'Could not confirm the payment yet.' });
    }
  });

  // Razorpay calls this itself, so a student who closes the page after paying still gets access
  router.post('/payments/webhook', async (req, res) => {
    if (!isValidSignature(req.rawBody || '', req.headers['x-razorpay-signature'], getConfig().webhookSecret)) {
      return res.status(400).json({ success: false, error: 'Invalid signature.' });
    }
    const payment = req.body?.payload?.payment?.entity;
    const isPaid = ['payment.captured', 'order.paid'].includes(req.body?.event);
    // Payments without an order come from older app versions, which record the purchase themselves
    if (!isPaid || !isId(payment?.id) || !isId(payment?.order_id)) return res.json({ success: true });
    try {
      const result = await completePurchase({ orderId: payment.order_id, paymentId: payment.id });
      if (result.error) console.error('Webhook payment not accepted:', payment.id, result.error);
      res.json({ success: true });
    } catch (error) {
      console.error('Webhook failed, Razorpay will retry:', payment.id, error.message);
      res.status(500).json({ success: false });
    }
  });

  return router;
};
