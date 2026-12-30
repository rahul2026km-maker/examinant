import express from 'express';
import { createRequireUser } from './requireUser.js';

export const createProgressRouter = ({ db, verifyIdToken }) => {
  const router = express.Router();
  const requireUser = createRequireUser({ db, verifyIdToken });

  // Exam Preparation Overview progress calculation
  router.get('/progress/exam-overview', requireUser, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Database unavailable.' });
    const uid = req.user.uid;
    const examFilter = typeof req.query.examCategory === 'string' ? req.query.examCategory.trim() : '';

    try {
      const [enrollmentsSnap, progressSnap, attemptsSnap, testsSnap] = await Promise.all([
        db.collection('users').doc(uid).collection('enrollments').get(),
        db.collection('users').doc(uid).collection('courseProgress').get(),
        db.collection('users').doc(uid).collection('attempts').get(),
        db.collection('tests').get()
      ]);

      const activeEnrollments = enrollmentsSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(e => ['active', 'completed'].includes(String(e.status || '').toLowerCase()));

      const courseIds = Array.from(new Set(activeEnrollments.map(e => e.courseId).filter(Boolean)));
      const courseDocs = courseIds.length > 0
        ? await Promise.all(courseIds.map(id => db.collection('courses').doc(id).get()))
        : [];

      const coursesMap = new Map();
      courseDocs.forEach(doc => {
        if (!doc.exists) return;
        const data = doc.data();
        if (!examFilter || examFilter === 'All' || String(data.examCategory || '').toLowerCase() === examFilter.toLowerCase()) {
          coursesMap.set(doc.id, { id: doc.id, ...data });
        }
      });

      const completedLessonIdsByCourse = {};
      progressSnap.docs.forEach(d => {
        const data = d.data();
        if (data.completed && data.courseId && data.lessonId) {
          (completedLessonIdsByCourse[data.courseId] ||= new Set()).add(data.lessonId);
        }
      });

      let totalLessons = 0;
      let completedLessons = 0;
      const batchBreakdown = [];

      for (const [cid, course] of coursesMap.entries()) {
        const enrollment = activeEnrollments.find(e => e.courseId === cid);
        const courseTotal = Number(course.totalLessons || course.stats?.totalLessons || 0);
        const completedFromProgress = completedLessonIdsByCourse[cid]?.size || 0;
        const fallbackPercent = Number(enrollment?.progressPercent || 0);
        const effectiveCompleted = completedFromProgress > 0
          ? Math.min(courseTotal || completedFromProgress, completedFromProgress)
          : Math.round((fallbackPercent / 100) * courseTotal);

        const percent = courseTotal > 0
          ? Math.min(100, Math.round((effectiveCompleted / courseTotal) * 100))
          : Math.min(100, Math.round(fallbackPercent));

        totalLessons += courseTotal;
        completedLessons += effectiveCompleted;
        batchBreakdown.push({
          courseId: cid,
          title: course.title,
          examCategory: course.examCategory || '',
          completedLessons: effectiveCompleted,
          totalLessons: courseTotal,
          progressPercent: percent
        });
      }

      const lessonsProgressPercent = totalLessons > 0
        ? Math.min(100, Math.round((completedLessons / totalLessons) * 100))
        : (batchBreakdown.length > 0
          ? Math.round(batchBreakdown.reduce((s, b) => s + b.progressPercent, 0) / batchBreakdown.length)
          : 0);

      // Test progress calculation
      const attempts = attemptsSnap.docs.map(d => d.data());
      const relevantTests = examFilter && examFilter !== 'All'
        ? testsSnap.docs.filter(d => String(d.data().examCategory || '').toLowerCase() === examFilter.toLowerCase())
        : testsSnap.docs;

      const relevantTestIds = new Set(relevantTests.map(d => d.id));
      const matchingAttempts = examFilter && examFilter !== 'All'
        ? attempts.filter(a => relevantTestIds.has(a.testId))
        : attempts;

      const attemptedUniqueTestIds = new Set(matchingAttempts.map(a => a.testId).filter(Boolean));
      const totalTestsAvailable = relevantTests.length;
      const testsProgressPercent = totalTestsAvailable > 0
        ? Math.min(100, Math.round((attemptedUniqueTestIds.size / totalTestsAvailable) * 100))
        : 0;

      const scores = matchingAttempts.map(a => Number(a.score || 0)).filter(n => !Number.isNaN(n));
      const averageScore = scores.length > 0
        ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1))
        : 0;
      const bestScore = scores.length > 0 ? Number(Math.max(...scores).toFixed(1)) : 0;

      const overallProgressPercent = (batchBreakdown.length > 0 && totalTestsAvailable > 0)
        ? Math.round((lessonsProgressPercent + testsProgressPercent) / 2)
        : (batchBreakdown.length > 0 ? lessonsProgressPercent : testsProgressPercent);

      return res.json({
        examCategory: examFilter || 'All',
        overallProgressPercent,
        batches: {
          totalEnrolled: batchBreakdown.length,
          completedLessons,
          totalLessons,
          lessonsProgressPercent,
          breakdown: batchBreakdown
        },
        tests: {
          attemptedCount: attemptedUniqueTestIds.size,
          totalAttempts: matchingAttempts.length,
          totalAvailable: totalTestsAvailable,
          averageScore,
          bestScore,
          testsProgressPercent
        }
      });
    } catch (error) {
      console.error('Error calculating Exam Preparation Overview progress:', error);
      return res.status(500).json({ error: 'Failed to calculate exam preparation progress.' });
    }
  });

  return router;
};
