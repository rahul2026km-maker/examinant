import { useEffect, useState } from 'react';
import { BookOpen, Boxes, FileText, FolderOpen, MessageCircle, Search, Lock, Loader2, ArrowRight } from 'lucide-react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { batchContentService } from '../../services/batchContentService';
import { resourcePackageService } from '../../services/resourcePackageService';
import { payForItem } from '../../services/paymentService';
import type { ResourcePackage, StudyResource } from '../../types/resource.types';
import logo from '../../assets/logo.png';

const actions = [
    { label: 'Community Chat', description: 'Ask questions with your peers', path: '/dashboard/community?view=chat', icon: MessageCircle, color: 'text-cyan-300' },
    { label: 'My Resources', description: 'Open your purchased materials', path: '/dashboard/my-resources', icon: FolderOpen, color: 'text-emerald-300' },
    { label: 'Included with Batch', description: 'Materials unlocked by your batch', path: '/dashboard/my-resources?section=included', icon: Boxes, color: 'text-violet-300' },
    { label: 'PYQ', description: 'Previous year questions and practice', path: '/dashboard/pyqs', icon: FileText, color: 'text-amber-300' },
    { label: 'Explore Resources', description: 'Browse all available packages', path: '#packages', icon: BookOpen, color: 'text-blue-300' }
];

