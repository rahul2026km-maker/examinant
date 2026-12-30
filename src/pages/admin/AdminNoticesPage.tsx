import { useEffect, useState } from 'react';
import {
    Plus,
    Trash2,
    Pin,
    Bell,
    Loader2,
    Pencil,
    X,
    ExternalLink,
} from 'lucide-react';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
} from 'firebase/firestore';
import { db } from '../../firebase';
import type { NoticeCategory, NoticeItem } from '../student/StudentNoticesPage';

interface NoticeForm {
    title: string;
    message: string;
    category: NoticeCategory;
    pinned: boolean;
    linkUrl: string;
    linkLabel: string;
}

const EMPTY_FORM: NoticeForm = {
    title: '',
    message: '',
    category: 'general',
    pinned: false,
    linkUrl: '',
    linkLabel: '',
};

const AdminNoticesPage = () => {
    const [notices, setNotices] = useState<NoticeItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<NoticeForm>(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const q = query(collection(db, 'notices'), orderBy('createdAt', 'desc'));
        const unsub = onSnapshot(
            q,
            (snapshot) => {
                const items = snapshot.docs.map((d) => ({
                    id: d.id,
                    ...(d.data() as Omit<NoticeItem, 'id'>),
                }));
                items.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
                setNotices(items);
                setLoading(false);
            },
            () => {
                setError('Could not load notices from Firestore.');
                setLoading(false);
            }
        );
        return () => unsub();
    }, []);

    const openCreate = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setError(null);
        setModalOpen(true);
    };

    const openEdit = (n: NoticeItem) => {
        setEditingId(n.id);
        setForm({
            title: n.title || '',
            message: n.message || '',
            category: n.category || 'general',
            pinned: Boolean(n.pinned),
            linkUrl: n.linkUrl || '',
            linkLabel: n.linkLabel || '',
        });
        setError(null);
        setModalOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.title.trim() || !form.message.trim()) {
            setError('Title and message are required.');
            return;
        }
        setSaving(true);
        setError(null);
        try {
            const payload = {
                title: form.title.trim(),
                message: form.message.trim(),
                category: form.category,
                pinned: form.pinned,
                linkUrl: form.linkUrl.trim() || '',
                linkLabel: form.linkLabel.trim() || '',
                updatedAt: serverTimestamp(),
            };
            if (editingId) {
                await updateDoc(doc(db, 'notices', editingId), payload);
            } else {
                await addDoc(collection(db, 'notices'), {
                    ...payload,
                    createdAt: serverTimestamp(),
                });
            }
            setModalOpen(false);
        } catch (err) {
            console.error(err);
            setError('Failed to save notice.');
        } finally {
            setSaving(false);
        }
    };

    const handleTogglePin = async (n: NoticeItem) => {
        await updateDoc(doc(db, 'notices', n.id), { pinned: !n.pinned });
    };

    const handleDelete = async (n: NoticeItem) => {
        if (!window.confirm(`Delete notice "${n.title}"?`)) return;
        await deleteDoc(doc(db, 'notices', n.id));
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                        Notices &amp; Updates
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Publish announcements that appear live on every student&apos;s Notices &amp; Updates page.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreate}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 cursor-pointer shadow-sm"
                >
                    <Plus size={17} />
                    Post Notice
                </button>
            </div>

            {error && !modalOpen && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-blue-600" size={32} />
                </div>
            ) : notices.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <Bell size={28} className="mx-auto text-slate-400 mb-2" />
                    <h3 className="text-base font-bold text-slate-900">No notices posted yet</h3>
                    <p className="text-sm text-slate-500 mt-1">
                        Click &ldquo;Post Notice&rdquo; to publish an announcement for students.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {notices.map((n) => (
                        <div
                            key={n.id}
                            className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm flex flex-col gap-3"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-blue-50 text-blue-700">
                                            {n.category.replace('_', ' ')}
                                        </span>
                                        {n.pinned && (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700">
                                                <Pin size={11} /> Pinned
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-base font-bold text-slate-900">{n.title}</h3>
                                    <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{n.message}</p>
                                    {n.linkUrl && (
                                        <a
                                            href={n.linkUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                                        >
                                            {n.linkLabel || n.linkUrl} <ExternalLink size={12} />
                                        </a>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => handleTogglePin(n)}
                                        className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                                            n.pinned
                                                ? 'border-amber-300 bg-amber-50 text-amber-700'
                                                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                                        }`}
                                        title={n.pinned ? 'Unpin' : 'Pin to top'}
                                    >
                                        <Pin size={15} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openEdit(n)}
                                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                                        title="Edit"
                                    >
                                        <Pencil size={15} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(n)}
                                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                        title="Delete"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-extrabold text-slate-900">
                                {editingId ? 'Edit Notice' : 'Post New Notice'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {error && (
                            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    placeholder="e.g. CUET UG 2027 Mock Test Schedule"
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                                    <select
                                        value={form.category}
                                        onChange={(e) => setForm({ ...form, category: e.target.value as NoticeCategory })}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                    >
                                        <option value="general">General</option>
                                        <option value="exam">Exam Alert</option>
                                        <option value="live_class">Live Class</option>
                                        <option value="batch">Batch Update</option>
                                    </select>
                                </div>
                                <label className="flex items-center gap-2 pt-5 text-sm font-semibold text-slate-700 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={form.pinned}
                                        onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                                        className="w-4 h-4 rounded"
                                    />
                                    Pin to top
                                </label>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Message *</label>
                                <textarea
                                    required
                                    rows={4}
                                    value={form.message}
                                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                                    placeholder="Write the full announcement for students..."
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Link URL (Optional)</label>
                                    <input
                                        type="url"
                                        value={form.linkUrl}
                                        onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
                                        placeholder="https://..."
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Link Label (Optional)</label>
                                    <input
                                        type="text"
                                        value={form.linkLabel}
                                        onChange={(e) => setForm({ ...form, linkLabel: e.target.value })}
                                        placeholder="e.g. Join Live Class"
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 cursor-pointer disabled:opacity-60"
                                >
                                    {saving && <Loader2 size={15} className="animate-spin" />}
                                    {editingId ? 'Save Changes' : 'Publish Notice'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminNoticesPage;
