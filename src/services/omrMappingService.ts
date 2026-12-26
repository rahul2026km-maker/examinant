import { collection, documentId, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import type { OMRQuestionMapping } from '../types/omr.types';
import { toOmrAnswerKey } from '../utils/omrAnswers';

/** Build an OMR answer sheet, in question order, for a digital test. */
export const loadOmrMappings = async (questionIds: string[]): Promise<OMRQuestionMapping[]> => {
    const questions = new Map<string, any>();

    // Firestore 'in' queries accept at most 30 values
    for (let i = 0; i < questionIds.length; i += 30) {
        const snapshot = await getDocs(query(
            collection(db, 'questions'),
            where(documentId(), 'in', questionIds.slice(i, i + 30))
        ));
        snapshot.docs.forEach(d => questions.set(d.id, d.data()));
    }

    return questionIds.map((id, index) => {
        const q = questions.get(id);
        if (!q) return { serialNumber: index + 1 };
        return {
            serialNumber: index + 1,
            questionId: id,
            questionText: q.text,
            options: q.options,
            subject: q.subject,
            chapter: q.chapter,
            type: q.type,
            correctOption: toOmrAnswerKey(q.correctAnswer, q.type)
        };
    });
};
