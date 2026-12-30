import { Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { WEEK_DAYS, type Course, type TimetableEntry } from '../../../types/course.types';

interface Props {
    formData: Partial<Course>;
    onChange: (updates: Partial<Course>) => void;
    isUploadingPhoto: boolean;
    onUploadPhoto: (file: File) => void;
}

const labelClass = 'text-xs font-black uppercase tracking-wider text-slate-600';
const inputClass = 'w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 text-sm';
const EMPTY_TEACHER = { name: '', title: '' };

/** Teacher, exam date and weekly timetable of a batch. All optional. */
export default function BatchScheduleFields({ formData, onChange, isUploadingPhoto, onUploadPhoto }: Props) {
    const teacher = { ...EMPTY_TEACHER, ...formData.instructor };
    const timetable = formData.timetable || [];
    const setTeacher = (updates: Partial<Course['instructor']>) => onChange({ instructor: { ...teacher, ...updates } });
    const setEntry = (index: number, updates: Partial<TimetableEntry>) =>
        onChange({ timetable: timetable.map((entry, i) => i === index ? { ...entry, ...updates } : entry) });

    return (
        <>
            <div className="space-y-2">
                <label htmlFor="teacher-name" className={labelClass}>Teacher Name</label>
                <input id="teacher-name" type="text" value={teacher.name} onChange={e => setTeacher({ name: e.target.value })} className={inputClass} />
            </div>
            <div className="space-y-2">
                <label htmlFor="teacher-title" className={labelClass}>Teacher Qualification</label>
                <input id="teacher-title" type="text" placeholder="e.g. M.Sc. Physics, 10 years' experience" value={teacher.title} onChange={e => setTeacher({ title: e.target.value })} className={inputClass} />
            </div>

            <div className="space-y-2 md:col-span-2">
                <label htmlFor="teacher-photo" className={labelClass}>Teacher Photo</label>
                <div className="flex flex-wrap items-center gap-4">
                    {teacher.avatarUrl && <img src={teacher.avatarUrl} alt="Teacher" className="w-14 h-14 rounded-full object-cover border border-slate-200" />}
                    <input id="teacher-photo" type="text" placeholder="Paste an image link or upload a photo" value={teacher.avatarUrl || ''} onChange={e => setTeacher({ avatarUrl: e.target.value })} className={`${inputClass} flex-1 min-w-48`} />
                    <label className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white font-bold text-xs rounded-xl cursor-pointer hover:bg-black">
                        {isUploadingPhoto ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                        <span>Upload Photo</span>
                        <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && onUploadPhoto(e.target.files[0])} />
                    </label>
                </div>
            </div>

            <div className="space-y-2">
                <label htmlFor="exam-date" className={labelClass}>Exam Date</label>
                <input id="exam-date" type="date" value={formData.examDate || ''} onChange={e => onChange({ examDate: e.target.value })} className={inputClass} />
            </div>

            <fieldset className="space-y-3 md:col-span-2">
                <legend className={labelClass}>Weekly Timetable</legend>
                {timetable.map((entry, i) => (
                    <div key={i} className="grid grid-cols-2 lg:grid-cols-[1fr_auto_auto_1.5fr_1.5fr_auto] gap-2 items-center p-3 lg:p-0 border border-slate-200 lg:border-0 rounded-xl">
                        <select aria-label={`Class ${i + 1} day`} value={entry.day} onChange={e => setEntry(i, { day: e.target.value as TimetableEntry['day'] })} className={`${inputClass} col-span-2 lg:col-span-1`}>
                            {WEEK_DAYS.map(day => <option key={day}>{day}</option>)}
                        </select>
                        <input aria-label={`Class ${i + 1} start time`} type="time" value={entry.startTime} onChange={e => setEntry(i, { startTime: e.target.value })} className={inputClass} />
                        <input aria-label={`Class ${i + 1} end time`} type="time" value={entry.endTime} onChange={e => setEntry(i, { endTime: e.target.value })} className={inputClass} />
                        <input aria-label={`Class ${i + 1} subject`} type="text" placeholder="Subject" value={entry.subject} onChange={e => setEntry(i, { subject: e.target.value })} className={inputClass} />
                        <input aria-label={`Class ${i + 1} teacher`} type="text" placeholder="Teacher (optional)" value={entry.teacher || ''} onChange={e => setEntry(i, { teacher: e.target.value })} className={inputClass} />
                        <button type="button" aria-label={`Remove class ${i + 1}`} onClick={() => onChange({ timetable: timetable.filter((_, index) => index !== i) })} className="p-3 text-red-600 hover:bg-red-50 rounded-xl justify-self-start">
                            <Trash2 size={18} />
                        </button>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() => onChange({ timetable: [...timetable, { day: 'Monday', startTime: '09:00', endTime: '10:00', subject: '', teacher: '' }] })}
                    className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                    <Plus size={16} /> Add Class
                </button>
            </fieldset>
        </>
    );
}