export default function StudentResourceCenterPage() {
    const navigate = useNavigate();
    const currentUser = useAuth()?.currentUser;
    const [packages, setPackages] = useState<ResourcePackage[]>([]);
    const [resources, setResources] = useState<StudyResource[]>([]);
    const [pyqs, setPyqs] = useState<{ id: string; title: string; category?: string; year?: string; type?: 'pdf' | 'test'; fileUrl?: string; testId?: string }[]>([]);
    const [purchasedIds, setPurchasedIds] = useState<Set<string>>(new Set());
    const [batchPackageIds, setBatchPackageIds] = useState<Set<string>>(new Set());
    const [search, setSearch] = useState('');
    const [openPackageId, setOpenPackageId] = useState<string | null>(null);
    const [packageTab, setPackageTab] = useState<Record<string, 'resources' | 'pyqs'>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [buyingId, setBuyingId] = useState<string | null>(null);

    useEffect(() => {
        const unsubPackages = resourcePackageService.subscribe(setPackages, () => setIsLoading(false));
        const unsubResources = onSnapshot(query(collection(db, 'resources')), snapshot => {
            setResources(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as StudyResource));
            setIsLoading(false);
        }, error => {
            console.error('Could not load resource package contents:', error);
            setIsLoading(false);
        });
        const unsubPyqs = onSnapshot(collection(db, 'pyqs'), snapshot => {
            setPyqs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as { id: string; title: string; category?: string; year?: string; type?: 'pdf' | 'test'; fileUrl?: string; testId?: string }));
        }, error => console.error('Could not load PYQs in packages:', error));
        if (!currentUser) return () => { unsubPackages(); unsubResources(); unsubPyqs(); };
        const unsubPurchases = onSnapshot(collection(db, 'users', currentUser.uid, 'purchases'), snapshot => {
            setPurchasedIds(new Set(snapshot.docs.map(doc => String(doc.data().itemId || doc.data().resourceId || ''))));
        });
        batchContentService.getIncludedContent(currentUser.uid)
            .then(content => setBatchPackageIds(content.resourcePackageIds))
            .catch(error => console.error('Could not load batch resources:', error));
        return () => { unsubPackages(); unsubResources(); unsubPyqs(); unsubPurchases(); };
    }, [currentUser]);

    const visiblePackages = packages.filter(pkg =>
        (pkg.status === 'published' || purchasedIds.has(pkg.id) || batchPackageIds.has(pkg.id)) &&
        pkg.title.toLowerCase().includes(search.toLowerCase())
    );

    const buyPackage = async (pkg: ResourcePackage) => {
        if (!currentUser) { navigate('/login'); return; }
        setBuyingId(pkg.id);
        try {
            await payForItem({ itemType: 'resource', itemId: pkg.id, description: `Unlock ${pkg.title}`, prefill: { name: currentUser.displayName, email: currentUser.email } });
        } catch (error) {
            alert(error instanceof Error ? error.message : 'Could not start checkout. Please try again.');
        } finally { setBuyingId(null); }
    };

    return (
        <main className="mx-auto max-w-7xl space-y-8 pb-12">
            <header className="flex flex-col gap-5 rounded-3xl border border-[#17274B] bg-[#0B152B] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div className="flex items-center gap-4">
                    <img src={logo} alt="Examinantt" className="h-14 w-14 rounded-2xl object-contain" />
                    <div><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-300">Examinantt Resource Center</p><h1 className="mt-1 text-3xl font-black text-white">Resource Center</h1><p className="mt-1 text-sm text-slate-400">Your batch materials, PYQs and resource packages in one place.</p></div>
                </div>
                <label className="relative block w-full sm:w-80"><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search resource packages" className="w-full rounded-xl border border-[#23458A] bg-[#070D1E] py-3 pl-11 pr-4 text-sm font-semibold text-white placeholder:text-slate-500" /></label>
            </header>

            <nav aria-label="Resource Center shortcuts" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {actions.map(action => {
                    const Icon = action.icon;
                    return <button key={action.label} onClick={() => action.path === '#packages' ? document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' }) : navigate(action.path)} className="rounded-2xl border border-[#17274B] bg-[#0B152B] p-4 text-left transition hover:border-blue-400/60 hover:bg-[#10224A]"><Icon size={20} className={action.color} /><span className="mt-3 block text-sm font-black text-white">{action.label}</span><span className="mt-1 block text-xs text-slate-400">{action.description}</span></button>;
                })}
            </nav>

            <section id="packages" className="space-y-4">
                <div><p className="text-xs font-black uppercase tracking-widest text-cyan-300">Curated learning material</p><h2 className="mt-1 text-2xl font-black text-white">Explore Resource Packages</h2></div>
                {isLoading ? <div className="flex justify-center rounded-2xl border border-[#17274B] bg-[#0B152B] py-16"><Loader2 className="animate-spin text-cyan-300" /></div> : visiblePackages.length === 0 ? <div className="rounded-2xl border border-[#17274B] bg-[#0B152B] p-8 text-center text-sm text-slate-400">No resource packages found.</div> : <div className="grid gap-4 lg:grid-cols-2">
                    {visiblePackages.map(pkg => {
                        const unlocked = pkg.isFree || purchasedIds.has(pkg.id) || batchPackageIds.has(pkg.id);
                        const files = resources.filter(resource => resource.packageId === pkg.id);
                        const includedPyqs = pyqs.filter(pyq => (pkg.pyqIds || []).includes(pyq.id));
                        const activePackageTab = packageTab[pkg.id] || 'resources';
                        const isOpen = openPackageId === pkg.id;
                        return <article key={pkg.id} className="overflow-hidden rounded-2xl border border-[#17274B] bg-[#0B152B]">
                            <div className="flex flex-wrap items-center gap-4 p-5">
                                {pkg.thumbnailUrl ? <img src={pkg.thumbnailUrl} alt="" className="h-16 w-24 rounded-xl object-cover" /> : <div className="flex h-16 w-24 items-center justify-center rounded-xl bg-[#070D1E]"><Boxes className="text-blue-300" /></div>}
                                <div className="min-w-40 flex-1"><h3 className="font-black text-white">{pkg.title}</h3><p className="mt-1 text-xs text-slate-400">{pkg.examCategory} · {files.length} items</p>{batchPackageIds.has(pkg.id) && <p className="mt-1 text-xs font-bold text-emerald-300">Included with your batch</p>}</div>
                                <button onClick={() => setOpenPackageId(isOpen ? null : pkg.id)} className="rounded-xl border border-[#23458A] bg-[#10224A] px-4 py-2.5 text-xs font-bold text-white">{isOpen ? 'Close' : 'View package'}</button>
                                {!unlocked && <button onClick={() => void buyPackage(pkg)} disabled={buyingId === pkg.id} className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-black text-slate-950 disabled:opacity-60">{buyingId === pkg.id ? <Loader2 size={14} className="animate-spin" /> : <Lock size={14} />} ₹{pkg.price}</button>}
                            </div>
                            {isOpen && <div className="space-y-3 border-t border-[#17274B] p-5">
                                {pkg.description && <p className="pb-1 text-sm text-slate-400">{pkg.description}</p>}
                                <div role="tablist" aria-label={`${pkg.title} contents`} className="inline-flex gap-1 rounded-xl bg-[#070D1E] p-1">
                                    <button role="tab" aria-selected={activePackageTab === 'resources'} onClick={() => setPackageTab(prev => ({ ...prev, [pkg.id]: 'resources' }))} className={`rounded-lg px-3 py-2 text-xs font-bold ${activePackageTab === 'resources' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>Resources ({files.length})</button>
                                    <button role="tab" aria-selected={activePackageTab === 'pyqs'} onClick={() => setPackageTab(prev => ({ ...prev, [pkg.id]: 'pyqs' }))} className={`rounded-lg px-3 py-2 text-xs font-bold ${activePackageTab === 'pyqs' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>PYQs ({includedPyqs.length})</button>
                                </div>
                                {activePackageTab === 'resources' ? <div className="space-y-2">{files.length === 0 && <p className="text-sm text-slate-400">No resources have been added yet.</p>}{files.map(file => <div key={file.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#17274B] bg-[#070D1E] p-3"><div className="min-w-0"><p className="truncate text-sm font-bold text-white">{file.title}</p><p className="text-xs text-slate-400">{file.subject || file.category} · {file.type.toUpperCase()}</p></div>{unlocked ? <a href={file.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-sm font-bold text-cyan-300">Open <ArrowRight className="inline" size={14} /></a> : <Lock size={15} className="text-slate-500" />}</div>)}</div> : <div className="space-y-2">{includedPyqs.length === 0 && <p className="text-sm text-slate-400">No PYQs have been added to this package yet.</p>}{includedPyqs.map(pyq => <div key={pyq.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#17274B] bg-[#070D1E] p-3"><div className="min-w-0"><p className="truncate text-sm font-bold text-white">{pyq.title}</p><p className="text-xs text-slate-400">{pyq.category || pkg.examCategory} · {pyq.year || 'PYQ'} · {pyq.type === 'test' ? 'Interactive test' : 'PDF'}</p></div>{unlocked ? <a href={pyq.type === 'test' ? `/pyqs/${pyq.id}` : pyq.fileUrl || '#'} target={pyq.type === 'test' ? undefined : '_blank'} rel={pyq.type === 'test' ? undefined : 'noopener noreferrer'} className="shrink-0 text-sm font-bold text-cyan-300">{pyq.type === 'test' ? 'Open test' : 'Open PDF'} <ArrowRight className="inline" size={14} /></a> : <Lock size={15} className="text-slate-500" />}</div>)}</div>}
                            </div>}
                        </article>;
                    })}
                </div>}
            </section>
        </main>
    );
}
