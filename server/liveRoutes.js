import express from 'express';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { buildRoomName, canJoinClass, getOwnedIds, isStaff, sortClasses, toPublicClass } from './liveAccess.js';
import { createRateLimit, createRequireUser } from './requireUser.js';

const CLASS_COLLECTIONS = ['live_classes', 'batch_live_classes'];
const TOKENS_PER_MINUTE = 20;

const toRecords = (snapshot) => snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));

/**
 * @param db            Firestore from the Admin SDK
 * @param verifyIdToken checks a Firebase ID token and returns its claims
 * @param getJaasConfig returns { appId, keyId, privateKey }
 */
export const createLiveRouter = ({ db, verifyIdToken, getJaasConfig }) => {
  const router = express.Router();

  const fail = (res, message, error) => {
    console.error(message, error);
    res.status(500).json({ success: false, error: message });
  };

  const requireUser = createRequireUser({ db, verifyIdToken });

  const findClass = async (id) => {
    if (typeof id !== 'string' || !id || id.length > 200 || id.includes('/')) return null;
    for (const name of CLASS_COLLECTIONS) {
      const snapshot = await db.collection(name).doc(id).get();
      if (snapshot.exists) return { ...snapshot.data(), id: snapshot.id };
    }
    return null;
  };

  /** Load the user's purchases once and return a check that works for any of the given classes. */
  const loadAccessCheck = async ({ uid, role }, classes) => {
    if (isStaff(role)) return () => true;

    const user = db.collection('users').doc(uid);
    const batchIds = [...new Set(classes.map((c) => c.batchId))]
      .filter((id) => typeof id === 'string' && id && !id.includes('/'));
    const [globalPurchases, userPurchases, enrollments, batches] = await Promise.all([
      db.collection('purchases').where('userId', '==', uid).get(),
      user.collection('purchases').get(),
      user.collection('enrollments').get(),
      Promise.all(batchIds.map((id) => db.collection('courses').doc(id).get())),
    ]);
    const ownedIds = getOwnedIds({
      globalPurchases: toRecords(globalPurchases),
      userPurchases: toRecords(userPurchases),
      enrollments: toRecords(enrollments),
    });
    const freeBatchIds = new Set(batches.filter((b) => b.exists && b.data().accessType === 'free').map((b) => b.id));
    return (liveClass) => canJoinClass({ role, uid, liveClass, ownedIds, freeBatchIds });
  };

  router.get('/live-classes', requireUser, async (req, res) => {
    try {
      const snapshots = await Promise.all(CLASS_COLLECTIONS.map((name) => db.collection(name).get()));
      const classes = sortClasses(snapshots.flatMap(toRecords));
      const hasAccess = await loadAccessCheck(req.user, classes);
      const list = classes.map((c) => toPublicClass(c, hasAccess(c), req.user.role));
      res.json({ success: true, count: list.length, classes: list });
    } catch (error) {
      fail(res, 'Could not load live classes.', error);
    }
  });

  router.get('/live-classes/:id', requireUser, async (req, res) => {
    try {
      const liveClass = await findClass(req.params.id);
      if (!liveClass) return res.status(404).json({ success: false, error: 'Live class not found.' });
      const hasAccess = await loadAccessCheck(req.user, [liveClass]);
      res.json({ success: true, class: toPublicClass(liveClass, hasAccess(liveClass), req.user.role) });
    } catch (error) {
      fail(res, 'Could not load this live class.', error);
    }
  });

  router.post('/live-token', requireUser, createRateLimit(TOKENS_PER_MINUTE), async (req, res) => {
    const { user } = req;
    let liveClass;
    try {
      liveClass = await findClass(req.body?.classId);
      if (!liveClass) return res.status(404).json({ success: false, error: 'Live class not found.' });
      const hasAccess = await loadAccessCheck(user, [liveClass]);
      if (!hasAccess(liveClass)) {
        return res.status(403).json({ success: false, error: 'You do not have access to this class.' });
      }
    } catch (error) {
      return fail(res, 'Could not check access to this class.', error);
    }

    try {
      const { appId, keyId, privateKey } = getJaasConfig();
      if (!appId || !keyId || !privateKey) throw new Error('JAAS_APP_ID, JAAS_API_KEY_ID or JAAS_PRIVATE_KEY is missing');

      const isInstructor = isStaff(user.role);
      const flag = isInstructor ? 'true' : 'false';
      const room = buildRoomName(liveClass);
      const name = user.profile.fullName || user.profile.name || user.tokenName || (isInstructor ? 'Instructor' : 'Student');
      const avatar = req.body.userAvatar;
      const now = Math.floor(Date.now() / 1000);

      const token = jwt.sign({
        aud: 'jitsi',
        iss: 'chat',
        iat: now,
        nbf: now - 10,
        exp: now + 3 * 60 * 60,
        sub: appId,
        room, // this class only; '*' would open every room
        context: {
          features: { livestreaming: flag, recording: flag, transcription: 'false', 'outbound-call': 'false' },
          user: {
            id: `${user.uid}_${randomUUID().slice(0, 8)}`, // unique per tab, so two tabs do not collide
            name: isInstructor ? `${name} (Host)` : name,
            email: user.email,
            avatar: typeof avatar === 'string' && avatar.startsWith('https://') ? avatar : '',
            moderator: flag,
          },
        },
      }, privateKey, { algorithm: 'RS256', header: { alg: 'RS256', typ: 'JWT', kid: keyId } });

      res.json({ success: true, token, mode: 'jaas', domain: '8x8.vc', appId, roomName: `${appId}/${room}`, isInstructor });
    } catch (error) {
      console.error('Could not sign the live class token:', error.message);
      res.status(503).json({ success: false, error: 'Live classes are not available right now. Please try again later.' });
    }
  });

  return router;
};
