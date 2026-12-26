import React, { useEffect, useState } from 'react';
import { GraduationCap, Loader2, UserPlus, Users } from 'lucide-react';
import { courseService } from '../../services/courseService';
import { batchCommunityService } from '../../services/batchCommunityService';
import type { BatchCommunity, CommunityMember, MemberStatus } from '../../services/batchCommunityService';
import type { Course } from '../../types/course.types';

const AdminCommunityPage: React.FC = () => {
    const [batches, setBatches] = useState<Course[] | null>(null);
    const [batchId, setBatchId] = useState('');
    const [community, setCommunity] = useState<BatchCommunity | null>(null);
    const [members, setMembers] = useState<CommunityMember[] | null>(null);
    const [error, setError] = useState('');
    const [teacherEmail, setTeacherEmail] = useState('');
    const [search, setSearch] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        courseService.getAllAdminCourses()
            .then(list => {
                const active = list.filter(b => b.status !== 'archived');
                setBatches(active);
                setBatchId(active[0]?.id || '');
            })
            .catch(() => { setBatches([]); setError('Could not load batches. Refresh the page to try again.'); });
    }, []);

    useEffect(() => {
        if (!batchId) return;
        let isCurrent = true;
        setCommunity(null);
        setMembers(null);
        setError('');
        const unsubscribe = batchCommunityService.subscribe(batchId, setCommunity, () =>
            setError('Could not load this community. Check that the database rules allow admins to use “batch_communities”.'));
        batchCommunityService.getMembers(batchId)
            .then(list => { if (isCurrent) setMembers(list); })
            .catch(err => {
                console.error('Error loading community members:', err);
                if (isCurrent) { setMembers([]); setError('Could not load the members of this batch.'); }
            });
        return () => { isCurrent = false; unsubscribe(); };
    }, [batchId]);

    const run = async (action: () => Promise<unknown>) => {
        setBusy(true);
        try {
            await action();
        } catch (err: any) {
            console.error('Community update failed:', err);
            alert('Could not save the change. ' + (err.message || ''));
        } finally {
            setBusy(false);
        }
    };

    const handleAddTeacher = (e: React.FormEvent) => {
        e.preventDefault();
        if (!teacherEmail.trim()) return;
        run(async () => {
            const teacher = await batchCommunityService.addTeacherByEmail(batchId, teacherEmail);
            if (teacher) setTeacherEmail('');
            else alert('No account found with this email. The teacher must sign up first.');
        });
    };

    const setStatus = (member: CommunityMember, status: MemberStatus | null) => {
        if (status === 'removed' && !window.confirm(`Remove ${member.name} from this community? They keep their batch access.`)) return;
        run(() => batchCommunityService.setMemberStatus(batchId, member.userId, status));
    };

    const term = search.trim().toLowerCase();
    const visibleMembers = (members || []).filter(m => !term || m.name.toLowerCase().includes(term) || m.email.toLowerCase().includes(term));

    return (
        <div className="max-w-6xl mx-auto space-y-6 pb-12">
            <div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Community Management</h1>
                <p className="text-slate-500 text-sm mt-0.5">Every batch has its own community. Enrolled students are members automatically.</p>
            </div>

            {batches === null ? (
                <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
            ) : batches.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 text-slate-500 font-medium">{error || 'No batches yet. Create a batch and its community will appear here.'}</div>
            ) : (
                <>
                    <label className="block bg-white p-5 rounded-2xl border border-slate-200">
                        <span className="block text-xs font-black uppercase text-slate-600 mb-1.5">Batch community</span>
                        <select value={batchId} onChange={e => setBatchId(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-sm">
                            {batches.map(b => <option key={b.id} value={b.id}>{b.title} Community</option>)}
                        </select>
                    </label>

                    {error && <p role="alert" className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm font-medium">{error}</p>}

                    <section className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2"><GraduationCap size={20} className="text-blue-600" /> Teachers ({community?.teachers.length || 0})</h2>
                        <form onSubmit={handleAddTeacher} className="flex flex-col sm:flex-row gap-3">
                            <input
                                type="email"
                                aria-label="Teacher's account email"
                                placeholder="Teacher's account email"
                                value={teacherEmail}
                                onChange={e => setTeacherEmail(e.target.value)}
                                className="flex-1 min-w-0 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 text-sm"
                            />
                            <button type="submit" disabled={busy || !community || !teacherEmail.trim()} className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs px-5 py-2.5 rounded-xl">
                                <UserPlus size={16} /> Add Teacher
                            </button>
                        </form>
                        {community?.teachers.length === 0 && <p className="text-sm text-slate-500 font-medium">No teachers yet. Only people added here post as a teacher.</p>}
                        {community?.teachers.map(teacher => (
                            <div key={teacher.userId} className="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl">
                                <span className="font-bold text-slate-800 text-sm">{teacher.name}</span>
                                <button disabled={busy} onClick={() => run(() => batchCommunityService.removeTeacher(batchId, teacher))} className="text-xs font-bold text-slate-500 hover:text-red-600">Remove</button>
                            </div>
                        ))}
                    </section>

                    <section className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2"><Users size={20} className="text-blue-600" /> Students ({members?.length ?? '...'})</h2>
                            <input type="search" aria-label="Search students" placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} className="w-full sm:w-64 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                        </div>
                        <p className="text-xs text-slate-500 font-medium">Blocked students can read but not post. Removed students cannot open the community.</p>
                        {members === null ? (
                            <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={28} /></div>
                        ) : visibleMembers.length === 0 ? (
                            <p className="text-center py-8 text-slate-500 font-medium text-sm">{term ? 'No matching students.' : 'No students enrolled in this batch yet.'}</p>
                        ) : visibleMembers.map(member => {
                            const status = community?.memberStatus[member.userId];
                            return (
                                <div key={member.userId} className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl">
                                    <div className="min-w-0">
                                        <p className="font-bold text-slate-800 text-sm">
                                            {member.name}
                                            {status && <span className="ml-2 text-xs font-bold text-rose-700 capitalize">{status}</span>}
                                        </p>
                                        <p className="text-xs text-slate-500 break-all">{member.email}</p>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs font-bold">
                                        {status ? (
                                            <button disabled={busy} onClick={() => setStatus(member, null)} className="text-blue-600 hover:underline">{status === 'blocked' ? 'Unblock' : 'Add back'}</button>
                                        ) : (
                                            <>
                                                <button disabled={busy || !community} onClick={() => setStatus(member, 'blocked')} className="text-amber-700 hover:underline">Block</button>
                                                <button disabled={busy || !community} onClick={() => setStatus(member, 'removed')} className="text-red-600 hover:underline">Remove</button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </section>
                </>
            )}
        </div>
    );
};

export default AdminCommunityPage;
