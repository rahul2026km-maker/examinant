import { useState, useEffect } from 'react';
import PageLayout from '../components/landing/PageLayout';
import TestSeriesCard from '../components/landing/TestSeriesCard';
import { getAllTestSeries, sortTestSeriesWithDemoFirst } from '../services/testSeriesService';
import { examService, EXAM_SUBCATEGORIES } from '../services/examService';
import { Loader2, Clock } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { TestSeries } from '../types/test.types';

const TestSeriesPage = () => {
    const [series, setSeries] = useState<TestSeries[]>([]);
    const [testCategories, setTestCategories] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const categoryParam = searchParams.get('category');
    const subcategoryParam = searchParams.get('subcategory');

    useEffect(() => {
        const fetchSeries = async () => {
            try {
                const data = await getAllTestSeries({ status: 'published' });
                setSeries(data);
            } catch (error) {
                console.error("Failed to fetch test series:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSeries();

        const unsubscribeExams = examService.subscribe((records) => {
            const subcategories = Object.values(EXAM_SUBCATEGORIES)
                .flat()
                .map(sub => sub.toLowerCase());
            const filtered = records
                .map(r => r.name)
                .filter(name => !subcategories.includes(name.toLowerCase()));
            setTestCategories(filtered);
        });

        return () => unsubscribeExams();
    }, []);

    const activeSubcategories = categoryParam ? EXAM_SUBCATEGORIES[categoryParam] : undefined;

    const handleSelectCategory = (cat: string | null) => {
        if (!cat) {
            setSearchParams({});
        } else {
            setSearchParams({ category: cat });
        }
    };

    const handleSelectSubcategory = (cat: string, sub: string | null) => {
        if (!sub) {
            setSearchParams({ category: cat });
        } else {
            setSearchParams({ category: cat, subcategory: sub });
        }
    };

    const filteredSeries = sortTestSeriesWithDemoFirst(series.filter(item => {
        // Legacy fallback matching:
        if (categoryParam?.toLowerCase() === 'engineering entrance') {
            if (item.examCategory?.toLowerCase() === 'jee') {
                return !subcategoryParam || subcategoryParam.toLowerCase() === 'jee';
            }
        }
        if (categoryParam?.toLowerCase() === 'medical entrance') {
            if (item.examCategory?.toLowerCase() === 'neet') {
                return !subcategoryParam || subcategoryParam.toLowerCase() === 'neet';
            }
        }

        const matchesCategory = !categoryParam || item.examCategory?.toLowerCase() === categoryParam.toLowerCase();
        const matchesSubcategory = !subcategoryParam || item.examSubCategory?.toLowerCase() === subcategoryParam.toLowerCase();
        return matchesCategory && matchesSubcategory;
    }));

    return (
        <PageLayout>
            <div className="bg-[#070D1E] text-white pt-4 sm:pt-6 pb-12 min-h-screen">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-5 sm:mb-6">
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white mb-2 tracking-tight">
                            {categoryParam ? `${categoryParam} Test Series` : 'All Test Series'}
                        </h1>
                        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
                            Comprehensive test series designed by experts to help you ace your exams.
                        </p>
                    </div>

                    {/* Exam Category Filter Row */}
                    <div className="mb-6 sm:mb-8 rounded-2xl bg-[#0B152B] border border-sky-400/25 px-3 py-2.5 sm:px-4 sm:py-3 shadow-lg">
                        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                            <button
                                type="button"
                                onClick={() => handleSelectCategory(null)}
                                className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                                    !categoryParam
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                                        : 'bg-white/5 border border-white/10 text-slate-200 hover:text-white hover:bg-white/10 hover:border-sky-400/40'
                                }`}
                            >
                                All Tests
                            </button>
                            {testCategories.map((cat) => {
                                const isSelected = categoryParam?.toLowerCase() === cat.toLowerCase();
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => handleSelectCategory(cat)}
                                        className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold capitalize border transition-all cursor-pointer whitespace-nowrap ${
                                            isSelected
                                                ? 'bg-gradient-to-b from-[#ff9b28] to-[#e46200] border-orange-300/50 text-white shadow-md shadow-orange-500/30'
                                                : 'bg-white/5 border-white/10 text-slate-200 hover:text-white hover:bg-white/10 hover:border-sky-400/40'
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                );
                            })}
                        </div>

                        {activeSubcategories && activeSubcategories.length > 0 && categoryParam && (
                            <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-center gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 mr-1">
                                    {categoryParam}:
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleSelectSubcategory(categoryParam, null)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                                        !subcategoryParam
                                            ? 'bg-sky-500/30 border-sky-400/60 text-white'
                                            : 'bg-sky-500/10 border-sky-400/25 text-sky-200 hover:bg-sky-500/20 hover:text-white'
                                    }`}
                                >
                                    All
                                </button>
                                {activeSubcategories.map((sub) => {
                                    const isSubSelected = subcategoryParam?.toLowerCase() === sub.toLowerCase();
                                    return (
                                        <button
                                            key={sub}
                                            type="button"
                                            onClick={() => handleSelectSubcategory(categoryParam, sub)}
                                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                                                isSubSelected
                                                    ? 'bg-sky-500/30 border-sky-400/60 text-white'
                                                    : 'bg-sky-500/10 border-sky-400/25 text-sky-200 hover:bg-sky-500/20 hover:text-white'
                                            }`}
                                        >
                                            {sub}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {isLoading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="animate-spin text-blue-500" size={40} />
                        </div>
                    ) : filteredSeries.length === 0 ? (
                        <div className="text-center py-20">
                            <div className="inline-block p-8 bg-[#0B152B] rounded-3xl shadow-xl border border-[#17254E] mb-4 transition-all hover:shadow-2xl">
                                <div className="w-18 h-18 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 rotate-3 hover:rotate-6 transition-transform">
                                    <Clock className="text-blue-400 w-9 h-9" />
                                </div>
                                <h3 className="text-2xl font-black text-white mb-3 tracking-tight">Coming Soon</h3>
                                <p className="text-slate-400 font-medium max-w-sm mx-auto text-sm leading-relaxed">
                                    Our expert faculty is currently crafting premium test series for this category. Stay tuned for updates!
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredSeries.map((item) => (
                                <TestSeriesCard
                                    key={item.id}
                                    id={item.id}
                                    title={item.name}
                                    isNew={item.status === 'published'}
                                    originalPrice={(item.pricing?.amount || 0) * 4} // Calculated original price (75% savings)
                                    price={item.pricing?.amount || 0}
                                    features={[
                                        `${item.stats?.totalTests || 0} Full Length Tests`,
                                        "Detailed Performance Analysis",
                                        "Personalized Score Tracking",
                                        "All India Rank Support"
                                    ]}
                                    onExplore={() => navigate(`/test-series/${item.id}`)}
                                    thumbnailUrl={item.thumbnailUrl}
                                    testCount={item.stats?.totalTests || 0}
                                    isDark={true}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </PageLayout>
    );
};

export default TestSeriesPage;
