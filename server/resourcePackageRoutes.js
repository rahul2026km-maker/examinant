import express from 'express';
import admin from 'firebase-admin';
import { createRequireUser } from './requireUser.js';
import { isStaff } from './liveAccess.js';

export const createResourcePackageRouter = ({ db, verifyIdToken }) => {
  const router = express.Router();
  const requireUser = createRequireUser({ db, verifyIdToken });

  // Unified package view: PDFs/Notes/DPPs + merged PYQs & interactive tests
  router.get('/resource-packages/:packageId', requireUser, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Database unavailable.' });
    const { packageId } = req.params;
    const uid = req.user.uid;

    try {
      const pkgDoc = await db.collection('resource_packages').doc(packageId).get();
      if (!pkgDoc.exists) return res.status(404).json({ error: 'Resource package not found.' });
      const pkg = { id: pkgDoc.id, ...pkgDoc.data() };

      const [resourcesSnap, pyqsByPkgSnap, enrollmentsSnap, purchasesSnap] = await Promise.all([
        db.collection('resources').where('packageId', '==', packageId).get(),
        db.collection('pyqs').where('packageId', '==', packageId).get(),
        db.collection('users').doc(uid).collection('enrollments').get(),
        db.collection('users').doc(uid).collection('purchases').get()
      ]);

      const pyqMap = new Map();
      pyqsByPkgSnap.docs.forEach(d => pyqMap.set(d.id, { id: d.id, ...d.data() }));

      const extraPyqIds = (pkg.pyqIds || []).filter(id => !pyqMap.has(id));
      if (extraPyqIds.length > 0) {
        const extraDocs = await Promise.all(extraPyqIds.map(id => db.collection('pyqs').doc(id).get()));
        extraDocs.forEach(d => {
          if (d.exists) pyqMap.set(d.id, { id: d.id, ...d.data() });
        });
      }

      let hasAccess = Boolean(pkg.isFree) || isStaff(req.user.role);
      if (!hasAccess) {
        hasAccess = purchasesSnap.docs.some(d => {
          const data = d.data();
          const status = String(data.status || '').toLowerCase();
          return !['refunded', 'cancelled', 'canceled', 'failed', 'pending', 'expired', 'inactive'].includes(status)
            && (data.resourceId === packageId || data.itemId === packageId);
        });
      }
      if (!hasAccess) {
        const activeCourseIds = enrollmentsSnap.docs
          .filter(d => ['active', 'completed'].includes(String(d.data().status || '').toLowerCase()))
          .map(d => d.data().courseId)
          .filter(Boolean);
        if (activeCourseIds.length > 0) {
          const courses = await Promise.all(activeCourseIds.map(cid => db.collection('courses').doc(cid).get()));
          hasAccess = courses.some(c => c.exists && (c.data()?.includedResourcePackageIds || []).includes(packageId));
        }
      }

      return res.json({
        package: pkg,
        hasAccess,
        resources: resourcesSnap.docs.map(d => ({ id: d.id, ...d.data() })),
        pyqs: Array.from(pyqMap.values())
      });
    } catch (error) {
      console.error('Error loading resource package:', error);
      return res.status(500).json({ error: 'Failed to load resource package.' });
    }
  });

  // Upload/Create a PYQ (PDF or interactive test) directly inside a Resource Package
  router.post('/resource-packages/:packageId/pyqs', requireUser, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Database unavailable.' });
    if (!isStaff(req.user.role)) {
      return res.status(403).json({ error: 'Only admins/staff can add PYQs to a resource package.' });
    }

    const { packageId } = req.params;
    const { title, category, year, type, fileUrl, testId, description } = req.body || {};
    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Title is required.' });
    }
    const normalizedType = type === 'test' ? 'test' : 'pdf';
    if (normalizedType === 'pdf' && (!fileUrl || typeof fileUrl !== 'string')) {
      return res.status(400).json({ error: 'fileUrl is required for PDF PYQs.' });
    }
    if (normalizedType === 'test' && (!testId || typeof testId !== 'string')) {
      return res.status(400).json({ error: 'testId is required for interactive test PYQs.' });
    }

    try {
      const pkgRef = db.collection('resource_packages').doc(packageId);
      const pkgDoc = await pkgRef.get();
      if (!pkgDoc.exists) return res.status(404).json({ error: 'Resource package not found.' });
      const pkg = pkgDoc.data();

      const pyqRef = await db.collection('pyqs').add({
        title: title.trim(),
        category: String(category || pkg.examCategory || '').trim(),
        year: String(year || new Date().getFullYear()),
        type: normalizedType,
        fileUrl: normalizedType === 'pdf' ? fileUrl.trim() : '',
        testId: normalizedType === 'test' ? testId.trim() : '',
        price: pkg.isFree ? '0' : String(pkg.price || 0),
        description: String(description || '').trim(),
        status: 'approved',
        packageId,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      await pkgRef.update({
        pyqIds: admin.firestore.FieldValue.arrayUnion(pyqRef.id),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return res.status(201).json({ id: pyqRef.id, packageId });
    } catch (error) {
      console.error('Error creating PYQ inside resource package:', error);
      return res.status(500).json({ error: 'Failed to create PYQ in package.' });
    }
  });

  router.delete('/resource-packages/:packageId/pyqs/:pyqId', requireUser, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Database unavailable.' });
    if (!isStaff(req.user.role)) {
      return res.status(403).json({ error: 'Only admins/staff can remove PYQs from a resource package.' });
    }

    const { packageId, pyqId } = req.params;
    try {
      await db.collection('resource_packages').doc(packageId).update({
        pyqIds: admin.firestore.FieldValue.arrayRemove(pyqId),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      return res.json({ removed: true, packageId, pyqId });
    } catch (error) {
      console.error('Error removing PYQ from resource package:', error);
      return res.status(500).json({ error: 'Failed to remove PYQ from package.' });
    }
  });

  return router;
};
