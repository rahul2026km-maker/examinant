export type ResourceFormat = 'pdf' | 'video' | 'link';
export type ResourceCategory = 'notes' | 'dpp' | 'lecture_ppt';

export const RESOURCE_CATEGORY_LABELS: Record<ResourceCategory, string> = {
    notes: 'Notes',
    dpp: 'DPP (Daily Practice Problems)',
    lecture_ppt: 'Lecture PPT'
};

export interface StudyResource {
    id: string;
    title: string;
    description: string;
    /** Subject name. Older resources may hold an exam name here. */
    category: string;
    subject?: string;
    resourceCategory?: ResourceCategory;
    /** YYYY-MM-DD */
    resourceDate?: string;
    type: ResourceFormat;
    url: string;
    isFree: boolean;
    price?: number;
    isApproved?: boolean;
    status?: 'approved' | 'pending';
    /** Set when the resource belongs to a package; access then follows the package. */
    packageId?: string;
    packageTitle?: string;
    createdAt?: any;
}

export interface ResourcePackage {
    id: string;
    title: string;
    description: string;
    examCategory: string;
    thumbnailUrl?: string;
    isFree: boolean;
    price: number;
    status: 'draft' | 'published';
    /** PYQ document IDs included with this package. */
    pyqIds?: string[];
    createdAt?: any;
    updatedAt?: any;
}

export type ResourcePackageInput = Omit<ResourcePackage, 'id' | 'createdAt' | 'updatedAt'>;
