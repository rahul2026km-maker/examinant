import express from 'express';
import { createRequireUser } from './requireUser.js';

const INACTIVE_STATUSES = new Set(['refunded', 'cancelled', 'canceled', 'failed', 'pending', 'expired', 'inactive']);

const isActivePurchase = (data = {}) => {
  const status = String(data.status || '').toLowerCase();
  const paymentStatus = String(data.paymentStatus || '').toLowerCase();
  return !INACTIVE_STATUSES.has(status) && !INACTIVE_STATUSES.has(paymentStatus);
};

export const createTestCenterRouter = ({ db, verifyIdToken }) => {
  const router = express.Router();
  const requireUser = createRequireUser({ db, verifyIdToken });

  router.get('/test-center/overview', requireUser, async (req, res) => {
    if (!db) return res.status(503).json({ error: 'Database unavailable.' });
    const uid = req.user.uid;
    const examFilter = typeof req.query.examCategory === 'string' ? req.query.examCategory.trim() : '';

    try {
      const [purchasesSnap, enrollmentsSnap, seriesSnap, testsSnap, attemptsSnap] = await Promise.all([
        db.collection('users').doc(uid).collection('purchases').get(),
        db.collection('users').doc(uid).collection('enrollments').get(),
        db.collection('testSeries').get(),
        db.collection('tests').get(),
        db.collection('users').doc(uid).collection('attempts').get()
      ]);

      const directSeriesIds = new Set();
      purchasesSnap.docs.forEach(doc => {
        const d = doc.data();
        if (isActivePurchase(d) && d.type !== 'course' && d.type !== 'resource') {
          const sid = d.seriesId || d.testId || d.itemId;
          if (sid) directSeriesIds.add(sid);
        }
      });

      const activeBatchIds = enrollmentsSnap.docs
        .filter(doc => ['active', 'completed'].includes(String(doc.data().status || '').toLowerCase()))
        .map(doc => doc.data().courseId)
        .filter(Boolean);

      const batchSeriesIds = new Set();
      if (activeBatchIds.length > 0) {
        const batchDocs = await Promise.all(activeBatchIds.map(id => db.collection('courses').doc(id).get()));
        batchDocs.forEach(doc => {
          if (!doc.exists) return;
          const ids = doc.data()?.includedTestSeriesIds || [];
          ids.forEach(id => batchSeriesIds.add(id));
        });
      }

      const attemptsByTest = {};
      const allAttempts = attemptsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      allAttempts.forEach(attempt => {
        if (!attempt.testId) return;
        (attemptsByTest[attempt.testId] ||= []).push(attempt);
      });

      const testsBySeries = {};
      testsSnap.docs.forEach(doc => {
        const d = doc.data();
        if (!d.seriesId) return;
        (testsBySeries[d.seriesId] ||= []).push({ id: doc.id, ...d });
      });

      const allSeries = seriesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const filteredSeries = examFilter && examFilter !== 'All'
        ? allSeries.filter(s => String(s.examCategory || '').toLowerCase() === examFilter.toLowerCase())
        : allSeries;

      const myTestSeries = [];
      const catalog = [];

      filteredSeries.forEach(series => {
        const isFree = series.pricing?.type === 'free' || !series.pricing?.amount || Number(series.pricing.amount) === 0;
        const isBatchIncluded = batchSeriesIds.has(series.id);
        const isDirect = directSeriesIds.has(series.id);
        const isOwned = isDirect || isBatchIncluded;
        const seriesTests = testsBySeries[series.id] || [];
        const attemptedTests = seriesTests.filter(t => (attemptsByTest[t.id] || []).length > 0);
        const scores = seriesTests.flatMap(t => attemptsByTest[t.id] || []).map(a => Number(a.score || 0));
        const bestScore = scores.length > 0 ? Math.max(...scores) : 0;

        if (series.status === 'published' && !series.batchOnlyId) {
          catalog.push({
            id: series.id,
            name: series.name,
            description: series.description || '',
            examCategory: series.examCategory || '',
            examSubCategory: series.examSubCategory || '',
            thumbnailUrl: series.thumbnailUrl || '',
            pricing: series.pricing || { type: 'free', amount: 0 },
            totalTests: seriesTests.length || series.stats?.totalTests || 0,
            isOwned,
            isBatchIncluded,
            isFreeWithBatch: isBatchIncluded,
            isFree
          });
        }

        if (isOwned) {
          myTestSeries.push({
            id: series.id,
            name: series.name,
            examCategory: series.examCategory || '',
            thumbnailUrl: series.thumbnailUrl || '',
            isBatchIncluded,
            isFreeWithBatch: isBatchIncluded,
            totalTests: seriesTests.length,
            attemptedCount: attemptedTests.length,
            remainingCount: Math.max(0, seriesTests.length - attemptedTests.length),
            bestScore: Number(bestScore.toFixed(1)),
            progressPercent: seriesTests.length > 0 ? Math.round((attemptedTests.length / seriesTests.length) * 100) : 0
          });
        }
      });

      const totalTestsAvailable = myTestSeries.reduce((sum, s) => sum + s.totalTests, 0);
      const attemptedTestsCount = myTestSeries.reduce((sum, s) => sum + s.attemptedCount, 0);
      const allScores = allAttempts.map(a => Number(a.score || 0)).filter(n => !Number.isNaN(n));
      const averageScore = allScores.length > 0
        ? Number((allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1))
        : 0;
      const bestScore = allScores.length > 0 ? Number(Math.max(...allScores).toFixed(1)) : 0;

      return res.json({
        myTestSeries,
        catalog,
        breakdown: {
          totalCatalogSeries: catalog.length,
          mySeriesCount: myTestSeries.length,
          batchIncludedSeriesCount: myTestSeries.filter(s => s.isBatchIncluded).length,
          totalTestsAvailable,
          attemptedTestsCount,
          remainingTestsCount: Math.max(0, totalTestsAvailable - attemptedTestsCount)
        },
        analytics: {
          totalAttempts: allAttempts.length,
          averageScore,
          bestScore,
          recentAttempts: allAttempts.slice(0, 10)
        }
      });
    } catch (error) {
      console.error('Error building Test Center overview:', error);
      return res.status(500).json({ error: 'Failed to load Test Center overview.' });
    }
  });

  return router;
};
