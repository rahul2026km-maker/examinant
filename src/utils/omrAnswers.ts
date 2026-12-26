import type { OMRQuestionMapping, OMRSection } from '../types/omr.types';

/**
 * MCQ answers are stored in two formats: digital tests use the option index (0, 1, 2...),
 * OMR sheets use the option letter (A, B, C...). Convert here before comparing them.
 */
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

type QuestionType = 'MCQ' | 'Numerical';
type AnswerValue = string | number | null | undefined;

const clean = (value: AnswerValue) => String(value ?? '').trim();

/** Digital answer key -> OMR answer key. Numerical values are left as they are. */
export const toOmrAnswerKey = (correctAnswer: AnswerValue, type?: QuestionType): string => {
    const value = clean(correctAnswer);
    if (type === 'Numerical' || value === '') return value;
    return OPTION_LETTERS[Number(value)] ?? value.toUpperCase();
};

/** OMR answer key -> digital answer key. Numerical values are left as they are. */
export const toDigitalAnswerKey = (correctOption: AnswerValue, type?: QuestionType): number | string => {
    const value = clean(correctOption);
    if (type === 'Numerical') return value;
    const index = OPTION_LETTERS.indexOf(value.toUpperCase());
    return index === -1 ? value : index;
};

export const isBlankAnswer = (answer: AnswerValue): boolean => clean(answer) === '';

/** Both values must already be in the same format. A missing answer key never matches. */
export const isAnswerCorrect = (answer: AnswerValue, key: AnswerValue): boolean =>
    !isBlankAnswer(key) && clean(answer).toLowerCase() === clean(key).toLowerCase();

/** Marks from digital test settings. The deduction is returned as zero or a negative number. */
export const getMarkingScheme = (settings?: { marksPerQuestion?: number; negativeMarking?: number }) => {
    const deduction = Math.abs(Number(settings?.negativeMarking ?? -1));
    return {
        marksCorrect: Number(settings?.marksPerQuestion ?? 4),
        marksWrong: deduction === 0 ? 0 : -deduction
    };
};

/** Turn an OMR answer sheet into questions for the digital test and result pages. */
export const mappingsToDigitalQuestions = (mappings: OMRQuestionMapping[], sections: Partial<OMRSection>[] = []) =>
    mappings.map(m => {
        const section = sections.find(s =>
            m.serialNumber >= (s.questionStartIndex ?? 0) && m.serialNumber <= (s.questionEndIndex ?? 0)
        );
        const type: QuestionType = m.type === 'Numerical' || section?.optionsPerQuestion === 0 ? 'Numerical' : 'MCQ';
        return {
            id: `omr-${m.serialNumber}`,
            text: m.questionText || `Question ${m.serialNumber}`,
            options: m.options || OPTION_LETTERS.slice(0, section?.optionsPerQuestion || 4).map(l => `Option ${l}`),
            correctAnswer: toDigitalAnswerKey(m.correctOption, type),
            subject: m.subject || 'General',
            chapter: m.chapter || 'OMR Test',
            type,
            section: 'A' as const,
            marksCorrect: section?.marksCorrect,
            marksWrong: section?.marksWrong
        };
    });
