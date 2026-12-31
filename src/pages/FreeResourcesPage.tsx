import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageLayout from '../components/landing/PageLayout';
import {
    FileText,
    Download,
    PlayCircle,
    Loader2,
    Lock,
    ExternalLink,
    FolderArchive,
    ArrowLeft,
    ArrowRight,
    Search,
    Monitor,
    Calendar,
    Filter,
} from 'lucide-react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { payForItem } from '../services/paymentService';
import { resourcePackageService } from '../services/resourcePackageService';
import type { ResourcePackage } from '../types/resource.types';

interface ResourceItem {
    id: string;
    title: string;
    description?: string;
    type: 'pdf' | 'video' | 'link' | 'interactive';
    category?: string;
    url?: string;
    isFree: boolean;
    price?: number;
    packageId?: string;
    year?: string;
    subject?: string;
    shift?: string;
    source: 'resource' | 'pyq';
}

const FORMAT_FILTERS = [
    { id: 'all', label: 'All Formats' },
    { id: 'pdf', label: 'PDF Papers' },
    { id: 'interactive', label: 'Interactive Tests (CBT)' },
    { id: 'video', label: 'Videos' },
] as const;

const FreeResourcesPage = () => {
    const [packages, setPackages] = useState<ResourcePackage[]>([]);
    const [resources, setResources] = useState<ResourceItem[]>([]);
    const [pyqItems, setPyqItems] = useState<ResourceItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessingId, setIsProcessingId] = useState<string | null>(null);

    const [searchParams, setSearchParams] = useSearchParams();
    const selectedPackageId = searchParams.get('package');
    const categoryParam = searchParams.get('category');

    const [searchQuery, setSearchQuery] = useState('');
    const [yearFilter, setYearFilter] = useState('all');
    const [formatFilter, setFormatFilter] = useState<string>('all');
    const [subjectFilter, setSubjectFilter] = useState('all');

    const { currentUser } = useAuth() || {};
    const navigate = useNavigate();

    useEffect(() => {
        const unsubPackages = resourcePackageService.subscribe(
            (data) => setPackages(data),
            () => setPackages([])
        );

        const qRes = query(collection(db, 'resources'), orderBy('createdAt', 'desc'));
        const unsubRes = onSnapshot(qRes, (snapshot) => {
            const fetched = snapshot.docs
                .map((d) => {
                    const data = d.data() as Record<string, any>;
                    const rawType = String(data.type || 'pdf').toLowerCase();
                    const type: ResourceItem['type'] =
                        rawType.includes('test') || rawType.includes('interactive') || rawType.includes('cbt')
                            ? 'interactive'
                            : rawType === 'video'
                            ? 'video'
                            : rawType === 'link'
                            ? 'link'
                            : 'pdf';
                    return {
                        id: d.id,
                        title: data.title || 'Untitled Resource',
                        description: data.description || '',
                        type,
                        category: data.category || data.examCategory || '',
                        url: data.url || data.fileUrl || '',
                        isFree: data.isFree !== false,
                        price: data.price || 0,
                        packageId: data.packageId || undefined,
                        year: data.year ? String(data.year) : undefined,
                        subject: data.subject || undefined,
                        shift: data.shift || undefined,
                        source: 'resource' as const,
                        isApproved: data.isApproved === true || data.status === 'approved',
                    };
                })
                .filter((res) => res.isApproved);
            setResources(fetched);
            setIsLoading(false);
        });

        const unsubPyqs = onSnapshot(collection(db, 'pyqs'), (snapshot) => {
            const fetched = snapshot.docs.map((d) => {
                const data = d.data() as Record<string, any>;
                const rawType = String(data.type || 'pdf').toLowerCase();
                const isCbt =
                    rawType.includes('test') ||
                    rawType.includes('interactive') ||
                    rawType.includes('cbt') ||
                    Boolean(data.linkedTestId);
                return {
                    id: d.id,
                    title: data.title || 'PYQ Paper',
                    description: data.description || '',
                    type: (isCbt ? 'interactive' : 'pdf') as ResourceItem['type'],
                    category: data.category || data.examCategory || '',
                    url: data.fileUrl || data.url || '',
                    isFree: data.isFree !== false && !(data.price && data.price > 0),
                    price: data.price || 0,
                    packageId: data.packageId || undefined,
                    year: data.year ? String(data.year) : undefined,
                    subject: data.subject || undefined,
                    shift: data.shift || undefined,
                    source: 'pyq' as const,
                };
            });
            setPyqItems(fetched);
            setIsLoading(false);
        }, (err) => {
            console.error('Error loading PYQs:', err);
            setIsLoading(false);
        });

        return () => {
            unsubPackages();
            unsubRes();
            unsubPyqs();
        };
    }, []);

    // Reset sub-filters when switching package
    useEffect(() => {
        setSearchQuery('');
        setYearFilter('all');
        setFormatFilter('all');
        setSubjectFilter('all');
    }, [selectedPackageId, categoryParam]);

    const allItems = useMemo(() => [...pyqItems, ...resources], [pyqItems, resources]);

    const selectedPackage = useMemo(
        () => packages.find((p) => p.id === selectedPackageId) || null,
        [packages, selectedPackageId]
    );

    const visiblePackages = useMemo(() => {
        if (!categoryParam) return packages;
        return packages.filter((p) =>
            `${p.title || ''} ${p.examCategory || ''}`
                .toLowerCase()
                .includes(categoryParam.toLowerCase())
        );
    }, [packages, categoryParam]);

    const packageItems = useMemo(() => {
        if (selectedPackage) {
            return allItems.filter((item) => item.packageId === selectedPackage.id);
        }
        if (categoryParam) {
            return allItems.filter((item) =>
                `${item.category || ''} ${item.title || ''}`
                    .toLowerCase()
                    .includes(categoryParam.toLowerCase())
            );
        }
        return allItems.filter((item) => !item.packageId || item.isFree);
    }, [allItems, selectedPackage, categoryParam]);

    const availableYears = useMemo(() => {
        const set = new Set<string>();
        packageItems.forEach((i) => {
            if (i.year) set.add(i.year);
        });
        return Array.from(set).sort((a, b) => Number(b) - Number(a));
    }, [packageItems]);

    const availableSubjects = useMemo(() => {
        const set = new Set<string>();
        packageItems.forEach((i) => {
            if (i.subject) set.add(i.subject);
        });
        return Array.from(set).sort();
    }, [packageItems]);

    const filteredItems = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return packageItems.filter((item) => {
            if (yearFilter !== 'all' && item.year !== yearFilter) return false;
            if (formatFilter !== 'all' && item.type !== formatFilter) return false;
            if (subjectFilter !== 'all' && item.subject !== subjectFilter) return false;
            if (q && !`${item.title} ${item.description || ''} ${item.shift || ''} ${item.subject || ''}`.toLowerCase().includes(q)) {
                return false;
            }
            return true;
        });
    }, [packageItems, searchQuery, yearFilter, formatFilter, subjectFilter]);

    const handleAction = async (resource: ResourceItem) => {
        if (resource.source === 'pyq') {
            navigate(`/pyqs/${resource.id}`, { state: { pyq: resource } });
            return;
        }
        if (resource.isFree) {
            if (resource.url) window.open(resource.url, '_blank', 'noopener,noreferrer');
            return;
        }

        if (!currentUser) {
            navigate('/login');
            return;
        }

        setIsProcessingId(resource.id);
        try {
            const paid = await payForItem({
                itemType: 'resource',
                itemId: resource.id,
                description: `Unlock ${resource.title}`,
                prefill: { name: currentUser.displayName, email: currentUser.email },
            });
            if (paid) {
                alert('Success! This resource is now available in your dashboard.');
                navigate('/dashboard/resources');
            }
        } catch (error) {
            console.error('Payment flow failed:', error);
            alert(error instanceof Error ? error.message : 'Failed to initiate payment. Please try again.');
        } finally {
            setIsProcessingId(null);
        }
    };

    const getIcon = (type: ResourceItem['type']) => {
        switch (type) {
            case 'interactive':
                return <Monitor size={22} className="text-sky-400" />;
            case 'video':
                return <PlayCircle size={22} className="text-purple-400" />;
            case 'pdf':
                return <FileText size={22} className="text-rose-400" />;
            default:
                return <ExternalLink size={22} className="text-emerald-400" />;
        }
    };

    const countInPackage = (pkgId: string) =>
        allItems.filter((item) => item.packageId === pkgId).length;

    return (
        <PageLayout>
            <div className="bg-[#070D1E] py-6 sm:py-10 min-h-screen text-slate-100 overflow-x-clip">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Selected Package Back Button & Header */}
                    {(selectedPackage || categoryParam) && (
                        <button
                            type="button"
                            onClick={() => setSearchParams({})}
                            className="mb-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-slate-200 cursor-pointer transition-colors"
                        >
                            <ArrowLeft size={14} />
                            All PYQ &amp; Resource Packages
                        </button>
                    )}

                    <div className="text-center mb-8">
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-sky-300 border border-sky-400/40 bg-sky-500/10 mb-3">
                            <FolderArchive size={13} />
                            {selectedPackage ? 'Exam PYQ Package' : 'PYQ Packages & Study Material'}
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 tracking-tight">
                            {selectedPackage
                                ? selectedPackage.title
                                : categoryParam
                                ? `${categoryParam} PYQs & Resources`
                                : 'Resources & PYQ Packages'}
                        </h1>
                        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
                            {selectedPackage?.description ||
                                'Access organized exam-wise PYQ bundles with PDF papers, interactive CBT tests, and study notes — all in one place.'}
                        </p>
                    </div>

                    {isLoading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="animate-spin text-blue-500" size={40} />
                        </div>
                    ) : (
                        <>
                            {/* Exam-wise Packages Grid (shown when no single package is opened) */}
                            {!selectedPackage && visiblePackages.length > 0 && (
                                <div className="mb-10">
                                    <div className="flex items-center gap-2.5 mb-4">
                                        <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#ff9824] to-[#ff5e00]" />
                                        <h2 className="text-lg font-extrabold text-white">
                                            Exam-wise PYQ Packages
                                        </h2>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                        {visiblePackages.map((pkg) => {
                                            const itemCount = countInPackage(pkg.id);
                                            const isFree = pkg.isFree !== false;
                                            return (
                                                <div
                                                    key={pkg.id}
                                                    onClick={() => setSearchParams({ package: pkg.id })}
                                                    role="button"
                                                    tabIndex={0}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' || e.key === ' ') {
                                                            setSearchParams({ package: pkg.id });
                                                        }
                                                    }}
                                                    className="group rounded-2xl border border-sky-400/30 bg-[#0B152B] hover:border-sky-400/70 p-5 shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between"
                                                >
                                                    <div>
                                                        <div className="flex items-start justify-between gap-2 mb-3">
                                                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-sky-500/15 border border-sky-400/35 text-sky-300">
                                                                {pkg.examCategory || 'PYQ Bundle'}
                                                            </span>
                                                            <span
                                                                className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase"
                                                                style={{
                                                                    backgroundColor: isFree ? 'rgba(16, 185, 129, 0.18)' : 'rgba(245, 158, 11, 0.2)',
                                                                    color: isFree ? '#6ee7b7' : '#fcd34d',
                                                                }}
                                                            >
                                                                {isFree ? 'Free' : `₹${pkg.price || 0}`}
                                                            </span>
                                                        </div>
                                                        <h3 className="text-lg font-black text-white group-hover:text-sky-300 transition-colors">
                                                            {pkg.title}
                                                        </h3>
                                                        {pkg.description && (
                                                            <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">
                                                                {pkg.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold">
                                                        <span className="text-slate-300">
                                                            {itemCount} {itemCount === 1 ? 'Paper / Item' : 'Papers & Items'}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 text-orange-400 group-hover:translate-x-0.5 transition-transform">
                                                            Open Package <ArrowRight size={14} />
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Filter Bar (Search, Year, Subject, Format) */}
                            <div className="mb-6 rounded-2xl border border-sky-400/20 bg-[#0B152B] p-4 space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.75fr_0.75fr] gap-3">
                                    <div className="relative">
                                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search papers by title, shift, or subject..."
                                            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#070D1E] border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                                        />
                                    </div>

                                    <div className="relative flex items-center">
                                        <Calendar size={14} className="absolute left-3 text-slate-400 pointer-events-none" />
                                        <select
                                            value={yearFilter}
                                            onChange={(e) => setYearFilter(e.target.value)}
                                            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#070D1E] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-400"
                                        >
                                            <option value="all">All Years</option>
                                            {availableYears.map((y) => (
                                                <option key={y} value={y}>
                                                    {y}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="relative flex items-center">
                                        <Filter size={14} className="absolute left-3 text-slate-400 pointer-events-none" />
                                        <select
                                            value={subjectFilter}
                                            onChange={(e) => setSubjectFilter(e.target.value)}
                                            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#070D1E] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-400"
                                        >
                                            <option value="all">All Subjects</option>
                                            {availableSubjects.map((s) => (
                                                <option key={s} value={s}>
                                                    {s}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    {FORMAT_FILTERS.map((fmt) => {
                                        const active = formatFilter === fmt.id;
                                        return (
                                            <button
                                                key={fmt.id}
                                                type="button"
                                                onClick={() => setFormatFilter(fmt.id)}
                                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                                                    active
                                                        ? 'bg-blue-600 border-blue-400 text-white shadow-sm'
                                                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                                                }`}
                                            >
                                                {fmt.label}
                                            </button>
                                        );
                                    })}
                                    <span className="ml-auto text-xs text-slate-400 font-semibold">
                                        {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
                                    </span>
                                </div>
                            </div>

                            {/* Items Grid */}
                            {filteredItems.length === 0 ? (
                                <div className="text-center py-14 bg-[#0B152B] rounded-2xl border border-[#17254E]">
                                    <p className="text-slate-300 font-bold text-base">
                                        No papers match your current filters.
                                    </p>
                                    <p className="text-slate-500 text-xs mt-1">
                                        Try clearing the search, year, or format filter.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {filteredItems.map((resource) => (
                                        <div
                                            key={`${resource.source}-${resource.id}`}
                                            className="bg-[#0B152B] rounded-2xl shadow-lg border border-[#17254E] p-5 flex flex-col justify-between hover:border-sky-400/50 transition-all"
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-2 mb-3">
                                                    <div className="p-2.5 bg-[#070D1E] rounded-xl border border-white/10">
                                                        {getIcon(resource.type)}
                                                    </div>
                                                    <div className="flex flex-wrap justify-end gap-1.5">
                                                        {resource.year && (
                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-300 border border-sky-400/30">
                                                                {resource.year}
                                                            </span>
                                                        )}
                                                        {resource.isFree ? (
                                                            <span
                                                                className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase"
                                                                style={{
                                                                    backgroundColor: 'rgba(16, 185, 129, 0.18)',
                                                                    color: '#6ee7b7',
                                                                }}
                                                            >
                                                                Free
                                                            </span>
                                                        ) : (
                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300">
                                                                ₹{resource.price}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <h3 className="text-base font-bold text-white leading-snug line-clamp-2">
                                                    {resource.title}
                                                </h3>
                                                <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10.5px] text-slate-400 font-semibold">
                                                    {resource.subject && <span>{resource.subject}</span>}
                                                    {resource.shift && <span>• {resource.shift}</span>}
                                                    <span className="uppercase text-sky-300">
                                                        • {resource.type === 'interactive' ? 'CBT Test' : resource.type}
                                                    </span>
                                                </div>
                                                {resource.description && (
                                                    <p className="text-xs text-slate-400 mt-2 line-clamp-2">
                                                        {resource.description}
                                                    </p>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleAction(resource)}
                                                disabled={isProcessingId === resource.id}
                                                className={`mt-4 w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                                                    resource.type === 'interactive'
                                                        ? 'bg-gradient-to-r from-[#ff9824] to-[#ea580c] text-slate-950 hover:brightness-110'
                                                        : resource.isFree
                                                        ? 'bg-blue-600 hover:bg-blue-500 text-white'
                                                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                                                }`}
                                            >
                                                {isProcessingId === resource.id ? (
                                                    <Loader2 size={15} className="animate-spin" />
                                                ) : resource.type === 'interactive' ? (
                                                    <>
                                                        <Monitor size={15} />
                                                        Attempt CBT Test
                                                    </>
                                                ) : resource.isFree ? (
                                                    <>
                                                        <Download size={15} />
                                                        View / Download
                                                    </>
                                                ) : (
                                                    <>
                                                        <Lock size={15} />
                                                        Unlock for ₹{resource.price}
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </PageLayout>
    );
};

export default FreeResourcesPage;
