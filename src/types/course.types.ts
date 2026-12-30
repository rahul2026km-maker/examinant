import { Timestamp } from 'firebase/firestore';

export type CourseAccessType = 'free' | 'paid' | 'subscription' | 'exam_pass' | 'private';

export type LessonType = 'video' | 'pdf' | 'text' | 'quiz' | 'test' | 'live';

export interface Lesson {
    id: string;
    courseId: string;
    moduleId: string;
    title: string;
    description?: string;
    type: LessonType;
    order: number;
    durationMinutes?: number;
    isFreePreview: boolean;
    isMandatory: boolean;
    
    // Video content
    videoProvider?: 'cloudinary' | 'youtube' | 'hls';
    videoAssetId?: string;
    videoUrl?: string;
    thumbnailUrl?: string;
    
    // PDF resource
    pdfUrl?: string;
    allowDownload?: boolean;
    
    // Rich text
    textContent?: string;
    
    // Test attachment
    attachedTestId?: string;
    
    status: 'draft' | 'published';
    createdAt?: Timestamp | any;
    updatedAt?: Timestamp | any;
}

export interface CourseModule {
    id: string;
    courseId: string;
    /** Subject this module belongs to. Missing on modules created before subjects were added. */
    subject?: string;
    title: string;
    description?: string;
    order: number;
    isPublished: boolean;
    totalLessons: number;
    createdAt?: Timestamp | any;
    updatedAt?: Timestamp | any;
}

export const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

/** One weekly class in a batch's timetable. Times are HH:MM in 24-hour format. */
export interface TimetableEntry {
    day: typeof WEEK_DAYS[number];
    startTime: string;
    endTime: string;
    subject: string;
    teacher?: string;
}

export interface CourseTeacher {
    name: string;
    title?: string;
    avatarUrl?: string;
    bio?: string;
}

export interface CourseDemoClass {
    id: string;
    title: string;
    subject: string;
    teacherName?: string;
    videoUrl: string;
    thumbnailUrl?: string;
    durationMinutes?: number;
}

export interface Course {
    id: string;
    title: string;
    slug: string;
    shortDescription: string;
    description?: string;
    overviewMarkdown?: string;
    
    examCategory: string;
    examSubCategory?: string;
    
    level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
    language: 'Hindi' | 'English' | 'Hinglish';
    
    thumbnailUrl: string;
    bannerUrl?: string;
    introVideoUrl?: string;
    demoClasses?: CourseDemoClass[];
    
    instructor: CourseTeacher;
    teachers?: CourseTeacher[];
    
    accessType: CourseAccessType;
    
    pricing?: {
        amount: number;
        originalPrice?: number;
        currency: 'INR';
    };
    
    subscriptionPlanIds?: string[];
    examPassIds?: string[];
    
    /** Subject names, in display order */
    subjects?: string[];
    timetable?: TimetableEntry[];
    /** YYYY-MM-DD */
    examDate?: string;
    includedTestSeriesIds?: string[];
    includedResourcePackageIds?: string[];
    
    status: 'draft' | 'review' | 'published' | 'archived';
    
    durationMinutes: number;
    totalLessons: number;
    totalModules: number;
    
    rating?: number;
    ratingCount?: number;
    
    stats?: {
        totalEnrollments: number;
        rating: number;
        totalLessons: number;
        totalDurationMinutes: number;
    };
    
    isFeatured?: boolean;
    
    createdAt?: Timestamp | any;
    updatedAt?: Timestamp | any;
}

export interface CourseEnrollment {
    id: string;
    userId: string;
    courseId: string;
    courseTitle: string;
    thumbnailUrl?: string;
    
    source: 'free' | 'purchase' | 'subscription' | 'exam_pass' | 'admin';
    paymentId?: string;
    subscriptionId?: string;
    examPassId?: string;
    amountPaid?: number;
    
    status: 'active' | 'expired' | 'revoked' | 'completed';
    
    enrolledAt: Timestamp | any;
    expiresAt?: Timestamp | any;
    completedAt?: Timestamp | any;
    
    lastAccessedLessonId?: string;
    progressPercent: number;
}

export interface LessonProgress {
    userId: string;
    courseId: string;
    lessonId: string;
    watchedSeconds?: number;
    completed: boolean;
    firstAccessedAt?: Timestamp | any;
    lastAccessedAt?: Timestamp | any;
    completedAt?: Timestamp | any;
}

export interface CourseCertificate {
    id: string; // Certificate ID e.g. EXM-CERT-12345
    userId: string;
    userName: string;
    courseId: string;
    courseTitle: string;
    issuedAt: Timestamp | any;
    completionDate: Timestamp | any;
    status: 'valid' | 'revoked';
}
