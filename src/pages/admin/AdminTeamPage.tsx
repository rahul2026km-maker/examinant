import { useEffect, useRef, useState } from 'react';
import {
    Plus,
    Pencil,
    Trash2,
    Users,
    X,
    Loader2,
    Sparkles,
    Image as ImageIcon,
} from 'lucide-react';
import {
    teamService,
    type TeamAccent,
    type TeamMemberInput,
    type TeamMemberRecord,
    type TeamSection,
} from '../../services/teamService';
import directorImg from '../../assets/director.png';
import sudhanshuImg from '../../assets/sudhanshu_sir.png';

const EMPTY_FORM = (section: TeamSection, nextOrder: number): TeamMemberInput => ({
    section,
    name: '',
    role: '',
    department: section === 'academics' ? '(Department of Academics)' : '',
    exams: '',
    message: '',
    photoUrl: '',
    accent: section === 'academics' ? 'purple' : 'cyan',
    order: nextOrder,
});

const ACCENT_OPTIONS: { value: TeamAccent; label: string; dot: string }[] = [
    { value: 'amber', label: 'Amber / Orange', dot: 'bg-amber-500' },
    { value: 'cyan', label: 'Cyan / Blue', dot: 'bg-sky-500' },
    { value: 'purple', label: 'Purple / Violet', dot: 'bg-purple-500' },
];

