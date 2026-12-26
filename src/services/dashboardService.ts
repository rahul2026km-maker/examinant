import { db } from '../firebase';
import { collection, query, where, getCountFromServer, getDocs, Timestamp } from 'firebase/firestore';

export interface DashboardStats {
    totalStudents: number;
    activeTestSeries: number;
    totalQuestions: number;
    totalChapters: number;
}

export interface DailyEnrollments {
    date: Date;
    count: number;
}

export const dashboardService = {
    getDashboardStats: async (): Promise<DashboardStats> => {
        try {
            // 1. Total Students (Users)
            // Ideally we filter by role="student", but assuming all users in 'users' collection who aren't admins are students
            const usersColl = collection(db, 'users');
            const studentsSnapshot = await getCountFromServer(usersColl);
            const totalStudents = studentsSnapshot.data().count;

            // 2. Active Test Series (status = 'published')
            const testSeriesColl = collection(db, 'testSeries');
            const activeSeriesQuery = query(testSeriesColl, where('status', '==', 'published'));
            const activeSeriesSnapshot = await getCountFromServer(activeSeriesQuery);
            const activeTestSeries = activeSeriesSnapshot.data().count;

            // 3. Question Bank (Total Questions)
            const questionsColl = collection(db, 'questions');
            const questionsSnapshot = await getCountFromServer(questionsColl);
            const totalQuestions = questionsSnapshot.data().count;

            // 4. Total Chapters
            const chaptersColl = collection(db, 'chapters');
            const chaptersSnapshot = await getCountFromServer(chaptersColl);
            const totalChapters = chaptersSnapshot.data().count;

            return {
                totalStudents,
                activeTestSeries,
                activeTestSeriesLive: activeTestSeries, // Alias/Derivative if needed
                totalQuestions,
                totalChapters
            } as any;

        } catch (error) {
            console.error("Error fetching dashboard stats:", error);
            // Return fallback zeros on error
            return {
                totalStudents: 0,
                activeTestSeries: 0,
                totalQuestions: 0,
                totalChapters: 0
            };
        }
    },

    // Enrollments per calendar day (admin's local time), oldest first, ending today.
    // Throws on failure so the UI can tell "no enrollments" from "couldn't load".
    getDailyEnrollments: async (days: number): Promise<DailyEnrollments[]> => {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - (days - 1));

        const snapshot = await getDocs(query(
            collection(db, 'purchases'),
            where('purchaseDate', '>=', Timestamp.fromDate(start))
        ));

        const counts = new Map<string, number>();
        snapshot.docs.forEach(doc => {
            const data = doc.data();
            if (data.paymentStatus === 'failed') return;
            const day = data.purchaseDate.toDate().toDateString();
            counts.set(day, (counts.get(day) || 0) + 1);
        });

        return Array.from({ length: days }, (_, i) => {
            const date = new Date(start);
            date.setDate(start.getDate() + i);
            return { date, count: counts.get(date.toDateString()) || 0 };
        });
    }
};
