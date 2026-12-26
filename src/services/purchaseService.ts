import { addDoc, collection, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';

export interface PurchaseRecordInput {
    itemId: string;
    title: string;
    type: 'course' | 'testSeries' | 'pyq' | 'resource';
    category: string;
    /** Money actually collected, not the list price. 0 for free or admin-granted access. */
    amountPaid: number;
    paymentId: string;
}

/**
 * Add an enrollment to the global `purchases` collection, which feeds the admin
 * Overview chart, Recent Enrollments and Payments pages.
 *
 * Never throws: the student already has access by the time this runs, so a failed
 * admin record must not be shown to them as a failed enrollment.
 */
export const recordPurchase = async (userId: string, item: PurchaseRecordInput): Promise<void> => {
    try {
        const userSnap = await getDoc(doc(db, 'users', userId));
        const profile = userSnap.exists() ? userSnap.data() : null;
        // An admin can enroll someone else, so only trust the signed-in account if it is the student's
        const account = auth.currentUser?.uid === userId ? auth.currentUser : null;

        await addDoc(collection(db, 'purchases'), {
            userId,
            studentName: profile?.fullName || profile?.displayName || account?.displayName || 'Student',
            studentEmail: profile?.email || account?.email || '',
            studentMobile: profile?.mobile || profile?.phone || account?.phoneNumber || '',
            itemId: item.itemId,
            seriesId: item.itemId,
            seriesTitle: item.title || 'Untitled',
            type: item.type,
            category: item.category,
            price: item.amountPaid,
            purchaseDate: serverTimestamp(),
            status: 'active',
            paymentId: item.paymentId,
            paymentStatus: item.amountPaid > 0 ? 'completed' : 'free'
        });
    } catch (error) {
        console.error('Enrollment succeeded, but saving it to the purchases list failed:', error);
    }
};
