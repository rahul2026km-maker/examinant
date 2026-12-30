import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    onSnapshot,
    query,
    serverTimestamp,
    updateDoc,
    where,
    writeBatch
} from 'firebase/firestore';
import { db } from '../firebase';
import type { ResourcePackage, ResourcePackageInput, StudyResource } from '../types/resource.types';

const packagesCollection = collection(db, 'resource_packages');
const resourcesCollection = collection(db, 'resources');
const WRITES_PER_BATCH = 400;

const newestFirst = (a: { createdAt?: any }, b: { createdAt?: any }) =>
    (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);

const resourcesInPackage = async (packageId: string) =>
    (await getDocs(query(resourcesCollection, where('packageId', '==', packageId)))).docs;

const updateResources = async (refs: { ref: any }[], updates: Record<string, any>) => {
    for (let i = 0; i < refs.length; i += WRITES_PER_BATCH) {
        const batch = writeBatch(db);
        refs.slice(i, i + WRITES_PER_BATCH).forEach(item => batch.update(item.ref, updates));
        await batch.commit();
    }
};

/** Resources carry a copy of the package's access, so apps that don't know packages don't show paid files as free. */
const accessFields = (pkg: Pick<ResourcePackage, 'isFree' | 'price'>) => ({
    isFree: pkg.isFree,
    price: pkg.isFree ? 0 : pkg.price
});

export const resourcePackageService = {
    subscribe: (onUpdate: (packages: ResourcePackage[]) => void, onError?: (error: Error) => void) =>
        onSnapshot(packagesCollection, snapshot => {
            onUpdate(snapshot.docs.map(d => ({ id: d.id, ...d.data() }) as ResourcePackage).sort(newestFirst));
        }, error => {
            console.error('Error loading resource packages:', error);
            onError?.(error);
        }),

    getAll: async (): Promise<ResourcePackage[]> => {
        const snapshot = await getDocs(packagesCollection);
        return snapshot.docs.map(d => ({ id: d.id, ...d.data() }) as ResourcePackage).sort(newestFirst);
    },

    create: async (input: ResourcePackageInput): Promise<string> => {
        const ref = await addDoc(packagesCollection, {
            ...input,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
        return ref.id;
    },

    update: async (packageId: string, input: ResourcePackageInput): Promise<void> => {
        await updateDoc(doc(packagesCollection, packageId), { ...input, updatedAt: serverTimestamp() });
        await updateResources(await resourcesInPackage(packageId), {
            packageTitle: input.title,
            ...accessFields(input)
        });
    },

    /** Deletes the package only. Its files stay in Resources, hidden until an admin reviews them. */
    delete: async (packageId: string): Promise<void> => {
        await updateResources(await resourcesInPackage(packageId), {
            packageId: '',
            packageTitle: '',
            isApproved: false,
            status: 'pending'
        });
        await deleteDoc(doc(packagesCollection, packageId));
    },

    addResource: async (pkg: ResourcePackage, resourceId: string): Promise<void> => {
        await updateDoc(doc(resourcesCollection, resourceId), {
            packageId: pkg.id,
            packageTitle: pkg.title,
            ...accessFields(pkg),
            updatedAt: serverTimestamp()
        });
    },

    /** The file goes back to pending, so a paid file does not become public by accident. */
    removeResource: async (resource: StudyResource): Promise<void> => {
        await updateDoc(doc(resourcesCollection, resource.id), {
            packageId: '',
            packageTitle: '',
            isApproved: false,
            status: 'pending',
            updatedAt: serverTimestamp()
        });
    },

    addPyq: async (pkg: ResourcePackage, pyqId: string): Promise<void> => {
        const nextIds = Array.from(new Set([...(pkg.pyqIds || []), pyqId]));
        await updateDoc(doc(packagesCollection, pkg.id), {
            pyqIds: nextIds,
            updatedAt: serverTimestamp()
        });
    },

    removePyq: async (pkg: ResourcePackage, pyqId: string): Promise<void> => {
        const nextIds = (pkg.pyqIds || []).filter(id => id !== pyqId);
        await updateDoc(doc(packagesCollection, pkg.id), {
            pyqIds: nextIds,
            updatedAt: serverTimestamp()
        });
    },

    accessFields
};
