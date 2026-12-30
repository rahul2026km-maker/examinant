import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Loader2, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { curriculumService } from '../../services/curriculumService';
import { progressService } from '../../services/progressService';
import type { CourseEnrollment, LessonProgress } from '../../types/course.types';

interface Props {
    userId: string;
    enrollments: CourseEnrollment[];
}

interface SubjectProgress {
    subject: string;
    percent: number;
    watchedSeconds: number;
    totalSeconds: number;
    lectureCount: number;
}

interface BatchProgress {
    courseId: string;
    title: string;
    subjects: SubjectProgress[];
    watchedSeconds: number;
    totalSeconds: number;
    lectureCount: number;
}

const ExamPreparationOverview = ({ userId, enrollments }: Props) => {
    const navigate = useNavigate();
    const [progress, setProgress] = useState<BatchProgress[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedId, setSelectedId] = useState('');

    const activeEnrollments = useMemo(
        () => enrollments.filter(item => item.status === 'active' || item.status === 'completed'),
        [enrollments]
    );

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            if (activeEnrollments.length === 0) {
                setProgress([]);
                return;
            }
            setIsLoading(true);
            const results = await Promise.all(activeEnrollments.map(async enrollment => {
                const [curriculum, progressMap] = await Promise.all([
                    curriculumService.getAllCourseLessons(enrollment.courseId),
                    progressService.getCourseProgressMap(userId, enrollment.courseId)
                ]);
                const subjects = new Map<string, { watchedSeconds: number; totalSeconds: number; lectureCount: number }>();
                for (const group of curriculum) {
                    const subject = group.module.subject?.trim() || group.module.title || 'Other';
                    const current = subjects.get(subject) || { watchedSeconds: 0, totalSeconds: 0, lectureCount: 0 };
                    for (const lesson of group.lessons) {
                        if (lesson.type !== 'video' || !lesson.videoUrl) continue;
                        const duration = Math.max(0, (lesson.durationMinutes || 0) * 60);
                        if (duration === 0) continue;
                        const watched = Math.min(duration, Math.max(0, Number((progressMap[lesson.id] as LessonProgress | undefined)?.watchedSeconds || 0)));
                        current.watchedSeconds += watched;
                        current.totalSeconds += duration;
                        current.lectureCount += 1;
                    }
                    subjects.set(subject, current);
                }
                const subjectRows = Array.from(subjects.entries())
                    .filter(([, item]) => item.lectureCount > 0)
                    .map(([subject, item]) => ({
                        subject,
                        ...item,
                        percent: item.totalSeconds ? Math.round((item.watchedSeconds / item.totalSeconds) * 100) : 0
                    }));
                return {
                    courseId: enrollment.courseId,
                    title: enrollment.courseTitle || 'Your Batch',
                    subjects: subjectRows,
                    watchedSeconds: subjectRows.reduce((sum, item) => sum + item.watchedSeconds, 0),
                    totalSeconds: subjectRows.reduce((sum, item) => sum + item.totalSeconds, 0),
                    lectureCount: subjectRows.reduce((sum, item) => sum + item.lectureCount, 0)
                };
            }));
            if (!cancelled) {
                setProgress(results);
                setSelectedId(current => results.some(item => item.courseId === current) ? current : results[0]?.courseId || '');
                setIsLoading(false);
            }
        };
        void load();
        return () => { cancelled = true; };
    }, [activeEnrollments, userId]);

    const selected = progress.find(item => item.courseId === selectedId) || progress[0];
    const overall = selected?.totalSeconds ? Math.round((selected.watchedSeconds / selected.totalSeconds) * 100) : 0;

    return (
        <section aria-labelledby="exam-preparation-overview" className="rounded-3xl border border-[#23458A] bg-gradient-to-br from-[#10224A] via-[#0B152B] to-[#111A37] p-5 sm:p-7 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 text-[#38BDF8] text-xs font-black uppercase tracking-[0.16em]">
                        <Target size={16} /> Exam preparation overview
                    </div>
                    <h2 id="exam-preparation-overview" className="mt-2 text-xl sm:text-2xl font-black text-white">Your batch progress</h2>
                    <p className="mt-1 text-sm text-slate-400">Calculated from watched video time across uploaded lectures.</p>
                </div>
                {progress.length > 1 && (
                    <label className="text-xs font-bold text-slate-300">
                        Choose batch
                        <select value={selected?.courseId || ''} onChange={event => setSelectedId(event.target.value)} className="ml-2 max-w-full rounded-xl border border-[#23458A] bg-[#070D1E] px-3 py-2 text-sm text-white">
                            {progress.map(batch => <option key={batch.courseId} value={batch.courseId}>{batch.title}</option>)}
                        </select>
                    </label>
                )}
            </div>

            {isLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="animate-spin text-blue-400" /></div>
            ) : !selected ? (
                <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/10 p-4">
                    <p className="text-sm text-slate-300">Enroll in a batch to see your exam preparation progress here.</p>
                    <button onClick={() => navigate('/dashboard/batches?tab=explore')} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500">
                        Explore batches <ChevronRight size={16} />
                    </button>
                </div>
            ) : (
                <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_1.4fr]">
                    <div className="rounded-2xl border border-white/10 bg-black/15 p-5">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Selected batch</p>
                                <h3 className="mt-1 truncate text-lg font-extrabold text-white">{selected.title}</h3>
                            </div>
                            <span className="text-3xl font-black text-[#38BDF8]">{overall}%</span>
                        </div>
                        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#070D1E]"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-300" style={{ width: `${overall}%` }} /></div>
                        <p className="mt-2 text-xs text-slate-400">Overall preparation • {selected.lectureCount} video lectures</p>
                        {selected.totalSeconds === 0 && <p className="mt-3 text-xs text-amber-300">Lecture durations are needed to calculate progress for this batch.</p>}
                        <button onClick={() => navigate(`/dashboard/batches/${selected.courseId}/learn`)} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-300 hover:text-white">
                            <BookOpen size={16} /> Continue batch
                        </button>
                    </div>
                    <div className="space-y-3">
                        <p className="text-xs font-black uppercase tracking-wider text-slate-400">Subject-wise progress</p>
                        {selected.subjects.length === 0 ? (
                            <p className="rounded-xl border border-white/10 p-4 text-sm text-slate-400">No uploaded video lectures with durations are available yet.</p>
                        ) : selected.subjects.map(subject => (
                            <div key={subject.subject} className="rounded-xl border border-white/10 bg-black/10 px-4 py-3">
                                <div className="flex items-center justify-between gap-3 text-sm"><span className="font-bold text-white">{subject.subject}</span><span className="font-black text-[#38BDF8]">{subject.percent}%</span></div>
                                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#070D1E]"><div className="h-full rounded-full bg-blue-500" style={{ width: `${subject.percent}%` }} /></div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
};

export default ExamPreparationOverview;
