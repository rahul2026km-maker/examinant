import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { courseService } from './courseService';
import { entitlementService } from './entitlementService';
import type { Course } from '../types/course.types';

const ACTIVE = new Set(['active', 'completed']);

export interface IncludedContent {
    batches: Course[];
    testSeriesIds: Set<string>;
    resourcePackageIds: Set<string>;
}

export const batchContentService = {
    /** Batches the student is enrolled in. */
    getEnrolledBatches: async (userId: string): Promise<Course[]> => {
        const enrollments = await entitlementService.getStudentEnrollments(userId);
        const ids = Array.from(new Set(enrollments.filter(e => ACTIVE.has(e.status)).map(e => e.courseId).filter(Boolean)));
        const batches = await Promise.all(ids.map(id => courseService.getCourseById(id)));
        return batches.filter((b): b is Course => b !== null);
    },

    /** Test series and resource packages the student gets through their batches. */
    getIncludedContent: async (userId: string): Promise<IncludedContent> => {
        const batches = await batchContentService.getEnrolledBatches(userId);
        return {
            batches,
            testSeriesIds: new Set(batches.flatMap(b => b.includedTestSeriesIds || [])),
            resourcePackageIds: new Set(batches.flatMap(b => b.includedResourcePackageIds || []))
        };
    },

    /** Published batches that include this test series. */
    getBatchesWithTestSeries: async (seriesId: string): Promise<Course[]> => {
        const snapshot = await getDocs(query(
            collection(db, 'courses'),
            where('includedTestSeriesIds', 'array-contains', seriesId)
        ));
        return snapshot.docs
            .map(d => ({ id: d.id, ...d.data() }) as Course)
            .filter(b => b.status === 'published');
    }
};
