import {
    arrayRemove,
    arrayUnion,
    collection,
    deleteField,
    doc,
    getDocs,
    onSnapshot,
    query,
    serverTimestamp,
    setDoc,
    where
} from 'firebase/firestore';
import { db } from '../firebase';

/** removed: cannot open the community. blocked: can read it but not post. */
export type MemberStatus = 'removed' | 'blocked';

export interface CommunityTeacher {
    userId: string;
    name: string;
}

export interface BatchCommunity {
    batchId: string;
    teachers: CommunityTeacher[];
    memberStatus: Record<string, MemberStatus>;
}

export interface CommunityMember {
    userId: string;
    name: string;
    email: string;
}

const communitiesCollection = collection(db, 'batch_communities');
const nameOf = (profile: Record<string, any>) => profile.fullName || profile.displayName || 'Student';

/**
 * Every batch has a community from the moment it exists: the document id is the batch id,
 * and until an admin changes something a missing document means the defaults below.
 */
export const batchCommunityService = {
    subscribe: (batchId: string, onUpdate: (community: BatchCommunity) => void, onError?: (error: Error) => void) =>
        onSnapshot(doc(communitiesCollection, batchId), snapshot => {
            const data = snapshot.data() || {};
            onUpdate({ batchId, teachers: data.teachers || [], memberStatus: data.memberStatus || {} });
        }, error => {
            console.error('Error loading batch community:', error);
            onError?.(error);
        }),

    /** Students enrolled in the batch. They are members automatically. */
    getMembers: async (batchId: string): Promise<CommunityMember[]> => {
        const users = (await getDocs(collection(db, 'users'))).docs;
        const enrolled = await Promise.all(users.map(async user => {
            const enrollments = await getDocs(query(
                collection(db, 'users', user.id, 'enrollments'),
                where('courseId', '==', batchId)
            ));
            return enrollments.docs.some(e => ['active', 'completed'].includes(e.data().status));
        }));
        return users
            .filter((_, i) => enrolled[i])
            .map(user => ({ userId: user.id, name: nameOf(user.data()), email: user.data().email || '' }))
            .sort((a, b) => a.name.localeCompare(b.name));
    },

    /** Batches where this person is a community teacher. */
    getTeachingBatchIds: async (userId: string): Promise<string[]> => {
        const snapshot = await getDocs(query(communitiesCollection, where('teacherIds', 'array-contains', userId)));
        return snapshot.docs.map(d => d.id);
    },

    /** Returns the added teacher, or null when no account uses this email. */
    addTeacherByEmail: async (batchId: string, email: string): Promise<CommunityTeacher | null> => {
        const snapshot = await getDocs(query(collection(db, 'users'), where('email', '==', email.trim())));
        if (snapshot.empty) return null;
        const teacher = { userId: snapshot.docs[0].id, name: nameOf(snapshot.docs[0].data()) };
        await setDoc(doc(communitiesCollection, batchId), {
            batchId,
            teachers: arrayUnion(teacher),
            teacherIds: arrayUnion(teacher.userId),
            updatedAt: serverTimestamp()
        }, { merge: true });
        return teacher;
    },

    removeTeacher: async (batchId: string, teacher: CommunityTeacher): Promise<void> => {
        await setDoc(doc(communitiesCollection, batchId), {
            teachers: arrayRemove(teacher),
            teacherIds: arrayRemove(teacher.userId),
            updatedAt: serverTimestamp()
        }, { merge: true });
    },

    /** Pass null to give the student normal access again. */
    setMemberStatus: async (batchId: string, userId: string, status: MemberStatus | null): Promise<void> => {
        await setDoc(doc(communitiesCollection, batchId), {
            batchId,
            memberStatus: { [userId]: status ?? deleteField() },
            updatedAt: serverTimestamp()
        }, { merge: true });
    }
};
