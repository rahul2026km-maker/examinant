import { randomInt } from 'node:crypto';

const MINUTE = 60_000;

/**
 * One-time codes for one purpose (signup or password reset), one active code per email.
 *
 * Kept in memory on purpose: a copy in Firestore could be read or replaced by anyone the
 * security rules let in, which would allow resetting another person's password. After a
 * restart people simply request a new code. Needs a single server instance.
 */
export const createOtpStore = ({
  validForMs = 10 * MINUTE,
  maxAttempts = 5,
  maxRequests = 5,
  requestWindowMs = 60 * MINUTE,
  now = Date.now,
} = {}) => {
  const codes = new Map();
  const requests = new Map();

  const removeExpired = () => {
    for (const [email, code] of codes) if (code.expiresAt <= now()) codes.delete(email);
    for (const [email, r] of requests) if (r.resetAt <= now()) requests.delete(email);
  };

  return {
    /** Returns { otp }, or { status, error } when this email asked for too many codes. */
    issue(email) {
      removeExpired();
      const recent = requests.get(email) || { count: 0, resetAt: now() + requestWindowMs };
      if (recent.count >= maxRequests) {
        const minutes = Math.ceil((recent.resetAt - now()) / MINUTE);
        return { status: 429, error: `Too many OTP requests. Please try again in ${minutes} minute${minutes === 1 ? '' : 's'}.` };
      }
      requests.set(email, { ...recent, count: recent.count + 1 });

      const otp = String(randomInt(100_000, 1_000_000));
      codes.set(email, { otp, expiresAt: now() + validForMs, attempts: 0 });
      return { otp };
    },

    /** Returns null when the code is right, otherwise { status, error }. A right code stays valid until remove(). */
    check(email, otp) {
      removeExpired();
      const code = codes.get(email);
      if (!code) return { status: 400, error: 'Invalid or expired OTP. Please request a new one.' };
      if (typeof otp === 'string' && otp.trim() === code.otp) return null;

      code.attempts += 1;
      const left = maxAttempts - code.attempts;
      if (left <= 0) {
        codes.delete(email);
        return { status: 429, error: 'Too many incorrect attempts. Please request a new OTP.' };
      }
      return { status: 400, error: `Incorrect OTP. ${left} attempt${left === 1 ? '' : 's'} left.` };
    },

    remove(email) {
      codes.delete(email);
    },
  };
};
