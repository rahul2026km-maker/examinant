import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDoc, collection, getDocs, onSnapshot, query, serverTimestamp } from 'firebase/firestore';
import { ArrowLeft, ChevronDown, Edit3, FileText, FolderArchive, Loader2, PenTool, Plus, Trash2, Upload, X } from 'lucide-react';
import { db } from '../../firebase';
import { useExamList } from '../../hooks/useExamList';
import { resourcePackageService } from '../../services/resourcePackageService';
import { RESOURCE_CATEGORY_LABELS } from '../../types/resource.types';
import type { ResourcePackage, ResourcePackageInput, StudyResource } from '../../types/resource.types';
import { uploadToCloudinary } from '../../utils/cloudinary';

const inputClass = 'w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-sm';
const labelClass = 'block text-xs font-black uppercase text-slate-600 mb-1.5';

interface DropdownOption {
    id: string;
    label: string;
    badge?: string;
}

const CompactDropdown: React.FC<{
    placeholder: string;
    options: DropdownOption[];
    onSelect: (id: string) => void;
    buttonClassName?: string;
}> = ({ placeholder, options, onSelect, buttonClassName }) => {
    const [open, setOpen] = useState(false);

    return (
        <div className="relative w-full min-w-0">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className={
                    buttonClassName ||
                    'w-full flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 text-left'
                }
            >
                <span className="truncate">{placeholder}</span>
                <ChevronDown size={14} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
                <>
                    <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
                    <div className="absolute left-0 right-0 mt-1.5 z-30 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl divide-y divide-slate-100">
                        {options.length === 0 ? (
                            <p className="px-3 py-3 text-xs text-slate-400 text-center">No items available</p>
                        ) : (
                            options.map((opt) => (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => {
                                        onSelect(opt.id);
                                        setOpen(false);
                                    }}
                                    className="w-full px-3 py-2.5 text-left hover:bg-blue-50 transition-colors flex items-center justify-between gap-2"
                                >
                                    <span className="text-xs font-semibold text-slate-800 leading-snug break-words min-w-0 flex-1">
                                        {opt.label}
                                    </span>
                                    {opt.badge && (
                                        <span className="shrink-0 text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                            {opt.badge}
                                        </span>
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

const AdminResourcePackagesPage: React.FC = () => {
    const navigate = useNavigate();
    const exams = useExamList();
    const [packages, setPackages] = useState<ResourcePackage[] | null>(null);
    const [loadFailed, setLoadFailed] = useState(false);
    const [resources, setResources] = useState<StudyResource[]>([]);
    const [pyqs, setPyqs] = useState<{ id: string; title: string; category?: string; year?: string; type?: 'pdf' | 'test'; fileUrl?: string; testId?: string }[]>([]);
    const [openId, setOpenId] = useState<string | null>(null);
    const [form, setForm] = useState<ResourcePackageInput | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // Inline PYQ / Interactive Test Creation Modal State
    const [pyqTargetPkg, setPyqTargetPkg] = useState<ResourcePackage | null>(null);
    const [testSeriesOptions, setTestSeriesOptions] = useState<{ id: string; title: string }[]>([]);
    const [isUploadingPyqFile, setIsUploadingPyqFile] = useState(false);
    const [isSavingPyq, setIsSavingPyq] = useState(false);
    const [pyqForm, setPyqForm] = useState<{
        title: string;
        category: string;
        year: string;
        type: 'pdf' | 'test';
        fileUrl: string;
        testId: string;
        description: string;
    }>({
        title: '',
        category: '',
        year: new Date().getFullYear().toString(),
        type: 'pdf',
        fileUrl: '',
        testId: '',
        description: ''
    });

    useEffect(() => resourcePackageService.subscribe(setPackages, () => setLoadFailed(true)), []);

    useEffect(() => onSnapshot(collection(db, 'resources'), snapshot => {
        setResources(snapshot.docs.map(d => ({ id: d.id, ...d.data() }) as StudyResource));
    }, error => console.error('Error loading resources:', error)), []);

    useEffect(() => onSnapshot(collection(db, 'pyqs'), snapshot => {
        setPyqs(snapshot.docs.map(d => ({ id: d.id, ...d.data() }) as { id: string; title: string; category?: string; year?: string; type?: 'pdf' | 'test'; fileUrl?: string; testId?: string }));
    }, error => console.error('Error loading package PYQs:', error)), []);

    useEffect(() => {
        getDocs(query(collection(db, 'testSeries'))).then(snapshot => {
            setTestSeriesOptions(snapshot.docs.map(d => {
                const data = d.data();
                return { id: d.id, title: data.title || data.name || data.testName || `Test (${d.id})` };
            }));
        }).catch(err => console.error('Error loading test series for PYQs:', err));
    }, []);

    const openPyqModal = (pkg: ResourcePackage) => {
        setPyqTargetPkg(pkg);
        setPyqForm({
            title: '',
            category: pkg.examCategory || exams[0] || '',
            year: new Date().getFullYear().toString(),
            type: 'pdf',
            fileUrl: '',
            testId: '',
            description: ''
        });
    };

    const handlePyqPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsUploadingPyqFile(true);
        try {
            const url = await uploadToCloudinary(file, undefined, 'auto');
            setPyqForm(prev => ({
                ...prev,
                fileUrl: url,
                title: prev.title || file.name.replace(/\.[^.]+$/, '')
            }));
        } catch {
            alert('Failed to upload PYQ PDF.');
        } finally {
            setIsUploadingPyqFile(false);
        }
    };

    const handleCreatePyqInPackage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!pyqTargetPkg || !pyqForm.title.trim()) {
            alert('Please enter a title for the PYQ / test.');
            return;
        }
        if (pyqForm.type === 'pdf' && !pyqForm.fileUrl.trim()) {
            alert('Please upload a PDF or paste a PDF link.');
            return;
        }
        if (pyqForm.type === 'test' && !pyqForm.testId) {
            alert('Please select an interactive test.');
            return;
        }
        setIsSavingPyq(true);
        try {
            const docRef = await addDoc(collection(db, 'pyqs'), {
                title: pyqForm.title.trim(),
                category: pyqForm.category || pyqTargetPkg.examCategory,
                year: pyqForm.year.trim() || new Date().getFullYear().toString(),
                type: pyqForm.type,
                fileUrl: pyqForm.type === 'pdf' ? pyqForm.fileUrl.trim() : '',
                testId: pyqForm.type === 'test' ? pyqForm.testId : '',
                price: pyqTargetPkg.isFree ? 0 : Number(pyqTargetPkg.price || 0),
                description: pyqForm.description.trim(),
                status: 'approved',
                packageId: pyqTargetPkg.id,
                createdAt: serverTimestamp()
            });
            await resourcePackageService.addPyq(pyqTargetPkg, docRef.id);
            setPyqTargetPkg(null);
        } catch (err) {
            console.error('Error creating PYQ in package:', err);
            alert('Failed to save PYQ / interactive test.');
        } finally {
            setIsSavingPyq(false);
        }
    };

    const openCreate = () => {
        setEditingId(null);
        setForm({ title: '', description: '', examCategory: exams[0] || '', thumbnailUrl: '', isFree: false, price: 199, status: 'published', pyqIds: [] });
    };

    const openEdit = (pkg: ResourcePackage) => {
        setEditingId(pkg.id);
        setForm({
            title: pkg.title,
            description: pkg.description || '',
            examCategory: pkg.examCategory,
            thumbnailUrl: pkg.thumbnailUrl || '',
            isFree: pkg.isFree,
            price: pkg.price || 0,
            status: pkg.status,
            pyqIds: pkg.pyqIds || []
        });
    };

    const handleThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsUploading(true);
        try {
            const url = await uploadToCloudinary(file, undefined, 'image');
            setForm(prev => prev && { ...prev, thumbnailUrl: url });
        } catch {
            alert('Thumbnail upload failed.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form) return;
        if (!form.title.trim() || !form.examCategory) {
            alert('Please enter a package name and choose an exam.');
            return;
        }
        if (!form.isFree && !(form.price >= 1)) {
            alert('Please enter a price of at least ₹1, or make the package free.');
            return;
        }
        setIsSaving(true);
        try {
            const input = { ...form, title: form.title.trim(), description: form.description.trim(), price: form.isFree ? 0 : form.price };
            if (editingId) await resourcePackageService.update(editingId, input);
            else setOpenId(await resourcePackageService.create(input));
            setForm(null);
        } catch (error: unknown) {
            console.error('Error saving package:', error);
            alert('Failed to save the package: ' + (error instanceof Error ? error.message : 'Unknown error'));
        } finally {
            setIsSaving(false);
        }
    };

    const run = async (action: () => Promise<void>, failure: string) => {
        try {
            await action();
        } catch (error: unknown) {
            console.error(failure, error);
            alert(`${failure} ${error instanceof Error ? error.message : ''}`);
        }
    };

    const handleDelete = (pkg: ResourcePackage) => {
        if (!window.confirm(`Delete the package "${pkg.title}"? Students and batches that have it will lose access. Its files stay in Resources as Pending.`)) return;
        run(() => resourcePackageService.delete(pkg.id), 'Failed to delete the package.');
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6 pb-12">
            <button onClick={() => navigate('/admin-dashboard/resources')} className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 text-xs font-bold">
                <ArrowLeft size={16} /> Back to Resources
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Resource Packages</h1>
                    <p className="text-slate-500 text-sm mt-0.5">Group notes, DPPs and lecture PPTs for an exam, then include the package in a batch or sell it separately.</p>
                </div>
                <button onClick={openCreate} className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 shrink-0">
                    <Plus size={16} /> Create Package
                </button>
            </div>

            {loadFailed ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 text-rose-700 font-medium text-sm">
                    Could not load resource packages. Check that the database rules allow admins to use “resource_packages”, then refresh.
                </div>
            ) : packages === null ? (
                <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
            ) : packages.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 text-slate-500 font-medium">No packages yet. Create one, e.g. “CUET Gold Resources”.</div>
            ) : packages.map(pkg => {
                const files = resources.filter(r => r.packageId === pkg.id);
                const isOpen = openId === pkg.id;
                return (
                    <div key={pkg.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm">
                        <div className="p-4 flex flex-wrap items-center gap-3">
                            <button onClick={() => setOpenId(isOpen ? null : pkg.id)} aria-expanded={isOpen} className="flex-1 min-w-52 flex items-center gap-3 text-left">
                                <ChevronDown size={18} className={`text-slate-500 shrink-0 transition-transform ${isOpen ? '' : '-rotate-90'}`} />
                                {pkg.thumbnailUrl
                                    ? <img src={pkg.thumbnailUrl} alt="" className="w-14 h-10 rounded-lg object-cover shrink-0" />
                                    : <FolderArchive size={22} className="text-blue-600 shrink-0" />}
                                <span className="min-w-0">
                                    <span className="block font-extrabold text-slate-900">{pkg.title}</span>
                                    <span className="block text-xs text-slate-500 font-medium">
                                        {pkg.examCategory} • {files.length} {files.length === 1 ? 'resource' : 'resources'} • {pkg.isFree ? 'Free' : `₹${pkg.price}`} • {pkg.status === 'published' ? 'Published' : 'Draft'}
                                    </span>
                                </span>
                            </button>
                            <button onClick={() => openEdit(pkg)} aria-label={`Edit ${pkg.title}`} className="p-2 text-slate-500 hover:text-blue-600"><Edit3 size={16} /></button>
                            <button onClick={() => handleDelete(pkg)} aria-label={`Delete ${pkg.title}`} className="p-2 text-slate-500 hover:text-red-600"><Trash2 size={16} /></button>
                        </div>

                        {isOpen && (
                            <div className="border-t border-slate-100 p-4 space-y-3">
                                {files.length === 0 && <p className="text-sm text-slate-500 font-medium">No resources in this package yet.</p>}
                                        {files.map(file => {
                                    const isLive = file.isApproved === true || file.status === 'approved';
                                    return (
                                        <div key={file.id} className="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                            <div className="min-w-0">
                                                <p className="font-bold text-slate-800 text-sm">{file.title}</p>
                                                <p className="text-xs text-slate-500 font-medium">
                                                    {[file.subject || file.category, file.resourceCategory && RESOURCE_CATEGORY_LABELS[file.resourceCategory], file.type?.toUpperCase(), file.resourceDate].filter(Boolean).join(' • ')}
                                                    {!isLive && <span className="text-amber-700 font-bold"> • Pending approval</span>}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => window.confirm(`Remove "${file.title}" from this package? It stays in Resources as Pending.`) &&
                                                    run(() => resourcePackageService.removeResource(file), 'Failed to remove the resource.')}
                                                className="text-xs font-bold text-slate-500 hover:text-red-600 shrink-0"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    );
                                })}
                                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-2.5">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <p className="text-xs font-black uppercase tracking-wide text-amber-900">PYQs and interactive tests in this package</p>
                                                <button
                                                    type="button"
                                                    onClick={() => openPyqModal(pkg)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                                                >
                                                    <Plus size={13} /> Upload PYQ / Interactive Test
                                                </button>
                                            </div>
                                            {(pkg.pyqIds || []).length === 0 && <p className="text-xs text-amber-800">No PYQs or interactive tests linked yet.</p>}
                                            {(pkg.pyqIds || []).map(id => {
                                                const pyq = pyqs.find(item => item.id === id);
                                                return (
                                                    <div key={id} className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs">
                                                        <span className="font-bold text-slate-800 min-w-0 truncate">
                                                            {pyq?.title || 'PYQ'} {pyq?.year ? `· ${pyq.year}` : ''} {pyq?.type === 'test' ? '· Interactive test' : '· PDF'}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => run(() => resourcePackageService.removePyq(pkg, id), 'Failed to remove PYQ.')}
                                                            className="font-bold text-red-700 shrink-0 cursor-pointer"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                            <CompactDropdown
                                                placeholder="Attach an existing PYQ or test..."
                                                options={pyqs
                                                    .filter(pyq => !(pkg.pyqIds || []).includes(pyq.id))
                                                    .map(pyq => ({
                                                        id: pyq.id,
                                                        label: `${pyq.title || 'PYQ'}${pyq.category ? ` · ${pyq.category}` : ''}`,
                                                        badge: pyq.type === 'test' ? 'CBT' : 'PDF',
                                                    }))}
                                                onSelect={pyqId => run(() => resourcePackageService.addPyq(pkg, pyqId), 'Failed to add PYQ.')}
                                                buttonClassName="w-full flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 text-left"
                                            />
                                        </div>
                                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                                    <button onClick={() => navigate(`/admin-dashboard/resources/new?packageId=${pkg.id}`)} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 shrink-0">
                                        <Plus size={14} /> Add Resource
                                    </button>
                                    <CompactDropdown
                                        placeholder="Move existing resource here..."
                                        options={resources
                                            .filter(r => !r.packageId)
                                            .map(r => ({
                                                id: r.id,
                                                label: r.title || 'Resource',
                                                badge: r.category || undefined,
                                            }))}
                                        onSelect={id => run(() => resourcePackageService.addResource(pkg, id), 'Failed to add the resource.')}
                                        buttonClassName="w-full flex items-center justify-between gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 text-left"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}

            {pyqTargetPkg && (
                <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4">
                    <form onSubmit={handleCreatePyqInPackage} role="dialog" aria-modal="true" aria-labelledby="pyq-modal-title" className="bg-white rounded-2xl p-5 sm:p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h2 id="pyq-modal-title" className="text-lg font-black text-slate-900">Upload PYQ / Interactive Test</h2>
                                <p className="text-xs text-slate-500 font-medium">Adding to: <span className="font-bold text-slate-800">{pyqTargetPkg.title}</span></p>
                            </div>
                            <button type="button" aria-label="Close" onClick={() => setPyqTargetPkg(null)} className="p-1.5 text-slate-500 hover:text-slate-900"><X size={18} /></button>
                        </div>

                        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                            <button
                                type="button"
                                onClick={() => setPyqForm(p => ({ ...p, type: 'pdf' }))}
                                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${pyqForm.type === 'pdf' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}
                            >
                                <FileText size={14} /> PYQ PDF
                            </button>
                            <button
                                type="button"
                                onClick={() => setPyqForm(p => ({ ...p, type: 'test' }))}
                                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${pyqForm.type === 'test' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'}`}
                            >
                                <PenTool size={14} /> Interactive Test
                            </button>
                        </div>

                        <label className="block">
                            <span className={labelClass}>Title *</span>
                            <input
                                value={pyqForm.title}
                                onChange={e => setPyqForm(p => ({ ...p, title: e.target.value }))}
                                placeholder="e.g. SSC CGL Tier-1 2024 Shift 1 Paper"
                                className={inputClass}
                            />
                        </label>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="block">
                                <span className={labelClass}>Exam</span>
                                <select value={pyqForm.category} onChange={e => setPyqForm(p => ({ ...p, category: e.target.value }))} className={inputClass}>
                                    {Array.from(new Set([pyqForm.category, ...exams])).filter(Boolean).map(exam => <option key={exam} value={exam}>{exam}</option>)}
                                </select>
                            </label>
                            <label className="block">
                                <span className={labelClass}>Year</span>
                                <input value={pyqForm.year} onChange={e => setPyqForm(p => ({ ...p, year: e.target.value }))} placeholder="2024" className={inputClass} />
                            </label>
                        </div>

                        {pyqForm.type === 'pdf' ? (
                            <div className="space-y-2">
                                <span className={labelClass}>PYQ PDF File / Link *</span>
                                <div className="flex flex-col sm:flex-row gap-2">
                                    <input
                                        value={pyqForm.fileUrl}
                                        onChange={e => setPyqForm(p => ({ ...p, fileUrl: e.target.value }))}
                                        placeholder="Paste PDF URL or upload file"
                                        className={`${inputClass} flex-1`}
                                    />
                                    <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl cursor-pointer hover:bg-black shrink-0">
                                        {isUploadingPyqFile ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                                        <span>Upload PDF</span>
                                        <input type="file" accept="application/pdf" onChange={handlePyqPdfUpload} disabled={isUploadingPyqFile} className="sr-only" />
                                    </label>
                                </div>
                            </div>
                        ) : (
                            <label className="block">
                                <span className={labelClass}>Select Interactive Test *</span>
                                <select value={pyqForm.testId} onChange={e => setPyqForm(p => ({ ...p, testId: e.target.value }))} className={inputClass}>
                                    <option value="">-- Choose Test Series / Interactive Test --</option>
                                    {testSeriesOptions.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                                </select>
                            </label>
                        )}

                        <label className="block">
                            <span className={labelClass}>Description (Optional)</span>
                            <textarea rows={2} value={pyqForm.description} onChange={e => setPyqForm(p => ({ ...p, description: e.target.value }))} className={inputClass} />
                        </label>

                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={() => setPyqTargetPkg(null)} className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl">Cancel</button>
                            <button type="submit" disabled={isSavingPyq || isUploadingPyqFile} className="px-6 py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 disabled:opacity-60">
                                {isSavingPyq ? 'Saving...' : 'Save & Attach to Package'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {form && (
                <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4">
                    <form onSubmit={handleSave} role="dialog" aria-modal="true" aria-labelledby="package-form-title" className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between">
                            <h2 id="package-form-title" className="text-xl font-black text-slate-900">{editingId ? 'Edit Package' : 'Create Resource Package'}</h2>
                            <button type="button" aria-label="Close" onClick={() => setForm(null)} className="p-1.5 text-slate-500 hover:text-slate-900"><X size={18} /></button>
                        </div>
                        <label className="block">
                            <span className={labelClass}>Package Name *</span>
                            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. CUET Gold Resources" className={inputClass} />
                        </label>
                        <label className="block">
                            <span className={labelClass}>Exam *</span>
                            <select value={form.examCategory} onChange={e => setForm({ ...form, examCategory: e.target.value })} className={inputClass}>
                                {Array.from(new Set([form.examCategory, ...exams])).filter(Boolean).map(exam => <option key={exam} value={exam}>{exam}</option>)}
                            </select>
                        </label>
                        <label className="block">
                            <span className={labelClass}>Description</span>
                            <textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className={inputClass} />
                        </label>
                        <div className="flex items-center gap-3">
                            {form.thumbnailUrl && <img src={form.thumbnailUrl} alt="Package thumbnail" className="w-20 h-14 rounded-lg object-cover" />}
                            <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer">
                                {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                                {form.thumbnailUrl ? 'Change Thumbnail' : 'Upload Thumbnail'}
                                <input type="file" accept="image/*" onChange={handleThumbnail} disabled={isUploading} className="sr-only" />
                            </label>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <label className="block">
                                <span className={labelClass}>Access</span>
                                <select value={form.isFree ? 'free' : 'paid'} onChange={e => setForm({ ...form, isFree: e.target.value === 'free' })} className={inputClass}>
                                    <option value="paid">Paid</option>
                                    <option value="free">Free</option>
                                </select>
                            </label>
                            {!form.isFree && (
                                <label className="block">
                                    <span className={labelClass}>Price (₹)</span>
                                    <input type="number" min={1} value={form.price || ''} onChange={e => setForm({ ...form, price: Number(e.target.value) })} className={inputClass} />
                                </label>
                            )}
                        </div>
                        <label className="block">
                            <span className={labelClass}>Status</span>
                            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as ResourcePackageInput['status'] })} className={inputClass}>
                                <option value="published">Published (students can see and buy it)</option>
                                <option value="draft">Draft (only through batches that include it)</option>
                            </select>
                        </label>
                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={() => setForm(null)} className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl">Cancel</button>
                            <button type="submit" disabled={isSaving || isUploading} className="px-6 py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 disabled:opacity-60">
                                {isSaving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Package'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default AdminResourcePackagesPage;
