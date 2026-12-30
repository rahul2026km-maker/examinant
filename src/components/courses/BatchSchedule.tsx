import { CalendarDays } from 'lucide-react';
import { WEEK_DAYS, type Course } from '../../types/course.types';

const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return time;
    return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
};

const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

/** Exam date and weekly timetable for students. Shows nothing when neither is set. */
export default function BatchSchedule({ course }: { course: Course }) {
    const classes = (course.timetable || [])
        .filter(entry => entry.subject.trim())
        .sort((a, b) => WEEK_DAYS.indexOf(a.day) - WEEK_DAYS.indexOf(b.day) || a.startTime.localeCompare(b.startTime));
    if (!course.examDate && classes.length === 0) return null;

    return (
        <section className="bg-[#0B152B] border border-[#17254E] p-6 sm:p-8 rounded-3xl space-y-4">
            <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
                <CalendarDays className="text-blue-400" size={20} /> Schedule
            </h3>
            {course.examDate && <p className="text-sm text-slate-300">Exam date: <strong className="text-white">{formatDate(course.examDate)}</strong></p>}
            {classes.length > 0 && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300">
                        <caption className="sr-only">Weekly timetable</caption>
                        <thead className="text-xs text-slate-400">
                            <tr>{['Day', 'Time', 'Subject', 'Teacher'].map(h => <th key={h} scope="col" className="py-2 pr-4 font-bold">{h}</th>)}</tr>
                        </thead>
                        <tbody>
                            {classes.map((entry, i) => (
                                <tr key={i} className="border-t border-[#17254E]">
                                    <td className="py-3 pr-4 font-bold text-white">{entry.day}</td>
                                    <td className="py-3 pr-4 whitespace-nowrap">{formatTime(entry.startTime)} – {formatTime(entry.endTime)}</td>
                                    <td className="py-3 pr-4">{entry.subject}</td>
                                    <td className="py-3">{entry.teacher || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
