import { useEffect, useState } from 'react';
import { ExternalLink, FolderArchive, Loader2 } from 'lucide-react';
import { resourcePackageService } from '../../../services/resourcePackageService';
import type { ResourcePackage } from '../../../types/resource.types';

interface Props {
    examCategory: string;
    includedIds: string[];
    /** Saves the new list. Must throw when saving fails. */
    onChange: (ids: string[]) => Promise<void>;
}

const BatchResourcesStep = ({ examCategory, includedIds, onChange }: Props) => {
    const [packages, setPackages] = useState<ResourcePackage[] | null>(null);
    const [loadFailed, setLoadFailed] = useState(false);
    const [busy, setBusy] = useState(false);

    // Live, so a package created in the other tab shows up here
    useEffect(() => resourcePackageService.subscribe(setPackages, () => setLoadFailed(true)), []);

    const handleToggle = async (id: string) => {
        setBusy(true);
        try {
            await onChange(includedIds.includes(id) ? includedIds.filter(i => i !== id) : [...includedIds, id]);
        } catch {
            alert('Failed to update the resources of this batch. Please try again.');
        } finally {
            setBusy(false);
        }
    };

    const visible = [...(packages || [])].sort((a, b) =>
        Number(includedIds.includes(b.id)) - Number(includedIds.includes(a.id)) ||
        Number(b.examCategory === examCategory) - Number(a.examCategory === examCategory));

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black text-slate-900">Resources</h2>
                    <p className="text-slate-500 text-sm font-medium mt-1">Students of this batch get every file in the selected packages.</p>
                </div>
                <a
                    href="/admin-dashboard/resource-packages"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-xl text-xs font-bold hover:bg-blue-100 shrink-0"
                >
                    Create or Manage Packages <ExternalLink size={14} />
                </a>
            </div>

            <div className="space-y-3">
                {loadFailed ? (
                    <div className="text-center py-10 text-rose-700 font-medium text-sm">Could not load resource packages. Check that your account has access to them, then refresh the page.</div>
                ) : packages === null ? (
                    <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-blue-600" size={28} /></div>
                ) : visible.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 font-medium text-sm">No resource packages yet. Create one, and it will appear here.</div>
                ) : visible.map(pkg => (
                    <label key={pkg.id} className="flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-2xl cursor-pointer hover:border-blue-300">
                        <input
                            type="checkbox"
                            checked={includedIds.includes(pkg.id)}
                            disabled={busy}
                            onChange={() => handleToggle(pkg.id)}
                            className="w-5 h-5 shrink-0"
                        />
                        <FolderArchive size={20} className="text-blue-600 shrink-0" />
                        <span className="min-w-0">
                            <span className="block font-bold text-slate-900 text-sm">{pkg.title}</span>
                            <span className="block text-xs text-slate-500 font-medium">
                                {pkg.examCategory} • {pkg.isFree ? 'Free' : `₹${pkg.price} separately`}{pkg.status === 'draft' ? ' • Draft (not listed separately)' : ''}
                            </span>
                        </span>
                    </label>
                ))}
            </div>
        </div>
    );
};

export default BatchResourcesStep;
