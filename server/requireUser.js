/**
 * Express middleware that sets req.user. The user ID comes from the Firebase ID token and the role from
 * the database, never from the request body.
 */
export const createRequireUser = ({ db, verifyIdToken }) => async (req, res, next) => {
  const idToken = (req.headers.authorization || '').match(/^Bearer (.+)$/i)?.[1];
  if (!idToken) return res.status(401).json({ success: false, error: 'Please log in first.' });

  let claims;
  try {
    claims = await verifyIdToken(idToken);
  } catch {
    return res.status(401).json({ success: false, error: 'Your login has expired. Please log in again.' });
  }

  try {
    const profile = (await db.collection('users').doc(claims.uid).get()).data() || {};
    if (profile.status === 'blocked') {
      return res.status(403).json({ success: false, error: 'Your account is blocked. Please contact admin.' });
    }
    req.user = { uid: claims.uid, email: claims.email || '', tokenName: claims.name, role: profile.role, profile };
  } catch (error) {
    console.error('Could not check your account.', error);
    return res.status(500).json({ success: false, error: 'Could not check your account.' });
  }
  next();
};

/** Allow each user a fixed number of calls per minute. Counts are per server instance. */
export const createRateLimit = (max) => {
  const windows = new Map();
  return (req, res, next) => {
    const now = Date.now();
    for (const [key, w] of windows) if (w.resetAt <= now) windows.delete(key);
    const current = windows.get(req.user.uid) || { count: 0, resetAt: now + 60_000 };
    current.count += 1;
    windows.set(req.user.uid, current);
    if (current.count > max) {
      return res.status(429).json({ success: false, error: 'Too many requests. Please wait a minute and try again.' });
    }
    next();
  };
};
