import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    Users,
    FileText,
    Plus,
    BookOpen,
    HelpCircle,
    TrendingUp,
    Loader2,
    Award,
    Calendar,
    ArrowUpRight,
    Zap,
    Layout
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { dashboardService, type DailyEnrollments, type DashboardStats } from '../../services/dashboardService';
import { db } from '../../firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);
    const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
    // null means the enrollment data could not be loaded
    const [enrollments, setEnrollments] = useState<DailyEnrollments[] | null>(null);
    const [chartDays, setChartDays] = useState<7 | 30>(7);

    const [recentPurchases, setRecentPurchases] = useState<any[]>([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setIsLoading(true);
            try {
                const [stats, dailyEnrollments] = await Promise.all([
                    dashboardService.getDashboardStats(),
                    dashboardService.getDailyEnrollments(30).catch((error) => {
                        console.error("Failed to load daily enrollments", error);
                        return null;
                    })
                ]);
                setDashboardStats(stats);
                setEnrollments(dailyEnrollments);

                // Fetch recent purchases
                const purchasesRef = collection(db, 'purchases');
                const purchasesQuery = query(purchasesRef, orderBy('purchaseDate', 'desc'), limit(5));
                const purchasesSnapshot = await getDocs(purchasesQuery);
                const purchasesList = purchasesSnapshot.docs.map(doc => {
                    const docData = doc.data();
                    return {
                        id: doc.id,
                        ...docData,
                        purchaseDate: docData.purchaseDate?.toDate ? docData.purchaseDate.toDate() : new Date(docData.purchaseDate)
                    };
                });
                setRecentPurchases(purchasesList);
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    const stats = [
        {
            label: 'Total Students',
            value: dashboardStats?.totalStudents.toLocaleString() || '0',
            trend: 'Registered base',
            icon: Users,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            indicator: 'Growth'
        },
        {
            label: 'Active Series',
            value: dashboardStats?.activeTestSeries.toLocaleString() || '0',
            trend: 'Live catalog',
            icon: Layout,
            color: 'text-indigo-600',
            bg: 'bg-indigo-50',
            indicator: 'Catalog'
        },
        {
            label: 'Question Bank',
            value: dashboardStats?.totalQuestions.toLocaleString() || '0',
            trend: 'Verified items',
            icon: HelpCircle,
            color: 'text-emerald-700',
            bg: 'bg-emerald-50',
            indicator: 'Inventory'
        },
        {
            label: 'Total Chapters',
            value: dashboardStats?.totalChapters.toLocaleString() || '0',
            trend: 'Curriculum',
            icon: BookOpen,
            color: 'text-purple-600',
            bg: 'bg-purple-50',
            indicator: 'Structure'
        }
    ];

    const quickActions = [
        { label: 'Test Series', icon: Plus, path: '/admin-dashboard/test-series', description: 'Create new series' },
        { label: 'Mock Test', icon: FileText, path: '/admin-dashboard/create-test', description: 'Draft assessment' },
        { label: 'Q Bank', icon: Zap, path: '/admin-dashboard/question-bank', description: 'Update inventory' },
        { label: 'Subjects', icon: Award, path: '/admin-dashboard/subjects', description: 'Curate catalog' },
    ];

    const chartData = enrollments?.slice(-chartDays) ?? [];
    const chartTotal = chartData.reduce((sum, day) => sum + day.count, 0);
    const chartMax = Math.max(1, ...chartData.map(day => day.count));
    const chartGap = chartDays === 7 ? 'gap-4' : 'gap-0.5 sm:gap-1.5';

    if (isLoading) {
        return (
            <div className="h-96 flex justify-center items-center">
                <Loader2 className="animate-spin text-blue-600" size={40} />
            </div>
        );
    }

    return (
        <motion.div
            className="max-w-7xl mx-auto space-y-12"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            {/* Header */}
            <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div className="space-y-1">
                    <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                        Platform <span className="text-blue-600">Overview</span>
                    </h1>
                    <p className="text-slate-500 font-medium">Monitoring Examinantt's growth and metrics.</p>
                </div>
                <div className="flex items-center gap-3 px-5 py-3 bg-white rounded-2xl border border-slate-100 shadow-sm text-xs font-black uppercase tracking-widest text-slate-500">
                    <Calendar size={16} className="text-blue-600" />
                    {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <motion.div
                        key={index}
                        variants={itemVariants}
                        className="bg-white rounded-2xl p-4 border border-slate-100 relative overflow-hidden group hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-500"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} transition-all duration-300 group-hover:bg-slate-900 group-hover:text-white`}>
                                <stat.icon size={20} />
                            </div>
                            <div className="text-xs font-black uppercase tracking-wide text-slate-500 mt-1">
                                {stat.indicator}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 mb-1 tracking-tight">{stat.value}</h3>
                            <p className="text-xs font-bold text-slate-500 mb-2">{stat.label}</p>
                            <div className="flex items-center gap-1.5 mt-1 text-xs font-black uppercase tracking-wide text-blue-600">
                                <TrendingUp size={12} />
                                <span>{stat.trend}</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Analytics Chart */}
                <motion.div variants={itemVariants} className="lg:col-span-2 flex flex-col bg-white rounded-3xl p-5 md:p-8 border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center gap-4 mb-6">
                        <div className="space-y-1">
                            <h2 className="text-xl font-black text-slate-900 tracking-tight">Daily Enrollments</h2>
                            <p className="text-xs text-slate-500 font-medium">{enrollments ? `${chartTotal} ${chartTotal === 1 ? 'enrollment' : 'enrollments'} in the last ${chartDays} days.` : 'Purchases and free enrollments per day.'}</p>
                        </div>
                        <select
                            aria-label="Chart period"
                            value={chartDays}
                            onChange={(e) => setChartDays(e.target.value === '30' ? 30 : 7)}
                            className="bg-slate-50 border-none rounded-xl text-xs font-black uppercase tracking-wide text-slate-600 px-4 py-2 cursor-pointer outline-none hover:bg-slate-100 transition-all"
                        >
                            <option value={7}>Last 7 Days</option>
                            <option value={30}>Last 30 Days</option>
                        </select>
                    </div>

                    {chartTotal === 0 ? (
                        <div className="h-48 lg:h-auto lg:flex-1 lg:min-h-48 flex items-center justify-center text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500 text-sm font-medium">
                            {enrollments ? `No enrollments in the last ${chartDays} days.` : "Couldn't load enrollments. Refresh the page to try again."}
                        </div>
                    ) : (
                        <>
                            <div className={`h-48 lg:h-auto lg:flex-1 lg:min-h-48 w-full flex items-end px-2 ${chartGap}`}>
                                {chartData.map((day, i) => (
                                    <div key={day.date.getTime()} className="flex-1 min-w-0 flex flex-col justify-end group h-full relative">
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${(day.count / chartMax) * 100}%` }}
                                            transition={{ duration: 0.8, delay: i * 0.02, ease: [0.16, 1, 0.3, 1] }}
                                            className={`w-full min-h-1 ${day.count === 0 ? 'bg-slate-200' : 'bg-blue-500 group-hover:bg-blue-700'} ${chartDays === 7 ? 'rounded-2xl' : 'rounded-md'} transition-colors duration-300`}
                                        />
                                        {/* Tooltip */}
                                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs font-black py-1.5 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap z-10 shadow-xl">
                                            {day.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}: {day.count}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className={`flex mt-4 text-xs font-black text-slate-500 px-2 ${chartGap}`}>
                                {chartData.map((day, i) => (
                                    <span key={day.date.getTime()} className="flex-1 min-w-0 flex justify-center whitespace-nowrap">
                                        {chartDays === 7
                                            ? day.date.toLocaleDateString('en-IN', { weekday: 'short' })
                                            : (chartData.length - 1 - i) % 7 === 0 && day.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                    </span>
                                ))}
                            </div>
                        </>
                    )}
                </motion.div>

                {/* Quick Actions */}
                <motion.div variants={itemVariants} className="space-y-5">
                    <div className="space-y-1">
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Quick Actions</h2>
                        <p className="text-xs text-slate-500 font-medium">Efficiently manage platform data.</p>
                    </div>

                    <div className="grid gap-3">
                        {quickActions.map((action, i) => (
                            <button
                                key={i}
                                onClick={() => navigate(action.path)}
                                className="group w-full px-5 py-3.5 bg-white border border-slate-100 rounded-2xl flex items-center justify-between hover:border-blue-600 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 text-left"
                            >
                                <div className="flex items-center gap-5">
                                    <div className="w-11 h-11 rounded-xl bg-slate-50 text-slate-500 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 flex items-center justify-center">
                                        <action.icon size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-black text-slate-900 tracking-tight text-sm">{action.label}</h4>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mt-0.5">{action.description}</p>
                                    </div>
                                </div>
                                <ArrowUpRight size={18} className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                            </button>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* User Management */}
            <motion.div variants={itemVariants} className="p-6 md:px-10 bg-slate-900 rounded-3xl text-white relative overflow-hidden group cursor-pointer" onClick={() => navigate('/admin-dashboard/students')}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/40 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <h3 className="font-black text-lg tracking-tight">User Management</h3>
                        <p className="text-xs text-blue-100/60 font-medium leading-relaxed">
                            Review student performance and manage access permissions.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-blue-400 shrink-0">
                        View All Students <ArrowUpRight size={12} />
                    </div>
                </div>
            </motion.div>

            {/* Recent Purchases Section */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl md:rounded-[40px] p-5 md:p-10 border border-slate-100 shadow-sm">
                <div className="flex justify-between items-center mb-8">
                    <div className="space-y-1">
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Recent Enrollments & Payments</h2>
                        <p className="text-xs text-slate-500 font-medium">Latest test series purchases and active enrollments.</p>
                    </div>
                    <button
                        onClick={() => navigate('/admin-dashboard/payments')}
                        className="flex items-center gap-2 text-xs font-black text-blue-600 uppercase tracking-widest hover:text-blue-700 transition-colors"
                    >
                        View All Payments <ArrowUpRight size={14} />
                    </button>
                </div>

                {recentPurchases.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500 text-sm font-medium">
                        No transactions recorded yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left border-collapse text-sm">
                            <thead>
                                <tr className="text-slate-500 text-xs font-black uppercase tracking-widest border-b border-slate-100 pb-3">
                                    <th className="pb-3">Student</th>
                                    <th className="pb-3">Course / Test Series</th>
                                    <th className="pb-3">Price</th>
                                    <th className="pb-3">Status</th>
                                    <th className="pb-3 text-right">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {recentPurchases.map((purchase) => (
                                    <tr key={purchase.id} className="group hover:bg-slate-50/30 transition-colors">
                                        <td className="py-4">
                                            <div>
                                                <div className="font-bold text-slate-800">{purchase.studentName}</div>
                                                <div className="text-xs text-slate-500">{purchase.studentEmail}</div>
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <div className="font-semibold text-slate-700">{purchase.seriesTitle}</div>
                                            <div className="text-xs text-slate-500 font-bold uppercase tracking-wide">{purchase.category}</div>
                                        </td>
                                        <td className="py-4 font-extrabold text-slate-800">
                                            {purchase.price > 0 ? `₹${purchase.price}` : <span className="text-emerald-700">Free</span>}
                                        </td>
                                        <td className="py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                                                purchase.paymentStatus === 'completed'
                                                    ? 'bg-blue-50 text-blue-700'
                                                    : purchase.paymentStatus === 'free'
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'bg-yellow-50 text-yellow-700'
                                            }`}>
                                                {purchase.paymentStatus === 'completed' ? 'Paid' : purchase.paymentStatus}
                                            </span>
                                        </td>
                                        <td className="py-4 text-right text-xs text-slate-500 font-medium">
                                            {purchase.purchaseDate.toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
};

export default AdminDashboard;
