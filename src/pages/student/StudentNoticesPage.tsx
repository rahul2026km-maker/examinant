import { useEffect, useMemo, useState } from 'react';
import {
    Bell,
    Pin,
    Calendar,
    ExternalLink,
    Megaphone,
    Radio,
    GraduationCap,
    AlertTriangle,
    Loader2,
} from 'lucide-react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../../firebase';

export type NoticeCategory = 'general' | 'exam' | 'live_class' | 'batch';

export interface NoticeItem {
    id: string;
    title: string;
    message: string;
    category: NoticeCategory;
    pinned?: boolean;
    linkUrl?: string;
    linkLabel?: string;
    createdAt?: { seconds?: number } | null;
}

const CATEGORY_META: Record<
    NoticeCategory,
    { label: string; color: string; bg: string; border: string; icon: typeof Bell }
> = {
    general: {
        label: 'General',
        color: '#7dd3fc',
        bg: 'rgba(14, 165, 233, 0.14)',
        border: 'rgba(56, 189, 248, 0.35)',
        icon: Megaphone,
    },
    exam: {
        label: 'Exam Alert',
        color: '#fcd34d',
        bg: 'rgba(245, 158, 11, 0.16)',
        border: 'rgba(251, 191, 36, 0.4)',
        icon: AlertTriangle,
    },
    live_class: {
        label: 'Live Class',
        color: '#fda4af',
        bg: 'rgba(244, 63, 94, 0.16)',
        border: 'rgba(251, 113, 133, 0.4)',
        icon: Radio,
    },
    batch: {
        label: 'Batch Update',
        color: '#c4b5fd',
        bg: 'rgba(139, 92, 246, 0.16)',
        border: 'rgba(167, 139, 250, 0.4)',
        icon: GraduationCap,
    },
};

const FILTER_TABS = [
    { id: 'all', label: 'All Notices' },
    { id: 'pinned', label: 'Pinned' },
    { id: 'exam', label: 'Exam Alerts' },
    { id: 'live_class', label: 'Live Classes' },
    { id: 'batch', label: 'Batch Updates' },
    { id: 'general', label: 'General' },
] as const;

const formatNoticeDate = (createdAt?: { seconds?: number } | null) => {
    if (!createdAt?.seconds) return 'Just now';
    return new Date(createdAt.seconds * 1000).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

const StudentNoticesPage = () => {
    const [notices, setNotices] = useState<NoticeItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState<string>('all');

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
            (err) => {
                console.error('Error loading notices:', err);
                setLoading(false);
            }
        );
        return () => unsub();
    }, []);

    const filteredNotices = useMemo(() => {
        if (activeFilter === 'all') return notices;
        if (activeFilter === 'pinned') return notices.filter((n) => Boolean(n.pinned));
        return notices.filter((n) => n.category === activeFilter);
    }, [notices, activeFilter]);

    return (
        <div className="max-w-6xl mx-auto space-y-6 pb-12 text-slate-100">
            {/* Header Banner */}
            <div className="rounded-3xl border border-[#17274B] bg-gradient-to-br from-[#0B152B] via-[#0F1F42] to-[#070D1E] p-5 sm:p-7 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-500/15 border border-orange-400/40 text-orange-400 flex items-center justify-center shrink-0">
                        <Bell size={24} />
                    </div>
                    <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">
                            Official Announcements
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-0.5">
                            Notices &amp; Updates
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                            Stay up to date with exam schedules, live class timings, batch announcements, and important updates posted by the Examinantt team.
                        </p>
                    </div>
                </div>
                <div className="px-4 py-2 rounded-2xl bg-[#070D1E] border border-[#17274B] text-center shrink-0 self-start sm:self-center">
                    <p className="text-lg font-black text-white leading-none">{notices.length}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                        Total Notices
                    </p>
                </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {FILTER_TABS.map((tab) => {
                    const active = activeFilter === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveFilter(tab.id)}
                            className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                                active
                                    ? 'bg-orange-500 border-orange-400 text-white shadow-lg shadow-orange-500/25'
                                    : 'bg-[#0B152B] border-[#17274B] text-slate-300 hover:text-white hover:bg-[#112143]'
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Notice List */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-orange-400" size={34} />
                </div>
            ) : filteredNotices.length === 0 ? (
                <div className="rounded-3xl border border-[#17274B] bg-[#0B152B] p-10 sm:p-14 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-400/25 text-sky-300 flex items-center justify-center mx-auto mb-3">
                        <Bell size={26} />
                    </div>
                    <h3 className="text-lg font-black text-white">No notices right now</h3>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-md mx-auto">
                        When the Examinantt admin posts an exam alert, live class update, or batch announcement, it will appear here automatically.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredNotices.map((notice) => {
                        const meta = CATEGORY_META[notice.category] || CATEGORY_META.general;
                        const Icon = meta.icon;
                        return (
                            <article
                                key={notice.id}
                                className={`rounded-2xl border p-5 sm:p-6 transition-all shadow-lg ${
                                    notice.pinned
                                        ? 'bg-gradient-to-br from-[#141d38] to-[#0b152b] border-orange-400/50'
                                        : 'bg-[#0B152B] border-[#17274B] hover:border-sky-400/40'
                                }`}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider border"
                                            style={{
                                                color: meta.color,
                                                backgroundColor: meta.bg,
                                                borderColor: meta.border,
                                            }}
                                        >
                                            <Icon size={12} />
                                            {meta.label}
                                        </span>
                                        {notice.pinned && (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-500/20 border border-orange-400/45 text-orange-300">
                                                <Pin size={11} />
                                                Pinned
                                            </span>
                                        )}
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                                        <Calendar size={12} />
                                        {formatNoticeDate(notice.createdAt)}
                                    </span>
                                </div>

                                <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                                    {notice.title}
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed whitespace-pre-line">
                                    {notice.message}
                                </p>

                                {notice.linkUrl && (
                                    <a
                                        href={notice.linkUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold transition-colors"
                                    >
                                        <span>{notice.linkLabel || 'View Details'}</span>
                                        <ExternalLink size={13} />
                                    </a>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default StudentNoticesPage;
