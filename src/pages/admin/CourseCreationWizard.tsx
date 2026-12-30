import { useRef, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
    ChevronLeft, Plus, Trash2, Edit3, Upload, Loader2, Sparkles, 
    Check, Play, FileText, HelpCircle, Layers, CheckCircle2, Video, Link as LinkIcon, Image as ImageIcon 
} from 'lucide-react';
import { courseService } from '../../services/courseService';
import { curriculumService } from '../../services/curriculumService';
import type { Course, CourseModule, Lesson } from '../../types/course.types';
import { useExamList } from '../../hooks/useExamList';
import { useSubjectList } from '../../hooks/useSubjectList';
import { groupModulesBySubject } from '../../utils/batchCurriculum';
import BatchTestSeriesStep from '../../components/admin/batch/BatchTestSeriesStep';
import BatchResourcesStep from '../../components/admin/batch/BatchResourcesStep';
import { uploadToCloudinary } from '../../utils/cloudinary';
import { getAllTestSeries } from '../../services/testSeriesService';
import { VideoPlayer } from '../../components/common/VideoPlayer';

const UNTITLED_BATCH = 'Untitled Batch';
const STEPS = ['Basic Details & Pricing', 'Curriculum Builder', 'Test Series', 'Resources', 'Publish & Summary'];

