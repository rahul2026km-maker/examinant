import { useState } from 'react';
import {
    Award, Clock, FileText, Loader2, Play, Plus, Sparkles, Target, Trash2, Upload, UserPlus
} from 'lucide-react';
import {
    WEEK_DAYS,
    type Course,
    type CourseDemoClass,
    type CourseTeacher,
    type TimetableEntry
} from '../../../types/course.types';
import { uploadToCloudinary } from '../../../utils/cloudinary';
import { VideoPlayer } from '../../common/VideoPlayer';
import BatchTestSeriesStep from './BatchTestSeriesStep';
import BatchResourcesStep from './BatchResourcesStep';

export type BatchConfigTab = 'demo' | 'teachers' | 'tests' | 'resources' | 'timetable';

interface Props {
    batchId?: string;
    ensureBatchId: () => Promise<string>;
    formData: Partial<Course>;
    onChange: (updates: Partial<Course>) => void;
    onSaveFields: (updates: Partial<Course>) => Promise<void>;
    initialTab?: BatchConfigTab;
}

const labelClass = 'text-xs font-black uppercase tracking-wider text-slate-600';
const inputClass = 'w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600';

const EMPTY_TEACHER: CourseTeacher = { name: '', title: '', avatarUrl: '', bio: '' };

export default function BatchDetailsConfigStep({
    batchId,
    ensureBatchId,
    formData,
    onChange,
    onSaveFields,
    initialTab = 'demo'
}: Props) {
    const [activeTab, setActiveTab] = useState<BatchConfigTab>(initialTab);
    const [uploadingKey, setUploadingKey] = useState<string | null>(null);

    const demoClasses = formData.demoClasses || [];
    const leadTeacher: CourseTeacher = { ...EMPTY_TEACHER, ...formData.instructor };
    const extraTeachers = formData.teachers || [];
    const timetable = formData.timetable || [];

    const handleUploadImage = async (key: string, file: File, onSuccess: (url: string) => void) => {
        setUploadingKey(key);
        try {
            const url = await uploadToCloudinary(file, undefined, 'image');
            onSuccess(url);
        } catch {
            alert('Image upload failed. Please try again.');
        } finally {
            setUploadingKey(null);
        }
    };

    const handleUploadVideo = async (key: string, file: File, onSuccess: (url: string) => void) => {
        setUploadingKey(key);
        try {
            const url = await uploadToCloudinary(file, undefined, 'video');
            onSuccess(url);
        } catch {
            alert('Video upload failed. Please try again or paste a YouTube/video URL.');
        } finally {
            setUploadingKey(null);
        }
    };

    const updateDemoClass = (index: number, updates: Partial<CourseDemoClass>) => {
        onChange({
            demoClasses: demoClasses.map((item, i) => (i === index ? { ...item, ...updates } : item))
        });
    };

    const addDemoClass = () => {
        const next: CourseDemoClass = {
            id: `demo_${Date.now()}`,
            title: '',
            subject: formData.subjects?.[0] || formData.examCategory || 'General',
            teacherName: leadTeacher.name || 'Examinantt Expert Team',
            videoUrl: '',
            thumbnailUrl: '',
            durationMinutes: 20
        };
        onChange({ demoClasses: [...demoClasses, next] });
    };

    const removeDemoClass = (index: number) => {
        onChange({ demoClasses: demoClasses.filter((_, i) => i !== index) });
    };

    const updateExtraTeacher = (index: number, updates: Partial<CourseTeacher>) => {
        onChange({
            teachers: extraTeachers.map((t, i) => (i === index ? { ...t, ...updates } : t))
        });
    };

    const addExtraTeacher = () => {
        onChange({ teachers: [...extraTeachers, { ...EMPTY_TEACHER }] });
    };

    const removeExtraTeacher = (index: number) => {
        onChange({ teachers: extraTeachers.filter((_, i) => i !== index) });
    };

    const setTimetableEntry = (index: number, updates: Partial<TimetableEntry>) => {
        onChange({
            timetable: timetable.map((entry, i) => (i === index ? { ...entry, ...updates } : entry))
        });
    };

    const tabs: { id: BatchConfigTab; label: string; icon: React.ReactNode; count?: number }[] = [
        { id: 'demo', label: 'Demo Classes', icon: <Sparkles size={15} />, count: demoClasses.length },
        { id: 'teachers', label: 'Meet Your Teachers', icon: <Award size={15} />, count: (leadTeacher.name ? 1 : 0) + extraTeachers.length },
        { id: 'tests', label: 'Included Test Series', icon: <Target size={15} />, count: formData.includedTestSeriesIds?.length || 0 },
        { id: 'resources', label: 'Included Resources', icon: <FileText size={15} />, count: formData.includedResourcePackageIds?.length || 0 },
        { id: 'timetable', label: 'Timetable', icon: <Clock size={15} />, count: timetable.length }
    ];

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">Batch Details (5-Tab Configuration)</h2>
                <p className="text-slate-500 text-sm font-medium mt-1">
                    Configure all 5 sections shown to students on the Batch Details page: Demo Classes, Teachers, Test Series, Resources, and Timetable.
                </p>
            </div>

            {/* 5-Tab Bar (Responsive horizontal scroll on mobile) */}
            <div className="flex overflow-x-auto gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                            activeTab === tab.id
                                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                        }`}
                    >
                        {tab.icon}
                        <span>{tab.label}</span>
                        {typeof tab.count === 'number' && (
                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                                activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                            }`}>
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* TAB 1: DEMO CLASSES (EXAMINANTT EXPERT TEAM) */}
            {activeTab === 'demo' && (
                <div className="space-y-6">
                    <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <h3 className="text-sm font-black text-blue-950">Batch Overview / Promo Video (Optional)</h3>
                                <p className="text-xs text-slate-600 font-medium">Shown as fallback when no individual demo classes are added.</p>
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            <input
                                type="text"
                                placeholder="https://www.youtube.com/watch?v=... or upload video"
                                value={formData.introVideoUrl || ''}
                                onChange={e => onChange({ introVideoUrl: e.target.value })}
                                className={`${inputClass} bg-white flex-1`}
                            />
                            <label className="flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 text-white font-extrabold text-xs rounded-xl cursor-pointer hover:bg-blue-700 shrink-0">
                                {uploadingKey === 'intro' ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                                <span>Upload Video</span>
                                <input
                                    type="file"
                                    accept="video/*"
                                    className="hidden"
                                    onChange={e => e.target.files?.[0] && handleUploadVideo('intro', e.target.files[0], url => onChange({ introVideoUrl: url }))}
                                />
                            </label>
                        </div>
                        {formData.introVideoUrl && (
                            <div className="rounded-2xl overflow-hidden max-w-md border border-slate-200">
                                <VideoPlayer videoUrl={formData.introVideoUrl} title={formData.title || 'Batch Demo Video'} />
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h3 className="text-base font-black text-slate-900">Free Demo Classes (Examinantt Expert Team)</h3>
                            <p className="text-xs text-slate-500 font-medium">Add subject-wise free demo lectures shown on the Overview tab (in addition to free-preview curriculum lessons).</p>
                        </div>
                        <button
                            type="button"
                            onClick={addDemoClass}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl shrink-0 cursor-pointer"
                        >
                            <Plus size={15} /> Add Demo Class
                        </button>
                    </div>

                    {demoClasses.length === 0 ? (
                        <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 space-y-2">
                            <Play size={28} className="mx-auto text-slate-400" />
                            <p className="text-sm font-bold text-slate-600">No standalone demo classes added yet.</p>
                            <p className="text-xs text-slate-500">Click "Add Demo Class" above or mark any lesson in Curriculum Builder as "Allow Free Preview".</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {demoClasses.map((demo, idx) => (
                                <div key={demo.id || idx} className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-black uppercase tracking-wider text-blue-700">Demo Class #{idx + 1}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeDemoClass(idx)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-xl cursor-pointer"
                                            title="Remove demo class"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                        <div className="space-y-1">
                                            <label className={labelClass}>Demo Title *</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Speed Maths Orientation"
                                                value={demo.title}
                                                onChange={e => updateDemoClass(idx, { title: e.target.value })}
                                                className={`${inputClass} bg-white`}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className={labelClass}>Subject</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Mathematics"
                                                value={demo.subject}
                                                onChange={e => updateDemoClass(idx, { subject: e.target.value })}
                                                className={`${inputClass} bg-white`}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className={labelClass}>Educator Name</label>
                                            <input
                                                type="text"
                                                placeholder="Examinantt Expert Team"
                                                value={demo.teacherName || ''}
                                                onChange={e => updateDemoClass(idx, { teacherName: e.target.value })}
                                                className={`${inputClass} bg-white`}
                                            />
                                        </div>
                                        <div className="space-y-1 sm:col-span-2">
                                            <label className={labelClass}>Video URL / Upload *</label>
                                            <div className="flex flex-col sm:flex-row gap-2">
                                                <input
                                                    type="text"
                                                    placeholder="https://www.youtube.com/watch?v=... or MP4 URL"
                                                    value={demo.videoUrl}
                                                    onChange={e => updateDemoClass(idx, { videoUrl: e.target.value })}
                                                    className={`${inputClass} bg-white flex-1`}
                                                />
                                                <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl cursor-pointer hover:bg-blue-700 shrink-0">
                                                    {uploadingKey === `demo-vid-${idx}` ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                                                    <span>Upload</span>
                                                    <input
                                                        type="file"
                                                        accept="video/*"
                                                        className="hidden"
                                                        onChange={e => e.target.files?.[0] && handleUploadVideo(`demo-vid-${idx}`, e.target.files[0], url => updateDemoClass(idx, { videoUrl: url }))}
                                                    />
                                                </label>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className={labelClass}>Duration (Mins)</label>
                                            <input
                                                type="number"
                                                min={1}
                                                value={demo.durationMinutes || 20}
                                                onChange={e => updateDemoClass(idx, { durationMinutes: Number(e.target.value) })}
                                                className={`${inputClass} bg-white`}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: MEET YOUR TEACHERS */}
            {activeTab === 'teachers' && (
                <div className="space-y-6">
                    <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4">
                        <h3 className="text-base font-black text-slate-900">Lead Faculty / Primary Teacher</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className={labelClass}>Teacher Name *</label>
                                <input
                                    type="text"
                                    value={leadTeacher.name}
                                    onChange={e => onChange({ instructor: { ...leadTeacher, name: e.target.value } })}
                                    className={`${inputClass} bg-white`}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelClass}>Qualification / Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g. M.Sc. Physics, 10+ years experience"
                                    value={leadTeacher.title || ''}
                                    onChange={e => onChange({ instructor: { ...leadTeacher, title: e.target.value } })}
                                    className={`${inputClass} bg-white`}
                                />
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <label className={labelClass}>Photo URL / Upload</label>
                                <div className="flex flex-wrap items-center gap-3">
                                    {leadTeacher.avatarUrl && (
                                        <img src={leadTeacher.avatarUrl} alt="Lead Teacher" className="w-12 h-12 rounded-xl object-cover border border-slate-200" />
                                    )}
                                    <input
                                        type="text"
                                        placeholder="Paste image URL or upload photo"
                                        value={leadTeacher.avatarUrl || ''}
                                        onChange={e => onChange({ instructor: { ...leadTeacher, avatarUrl: e.target.value } })}
                                        className={`${inputClass} bg-white flex-1 min-w-48`}
                                    />
                                    <label className="inline-flex items-center gap-2 px-4 py-3 bg-slate-900 text-white font-bold text-xs rounded-xl cursor-pointer hover:bg-black">
                                        {uploadingKey === 'lead-photo' ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                                        <span>Upload Photo</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={e => e.target.files?.[0] && handleUploadImage('lead-photo', e.target.files[0], url => onChange({ instructor: { ...leadTeacher, avatarUrl: url } }))}
                                        />
                                    </label>
                                </div>
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <label className={labelClass}>Short Bio</label>
                                <textarea
                                    rows={2}
                                    placeholder="Highlights, achievements, and teaching style..."
                                    value={leadTeacher.bio || ''}
                                    onChange={e => onChange({ instructor: { ...leadTeacher, bio: e.target.value } })}
                                    className={`${inputClass} bg-white`}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h3 className="text-base font-black text-slate-900">Additional Batch Teachers</h3>
                            <p className="text-xs text-slate-500 font-medium">Add subject specialists shown in the "Meet Your Teachers" tab.</p>
                        </div>
                        <button
                            type="button"
                            onClick={addExtraTeacher}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shrink-0 cursor-pointer"
                        >
                            <UserPlus size={15} /> Add Teacher
                        </button>
                    </div>

                    {extraTeachers.length === 0 ? (
                        <p className="text-xs text-slate-500 font-medium p-4 rounded-xl border border-dashed border-slate-300 text-center">
                            No additional teachers added yet.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {extraTeachers.map((teacher, idx) => (
                                <div key={idx} className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-black uppercase tracking-wider text-indigo-700">Faculty #{idx + 2}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeExtraTeacher(idx)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-xl cursor-pointer"
                                            title="Remove teacher"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className={labelClass}>Name *</label>
                                            <input
                                                type="text"
                                                value={teacher.name}
                                                onChange={e => updateExtraTeacher(idx, { name: e.target.value })}
                                                className={inputClass}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className={labelClass}>Qualification / Subject</label>
                                            <input
                                                type="text"
                                                value={teacher.title || ''}
                                                onChange={e => updateExtraTeacher(idx, { title: e.target.value })}
                                                className={inputClass}
                                            />
                                        </div>
                                        <div className="space-y-1 md:col-span-2">
                                            <label className={labelClass}>Photo URL / Upload</label>
                                            <div className="flex flex-wrap items-center gap-3">
                                                {teacher.avatarUrl && (
                                                    <img src={teacher.avatarUrl} alt={teacher.name} className="w-12 h-12 rounded-xl object-cover border border-slate-200" />
                                                )}
                                                <input
                                                    type="text"
                                                    value={teacher.avatarUrl || ''}
                                                    onChange={e => updateExtraTeacher(idx, { avatarUrl: e.target.value })}
                                                    className={`${inputClass} flex-1 min-w-48`}
                                                />
                                                <label className="inline-flex items-center gap-2 px-4 py-3 bg-slate-900 text-white font-bold text-xs rounded-xl cursor-pointer hover:bg-black">
                                                    {uploadingKey === `teacher-${idx}` ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                                                    <span>Upload</span>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={e => e.target.files?.[0] && handleUploadImage(`teacher-${idx}`, e.target.files[0], url => updateExtraTeacher(idx, { avatarUrl: url }))}
                                                    />
                                                </label>
                                            </div>
                                        </div>
                                        <div className="space-y-1 md:col-span-2">
                                            <label className={labelClass}>Bio</label>
                                            <textarea
                                                rows={2}
                                                value={teacher.bio || ''}
                                                onChange={e => updateExtraTeacher(idx, { bio: e.target.value })}
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 3: INCLUDED TEST SERIES */}
            {activeTab === 'tests' && (
                <BatchTestSeriesStep
                    batchId={batchId}
                    ensureBatchId={ensureBatchId}
                    examCategory={formData.examCategory || ''}
                    includedIds={formData.includedTestSeriesIds || []}
                    onChange={(ids) => onSaveFields({ includedTestSeriesIds: ids })}
                />
            )}

            {/* TAB 4: INCLUDED RESOURCES */}
            {activeTab === 'resources' && (
                <BatchResourcesStep
                    examCategory={formData.examCategory || ''}
                    includedIds={formData.includedResourcePackageIds || []}
                    onChange={(ids) => onSaveFields({ includedResourcePackageIds: ids })}
                />
            )}

            {/* TAB 5: TIMETABLE */}
            {activeTab === 'timetable' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label htmlFor="batch-exam-date" className={labelClass}>Target Exam Date (Optional)</label>
                            <input
                                id="batch-exam-date"
                                type="date"
                                value={formData.examDate || ''}
                                onChange={e => onChange({ examDate: e.target.value })}
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-black text-slate-900">Weekly Class Timetable</h3>
                                <p className="text-xs text-slate-500 font-medium">Shown on the "Timetable" tab of Batch Details.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => onChange({
                                    timetable: [...timetable, { day: 'Monday', startTime: '09:00', endTime: '10:00', subject: '', teacher: '' }]
                                })}
                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                            >
                                <Plus size={15} /> Add Class Slot
                            </button>
                        </div>

                        {timetable.length === 0 ? (
                            <p className="text-xs text-slate-500 font-medium p-6 rounded-2xl border border-dashed border-slate-300 text-center">
                                No weekly timetable slots added yet. Click "Add Class Slot" to schedule classes.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {timetable.map((entry, i) => (
                                    <div key={i} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_1.5fr_1.5fr_auto] gap-2.5 items-center p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70">
                                        <select
                                            aria-label={`Class ${i + 1} day`}
                                            value={entry.day}
                                            onChange={e => setTimetableEntry(i, { day: e.target.value as TimetableEntry['day'] })}
                                            className={`${inputClass} bg-white`}
                                        >
                                            {WEEK_DAYS.map(day => <option key={day}>{day}</option>)}
                                        </select>
                                        <input
                                            aria-label={`Class ${i + 1} start time`}
                                            type="time"
                                            value={entry.startTime}
                                            onChange={e => setTimetableEntry(i, { startTime: e.target.value })}
                                            className={`${inputClass} bg-white`}
                                        />
                                        <input
                                            aria-label={`Class ${i + 1} end time`}
                                            type="time"
                                            value={entry.endTime}
                                            onChange={e => setTimetableEntry(i, { endTime: e.target.value })}
                                            className={`${inputClass} bg-white`}
                                        />
                                        <input
                                            aria-label={`Class ${i + 1} subject`}
                                            type="text"
                                            placeholder="Subject"
                                            value={entry.subject}
                                            onChange={e => setTimetableEntry(i, { subject: e.target.value })}
                                            className={`${inputClass} bg-white`}
                                        />
                                        <input
                                            aria-label={`Class ${i + 1} teacher`}
                                            type="text"
                                            placeholder="Teacher (optional)"
                                            value={entry.teacher || ''}
                                            onChange={e => setTimetableEntry(i, { teacher: e.target.value })}
                                            className={`${inputClass} bg-white`}
                                        />
                                        <button
                                            type="button"
                                            aria-label={`Remove class ${i + 1}`}
                                            onClick={() => onChange({ timetable: timetable.filter((_, idx) => idx !== i) })}
                                            className="p-3 text-red-600 hover:bg-red-50 rounded-xl justify-self-end sm:justify-self-start cursor-pointer"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
