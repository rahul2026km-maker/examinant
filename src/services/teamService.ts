import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp,
    updateDoc,
    writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';

export type TeamSection = 'leadership' | 'academics';
export type TeamAccent = 'amber' | 'cyan' | 'purple';

export interface TeamMemberRecord {
    id: string;
    section: TeamSection;
    name: string;
    role: string;
    department?: string;
    exams: string;
    message: string;
    photoUrl?: string;
    accent: TeamAccent;
    order: number;
    createdAt?: unknown;
    updatedAt?: unknown;
}

export type TeamMemberInput = Omit<TeamMemberRecord, 'id' | 'createdAt' | 'updatedAt'>;

const teamCollection = collection(db, 'team_members');

export const DEFAULT_TEAM_SEED: TeamMemberInput[] = [
    {
        section: 'leadership',
        name: 'Aditya Kushwaha',
        role: 'CEO & Director',
        department: '',
        exams: 'Vision | Mission | Student Success',
        message:
            'Our vision is to redefine the education system by making quality, technology-driven and affordable learning accessible to every serious aspirant.',
        photoUrl: '',
        accent: 'amber',
        order: 1,
    },
    {
        section: 'leadership',
        name: 'Priya Singh',
        role: 'Academic Head',
        department: '',
        exams: 'Quality Teaching | Concept Clarity | Exam Prep',
        message:
            'We are committed to delivering high-quality, exam-focused learning with strong conceptual clarity, regular practice and the right strategy for success.',
        photoUrl: '',
        accent: 'cyan',
        order: 2,
    },
    {
        section: 'leadership',
        name: 'Rohit Verma',
        role: 'Technology Head',
        department: '',
        exams: 'Innovation | Platform Development | User Experience',
        message:
            "We build and continuously improve Examinantt's technology platform to give you a seamless, reliable and interactive learning experience.",
        photoUrl: '',
        accent: 'cyan',
        order: 3,
    },
    {
        section: 'academics',
        name: 'Aditya Kushwaha',
        role: 'Director & SSC Lead',
        department: '(Department of Academics)',
        exams: 'CGL | CHSL | CPO | MTS | GD',
        message:
            'We focus on strong fundamentals, regular practice and exam-oriented strategy to help you succeed in SSC exams with confidence.',
        photoUrl: '',
        accent: 'amber',
        order: 1,
    },
    {
        section: 'academics',
        name: 'Sudhanshu Sir',
        role: 'NEET & JEE Test Developer',
        department: '(Department of Academics)',
        exams: 'NEET UG | JEE (Main) | JEE (Advanced)',
        message:
            'We provide a concept-driven, practice-rich and exam-aligned preparation for NEET and JEE to help you achieve your dream college.',
        photoUrl: '',
        accent: 'cyan',
        order: 2,
    },
    {
        section: 'academics',
        name: 'CUET Faculty Lead',
        role: 'CUET Division Head',
        department: '(Department of Academics)',
        exams: 'CUET UG (All Domains)',
        message:
            'We guide you with the right strategy, domain-wise preparation and continuous practice to help you score high in CUET UG.',
        photoUrl: '',
        accent: 'purple',
        order: 3,
    },
];

const stripUndefined = (obj: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

const sortMembers = (items: TeamMemberRecord[]) =>
    [...items].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

export const teamService = {
    subscribe: (
        onUpdate: (members: TeamMemberRecord[]) => void,
        onError?: (error: Error) => void
    ) =>
        onSnapshot(
            teamCollection,
            (snapshot) => {
                const items = snapshot.docs.map(
                    (d) => ({ id: d.id, ...d.data() }) as TeamMemberRecord
                );
                onUpdate(sortMembers(items));
            },
            (error) => {
                console.error('Error loading team members:', error);
                onError?.(error);
            }
        ),

    create: async (input: TeamMemberInput): Promise<string> => {
        const ref = await addDoc(teamCollection, {
            ...stripUndefined(input as unknown as Record<string, unknown>),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        return ref.id;
    },

    update: async (id: string, input: Partial<TeamMemberInput>): Promise<void> => {
        await updateDoc(doc(db, 'team_members', id), {
            ...stripUndefined(input as unknown as Record<string, unknown>),
            updatedAt: serverTimestamp(),
        });
    },

    remove: async (id: string): Promise<void> => {
        await deleteDoc(doc(db, 'team_members', id));
    },

    seedDefaults: async (section?: TeamSection): Promise<void> => {
        const items = section
            ? DEFAULT_TEAM_SEED.filter((m) => m.section === section)
            : DEFAULT_TEAM_SEED;
        const batch = writeBatch(db);
        items.forEach((item) => {
            const ref = doc(teamCollection);
            batch.set(ref, {
                ...stripUndefined(item as unknown as Record<string, unknown>),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
        });
        await batch.commit();
    },
};