const CourseCreationWizard = () => {
    const navigate = useNavigate();
    const { courseId } = useParams<{ courseId?: string }>();
    const isEditMode = Boolean(courseId);

    const exams = useExamList();
    const availableSubjects = useSubjectList();
    const [step, setStep] = useState<number>(1);
    // Set while a new batch is first saved, so every step waits for the same draft instead of creating its own
    const creatingBatch = useRef<Promise<string> | null>(null);
    const createdBatchId = useRef<string | null>(null);
    // Saving before an existing batch has loaded would overwrite it with an empty form
    const [loadedBatchId, setLoadedBatchId] = useState<string | null>(null);
    const [loadFailed, setLoadFailed] = useState<boolean>(false);
    const isReady = !courseId || loadedBatchId === courseId;
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
    const [testSeriesList, setTestSeriesList] = useState<any[]>([]);

    // Course Form State
    const [formData, setFormData] = useState<Partial<Course>>({
        title: '',
        slug: '',
        shortDescription: '',
        description: '',
        examCategory: 'JEE',
        examSubCategory: '',
        level: 'All Levels',
        language: 'Hinglish',
        thumbnailUrl: '',
        bannerUrl: '',
        instructor: {
            name: 'Examinant Expert Team',
            title: 'Senior Educator & Subject Specialist',
            avatarUrl: '',
            bio: 'Expert educators with 10+ years of coaching experience.'
        },
        accessType: 'paid',
        pricing: {
            amount: 499,
            originalPrice: 1499,
            currency: 'INR'
        },
        status: 'draft'
    });

    // Modules and Lessons State (for Curriculum Builder)
    const [modules, setModules] = useState<CourseModule[]>([]);
    const [moduleLessons, setModuleLessons] = useState<Record<string, Lesson[]>>({});
    const [newModuleNames, setNewModuleNames] = useState<Record<string, string>>({});
    const [subjectToAdd, setSubjectToAdd] = useState<string>('');
    const [activeModuleId, setActiveModuleId] = useState<string | null>(null);

    // Modal state for adding/editing a lesson
    const [isAddingLesson, setIsAddingLesson] = useState<boolean>(false);
    const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
    const [isUploadingLessonThumbnail, setIsUploadingLessonThumbnail] = useState<boolean>(false);
    const [isUploadingLessonVideo, setIsUploadingLessonVideo] = useState<boolean>(false);
    const [videoSourceMode, setVideoSourceMode] = useState<'upload' | 'url'>('upload');
    const [videoUploadProgress, setVideoUploadProgress] = useState<number>(0);
    const [uploadedVideoFileName, setUploadedVideoFileName] = useState<string>('');
    const [uploadedVideoFileSize, setUploadedVideoFileSize] = useState<string>('');

    const [lessonFormData, setLessonFormData] = useState<Partial<Lesson>>({
        title: '',
        type: 'video',
        videoProvider: 'youtube',
        videoUrl: '',
        thumbnailUrl: '',
        pdfUrl: '',
        textContent: '',
        attachedTestId: '',
        durationMinutes: 15,
        isFreePreview: false,
        isMandatory: true
    });

    useEffect(() => {
        loadInitialData();
    }, [courseId]);

    // The default exam may not be in the exam list; the menu would then show one exam and save another
    useEffect(() => {
        if (courseId || exams.length === 0) return;
        setFormData(prev => exams.includes(prev.examCategory || '') ? prev : { ...prev, examCategory: exams[0] });
    }, [courseId, exams]);

    const loadInitialData = async () => {
        try {
            const series = await getAllTestSeries();
            setTestSeriesList(series);

            // A batch created on this page is already in the form
            if (courseId && courseId !== createdBatchId.current) {
                setLoadFailed(false);
                const existing = await courseService.getCourseById(courseId);
                if (!existing) setLoadFailed(true);
                if (existing) {
                    setFormData(existing);
                    // Load curriculum
                    const mods = await curriculumService.getCourseModules(courseId);
                    setModules(mods);
                    const lessonMap: Record<string, Lesson[]> = {};
                    for (const m of mods) {
                        const lessons = await curriculumService.getModuleLessons(courseId, m.id);
                        lessonMap[m.id] = lessons;
                    }
                    setModuleLessons(lessonMap);
                    if (mods.length > 0) setActiveModuleId(mods[0].id);
                    setLoadedBatchId(courseId);
                }
            }
        } catch (error) {
            console.error("Error loading course details:", error);
            if (courseId) setLoadFailed(true);
        }
    };

    const [isUploadingIntroVideo, setIsUploadingIntroVideo] = useState<boolean>(false);

    const handleImageUpload = async (file: File) => {
        setIsUploadingImage(true);
        try {
            const url = await uploadToCloudinary(file);
            setFormData(prev => ({ ...prev, thumbnailUrl: url }));
        } catch {
            alert("Image upload failed");
        } finally {
            setIsUploadingImage(false);
        }
    };

    const handleIntroVideoUpload = async (file: File) => {
        setIsUploadingIntroVideo(true);
        try {
            const url = await uploadToCloudinary(file, undefined, 'video');
            setFormData(prev => ({ ...prev, introVideoUrl: url }));
        } catch {
            alert("Course promo/intro video upload failed");
        } finally {
            setIsUploadingIntroVideo(false);
        }
    };

    /** The form as it should be stored. Drafts may be incomplete. */
    const getBatchPayload = (status: Course['status']) => {
        const title = formData.title?.trim() || UNTITLED_BATCH;
        const generatedSlug = title === UNTITLED_BATCH
            ? ''
            : title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        return { ...formData, title, slug: formData.slug || generatedSlug, status } as any;
    };

    /** The id of this batch. A new batch is saved as a draft the first time something needs its id. */
    const ensureBatchId = async (): Promise<string> => {
        if (courseId) return courseId;
        if (!creatingBatch.current) {
            creatingBatch.current = courseService.createCourse(getBatchPayload('draft')).then(id => {
                createdBatchId.current = id;
                setLoadedBatchId(id);
                navigate(`/admin-dashboard/courses/${id}/edit`, { replace: true });
                return id;
            });
            // Allow another try after a failure
            creatingBatch.current.catch(() => { creatingBatch.current = null; });
        }
        return creatingBatch.current;
    };

    const saveBatch = async (status: Course['status']) => {
        const id = await ensureBatchId();
        const payload = getBatchPayload(status);
        // Kept up to date by the curriculum and enrollment code; this form's copy can be stale
        ['id', 'createdAt', 'totalLessons', 'totalModules', 'durationMinutes', 'stats'].forEach(key => delete payload[key]);
        await courseService.updateCourse(id, payload);
        setFormData(prev => ({ ...prev, slug: payload.slug, status }));
    };

    /** Students see a published batch, so it needs a title and a summary. Drafts have no required fields. */
    const canHaveStatus = (status: Course['status']) => {
        const title = formData.title?.trim();
        if (status !== 'published' || (title && title !== UNTITLED_BATCH && formData.shortDescription?.trim())) return true;
        alert("Add a Batch Title and Short Summary before publishing. You can save it as a draft without them.");
        setStep(1);
        return false;
    };

    const handleSaveCourseInfo = async () => {
        const status = formData.status || 'draft';
        if (!canHaveStatus(status)) return;
        setIsSaving(true);
        try {
            await saveBatch(status);
            setStep(2);
        } catch {
            alert("Failed to save course details.");
        } finally {
            setIsSaving(false);
        }
    };

    // Curriculum Module Handlers
    const batchSubjects = formData.subjects || [];
    const subjectGroups = groupModulesBySubject(modules, batchSubjects);

    // Save part of the batch right away. Before the batch exists it stays in the form and is saved with it.
    const saveBatchFields = async (updates: Partial<Course>) => {
        const id = courseId || await creatingBatch.current;
        if (id) await courseService.updateCourse(id, updates);
        setFormData(prev => ({ ...prev, ...updates }));
    };

    const handleAddSubject = async () => {
        if (!subjectToAdd || batchSubjects.includes(subjectToAdd)) return;
        try {
            await saveBatchFields({ subjects: [...batchSubjects, subjectToAdd] });
            setSubjectToAdd('');
        } catch {
            alert("Failed to add subject");
        }
    };

    const handleRemoveSubject = async (subject: string) => {
        if (subjectGroups.some(g => g.subject === subject && g.modules.length > 0)) {
            alert("Delete or move this subject's modules first.");
            return;
        }
        try {
            await saveBatchFields({ subjects: batchSubjects.filter(s => s !== subject) });
        } catch {
            alert("Failed to remove subject");
        }
    };

    const handleAddModule = async (subject: string) => {
        const title = newModuleNames[subject]?.trim();
        if (!title) return;
        try {
            const batchId = await ensureBatchId();
            const nextOrder = Math.max(0, ...modules.map(m => m.order || 0)) + 1;
            const newId = await curriculumService.createModule(batchId, title, nextOrder, '', subject);
            const updatedMods = await curriculumService.getCourseModules(batchId);
            setModules(updatedMods);
            setModuleLessons(prev => ({ ...prev, [newId]: [] }));
            setActiveModuleId(newId);
            setNewModuleNames(prev => ({ ...prev, [subject]: '' }));
        } catch {
            alert("Failed to add module");
        }
    };

    const handleMoveModule = async (mId: string, subject: string) => {
        if (!courseId || !subject) return;
        try {
            await curriculumService.updateModule(courseId, mId, { subject });
            setModules(prev => prev.map(m => m.id === mId ? { ...m, subject } : m));
        } catch {
            alert("Failed to move module");
        }
    };

    const handleDeleteModule = async (mId: string) => {
        if (!courseId || !window.confirm("Delete this module and all its lessons?")) return;
        try {
            await curriculumService.deleteModule(courseId, mId);
            const updatedMods = await curriculumService.getCourseModules(courseId);
            setModules(updatedMods);
            setModuleLessons(prev => ({ ...prev, [mId]: [] }));
            if (activeModuleId === mId) {
                setActiveModuleId(updatedMods.length > 0 ? updatedMods[0].id : null);
            }
        } catch {
            alert("Failed to delete module");
        }
    };

    // Lesson Handlers
    const handleOpenAddLesson = (mId: string) => {
        setActiveModuleId(mId);
        setEditingLessonId(null);
        setVideoSourceMode('upload');
        setVideoUploadProgress(0);
        setUploadedVideoFileName('');
        setUploadedVideoFileSize('');
        setLessonFormData({
            title: '',
            type: 'video',
            videoProvider: 'youtube',
            videoUrl: '',
            thumbnailUrl: '',
            pdfUrl: '',
            textContent: '',
            attachedTestId: '',
            durationMinutes: 15,
            isFreePreview: false,
            isMandatory: true
        });
        setIsAddingLesson(true);
    };

    const handleOpenEditLesson = (mId: string, lesson: Lesson) => {
        setActiveModuleId(mId);
        setEditingLessonId(lesson.id);
        setVideoSourceMode(lesson.videoUrl?.startsWith('http') && !lesson.videoUrl.includes('cloudinary') && !lesson.videoUrl.startsWith('blob:') ? 'url' : 'upload');
        setVideoUploadProgress(0);
        setUploadedVideoFileName('');
        setUploadedVideoFileSize('');
        setLessonFormData({ ...lesson });
        setIsAddingLesson(true);
    };

    const handleLessonThumbnailUpload = async (file: File) => {
        setIsUploadingLessonThumbnail(true);
        try {
            const url = await uploadToCloudinary(file, undefined, 'image');
            setLessonFormData(prev => ({ ...prev, thumbnailUrl: url }));
        } catch {
            alert("Thumbnail upload failed");
        } finally {
            setIsUploadingLessonThumbnail(false);
        }
    };

    const handleLessonVideoUpload = async (file: File) => {
        setIsUploadingLessonVideo(true);
        setVideoUploadProgress(0);
        setUploadedVideoFileName(file.name);
        const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
        setUploadedVideoFileSize(`${sizeMB} MB`);
        try {
            const url = await uploadToCloudinary(file, (percent) => {
                setVideoUploadProgress(percent);
            }, 'video');
            setLessonFormData(prev => ({ ...prev, videoUrl: url }));
        } catch {
            alert("Video upload failed");
        } finally {
            setIsUploadingLessonVideo(false);
        }
    };

    const handleAddLessonSubmit = async () => {
        if (!courseId || !activeModuleId || !lessonFormData.title) return;
        try {
            const payload = {
                title: lessonFormData.title,
                type: lessonFormData.type || 'video',
                durationMinutes: Number(lessonFormData.durationMinutes) || 10,
                isFreePreview: Boolean(lessonFormData.isFreePreview),
                isMandatory: Boolean(lessonFormData.isMandatory),
                videoProvider: lessonFormData.videoProvider || 'youtube',
                videoUrl: lessonFormData.videoUrl || '',
                thumbnailUrl: lessonFormData.thumbnailUrl || '',
                pdfUrl: lessonFormData.pdfUrl || '',
                textContent: lessonFormData.textContent || '',
                attachedTestId: lessonFormData.attachedTestId || '',
                status: 'published'
            };

            if (editingLessonId) {
                await curriculumService.updateLesson(courseId, activeModuleId, editingLessonId, payload as any);
            } else {
                await curriculumService.createLesson(courseId, activeModuleId, {
                    ...payload,
                    order: Math.max(0, ...(moduleLessons[activeModuleId] || []).map(l => l.order || 0)) + 1
                } as any);
            }

            const updatedLessons = await curriculumService.getModuleLessons(courseId, activeModuleId);
            setModuleLessons(prev => ({ ...prev, [activeModuleId]: updatedLessons }));
            setIsAddingLesson(false);
            setEditingLessonId(null);
            setLessonFormData({
                title: '',
                type: 'video',
                videoProvider: 'youtube',
                videoUrl: '',
                thumbnailUrl: '',
                pdfUrl: '',
                textContent: '',
                attachedTestId: '',
                durationMinutes: 15,
                isFreePreview: false,
                isMandatory: true
            });
        } catch {
            alert("Failed to save lesson");
        }
    };

    const handleDeleteLesson = async (mId: string, lessonId: string) => {
        if (!courseId || !window.confirm("Delete this lesson?")) return;
        try {
            await curriculumService.deleteLesson(courseId, mId, lessonId);
            const updatedLessons = await curriculumService.getModuleLessons(courseId, mId);
            setModuleLessons(prev => ({ ...prev, [mId]: updatedLessons }));
        } catch {
            alert("Failed to delete lesson");
        }
    };

    const handlePublishCourse = async (targetStatus: 'published' | 'draft') => {
        if (!canHaveStatus(targetStatus)) return;
        setIsSaving(true);
        try {
            await saveBatch(targetStatus);
            alert(`Batch status updated to ${targetStatus}!`);
            navigate('/admin-dashboard/courses');
        } catch {
            alert("Failed to save the batch.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-16">
            {/* Top Navigation */}
            <div className="flex items-center justify-between">
                <button
                    onClick={() => navigate('/admin-dashboard/courses')}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold text-sm transition-colors"
                >
                    <ChevronLeft size={20} />
                    <span>Back to Batches</span>
                </button>
                <div className="flex items-center gap-3">
                    <span className="text-xs font-black uppercase text-slate-600">Step {step} of {STEPS.length}</span>
                </div>
            </div>

            {/* Stepper Header */}
            <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm grid grid-cols-1 sm:grid-cols-5 gap-3">
                {STEPS.map((label, index) => {
                    const number = index + 1;
                    const isCurrent = step === number;
                    return (
                        <button
                            key={label}
                            aria-current={isCurrent ? 'step' : undefined}
                            onClick={() => setStep(number)}
                            className={`flex items-center gap-3 text-sm font-black text-left transition-all ${isCurrent ? 'text-blue-600' : 'text-slate-500'}`}
                        >
                            <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-bold ${isCurrent ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{number}</span>
                            <span>{label}</span>
                        </button>
                    );
                })}
            </div>

            {!isReady && (
                <div className="bg-white p-12 rounded-3xl border border-slate-100 shadow-sm flex justify-center">
                    {loadFailed
                        ? <p role="alert" className="text-rose-700 font-medium text-sm">Could not load this batch. Refresh the page to try again.</p>
                        : <Loader2 className="animate-spin text-blue-600" size={28} />}
                </div>
            )}

            {/* STEP 1: Basic Information & Access */}
            {isReady && step === 1 && (
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">Batch Information</h2>
                        <p className="text-slate-500 text-sm font-medium mt-1">Set the title, target category, instructor, thumbnail and pricing model.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-black uppercase tracking-wider text-slate-600">Batch Title *</label>
                            <input
                                type="text"
                                placeholder="e.g. Complete SSC CHSL Quantitative Aptitude Masterclass"
                                value={formData.title || ''}
                                onChange={(e) => setFormData(p => ({ ...p, title: e.target.value }))}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-bold text-slate-800 text-sm"
                            />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-black uppercase tracking-wider text-slate-600">Short Summary *</label>
                            <input
                                type="text"
                                placeholder="A 1-2 sentence compelling summary of what students will achieve."
                                value={formData.shortDescription || ''}
                                onChange={(e) => setFormData(p => ({ ...p, shortDescription: e.target.value }))}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium text-slate-800 text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-wider text-slate-600">Exam Category</label>
                            <select
                                value={formData.examCategory || 'JEE'}
                                onChange={(e) => setFormData(p => ({ ...p, examCategory: e.target.value }))}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-sm"
                            >
                                {formData.examCategory && !exams.includes(formData.examCategory) && <option value={formData.examCategory}>{formData.examCategory}</option>}
                                {exams.map(e => <option key={e} value={e}>{e}</option>)}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-wider text-slate-600">Target Level</label>
                            <select
                                value={formData.level || 'All Levels'}
                                onChange={(e) => setFormData(p => ({ ...p, level: e.target.value as any }))}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-sm"
                            >
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                                <option value="All Levels">All Levels</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-wider text-slate-600">Language</label>
                            <select
                                value={formData.language || 'Hinglish'}
                                onChange={(e) => setFormData(p => ({ ...p, language: e.target.value as any }))}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-sm"
                            >
                                <option value="Hinglish">Hinglish</option>
                                <option value="Hindi">Hindi</option>
                                <option value="English">English</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-wider text-slate-600">Access & Pricing Model</label>
                            <select
                                value={formData.accessType || 'paid'}
                                onChange={(e) => setFormData(p => ({ ...p, accessType: e.target.value as any }))}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-sm"
                            >
                                <option value="paid">One-Time Paid Batch</option>
                                <option value="free">Free for All Students</option>
                                <option value="subscription">Included in Examinant Pro Sub</option>
                            </select>
                        </div>

                        {formData.accessType === 'paid' && (
                            <>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-wider text-slate-600">Selling Price (₹)</label>
                                    <input
                                        type="number"
                                        value={formData.pricing?.amount || 0}
                                        onChange={(e) => setFormData(p => ({ ...p, pricing: { ...p.pricing!, amount: Number(e.target.value) } }))}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-extrabold text-slate-900 text-sm"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-wider text-slate-600">Original Price (Strikethrough ₹)</label>
                                    <input
                                        type="number"
                                        value={formData.pricing?.originalPrice || 0}
                                        onChange={(e) => setFormData(p => ({ ...p, pricing: { ...p.pricing!, originalPrice: Number(e.target.value) } }))}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-500 text-sm"
                                    />
                                </div>
                            </>
                        )}

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-black uppercase tracking-wider text-slate-600">Thumbnail Image URL / Upload</label>
                            <div className="flex items-center gap-4">
                                <input
                                    type="text"
                                    placeholder="https://image-link.com/thumbnail.png"
                                    value={formData.thumbnailUrl || ''}
                                    onChange={(e) => setFormData(p => ({ ...p, thumbnailUrl: e.target.value }))}
                                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 text-sm"
                                />
                                <label className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white font-bold text-xs rounded-xl cursor-pointer hover:bg-black transition-colors">
                                    {isUploadingImage ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                                    <span>Upload Image</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])} />
                                </label>
                            </div>
                            {formData.thumbnailUrl && (
                                <img src={formData.thumbnailUrl} alt="Preview" className="w-32 h-20 rounded-xl object-cover border border-slate-200 mt-2" />
                            )}
                        </div>

                        {/* Course Promo / Intro Video */}
                        <div className="space-y-2 md:col-span-2 p-5 bg-blue-50/40 rounded-2xl border border-blue-100">
                            <label className="text-xs font-black uppercase tracking-wider text-blue-900 flex items-center gap-1.5">
                                <Video size={16} className="text-blue-600" />
                                <span>Course Overview / Demo Video (Optional)</span>
                            </label>
                            <p className="text-xs text-slate-500 font-medium">Add a promo video shown on the Course Details page to increase student conversions.</p>
                            <div className="flex items-center gap-4 pt-1">
                                <input
                                    type="text"
                                    placeholder="https://www.youtube.com/watch?v=... or Select Video File"
                                    value={formData.introVideoUrl || ''}
                                    onChange={(e) => setFormData(p => ({ ...p, introVideoUrl: e.target.value }))}
                                    className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl font-medium text-slate-800 text-sm"
                                />
                                <label className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white font-extrabold text-xs rounded-xl cursor-pointer hover:bg-blue-700 transition-colors shrink-0 shadow-sm">
                                    {isUploadingIntroVideo ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                                    <span>Select Video File</span>
                                    <input type="file" accept="video/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleIntroVideoUpload(e.target.files[0])} />
                                </label>
                            </div>
                            {formData.introVideoUrl && (
                                <div className="mt-3 rounded-2xl overflow-hidden max-w-md border border-slate-200">
                                    <VideoPlayer videoUrl={formData.introVideoUrl} title={formData.title || 'Course Intro Video'} />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                        <button
                            onClick={handleSaveCourseInfo}
                            disabled={isSaving}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm px-8 py-3.5 rounded-2xl shadow-lg shadow-blue-500/25 transition-all"
                        >
                            {isSaving ? <Loader2 size={18} className="animate-spin" /> : null}
                            <span>Save & Continue to Curriculum</span>
                        </button>
                    </div>
                </div>
            )}

            {/* STEP 2: Interactive Curriculum Builder */}
            {isReady && step === 2 && (
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">Curriculum Builder</h2>
                        <p className="text-slate-500 text-sm font-medium mt-1">Choose the batch's subjects, add modules (units) under each subject, then add recorded lectures to the modules. Live lectures are scheduled from <a href="/admin-dashboard/live-classes" target="_blank" rel="noopener noreferrer" className="font-bold text-blue-600 hover:underline">Live Classes</a>.</p>
                    </div>

                    {/* Add Subject Bar */}
                    <div className="space-y-2">
                        <div className="flex flex-col sm:flex-row gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                            <select
                                aria-label="Subject to add"
                                value={subjectToAdd}
                                onChange={(e) => setSubjectToAdd(e.target.value)}
                                className="flex-1 min-w-0 px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 text-sm"
                            >
                                <option value="">Select a subject</option>
                                {availableSubjects.filter(name => !batchSubjects.includes(name)).map(name => <option key={name} value={name}>{name}</option>)}
                            </select>
                            <button
                                onClick={handleAddSubject}
                                disabled={!subjectToAdd}
                                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all"
                            >
                                <Plus size={16} />
                                <span>Add Subject</span>
                            </button>
                        </div>
                        <p className="text-xs text-slate-500 font-medium">
                            Subject not in the list? Add it in <a href="/admin-dashboard/subjects" target="_blank" rel="noopener noreferrer" className="font-bold text-blue-600 hover:underline">Subjects</a>.
                        </p>
                    </div>

                    {/* Subjects, their modules, and each module's lectures */}
                    <div className="space-y-6">
                        {subjectGroups.length === 0 ? (
                            <div className="text-center py-12 text-slate-500 font-medium">
                                No subjects added yet. Add a subject above to start building the curriculum.
                            </div>
                        ) : (
                            subjectGroups.map(group => (
                                <section key={group.subject || 'unassigned'} className="border border-slate-200 rounded-3xl p-4 sm:p-5 space-y-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <h3 className="text-lg font-black text-slate-900">{group.subject || 'Modules without a subject'}</h3>
                                            <p className="text-xs text-slate-500 font-medium">
                                                {group.subject
                                                    ? `${group.modules.length} ${group.modules.length === 1 ? 'module' : 'modules'}`
                                                    : 'Add subjects above, then move these modules into them.'}
                                            </p>
                                        </div>
                                        {batchSubjects.includes(group.subject) && (
                                            <button
                                                aria-label={`Remove subject ${group.subject}`}
                                                onClick={() => handleRemoveSubject(group.subject)}
                                                className="p-1.5 text-slate-500 hover:text-red-600 rounded-lg"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>

                                    {group.modules.map((m, idx) => (
                                    <div key={m.id} className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                                        <div className="flex flex-wrap gap-3 justify-between items-center bg-slate-50 p-4 border-b border-slate-200">
                                            <div className="flex items-center gap-3">
                                                <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-black text-xs flex items-center justify-center">{idx + 1}</span>
                                                <h3 className="font-extrabold text-slate-900 text-base">{m.title}</h3>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                {batchSubjects.length > 0 && (
                                                    <select
                                                        aria-label={`Subject of ${m.title}`}
                                                        value={group.subject}
                                                        onChange={(e) => handleMoveModule(m.id, e.target.value)}
                                                        className="w-24 sm:w-auto sm:max-w-36 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700"
                                                    >
                                                        {!batchSubjects.includes(group.subject) && <option value={group.subject}>{group.subject || 'Move to subject...'}</option>}
                                                        {batchSubjects.map(name => <option key={name} value={name}>{name}</option>)}
                                                    </select>
                                                )}
                                                <button
                                                    onClick={() => handleOpenAddLesson(m.id)}
                                                    className="flex items-center gap-1 whitespace-nowrap text-xs font-extrabold bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors"
                                                >
                                                    <Plus size={14} /> Add Recorded Lecture
                                                </button>
                                                <button aria-label="Delete module"
                                                    onClick={() => handleDeleteModule(m.id)}
                                                    className="p-1.5 text-slate-500 hover:text-red-600 rounded-lg"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Lessons list inside module */}
                                        <div className="p-4 space-y-2">
                                            {(moduleLessons[m.id] || []).length === 0 ? (
                                                <p className="text-xs text-slate-500 italic">No lectures in this module yet.</p>
                                            ) : (
                                                moduleLessons[m.id].map((lesson, lIdx) => (
                                                    <div key={lesson.id} className="flex justify-between items-center p-3 bg-slate-50/70 rounded-xl border border-slate-100">
                                                        <div className="flex items-center gap-3">
                                                            {lesson.thumbnailUrl ? (
                                                                <img src={lesson.thumbnailUrl} alt={lesson.title} className="w-12 h-8 rounded-lg object-cover border border-slate-200" />
                                                            ) : lesson.type === 'video' ? (
                                                                <Video size={16} className="text-blue-500" />
                                                            ) : (
                                                                <FileText size={16} className="text-purple-500" />
                                                            )}
                                                            <div>
                                                                <h4 className="font-bold text-slate-800 text-sm">{lIdx + 1}. {lesson.title}</h4>
                                                                <p className="text-xs text-slate-500 font-medium">
                                                                    {lesson.type.toUpperCase()} • {lesson.durationMinutes} Mins {lesson.isFreePreview ? '• (FREE PREVIEW)' : ''}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                onClick={() => handleOpenEditLesson(m.id, lesson)}
                                                                className="text-slate-500 hover:text-blue-600 p-1.5 rounded-lg hover:bg-slate-100"
                                                                title="Edit Lesson"
                                                            >
                                                                <Edit3 size={14} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteLesson(m.id, lesson.id)}
                                                                className="text-slate-500 hover:text-red-600 p-1.5 rounded-lg hover:bg-slate-100"
                                                                title="Delete Lesson"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                    ))}

                                    {group.subject && (
                                        <div className="flex flex-col sm:flex-row gap-3">
                                            <input
                                                type="text"
                                                aria-label={`New module in ${group.subject}`}
                                                placeholder="New module (unit), e.g. Kinematics & Mechanics"
                                                value={newModuleNames[group.subject] || ''}
                                                onChange={(e) => setNewModuleNames(prev => ({ ...prev, [group.subject]: e.target.value }))}
                                                className="flex-1 min-w-0 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-sm"
                                            />
                                            <button
                                                onClick={() => handleAddModule(group.subject)}
                                                disabled={!newModuleNames[group.subject]?.trim()}
                                                className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-black disabled:opacity-60 text-white font-bold text-xs px-5 py-2.5 rounded-xl"
                                            >
                                                <Plus size={16} />
                                                <span>Add Module</span>
                                            </button>
                                        </div>
                                    )}
                                </section>
                            ))
                        )}
                    </div>

                    {/* Lesson Modal */}
                    {isAddingLesson && (
                        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                            <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
                                <h3 className="text-xl font-black text-slate-900">
                                    {editingLessonId ? 'Edit Lecture' : 'Add Recorded Lecture'}
                                </h3>
                                <div className="space-y-4 text-xs font-bold text-slate-700">
                                    <div>
                                        <label className="block mb-1 text-slate-500 uppercase">Lecture Title *</label>
                                        <input
                                            type="text"
                                            value={lessonFormData.title || ''}
                                            onChange={(e) => setLessonFormData(p => ({ ...p, title: e.target.value }))}
                                            placeholder="e.g. Newton's First Law & Inertia"
                                            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="block mb-1 text-slate-500 uppercase">Content Type</label>
                                        <select
                                            value={lessonFormData.type || 'video'}
                                            onChange={(e) => setLessonFormData(p => ({ ...p, type: e.target.value as any }))}
                                            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm"
                                        >
                                            <option value="video">Recorded Video Lecture</option>
                                            <option value="pdf">PDF Study Notes</option>
                                            <option value="test">Attach Existing Test Series / Quiz</option>
                                        </select>
                                    </div>

                                    {lessonFormData.type === 'video' && (
                                        <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                                            {/* Video Source Selection Tabs */}
                                            <div>
                                                <label className="block mb-2 text-slate-500 uppercase text-xs font-black tracking-wider">Choose Video Source Mode</label>
                                                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-200/60 rounded-xl mb-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => setVideoSourceMode('upload')}
                                                        className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                                                            videoSourceMode === 'upload'
                                                                ? 'bg-white text-blue-600 shadow-sm'
                                                                : 'text-slate-600 hover:text-slate-900'
                                                        }`}
                                                    >
                                                        <Upload size={14} />
                                                        <span>Select Video File</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setVideoSourceMode('url')}
                                                        className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                                                            videoSourceMode === 'url'
                                                                ? 'bg-white text-blue-600 shadow-sm'
                                                                : 'text-slate-600 hover:text-slate-900'
                                                        }`}
                                                    >
                                                        <LinkIcon size={14} />
                                                        <span>Video URL / Embed</span>
                                                    </button>
                                                </div>

                                                {/* File Upload Mode */}
                                                {videoSourceMode === 'upload' ? (
                                                    <div className="space-y-3">
                                                        {lessonFormData.videoUrl ? (
                                                            <div className="space-y-3 bg-white p-3.5 rounded-xl border border-slate-200">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center gap-2">
                                                                        <CheckCircle2 size={16} className="text-emerald-700 shrink-0" />
                                                                        <div className="truncate">
                                                                            <p className="text-xs font-extrabold text-slate-800 truncate">
                                                                                {uploadedVideoFileName || 'Selected Video File'}
                                                                            </p>
                                                                            {uploadedVideoFileSize && (
                                                                                <p className="text-xs text-slate-500 font-medium">
                                                                                    File Size: {uploadedVideoFileSize}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 shrink-0">
                                                                        <label className="text-xs font-extrabold text-blue-600 hover:underline cursor-pointer">
                                                                            Change File
                                                                            <input
                                                                                type="file"
                                                                                accept="video/*"
                                                                                className="hidden"
                                                                                onChange={(e) => e.target.files?.[0] && handleLessonVideoUpload(e.target.files[0])}
                                                                            />
                                                                        </label>
                                                                        <span className="text-slate-300">|</span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                setLessonFormData(p => ({ ...p, videoUrl: '' }));
                                                                                setUploadedVideoFileName('');
                                                                                setUploadedVideoFileSize('');
                                                                            }}
                                                                            className="text-xs font-extrabold text-red-500 hover:underline"
                                                                        >
                                                                            Remove
                                                                        </button>
                                                                    </div>
                                                                </div>

                                                                {/* Video Player Preview inside Modal */}
                                                                <div className="mt-2 rounded-2xl overflow-hidden border border-slate-200">
                                                                    <p className="bg-slate-900 text-white text-xs font-black uppercase px-3 py-1 tracking-wider">Video File Preview</p>
                                                                    <VideoPlayer
                                                                        videoUrl={lessonFormData.videoUrl}
                                                                        thumbnailUrl={lessonFormData.thumbnailUrl}
                                                                        title={lessonFormData.title || 'Lesson Video Preview'}
                                                                    />
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="relative border-2 border-dashed border-blue-300 hover:border-blue-500 rounded-2xl p-6 bg-blue-50/50 hover:bg-blue-50 transition-all text-center group cursor-pointer">
                                                                <input
                                                                    type="file"
                                                                    accept="video/*"
                                                                    disabled={isUploadingLessonVideo}
                                                                    onChange={(e) => e.target.files?.[0] && handleLessonVideoUpload(e.target.files[0])}
                                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                                />
                                                                <div className="flex flex-col items-center gap-2">
                                                                    {isUploadingLessonVideo ? (
                                                                        <>
                                                                            <Loader2 size={32} className="text-blue-600 animate-spin mb-1" />
                                                                            <span className="text-xs font-extrabold text-blue-700">Uploading Video ({videoUploadProgress}%)...</span>
                                                                            <div className="w-48 h-2 bg-blue-100 rounded-full overflow-hidden mt-1">
                                                                                <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${videoUploadProgress}%` }}></div>
                                                                            </div>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                                                                                <Video size={24} />
                                                                            </div>
                                                                            <div>
                                                                                <p className="text-sm font-black text-slate-800">Click to Select Video File</p>
                                                                                <p className="text-xs text-slate-500 font-medium">Supports MP4, WEBM, MOV, AVI (auto-compressed)</p>
                                                                            </div>
                                                                            <span className="mt-1 px-4 py-1.5 bg-blue-600 text-white font-extrabold text-xs rounded-xl shadow-md group-hover:bg-blue-700 transition-colors">
                                                                                Browse Files from Computer
                                                                            </span>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    /* URL Input Mode */
                                                    <div className="space-y-3">
                                                        <div className="flex gap-2">
                                                            <input
                                                                type="text"
                                                                value={lessonFormData.videoUrl || ''}
                                                                onChange={(e) => setLessonFormData(p => ({ ...p, videoUrl: e.target.value }))}
                                                                placeholder="Paste YouTube link, Vimeo, or direct MP4 URL..."
                                                                className="flex-1 px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-sm focus:ring-2 focus:ring-blue-500/20"
                                                            />
                                                        </div>
                                                        {lessonFormData.videoUrl && (
                                                            <div className="mt-2 rounded-2xl overflow-hidden border border-slate-200">
                                                                <p className="bg-slate-900 text-white text-xs font-black uppercase px-3 py-1 tracking-wider">Video URL Preview</p>
                                                                <VideoPlayer
                                                                    videoUrl={lessonFormData.videoUrl}
                                                                    thumbnailUrl={lessonFormData.thumbnailUrl}
                                                                    title={lessonFormData.title || 'Video URL Preview'}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Video Thumbnail Upload / Link */}
                                            <div>
                                                <label className="block mb-1 text-slate-500 uppercase">Video Thumbnail Image (Poster)</label>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        value={lessonFormData.thumbnailUrl || ''}
                                                        onChange={(e) => setLessonFormData(p => ({ ...p, thumbnailUrl: e.target.value }))}
                                                        placeholder="https://image-link.com/poster.jpg"
                                                        className="flex-1 px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-sm"
                                                    />
                                                    <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white font-extrabold text-xs rounded-xl cursor-pointer hover:bg-black transition-colors shrink-0">
                                                        {isUploadingLessonThumbnail ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
                                                        <span>Upload Thumbnail</span>
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={(e) => e.target.files?.[0] && handleLessonThumbnailUpload(e.target.files[0])}
                                                        />
                                                    </label>
                                                </div>

                                                {/* Thumbnail Live Preview */}
                                                {lessonFormData.thumbnailUrl && (
                                                    <div className="mt-2 relative rounded-xl overflow-hidden border border-slate-300 w-full aspect-video bg-black max-w-xs mx-auto">
                                                        <img
                                                            src={lessonFormData.thumbnailUrl}
                                                            alt="Lesson Thumbnail Preview"
                                                            className="w-full h-full object-cover"
                                                        />
                                                        <span className="absolute bottom-2 left-2 bg-black/70 text-white text-xs font-bold px-2 py-0.5 rounded backdrop-blur-sm">
                                                            Thumbnail Preview
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {lessonFormData.type === 'pdf' && (
                                        <div>
                                            <label className="block mb-1 text-slate-500 uppercase">PDF Resource Link</label>
                                            <input
                                                type="text"
                                                value={lessonFormData.pdfUrl || ''}
                                                onChange={(e) => setLessonFormData(p => ({ ...p, pdfUrl: e.target.value }))}
                                                placeholder="https://resource-link.pdf"
                                                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm"
                                            />
                                        </div>
                                    )}

                                    {lessonFormData.type === 'test' && (
                                        <div>
                                            <label className="block mb-1 text-slate-500 uppercase">Attach Existing Test Series</label>
                                            <select
                                                value={lessonFormData.attachedTestId || ''}
                                                onChange={(e) => setLessonFormData(p => ({ ...p, attachedTestId: e.target.value }))}
                                                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm"
                                            >
                                                <option value="">Select Test Series</option>
                                                {testSeriesList.map(ts => <option key={ts.id} value={ts.id}>{ts.name}</option>)}
                                            </select>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between pt-2">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={Boolean(lessonFormData.isFreePreview)}
                                                onChange={(e) => setLessonFormData(p => ({ ...p, isFreePreview: e.target.checked }))}
                                                className="w-4 h-4 rounded text-blue-600"
                                            />
                                            <span>Allow Free Preview</span>
                                        </label>
                                        <div className="w-32">
                                            <label className="block text-xs text-slate-500 uppercase">Duration (Mins)</label>
                                            <input
                                                type="number"
                                                value={lessonFormData.durationMinutes || 15}
                                                onChange={(e) => setLessonFormData(p => ({ ...p, durationMinutes: Number(e.target.value) }))}
                                                className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-center"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                    <button onClick={() => { setIsAddingLesson(false); setEditingLessonId(null); }} className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl">Cancel</button>
                                    <button onClick={handleAddLessonSubmit} className="px-5 py-2 text-xs font-bold bg-blue-600 text-white rounded-xl shadow-md">
                                        {editingLessonId ? 'Save Changes' : 'Add Lecture'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-between gap-3 pt-4 border-t border-slate-100">
                        <button onClick={() => setStep(1)} className="px-6 py-3 bg-slate-100 text-slate-700 font-bold text-sm rounded-xl">Back</button>
                        <button onClick={() => setStep(3)} className="px-8 py-3 bg-blue-600 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-blue-500/25">Continue to Test Series</button>
                    </div>
                </div>
            )}

            {/* STEP 3: Test Series */}
            {isReady && step === 3 && (
                <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
                    <BatchTestSeriesStep
                        batchId={courseId}
                        ensureBatchId={ensureBatchId}
                        examCategory={formData.examCategory || ''}
                        includedIds={formData.includedTestSeriesIds || []}
                        onChange={(ids) => saveBatchFields({ includedTestSeriesIds: ids })}
                    />

                    <div className="flex justify-between gap-3 pt-4 border-t border-slate-100">
                        <button onClick={() => setStep(2)} className="px-6 py-3 bg-slate-100 text-slate-700 font-bold text-sm rounded-xl">Back</button>
                        <button onClick={() => setStep(4)} className="px-8 py-3 bg-blue-600 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-blue-500/25">Continue to Resources</button>
                    </div>
                </div>
            )}

            {/* STEP 4: Resources */}
            {isReady && step === 4 && (
                <div className="bg-white p-5 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
                    <BatchResourcesStep
                        examCategory={formData.examCategory || ''}
                        includedIds={formData.includedResourcePackageIds || []}
                        onChange={(ids) => saveBatchFields({ includedResourcePackageIds: ids })}
                    />

                    <div className="flex justify-between gap-3 pt-4 border-t border-slate-100">
                        <button onClick={() => setStep(3)} className="px-6 py-3 bg-slate-100 text-slate-700 font-bold text-sm rounded-xl">Back</button>
                        <button onClick={() => setStep(5)} className="px-8 py-3 bg-blue-600 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-blue-500/25">Continue to Review</button>
                    </div>
                </div>
            )}

            {/* STEP 5: Review & Publish */}
            {isReady && step === 5 && (
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">Review & Publish Batch</h2>
                        <p className="text-slate-500 text-sm font-medium mt-1">Review full batch details and set publication status.</p>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex items-center gap-4">
                            {formData.thumbnailUrl && <img src={formData.thumbnailUrl} alt={formData.title} className="w-20 h-20 rounded-xl object-cover" />}
                            <div>
                                <h3 className="text-xl font-extrabold text-slate-900">{formData.title || UNTITLED_BATCH}</h3>
                                <p className="text-slate-500 text-xs font-medium">{formData.examCategory} • {formData.level} • {formData.language}</p>
                                <p className="text-blue-600 font-black text-base mt-1">
                                    {formData.accessType === 'free' ? 'FREE' : `₹${formData.pricing?.amount || 0}`}
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-bold text-slate-600 pt-2 border-t border-slate-200">
                            <span>{batchSubjects.length} Subjects</span>
                            <span>{modules.length} Modules</span>
                            <span>{Object.values(moduleLessons).flat().length} Total Lectures</span>
                            <span>{formData.includedTestSeriesIds?.length || 0} Test Series</span>
                            <span>{formData.includedResourcePackageIds?.length || 0} Resource Packages</span>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-4 border-t border-slate-100">
                        <button
                            onClick={() => handlePublishCourse('draft')}
                            disabled={isSaving}
                            className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-sm rounded-xl"
                        >
                            Save as Draft
                        </button>
                        <button
                            onClick={() => handlePublishCourse('published')}
                            disabled={isSaving}
                            className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm px-8 py-3.5 rounded-2xl shadow-lg shadow-emerald-500/25"
                        >
                            <CheckCircle2 size={18} />
                            <span>Publish Batch Now</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CourseCreationWizard;