const AdminTeamPage = () => {
    const [members, setMembers] = useState<TeamMemberRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState<TeamSection>('leadership');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<TeamMemberInput>(EMPTY_FORM('leadership', 1));
    const [saving, setSaving] = useState(false);
    const [seeding, setSeeding] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const autoSeededRef = useRef(false);

    useEffect(() => {
        const unsubscribe = teamService.subscribe(
            async (data) => {
                if (data.length === 0 && !autoSeededRef.current) {
                    autoSeededRef.current = true;
                    try {
                        setSeeding(true);
                        await teamService.seedDefaults();
                    } catch (err) {
                        console.error('Auto-seed team members failed:', err);
                        setError('Could not save default team members to Firestore.');
                    } finally {
                        setSeeding(false);
                    }
                    return;
                }
                setMembers(data);
                setLoading(false);
            },
            () => {
                setError('Could not load team members from Firestore.');
                setLoading(false);
            }
        );
        return () => unsubscribe();
    }, []);

    const sectionMembers = members.filter((m) => m.section === activeSection);

    const openAddModal = () => {
        setEditingId(null);
        setForm(EMPTY_FORM(activeSection, sectionMembers.length + 1));
        setError(null);
        setIsModalOpen(true);
    };

    const openEditModal = (member: TeamMemberRecord) => {
        setEditingId(member.id);
        setForm({
            section: member.section,
            name: member.name || '',
            role: member.role || '',
            department: member.department || '',
            exams: member.exams || '',
            message: member.message || '',
            photoUrl: member.photoUrl || '',
            accent: member.accent || 'cyan',
            order: member.order ?? 1,
        });
        setError(null);
        setIsModalOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim() || !form.role.trim() || !form.message.trim()) {
            setError('Name, role, and message are required.');
            return;
        }
        setSaving(true);
        setError(null);
        try {
            const payload: TeamMemberInput = {
                ...form,
                name: form.name.trim(),
                role: form.role.trim(),
                department: form.department?.trim() || '',
                exams: form.exams.trim(),
                message: form.message.trim(),
                photoUrl: form.photoUrl?.trim() || '',
                order: Number(form.order) || 1,
            };
            if (editingId) {
                await teamService.update(editingId, payload);
            } else {
                await teamService.create(payload);
            }
            setIsModalOpen(false);
        } catch (err) {
            console.error(err);
            setError('Failed to save team member. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (member: TeamMemberRecord) => {
        if (!window.confirm(`Delete "${member.name}" from the team section?`)) return;
        try {
            await teamService.remove(member.id);
        } catch (err) {
            console.error(err);
            setError('Failed to delete team member.');
        }
    };

    const handleSeed = async () => {
        setSeeding(true);
        setError(null);
        try {
            await teamService.seedDefaults(activeSection);
        } catch (err) {
            console.error(err);
            setError('Failed to load default team members.');
        } finally {
            setSeeding(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                        Team &amp; Leadership
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Manage the scrollable Leadership and Academics Division Heads carousels on the home page.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    {sectionMembers.length === 0 && !loading && (
                        <button
                            type="button"
                            onClick={handleSeed}
                            disabled={seeding}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-60"
                        >
                            {seeding ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                            Load Defaults
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={openAddModal}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors cursor-pointer shadow-sm"
                    >
                        <Plus size={17} />
                        Add Member
                    </button>
                </div>
            </div>

            {error && !isModalOpen && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Section Tabs */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 border-b border-slate-200 pb-3">
                {(
                    [
                        { id: 'leadership', label: 'Leadership Team', short: 'Leadership' },
                        { id: 'academics', label: 'Academics Department', short: 'Academics' },
                    ] as const
                ).map((tab) => {
                    const count = members.filter((m) => m.section === tab.id).length;
                    const active = activeSection === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveSection(tab.id)}
                            className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap ${
                                active
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            <span className="sm:hidden">{tab.short}</span>
                            <span className="hidden sm:inline">{tab.label}</span>
                            <span
                                className={`text-[11px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full ${
                                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                                }`}
                            >
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-blue-600" size={32} />
                </div>
            ) : sectionMembers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
                        <Users size={24} />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                        No members saved yet for this section
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                        The home page currently shows the built-in default members. Click &ldquo;Load Defaults&rdquo; to edit them, or add a new member directly.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {sectionMembers.map((member) => {
                        const lowerName = (member.name || '').toLowerCase();
                        const resolvedPhoto =
                            member.photoUrl ||
                            (lowerName.includes('aditya')
                                ? directorImg
                                : lowerName.includes('sudhanshu')
                                ? sudhanshuImg
                                : '');
                        return (
                        <div
                            key={member.id}
                            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-4"
                        >
                            <div>
                                <div className="flex items-start gap-3">
                                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                                        {resolvedPhoto ? (
                                            <img
                                                src={resolvedPhoto}
                                                alt={member.name}
                                                className="w-full h-full object-cover object-top"
                                            />
                                        ) : (
                                            <ImageIcon size={22} className="text-slate-400" />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="text-base font-bold text-slate-900 truncate">
                                                {member.name}
                                            </h3>
                                            <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                                                #{member.order ?? 1}
                                            </span>
                                        </div>
                                        <p className="text-xs font-semibold text-blue-600 mt-0.5 truncate">
                                            {member.role}
                                        </p>
                                        {member.exams && (
                                            <p className="text-[11px] text-slate-500 mt-1 truncate">
                                                {member.exams}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <p className="mt-3 text-xs text-slate-600 italic leading-relaxed line-clamp-3">
                                    &ldquo;{member.message}&rdquo;
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 capitalize">
                                    <span
                                        className={`w-2.5 h-2.5 rounded-full ${
                                            member.accent === 'amber'
                                                ? 'bg-amber-500'
                                                : member.accent === 'purple'
                                                ? 'bg-purple-500'
                                                : 'bg-sky-500'
                                        }`}
                                    />
                                    {member.accent}
                                </span>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(member)}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                                    >
                                        <Pencil size={13} />
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(member)}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                                    >
                                        <Trash2 size={13} />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                        );
                    })}
                </div>
            )}

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-extrabold text-slate-900">
                                {editingId ? 'Edit Team Member' : 'Add Team Member'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {error && (
                            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Section
                                    </label>
                                    <select
                                        value={form.section}
                                        onChange={(e) =>
                                            setForm({ ...form, section: e.target.value as TeamSection })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                    >
                                        <option value="leadership">Leadership Team</option>
                                        <option value="academics">Academics Department</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Display Order
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={form.order}
                                        onChange={(e) =>
                                            setForm({ ...form, order: Number(e.target.value) })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        placeholder="e.g. Aditya Kushwaha"
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Role / Designation *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.role}
                                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                                        placeholder="e.g. SSC Division Head"
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Department (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={form.department || ''}
                                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                                    placeholder="(Department of Academics)"
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Exams / Focus Line
                                </label>
                                <input
                                    type="text"
                                    value={form.exams}
                                    onChange={(e) => setForm({ ...form, exams: e.target.value })}
                                    placeholder="e.g. CGL | CHSL | CPO | MTS | GD"
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Photo URL (Optional)
                                </label>
                                <input
                                    type="url"
                                    value={form.photoUrl || ''}
                                    onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                                    placeholder="https://..."
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Badge Accent Color
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {ACCENT_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setForm({ ...form, accent: opt.value })}
                                            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                                                form.accent === opt.value
                                                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                            }`}
                                        >
                                            <span className={`w-2.5 h-2.5 rounded-full ${opt.dot}`} />
                                            {opt.value}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Quote Message *
                                </label>
                                <textarea
                                    required
                                    rows={3}
                                    value={form.message}
                                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                                    placeholder="Write the member's message to students..."
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 cursor-pointer disabled:opacity-60"
                                >
                                    {saving && <Loader2 size={15} className="animate-spin" />}
                                    {editingId ? 'Save Changes' : 'Add Member'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminTeamPage;
