import { type ReactNode, useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    BookOpen,
    TrendingUp,
    Settings,
    LogOut,
    FileText,
    Users,
    Menu,
    Bell,
    BookMarked,
    FolderTree,
    Award,
    ListChecks,
    Mail,
    CreditCard,
    Home,
    Bookmark,
    Gift,
    Crown,
    Video,
    Radio,
    ChevronDown,
    FolderArchive,
    GraduationCap,
    Headphones,
    ShoppingBag
} from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { auth, db } from '../firebase';
import logo from '../assets/logo.png';
import { examService, DEFAULT_EXAMS } from '../services/examService';

interface DashboardLayoutProps {
    children: ReactNode;
    role: 'student' | 'admin';
}

const DashboardLayout = ({ children, role }: DashboardLayoutProps) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [examsList, setExamsList] = useState<string[]>(DEFAULT_EXAMS);
    const [noticesCount, setNoticesCount] = useState<number>(0);

    useEffect(() => {
        if (role !== 'student') return;
        const unsub = onSnapshot(
            collection(db, 'notices'),
            (snap) => setNoticesCount(snap.size),
            () => setNoticesCount(0)
        );
        return () => unsub();
    }, [role]);
    const authContext = useAuth();
    const currentUser = authContext?.currentUser;
    const profileData = authContext?.profileData;
    const selectedExam = authContext?.selectedExam || 'SSC';
    const setSelectedExam = authContext?.setSelectedExam || (() => {});
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (role !== 'student') return;
        const unsubscribe = examService.subscribe((records) => {
            const names = records.map(r => r.name);
            const activeList = names.length > 0 ? names : DEFAULT_EXAMS;
            setExamsList(activeList);
            const current = localStorage.getItem('selectedTargetExam') || 'SSC';
            if (!activeList.includes(current)) {
                const fallback = activeList[0] || 'SSC';
                setSelectedExam(fallback);
            }
        });
        return unsubscribe;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [role]);

    const handleExamChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        console.log("Exam selector changed in layout to:", val);
        setSelectedExam(val);
    };

    const handleLogout = async () => {
        try {
            await auth.signOut();
            navigate('/login');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };

    // Sidebar sections matching the Examinantt Student App panel (only real, live routes)
    const studentSections = [
        {
            title: 'Explore & Learn',
            links: [
                { icon: <Home size={18} className="text-sky-400" />, label: 'Home', path: '/dashboard' },
                { icon: <GraduationCap size={18} className="text-emerald-400" />, label: 'Batches & Courses', path: '/dashboard/batches' },
                { icon: <ListChecks size={18} className="text-amber-400" />, label: 'Test Series', path: '/dashboard/market' },
                { icon: <BookOpen size={18} className="text-purple-400" />, label: 'Study Resources', path: '/dashboard/resources' },
                { icon: <Users size={18} className="text-cyan-400" />, label: 'Student Community', path: '/dashboard/community' },
            ]
        },
        {
            title: 'My Learning',
            links: [
                { icon: <ShoppingBag size={18} className="text-sky-400" />, label: 'My Purchases', path: '/dashboard/my-resources' },
                { icon: <FileText size={18} className="text-teal-400" />, label: 'PYQs (Previous Papers)', path: '/dashboard/pyqs' },
                { icon: <Video size={18} className="text-indigo-400" />, label: 'Video Classroom', path: '/dashboard/courses' },
                {
                    icon: <TrendingUp size={18} className="text-blue-400" />,
                    label: 'Analytics',
                    path: '/dashboard/analytics',
                    subLinks: [
                        { label: 'Performance Overview', tab: 'overall' },
                        { label: 'Accuracy Trend', tab: 'accuracy' },
                        { label: 'Speed Analysis', tab: 'speed' },
                        { label: 'Time Management', tab: 'time' },
                        { label: 'Consistency', tab: 'consistency' },
                        { label: 'Score Trend', tab: 'score' },
                        { label: 'Comparative Analysis', tab: 'compare' }
                    ]
                },
                {
                    icon: <Bell size={18} className="text-amber-400" />,
                    label: noticesCount > 0 ? `Notifications (${noticesCount})` : 'Notifications & Alerts',
                    path: '/dashboard/notices'
                },
            ]
        },
        {
            title: 'Support',
            links: [
                { icon: <Headphones size={18} className="text-sky-400" />, label: 'Help & Support', path: '/contact' },
            ]
        }
    ];

    const adminSections = [
        {
            title: 'Dashboard',
            links: [
                { icon: <LayoutDashboard size={18} />, label: 'Overview', path: '/admin-dashboard' },
            ]
        },
        {
            title: 'Content',
            links: [
                { icon: <Radio size={18} />, label: 'Live Classes', path: '/admin-dashboard/live-classes' },
                { icon: <BookOpen size={18} />, label: 'Batches LMS', path: '/admin-dashboard/courses' },
                { icon: <ListChecks size={18} />, label: 'Test Series', path: '/admin-dashboard/test-series' },
                { icon: <BookMarked size={18} />, label: 'Question Bank', path: '/admin-dashboard/question-bank' },
                { icon: <FolderTree size={18} />, label: 'Chapters', path: '/admin-dashboard/chapters' },
                { icon: <Award size={18} />, label: 'Subjects', path: '/admin-dashboard/subjects' },
                { icon: <Award size={18} />, label: 'Exams', path: '/admin-dashboard/exams' },
                { icon: <BookOpen size={18} />, label: 'Resources', path: '/admin-dashboard/resources' },
                { icon: <FolderArchive size={18} />, label: 'Resource Packages', path: '/admin-dashboard/resource-packages' },
            ]
        },
        {
            title: 'Management',
            links: [
                { icon: <Users size={18} />, label: 'Students', path: '/admin-dashboard/students' },
                { icon: <Users size={18} />, label: 'Community', path: '/admin-dashboard/community' },
                { icon: <Users size={18} />, label: 'Team', path: '/admin-dashboard/team' },
                { icon: <Bell size={18} />, label: 'Notices', path: '/admin-dashboard/notices' },
                { icon: <CreditCard size={18} />, label: 'Payments', path: '/admin-dashboard/payments' },
                { icon: <Mail size={18} />, label: 'Inquiries', path: '/admin-dashboard/inquiries' },
                { icon: <Settings size={18} />, label: 'Settings', path: '/admin-dashboard/settings' },
            ]
        }
    ];

    const fullName = profileData?.fullName || profileData?.displayName || currentUser?.displayName || 'Aditya';
    const firstLetter = fullName.charAt(0).toUpperCase();
    const sections = role === 'admin' ? adminSections : studentSections;

    return (
        <div className={`min-h-screen flex ${role === 'student' ? 'bg-[#070D1E] text-slate-100' : 'admin-theme bg-[#F4F7FE] text-slate-800'} font-sans`}>
            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isSidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-900/60 z-40 md:hidden backdrop-blur-sm"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside
                className={`
                    fixed md:sticky top-0 h-screen w-64 z-50 transition-transform duration-300 ease-in-out
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                    flex flex-col shadow-xl md:shadow-none print:hidden
                    ${role === 'student' ? 'bg-[#0B152B] border-r border-[#17274B] text-slate-200' : 'bg-white border-r border-slate-100/80'}
                `}
            >
                {/* Header / Logo */}
                <Link to="/" className="px-6 pt-6 pb-6 flex items-center gap-3 hover:opacity-80 transition-opacity block w-max">
                    <img src={logo} alt="Logo" className="w-10 h-10 rounded-full object-cover scale-105 shadow-sm shrink-0" />
                    <div className="min-w-0">
                        <h2 className={`text-[20px] font-black tracking-tight leading-none ${role === 'student' ? 'text-white' : 'text-[#0B1E43]'}`}>
                            Examinantt
                        </h2>
                        <p className="text-[9px] font-black text-[#FF7A00] uppercase tracking-widest mt-1">
                            A promise of trust
                        </p>
                    </div>
                </Link>

                {/* Mobile Target Exam Selector in Sidebar */}
                {role === 'student' && (
                    <div className="px-4 pb-3 md:hidden">
                        <div className="p-3 bg-[#070D1E] border border-[#17274B] rounded-xl space-y-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Target Exam</span>
                            <div className="flex items-center justify-between bg-[#0B152B] px-3 py-1.5 rounded-lg border border-[#17274B] shadow-sm">
                                <select 
                                    value={selectedExam}
                                    onChange={handleExamChange}
                                    className="w-full appearance-none text-xs font-black text-white bg-transparent outline-none cursor-pointer border-none py-0.5 focus:ring-0"
                                >
                                    {examsList.map((examName) => (
                                        <option key={examName} value={examName} className="bg-[#0B152B] text-white">{examName}</option>
                                    ))}
                                </select>
                                <ChevronDown size={14} className="text-slate-400 pointer-events-none shrink-0 ml-1" />
                            </div>
                        </div>
                    </div>
                )}

                {/* Navigation Links */}
                <nav className="flex-1 overflow-y-auto px-4 pb-4 scrollbar-hide space-y-4">
                    {sections.map((section, idx) => (
                        <div key={idx} className="space-y-1">
                            <div className="flex items-center justify-between px-2 mb-1">
                                <h3 className={`font-bold uppercase tracking-wider ${role === 'student' ? 'text-[10px] text-slate-400' : 'text-xs text-slate-500'}`}>{section.title}</h3>
                                <div className={`w-12 h-px ${role === 'student' ? 'bg-[#17274B]' : 'bg-slate-100'}`}></div>
                            </div>
                            <div className="space-y-1">
                                {section.links.map((link) => {
                                    const hasSubLinks = (link as any).subLinks && (link as any).subLinks.length > 0;
                                    const isParentActive = location.pathname === link.path || (hasSubLinks && (link as any).subLinks.some((sub: any) => sub.path === location.pathname));
                                    const searchParams = new URLSearchParams(location.search);
                                    const currentTab = searchParams.get('tab') || 'overall';

                                    const defaultTarget = hasSubLinks 
                                        ? ((link as any).subLinks[0].path || `${link.path}?tab=overall`)
                                        : link.path;

                                    return (
                                        <div key={link.label} className="space-y-0.5">
                                            <NavLink
                                                to={defaultTarget}
                                                onClick={() => setIsSidebarOpen(false)}
                                                className={`
                                                    flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-[13px]
                                                    ${isParentActive
                                                        ? role === 'student'
                                                            ? 'bg-gradient-to-r from-blue-900/80 to-blue-800/50 text-white font-bold border border-blue-500/30 shadow-lg shadow-blue-500/10'
                                                            : 'bg-[#0B1E43] text-white font-semibold'
                                                        : role === 'student'
                                                            ? 'text-slate-400 font-medium hover:bg-white/5 hover:text-white'
                                                            : 'text-slate-500 font-medium hover:bg-slate-50 hover:text-slate-900'
                                                    }
                                                `}
                                            >
                                                <span className={`${isParentActive ? 'text-white' : role === 'student' ? 'text-slate-400' : 'text-slate-500'}`}>
                                                    {link.icon}
                                                </span>
                                                <span className="flex-1">{link.label}</span>
                                                {hasSubLinks && (
                                                    <ChevronDown size={14} className={`transform transition-transform ${isParentActive ? 'rotate-180' : ''}`} />
                                                )}
                                            </NavLink>
                                            
                                            {/* Collapsible Sublinks */}
                                            {hasSubLinks && isParentActive && (
                                                <div className="pl-6 pr-1 py-1 space-y-0.5">
                                                    {(link as any).subLinks.map((sub: any) => {
                                                        const isSubActive = sub.path 
                                                            ? location.pathname === sub.path 
                                                            : currentTab === sub.tab;
                                                        const targetTo = sub.path || `${link.path}?tab=${sub.tab}`;
                                                        return (
                                                            <NavLink
                                                                key={sub.label}
                                                                to={targetTo}
                                                                className={`
                                                                    flex items-center gap-2 py-2 px-3 rounded-lg text-[11px] font-bold transition-all
                                                                    ${isSubActive
                                                                        ? role === 'student'
                                                                            ? 'text-[#FF7A00] bg-orange-500/15 border border-orange-500/20'
                                                                            : 'text-[#FF7A00] bg-orange-50/50'
                                                                        : role === 'student'
                                                                            ? 'text-slate-400 hover:text-white hover:bg-white/5'
                                                                            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                                                                    }
                                                                `}
                                                            >
                                                                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSubActive ? 'bg-[#FF7A00]' : 'bg-transparent'}`}></div>
                                                                <span className="truncate">{sub.label}</span>
                                                            </NavLink>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Sidebar Footer Logout */}
                <div className={`p-4 ${role === 'student' ? 'border-t border-[#17274B]' : 'border-t border-slate-100'}`}>
                    <button
                        onClick={handleLogout}
                        className={`w-full flex items-center justify-start gap-3 px-4 py-2.5 rounded-xl font-semibold text-[13px] transition-colors ${
                            role === 'student'
                                ? 'text-slate-400 hover:bg-red-500/10 hover:text-red-400'
                                : 'text-slate-500 hover:bg-red-50 hover:text-red-600'
                        }`}
                    >
                        <LogOut size={16} className="rotate-180" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header (Top Nav with Quote, Badge, Profile) */}
                <header className={`sticky top-0 z-30 px-3 sm:px-6 py-2.5 sm:py-4 flex items-center justify-between print:hidden transition-colors ${
                    role === 'student' 
                        ? 'bg-[#0B152B]/90 backdrop-blur-xl border-b border-[#17274B] text-slate-100' 
                        : 'bg-[#F4F7FE] text-slate-800'
                }`}>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <button
                            aria-label="Open menu" onClick={() => setIsSidebarOpen(true)}
                            className={`md:hidden p-2 rounded-xl shadow-sm transition-colors ${
                                role === 'student' 
                                    ? 'bg-[#070D1E] border border-[#17274B] text-slate-200 hover:bg-white/5' 
                                    : 'bg-white border border-slate-100 text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            <Menu size={20} />
                        </button>

                        {/* Top Quote */}
                        <div className="hidden xl:flex items-center gap-1.5 italic font-semibold max-w-xl">
                            <span className="text-xl font-bold text-slate-400">“</span>
                            <span className={`text-[13px] leading-none ${role === 'student' ? 'text-slate-300' : 'text-slate-600'}`}>
                                Success is the sum of small efforts, repeated every day.
                            </span>
                            <span className="text-[13px] font-bold text-orange-400 not-italic ml-1">— Examinantt</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-4.5 ml-auto">
                        {/* Target Exam Selector Dropdown */}
                        {role === 'student' && (
                            <div className="flex items-center gap-1 sm:gap-2 bg-[#070D1E] px-2 sm:px-3.5 py-1.5 border border-[#17274B] rounded-xl shadow-sm hover:border-blue-500/40 transition-all cursor-pointer">
                                <span className="text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none whitespace-nowrap hidden sm:inline">Target Exam</span>
                                <select 
                                    value={selectedExam}
                                    onChange={handleExamChange}
                                    className="appearance-none text-[10px] sm:text-xs font-black text-white bg-transparent outline-none cursor-pointer border-none py-0.5 pr-1 focus:ring-0 max-w-[105px] sm:max-w-none truncate"
                                >
                                    {examsList.map((examName) => (
                                        <option key={examName} value={examName} className="bg-[#0B152B] text-white">{examName}</option>
                                    ))}
                                </select>
                                <ChevronDown size={12} className="text-slate-400 pointer-events-none shrink-0" />
                            </div>
                        )}

                        {/* Gold Badge */}
                        {role === 'student' && (
                            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#070D1E] border border-[#17274B] rounded-full shadow-sm">
                                <div className="p-1 bg-orange-500/20 rounded-full text-[#FF7A00]">
                                    <Crown size={12} className="fill-[#FF7A00]/20" />
                                </div>
                                <div className="text-left pr-1">
                                    <div className="flex items-center gap-1">
                                        <p className="text-[10px] font-black text-white leading-none">Examinantt</p>
                                        <ChevronDown size={10} className="text-slate-400" />
                                    </div>
                                    <p className="text-[8px] font-medium text-slate-400">Trusted by 1M+ Aspirants</p>
                                </div>
                            </div>
                        )}

                        {/* Notification Button */}
                        <button aria-label="Notifications" className={`relative p-2 sm:p-2.5 rounded-xl shadow-sm transition-all shrink-0 ${
                            role === 'student'
                                ? 'bg-[#070D1E] border border-[#17274B] text-slate-300 hover:text-white hover:border-blue-500/40'
                                : 'bg-white border border-slate-100 text-slate-500 hover:bg-slate-50'
                        }`}>
                            <Bell size={18} />
                            <span className={`absolute top-2 right-2 w-2 h-2 bg-[#FF7A00] rounded-full ring-2 ${role === 'student' ? 'ring-[#070D1E]' : 'ring-white'}`}></span>
                        </button>
                        
                        <div className={`h-6 w-px ${role === 'student' ? 'bg-[#17274B]' : 'bg-slate-200'}`}></div>

                        {/* Profile Selector */}
                        <div className="flex items-center gap-2.5 px-1 py-1 rounded-xl hover:bg-white/5 transition-all cursor-pointer">
                            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-md ring-2 ring-blue-400/30 uppercase">
                                {firstLetter}
                            </div>
                            <div className="text-left hidden md:block">
                                <div className="flex items-center gap-1">
                                    <p className={`text-xs font-bold leading-none ${role === 'student' ? 'text-white' : 'text-[#0B1E43]'}`}>
                                        {fullName}
                                    </p>
                                    <ChevronDown size={12} className="text-slate-400" />
                                </div>
                                <p className={`font-bold mt-1 uppercase tracking-wider ${role === 'student' ? 'text-[9px] text-slate-400' : 'text-xs text-slate-600'}`}>
                                    {role === 'admin' ? 'Admin' : 'STUDENT'}
                                </p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className={`flex-1 overflow-x-hidden ${role === 'student' ? 'px-3 sm:px-6 pt-3 sm:pt-4 pb-24 md:pb-10' : 'px-3 sm:px-4 md:px-6 lg:px-8 pt-2 pb-10'}`}>
                    <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {children}
                    </motion.div>
                </main>

                {/* Mobile Bottom Navigation Bar (matches Student App) */}
                {role === 'student' && (
                    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#081024]/95 backdrop-blur-md border-t border-[#17274B] px-1 py-1.5 grid grid-cols-5 print:hidden">
                        {[
                            { icon: Home, label: 'Home', path: '/dashboard', exact: true },
                            { icon: GraduationCap, label: 'Batches', path: '/dashboard/batches', exact: false },
                            { icon: ListChecks, label: 'Tests', path: '/dashboard/market', exact: false },
                            { icon: BookOpen, label: 'Resources', path: '/dashboard/resources', exact: false },
                            { icon: Bell, label: 'Alerts', path: '/dashboard/notices', exact: false },
                        ].map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <NavLink
                                    key={tab.path}
                                    to={tab.path}
                                    end={tab.exact}
                                    className={({ isActive }) =>
                                        `relative flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-bold transition-colors ${
                                            isActive ? 'text-orange-400' : 'text-slate-400 hover:text-slate-200'
                                        }`
                                    }
                                >
                                    <Icon size={18} />
                                    <span>{tab.label}</span>
                                    {tab.path === '/dashboard/notices' && noticesCount > 0 && (
                                        <span className="absolute top-0.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-orange-500 text-white text-[9px] font-black flex items-center justify-center">
                                            {noticesCount}
                                        </span>
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>
                )}
            </div>
        </div>
    );
};

export default DashboardLayout;



