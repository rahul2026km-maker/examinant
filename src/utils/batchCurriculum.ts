import type { CourseModule } from '../types/course.types';

export interface SubjectGroup {
    /** Empty string for modules that were created before subjects existed. */
    subject: string;
    modules: CourseModule[];
}

const sameSubject = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Group a batch's modules under its subjects, in the batch's subject order.
 * Subjects without modules are kept so the admin can add to them. Modules with no
 * subject come last under an empty subject, so older batches keep showing everything.
 */
export const groupModulesBySubject = (modules: CourseModule[], subjects: string[] = []): SubjectGroup[] => {
    const groups: SubjectGroup[] = subjects.map(subject => ({ subject, modules: [] }));
    const unassigned: CourseModule[] = [];

    for (const module of modules) {
        const subject = module.subject?.trim();
        if (!subject) {
            unassigned.push(module);
            continue;
        }
        let group = groups.find(g => sameSubject(g.subject, subject));
        if (!group) {
            group = { subject, modules: [] };
            groups.push(group);
        }
        group.modules.push(module);
    }

    return unassigned.length > 0 ? [...groups, { subject: '', modules: unassigned }] : groups;
};

/** Put a curriculum in subject order, so the modules of one subject sit together. */
export const sortCurriculumBySubject = <T extends { module: CourseModule }>(curriculum: T[], subjects: string[] = []): T[] => {
    const order = groupModulesBySubject(curriculum.map(item => item.module), subjects)
        .flatMap(group => group.modules.map(module => module.id));
    return [...curriculum].sort((a, b) => order.indexOf(a.module.id) - order.indexOf(b.module.id));
};
