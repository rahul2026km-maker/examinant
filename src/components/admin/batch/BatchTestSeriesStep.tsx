import { useEffect, useState } from 'react';
import { ExternalLink, ListChecks, Loader2, Plus } from 'lucide-react';
import { createTestSeries, getAllTestSeries } from '../../../services/testSeriesService';
import { useAuth } from '../../../contexts/AuthContext';
import type { TestSeries } from '../../../types/test.types';

interface Props {
    /** Missing until a new batch is first saved. */
    batchId?: string;
    /** Saves a new batch as a draft when needed, and returns its id. */
    ensureBatchId: () => Promise<string>;
    examCategory: string;
    includedIds: string[];
    /** Saves the new list. Must throw when saving fails. */
    onChange: (ids: string[]) => Promise<void>;
}

const BatchTestSeriesStep = ({ batchId, ensureBatchId, examCategory, includedIds, onChange }: Props) => {
    const auth = useAuth();
    const [seriesList, setSeriesList] = useState<TestSeries[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [search, setSearch] = useState('');
    const [busy, setBusy] = useState(false);
    const [newName, setNewName] = useState('');
    const [newDescription, setNewDescription] = useState('');

    const load = async () => {
        try {
            setSeriesList(await getAllTestSeries());
            setLoadFailed(false);
        } catch (error) {
            console.error('Error loading test series:', error);
            setLoadFailed(true);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const handleToggle = async (id: string) => {
        setBusy(true);
        try {
            await onChange(includedIds.includes(id) ? includedIds.filter(i => i !== id) : [...includedIds, id]);
        } catch {
            alert('Failed to update the test series of this batch. Please try again.');
        } finally {
            setBusy(false);
        }
    };

    const handleCreate = async () => {
        const userId = auth?.currentUser?.uid;
        if (!newName.trim() || !userId) return;
        setBusy(true);
        try {
            const id = await createTestSeries({
                name: newName.trim(),
                description: newDescription.trim(),
                examCategory,
                pricing: { type: 'paid', amount: 0 },
                // Draft keeps it out of every public list; batch students get it through the batch
                status: 'draft',
                batchOnlyId: await ensureBatchId()
            }, userId);
            await load();
            setNewName('');
            setNewDescription('');
            await onChange([...includedIds, id]);
        } catch (error) {
            console.error('Error creating batch test series:', error);
            alert('Failed to create the test series, or to add it to this batch. Check the list below before trying again.');
        } finally {
            setBusy(false);
        }
    };

    const term = search.trim().toLowerCase();
    const visible = seriesList
        .filter(s => !s.batchOnlyId || s.batchOnlyId === batchId)
        .filter(s => s.status !== 'archived' || includedIds.includes(s.id))
        .filter(s => !term || s.name?.toLowerCase().includes(term) || s.examCategory?.toLowerCase().includes(term))
        .sort((a, b) =>
            Number(includedIds.includes(b.id)) - Number(includedIds.includes(a.id)) ||
            Number(b.examCategory === examCategory) - Number(a.examCategory === examCategory));

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-black text-slate-900">Test Series</h2>
                <p className="text-slate-500 text-sm font-medium mt-1">Students of this batch get the selected test series at no extra cost.</p>
            </div>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                <h3 className="text-sm font-black text-slate-900">Create a new test series for this batch only</h3>
                <p className="text-xs text-slate-500 font-medium">It is not sold or listed separately. After creating it, add tests to it from Create Test.</p>
                <div className="flex flex-col sm:flex-row gap-3">
                    <input
                        type="text"
                        aria-label="New test series name"
                        placeholder="Name, e.g. CUET UG Batch Test Series"
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        className="flex-1 min-w-0 px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 text-sm"
                    />
                    <input
                        type="text"
                        aria-label="New test series description"
                        placeholder="Short description (optional)"
                        value={newDescription}
                        onChange={e => setNewDescription(e.target.value)}
                        className="flex-1 min-w-0 px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-medium text-slate-800 text-sm"
                    />
                    <button
                        type="button"
                        onClick={handleCreate}
                        disabled={busy || !newName.trim()}
                        className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs px-5 py-2.5 rounded-xl"
                    >
                        <Plus size={16} /> Create & Include
                    </button>
                </div>
                <a href="/admin-dashboard/create-test" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline">
                    Open Create Test <ExternalLink size={12} />
                </a>
            </div>

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className="text-sm font-black text-slate-900">Include existing test series ({includedIds.length} selected)</h3>
                    <input
                        type="search"
                        aria-label="Search test series"
                        placeholder="Search by name or exam..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full sm:w-64 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                </div>
                {isLoading ? (
                    <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={28} /></div>
                ) : loadFailed ? (
                    <div className="text-center py-10 text-rose-700 font-medium text-sm">
                        Could not load test series. <button type="button" onClick={load} className="font-bold underline">Try again</button>
                    </div>
                ) : visible.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 font-medium text-sm">No test series found.</div>
                ) : visible.map(series => (
                    <label key={series.id} className="flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-2xl cursor-pointer hover:border-blue-300">
                        <input
                            type="checkbox"
                            checked={includedIds.includes(series.id)}
                            disabled={busy}
                            onChange={() => handleToggle(series.id)}
                            className="w-5 h-5 shrink-0"
                        />
                        {series.thumbnailUrl
                            ? <img src={series.thumbnailUrl} alt="" className="w-14 h-10 rounded-lg object-cover shrink-0" />
                            : <ListChecks size={20} className="text-blue-600 shrink-0" />}
                        <span className="min-w-0">
                            <span className="block font-bold text-slate-900 text-sm">{series.name}</span>
                            <span className="block text-xs text-slate-500 font-medium">
                                {series.examCategory} • {series.stats?.totalTests || 0} tests • {series.batchOnlyId
                                    ? 'This batch only'
                                    : series.pricing?.type === 'paid' ? `₹${series.pricing.amount || 0} separately` : 'Free'}
                            </span>
                        </span>
                    </label>
                ))}
            </div>
        </div>
    );
};

export default BatchTestSeriesStep;
