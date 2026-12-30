import express from 'express';
import { createRequireUser } from './requireUser.js';
import { isStaff } from './liveAccess.js';

export const createBatchRouter = ({ db, verifyIdToken }) => {
  const router = express.Router();
  const requireUser = createRequireUser({ db, verifyIdToken });

  // Batch Details 5-Tab Payload + Module-wise Live Class Replays
  router.get('/batches/:batchId/details', async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Database unavailable.' });
    const { batchId } = req.params;

    try {
      // Optional user check for enrollment access
      let uid = null;
      const authHeader = req.headers.authorization || '';
      if (authHeader.startsWith('Bearer ') && verifyIdToken) {
        try {
          const decoded = await verifyIdToken(authHeader.slice(7).trim());
          uid = decoded.uid;
        } catch {
          // Public preview continues without uid
        }
      }

      let courseDoc = await db.collection('courses').doc(batchId).get();
      if (!courseDoc.exists) {
        const bySlug = await db.collection('courses').where('slug', '==', batchId).limit(1).get();
        if (!bySlug.empty) courseDoc = bySlug.docs[0];
      }
      if (!courseDoc.exists) return res.status(404).json({ error: 'Batch not found.' });

      const course = { id: courseDoc.id, ...courseDoc.data() };

      const [modulesSnap, liveClassesSnap] = await Promise.all([
        db.collection('courses').doc(course.id).collection('modules').orderBy('order', 'asc').get(),
        db.collection('live_classes').where('batchId', '==', course.id).get()
      ]);

      const curriculum = await Promise.all(modulesSnap.docs.map(async modDoc => {
        const mod = { id: modDoc.id, ...modDoc.data() };
        const lessonsSnap = await modDoc.ref.collection('lessons').orderBy('order', 'asc').get();
        const lessons = lessonsSnap.docs.map(l => ({ id: l.id, ...l.data() }));
        return { module: mod, lessons };
      }));

      // Tab 1: Demo Classes (explicit + free-preview lessons + introVideoUrl)
      const previewDemos = curriculum.flatMap(g =>
        g.lessons
          .filter(l => l.type === 'video' && l.videoUrl && l.isFreePreview)
          .map(l => ({
            id: l.id,
            title: l.title,
            subject: g.module.subject || g.module.title,
            videoUrl: l.videoUrl,
            thumbnailUrl: l.thumbnailUrl || course.thumbnailUrl || '',
            durationMinutes: l.durationMinutes || 0
          }))
      );
      const demoClasses = [...(course.demoClasses || []), ...previewDemos];

      // Tab 2: Meet Your Teachers (deduplicated)
      const teachers = [course.instructor, ...(course.teachers || [])].filter(
        (t, idx, arr) => t?.name && arr.findIndex(x => x?.name === t.name) === idx
      );

      // Tab 3: Included Test Series
      const seriesIds = course.includedTestSeriesIds || [];
      const includedTestSeries = seriesIds.length > 0
        ? (await Promise.all(seriesIds.map(id => db.collection('testSeries').doc(id).get())))
            .filter(d => d.exists)
            .map(d => ({ id: d.id, ...d.data() }))
        : [];

      // Tab 4: Included Resources (Resource Packages)
      const packageIds = course.includedResourcePackageIds || [];
      const includedResources = packageIds.length > 0
        ? (await Promise.all(packageIds.map(id => db.collection('resource_packages').doc(id).get())))
            .filter(d => d.exists)
            .map(d => ({ id: d.id, ...d.data() }))
        : [];

      // Tab 5: Timetable
      const timetable = {
        examDate: course.examDate || null,
        entries: course.timetable || []
      };

      // Module-wise Past Live Class Replays
      const replayGroupsMap = {};
      liveClassesSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(cls => cls.status === 'completed' || Boolean(cls.recordingUrl))
        .forEach(cls => {
          const groupKey = cls.moduleId || cls.moduleName || cls.subject || 'General';
          if (!replayGroupsMap[groupKey]) {
            replayGroupsMap[groupKey] = {
              moduleId: cls.moduleId || null,
              moduleName: cls.moduleName || cls.subject || 'General',
              sessions: []
            };
          }
          replayGroupsMap[groupKey].sessions.push(cls);
        });

      let hasAccess = course.accessType === 'free';
      if (!hasAccess && uid) {
        const enrollmentsSnap = await db.collection('users').doc(uid).collection('enrollments')
          .where('courseId', '==', course.id).get();
        hasAccess = enrollmentsSnap.docs.some(d => ['active', 'completed'].includes(String(d.data().status || '').toLowerCase()));
      }

      return res.json({
        batch: course,
        hasAccess,
        tabs: {
          overview: {
            description: course.description || course.shortDescription || '',
            introVideoUrl: course.introVideoUrl || '',
            demoClasses
          },
          teachers,
          includedTestSeries,
          includedResources,
          timetable
        },
        curriculum,
        moduleWiseReplays: Object.values(replayGroupsMap)
      });
    } catch (error) {
      console.error('Error loading batch details payload:', error);
      return res.status(500).json({ error: 'Failed to load batch details.' });
    }
  });

  // Block students from deleting batches (only admins/staff allowed)
  router.delete('/batches/:batchId', requireUser, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Database unavailable.' });
    if (!isStaff(req.user.role)) {
      return res.status(403).json({ error: 'Students are not allowed to delete batches.' });
    }

    const { batchId } = req.params;
    try {
      const ref = db.collection('courses').doc(batchId);
      const doc = await ref.get();
      if (!doc.exists) return res.status(404).json({ error: 'Batch not found.' });
      await ref.delete();
      return res.json({ deleted: true, batchId });
    } catch (error) {
      console.error('Error deleting batch:', error);
      return res.status(500).json({ error: 'Failed to delete batch.' });
    }
  });

  return router;
};
