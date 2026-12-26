// Who may join a live class, and which room it uses. No Firebase or Express here, so it is easy to test.

const STAFF_ROLES = new Set(['teacher', 'faculty', 'instructor', 'admin', 'superadmin', 'super_admin']);
const INACTIVE = new Set(['refunded', 'cancelled', 'canceled', 'failed', 'pending', 'expired', 'inactive']);
const NO_PAYMENT_ID = new Set(['', 'free', 'n/a', 'online']);

// Links that open the class or its recording. Only people with access may see them.
const PRIVATE_FIELDS = ['roomName', 'streamUrl', 'streamServer', 'recordingUrl', 'playbackUrl', 'notesUrl'];

const text = (value) => String(value ?? '').trim().toLowerCase();

export const isStaff = (role) => STAFF_ROLES.has(text(role));

/** Same rule as the website: lowercase, other characters become _, prefix examinant_. */
export const buildRoomName = (liveClass) => {
  const raw = text(liveClass.roomName || liveClass.id).split('/').pop();
  const clean = raw.replace(/^vpaas-magic-cookie-[a-f0-9]+_?/, '').replace(/[^a-z0-9_-]/g, '_');
  return clean.startsWith('examinant_') ? clean : `examinant_${clean}`;
};

const itemIds = (record) => [record.itemId, record.seriesId, record.testId, record.courseId].filter(Boolean);
const isActive = (record) => !INACTIVE.has(text(record.status)) && !INACTIVE.has(text(record.paymentStatus));
const paymentIdOf = (record) => (NO_PAYMENT_ID.has(text(record.paymentId)) ? '' : text(record.paymentId));

/**
 * IDs of everything the student owns. A refund is recorded on the global purchase, while the student's
 * own copy and enrollment can still say "active", so refunds are matched across all three.
 */
export const getOwnedIds = ({ globalPurchases = [], userPurchases = [], enrollments = [] }) => {
  const refunded = [...globalPurchases, ...userPurchases].filter((r) => !isActive(r));
  const refundedPayments = new Set(refunded.map(paymentIdOf).filter(Boolean));
  const refundedItems = new Set(refunded.flatMap(itemIds));
  const owned = new Set();

  for (const record of globalPurchases) {
    if (isActive(record) && !refundedPayments.has(paymentIdOf(record))) itemIds(record).forEach((id) => owned.add(id));
  }
  for (const record of [...userPurchases, ...enrollments]) {
    if (!isActive(record)) continue;
    const paymentId = paymentIdOf(record);
    const wasRefunded = paymentId
      ? refundedPayments.has(paymentId)
      : itemIds(record).some((id) => refundedItems.has(id));
    if (!wasRefunded) itemIds(record).forEach((id) => owned.add(id));
  }
  return owned;
};

export const canJoinClass = ({ role, uid, liveClass, ownedIds, freeBatchIds = new Set() }) => {
  if (isStaff(role) || liveClass.isFree === true) return true;
  if (ownedIds.has(liveClass.id) || (liveClass.batchId && ownedIds.has(liveClass.batchId))) return true;

  const isPaid = liveClass.isFree === false || Number(liveClass.price) > 0;
  // enrolledStudentIds can be edited by students, so it never proves access to a paid class
  if (isPaid) return false;
  if (!liveClass.batchId || freeBatchIds.has(liveClass.batchId)) return true;
  return Array.isArray(liveClass.enrolledStudentIds) && liveClass.enrolledStudentIds.includes(uid);
};

export const toPublicClass = (liveClass, hasAccess, role) => {
  const result = { ...liveClass, hasAccess };
  if (!isStaff(role)) delete result.enrolledStudentIds;
  if (!hasAccess) PRIVATE_FIELDS.forEach((field) => delete result[field]);
  return result;
};

const STATUS_ORDER = { live: 0, upcoming: 1, completed: 2 };
const startTime = (c) => new Date(c.scheduledStartTime || 0).getTime() || 0;

export const sortClasses = (classes) => [...classes].sort((a, b) =>
  (STATUS_ORDER[a.status] ?? 3) - (STATUS_ORDER[b.status] ?? 3) || startTime(a) - startTime(b));
