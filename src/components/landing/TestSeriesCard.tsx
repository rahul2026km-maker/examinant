import { CheckCircle, ArrowRight, Zap, Target, ScrollText, Award, Sparkles, BookOpen, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import logo from '../../assets/logo.png';

interface TestSeriesProps {
    id?: string;
    title: string;
    description?: string;
    isNew?: boolean;
    features?: string[];
    originalPrice: string | number;
    price: string | number;
    colorTheme?: 'blue' | 'green' | 'orange';
    onExplore?: () => void;
    actions?: ReactNode; // For Admin side
    examCategory?: string;
    examSubCategory?: string;
    testCount?: number;
    thumbnailUrl?: string;
    batchBadge?: string;
    isDark?: boolean;
}

const TestSeriesCard = ({
    id,
    title,
    description,
    isNew,
    features = [],
    originalPrice,
    price,
    onExplore,
    actions,
    examCategory,
    examSubCategory,
    testCount,
    thumbnailUrl,
    batchBadge,
    isDark = true
}: TestSeriesProps) => {

    const [tests, setTests] = useState<any[]>([]);
    const [loadingTests, setLoadingTests] = useState(false);
    const [showPopover, setShowPopover] = useState(false);
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        setImageError(false);
    }, [thumbnailUrl]);

    useEffect(() => {
        const fetchTests = async () => {
            if (!id || tests.length > 0) return;
            setLoadingTests(true);
            try {
                const q = query(
                    collection(db, 'tests'),
                    where('seriesId', '==', id)
                );
                const snapshot = await getDocs(q);
                const fetched = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setTests(fetched);
            } catch (error) {
                console.error("Error fetching tests for series", error);
            } finally {
                setLoadingTests(false);
            }
        };

        if (showPopover) {
            fetchTests();
        }
    }, [id, showPopover, tests.length]);

    const handleMouseEnter = () => {
        setShowPopover(true);
    };

    const handleMouseLeave = () => {
        setShowPopover(false);
    };

    const numPrice = typeof price === 'number' ? price : parseFloat(String(price).replace(/[^0-9.]/g, ''));
    const numOriginal = typeof originalPrice === 'number' ? originalPrice : parseFloat(String(originalPrice).replace(/[^0-9.]/g, ''));

    let discountPercentage = 0;
    let savingsAmount = 0;
    if (!isNaN(numOriginal) && !isNaN(numPrice) && numOriginal > numPrice && numPrice > 0) {
        savingsAmount = Math.round(numOriginal - numPrice);
        discountPercentage = Math.round((savingsAmount / numOriginal) * 100);
    }

    return (
        <motion.div
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={`group relative rounded-xl border flex flex-col h-full transition-all duration-300 overflow-hidden ${
                isDark 
                    ? 'bg-[#0B152B] border-[#17274B] hover:border-[#38BDF8]/40 shadow-lg shadow-black/20' 
                    : 'bg-white border-slate-200 hover:border-blue-500/40 shadow-sm'
            }`}
        >
            {/* Top Image Banner (Uploaded Thumbnail or EXAMINANTT Branded Default) */}
            <div className="w-full aspect-[16/9] overflow-hidden relative z-10 border-b border-[#17254E] bg-[#070D1E] shrink-0 flex items-center justify-center">
                {batchBadge && (
                    <span className="absolute top-3 left-3 z-20 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-950 shadow-lg">
                        {batchBadge}
                    </span>
                )}
                {thumbnailUrl && !imageError ? (
                    <img
                        src={thumbnailUrl}
                        alt={title}
                        onError={() => setImageError(true)}
                        className="w-full h-full object-contain object-center bg-[#070D1E] p-1"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0B152B] via-[#0E1E3F] to-[#060D1E] flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl pointer-events-none"></div>
                        <div className="flex items-center gap-2.5 mb-2 z-10">
                            <img src={logo} alt="Examinantt" className="w-9 h-9 rounded-xl object-contain bg-white/10 p-1 border border-white/15 shadow-lg" />
                            <span className="text-xl font-black tracking-wider text-white uppercase">EXAMINANTT</span>
                        </div>
                        <span className="text-[10px] font-extrabold text-blue-300 bg-blue-600/20 border border-blue-500/30 px-3 py-0.5 rounded-full uppercase tracking-widest z-10">
                            {examCategory ? `${examCategory} TEST SERIES` : 'OFFICIAL TEST SERIES'}
                        </span>
                    </div>
                )}
            </div>

            <div className="p-6 pb-2 flex-1 flex flex-col z-10">
                {/* Header Area */}
                <div className="flex justify-between items-start mb-4">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            <span className={`text-[10px] font-black tracking-widest uppercase ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>
                                {examCategory ? `${examCategory} Mastery` : 'Academic Mastery'}
                            </span>
                        </div>
                        {(title || '').toLowerCase().includes('demo') || price === 0 || price === '0' || String(price || '').toLowerCase() === 'free' ? (
                            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                                isDark 
                                    ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20' 
                                    : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                            }`}>
                                <Sparkles size={12} className={`animate-pulse ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                                <span className="text-[10px] font-black uppercase tracking-wider">Free Demo</span>
                            </div>
                        ) : isNew ? (
                            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                                isDark 
                                    ? 'bg-blue-500/10 text-blue-300 border-blue-500/20' 
                                    : 'bg-blue-50 text-blue-600 border-blue-100'
                            }`}>
                                <Sparkles size={12} className="animate-pulse" />
                                <span className="text-[10px] font-black uppercase tracking-wider">Early Access</span>
                            </div>
                        ) : null}
                    </div>
                    <div className={`p-2.5 rounded-xl transition-colors duration-300 ${
                        isDark 
                            ? 'bg-[#10224A] border border-[#1E3A75] text-[#38BDF8] group-hover:bg-blue-600 group-hover:text-white' 
                            : 'bg-slate-50 border border-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-600'
                    }`}>
                        <BookOpen size={18} />
                    </div>
                </div>

                {/* Title & Description */}
                <div className="mb-5">
                    <h3 className={`text-xl font-bold leading-snug mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {title}
                    </h3>
                    <p className={`text-xs leading-relaxed font-medium line-clamp-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {description || "Elevate your preparation with our premium test series designed by top educators."}
                    </p>
                </div>

                {/* Info Pills */}
                <div className="flex flex-wrap gap-2 mb-6">
                    <div className={`flex items-center gap-2 border rounded-xl px-3 py-1.5 ${
                        isDark 
                            ? 'border-[#17274B] bg-[#070D1E]' 
                            : 'border-slate-200/80 bg-slate-50/60'
                    }`}>
                        <ScrollText size={14} className={isDark ? 'text-[#38BDF8]' : 'text-blue-600'} />
                        <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{testCount || 0} Full Tests</span>
                    </div>
                    <div className={`flex items-center gap-2 border rounded-xl px-3 py-1.5 ${
                        isDark 
                            ? 'border-[#17274B] bg-[#070D1E]' 
                            : 'border-slate-200/80 bg-slate-50/60'
                    }`}>
                        <Target size={14} className={isDark ? 'text-[#38BDF8]' : 'text-blue-600'} />
                        <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Topic Wise</span>
                    </div>
                </div>

                {/* Feature List */}
                <ul className="space-y-3 mb-2 mt-auto">
                    {features.length > 0 ? features.slice(0, 3).map((feature, i) => (
                        <li key={i} className="flex items-center gap-2.5">
                            <div className={`shrink-0 w-5 h-5 rounded-md flex items-center justify-center border ${
                                isDark 
                                    ? 'bg-blue-500/10 text-[#38BDF8] border-blue-500/20' 
                                    : 'bg-blue-50 text-blue-600 border-blue-100'
                            }`}>
                                <CheckCircle size={13} strokeWidth={2.5} />
                            </div>
                            <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{feature}</span>
                        </li>
                    )) : (
                        <>
                            <li className="flex items-center gap-2.5">
                                <div className={`shrink-0 w-5 h-5 rounded-md flex items-center justify-center border ${
                                    isDark 
                                        ? 'bg-blue-500/10 text-[#38BDF8] border-blue-500/20' 
                                        : 'bg-blue-50 text-blue-600 border-blue-100'
                                }`}><CheckCircle size={13} strokeWidth={2.5} /></div>
                                <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>0 Full Length Tests</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <div className={`shrink-0 w-5 h-5 rounded-md flex items-center justify-center border ${
                                    isDark 
                                        ? 'bg-blue-500/10 text-[#38BDF8] border-blue-500/20' 
                                        : 'bg-blue-50 text-blue-600 border-blue-100'
                                }`}><CheckCircle size={13} strokeWidth={2.5} /></div>
                                <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Detailed Performance Analysis</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <div className={`shrink-0 w-5 h-5 rounded-md flex items-center justify-center border ${
                                    isDark 
                                        ? 'bg-blue-500/10 text-[#38BDF8] border-blue-500/20' 
                                        : 'bg-blue-50 text-blue-600 border-blue-100'
                                }`}><CheckCircle size={13} strokeWidth={2.5} /></div>
                                <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Personalized Score Tracking</span>
                            </li>
                        </>
                    )}
                </ul>
            </div>

            {/* Pricing & CTA */}
            <div className={`px-6 py-5 relative border-t z-10 mt-2 ${
                isDark 
                    ? 'bg-[#070D1E]/60 border-[#17274B]' 
                    : 'bg-slate-50/40 border-slate-100'
            }`}>
                <div className="absolute -right-4 -bottom-4 text-blue-500 opacity-10 pointer-events-none">
                    <Zap size={90} strokeWidth={1} fill="currentColor" />
                </div>

                <div className="flex items-center gap-1.5 mb-1.5 relative z-10">
                    <Award size={13} className="text-amber-400" strokeWidth={2.5} />
                    <span className="text-[10px] font-black text-slate-400 tracking-wider uppercase">Certified Content</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap mb-4 relative z-10">
                    <span className={`text-2xl font-black tracking-tight leading-none ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {price === 'Free' || price === '0' || !price ? 'Free' : `₹${price}`}
                    </span>
                    {price && price !== 'Free' && price !== '0' && (
                        <>
                            <span className="text-slate-500 line-through text-xs font-bold mt-0.5">₹{originalPrice}</span>
                            {savingsAmount > 0 && (
                                <div className={`ml-1 inline-flex items-center px-2 py-0.5 rounded-md border ${
                                    isDark 
                                        ? 'bg-emerald-500/10 border-emerald-500/20' 
                                        : 'bg-emerald-50 border-emerald-200'
                                }`}>
                                    <span className={`text-[10px] font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>You Save ₹{savingsAmount} ({discountPercentage}%)</span>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {actions ? (
                    <div className="flex gap-2 relative z-10">
                        {actions}
                    </div>
                ) : (
                    <div className="flex gap-2.5 relative z-10">
                        <button
                            onClick={onExplore}
                            className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs transition-colors flex items-center justify-center cursor-pointer border ${
                                isDark 
                                    ? 'bg-[#10224A] text-slate-200 border-[#1E3A75] hover:bg-[#17274B]' 
                                    : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                            }`}
                        >
                            Explore
                        </button>
                        <button
                            onClick={onExplore}
                            className="flex-1 py-2.5 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-500/20"
                        >
                            {price === 'Free' || price === '0' || !price ? 'Start Now' : 'Buy Now'}
                            <ArrowRight size={13} />
                        </button>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default TestSeriesCard;

