import { useNavigate, useLocation } from 'react-router-dom';
import {
    Menu,
    X,
    ChevronDown,
    Home,
    GraduationCap,
    FileCheck2,
    Layers,
    Box,
    Trophy
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../../assets/logo.png';
import { useAuth } from '../../contexts/AuthContext';
import { auth } from '../../firebase';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const authContext = useAuth();
    const currentUser = authContext?.currentUser;
    const navRef = useRef<HTMLElement>(null);

    const handleNav = (path: string) => {
        navigate(path);
        if (!path.includes('#')) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [mobileActiveDropdown, setMobileActiveDropdown] = useState<string | null>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (navRef.current && !navRef.current.contains(e.target as Node)) {
                setActiveDropdown(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLogout = async () => {
        try {
            await auth.signOut();
            handleNav('/');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };

    const navItems = [
        { label: 'Home', path: '/', icon: Home },
        { label: 'Batches', path: '/courses', icon: GraduationCap },
        { label: 'Tests', path: '/test-series', icon: FileCheck2 },
        { label: 'Resources', path: '/resources', icon: Layers, hasDropdown: true },
        { label: 'Our Products', path: '/#test-series', icon: Box },
        { label: 'Rankers', path: '/results', icon: Trophy },
    ];

    const isActive = (path: string) => {
        if (path === '/') return location.pathname === '/';
        if (path.startsWith('/#')) return false;
        return location.pathname.startsWith(path);
    };

    return (
        <nav
            ref={navRef}
            className="sticky top-0 w-full z-50 bg-[#070D1E] py-3"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                {/* Floating Capsule Shell — Multi-layer glowing cyan & orange rim */}
                <div
                    className="relative rounded-full p-[2px]"
                    style={{
                        background:
                            'radial-gradient(ellipse 14% 95% at 13% 0%, rgba(255, 152, 32, 0.98) 0%, rgba(255, 118, 0, 0.45) 45%, transparent 78%),' +
                            'radial-gradient(ellipse 12% 110% at 98.5% 96%, rgba(255, 148, 28, 0.98) 0%, rgba(255, 108, 0, 0.55) 42%, transparent 76%),' +
                            'linear-gradient(180deg, rgba(125, 211, 252, 0.85) 0%, rgba(14, 116, 214, 0.55) 48%, rgba(56, 189, 248, 0.95) 100%)',
                        boxShadow:
                            '0 0 18px rgba(14, 165, 233, 0.35), 0 0 38px rgba(2, 132, 199, 0.18), 0 10px 28px rgba(0, 0, 0, 0.55)',
                    }}
                >
                    <div
                        className="relative rounded-full bg-gradient-to-r from-[#020c26] via-[#061538] to-[#030d24]"
                        style={{
                            boxShadow:
                                'inset 0 1px 0 rgba(186, 230, 253, 0.35), inset 0 -1px 1px rgba(56, 189, 248, 0.45)',
                        }}
                    >
                        {/* Inner Glass Waves & Corner Light Flares (clipped inside capsule without clipping dropdowns) */}
                        <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
                            {/* Top-left royal blue arc glow + orange rim flare */}
                            <div className="absolute -left-8 -top-6 w-44 h-24 rounded-full bg-blue-600/35 blur-xl" />
                            <div className="absolute left-8 -top-3 w-40 h-5 rounded-full bg-gradient-to-r from-transparent via-amber-400/70 to-transparent blur-[6px]" />
                            {/* Bottom-left electric cyan curve glow */}
                            <div className="absolute -left-4 -bottom-5 w-48 h-14 rounded-full bg-sky-500/25 blur-lg" />
                            {/* Bottom-right sweeping blue wave & amber flare */}
                            <div className="absolute -right-8 -bottom-6 w-48 h-20 rounded-full bg-gradient-to-l from-orange-500/40 via-blue-500/25 to-transparent blur-xl" />
                            <div className="absolute right-0 -bottom-2 w-24 h-6 rounded-full bg-orange-400/60 blur-[8px]" />
                            <svg
                                viewBox="0 0 1200 64"
                                preserveAspectRatio="none"
                                className="absolute inset-0 w-full h-full opacity-70"
                                aria-hidden="true"
                            >
                                {/* Subtle top-left blue glass ribbon */}
                                <path
                                    d="M0 36 C45 6, 105 4, 175 18"
                                    stroke="url(#navBlueLeft)"
                                    strokeWidth="1.5"
                                    fill="none"
                                />
                                {/* Sweeping bottom-right glowing cyan-to-orange arc */}
                                <path
                                    d="M940 62 C1030 56, 1110 34, 1200 44"
                                    stroke="url(#navWaveRight)"
                                    strokeWidth="1.8"
                                    fill="none"
                                />
                                <path
                                    d="M1010 64 C1090 60, 1150 48, 1200 22"
                                    stroke="url(#navOrangeCorner)"
                                    strokeWidth="1.4"
                                    fill="none"
                                />
                                <defs>
                                    <linearGradient id="navBlueLeft" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                                        <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
                                    </linearGradient>
                                    <linearGradient id="navWaveRight" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
                                        <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.85" />
                                        <stop offset="100%" stopColor="#fb923c" stopOpacity="0.7" />
                                    </linearGradient>
                                    <linearGradient id="navOrangeCorner" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
                                        <stop offset="70%" stopColor="#f97316" stopOpacity="0.85" />
                                        <stop offset="100%" stopColor="#fdba74" stopOpacity="1" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            {/* Crisp top & bottom specular highlights */}
                            <div className="absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-200/80 to-transparent" />
                            <div className="absolute inset-x-8 bottom-0 h-[1px] bg-gradient-to-r from-sky-400/30 via-sky-300/90 to-orange-400/50" />
                        </div>

                        <div className="relative flex items-center justify-between gap-2 px-3 sm:px-5 py-2">
                        {/* Logo */}
                        <motion.button
                            type="button"
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => {
                                handleNav('/');
                                setActiveDropdown(null);
                                setMobileMenuOpen(false);
                            }}
                            className="flex items-center gap-2.5 cursor-pointer z-10 shrink-0"
                        >
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden shadow-[0_0_16px_rgba(255,122,0,0.5)] flex items-center justify-center shrink-0">
                                <img
                                    src={logo}
                                    alt="Examinantt logo"
                                    className="w-full h-full object-cover scale-105"
                                />
                            </div>
                            <div className="flex flex-col items-start leading-none">
                                <span className="text-lg sm:text-xl font-black tracking-tight text-white">
                                    Examinan<span className="text-[#ff8c1a]">tt</span>
                                </span>
                                <svg
                                    viewBox="0 0 110 8"
                                    className="w-[82px] sm:w-[96px] h-[6px] mt-0.5"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M2 6C30 1 72 1 108 5"
                                        stroke="#ff8c1a"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </div>
                        </motion.button>

                        {/* Divider after logo on desktop */}
                        <div className="hidden lg:block w-px h-7 bg-sky-300/20 shrink-0 mx-1" />

                        {/* Desktop Nav Links */}
                        <div className="hidden lg:flex items-center gap-0.5 flex-1 justify-center min-w-0">
                            {navItems.map((item, idx) => {
                                const Icon = item.icon;
                                const active = isActive(item.path) || activeDropdown === item.label;
                                return (
                                    <div key={item.label} className="relative flex items-center">
                                        {idx > 0 && (
                                            <span className="w-px h-5 bg-white/12 mx-0.5 xl:mx-1 shrink-0" />
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (item.hasDropdown) {
                                                    setActiveDropdown(activeDropdown === item.label ? null : item.label);
                                                } else {
                                                    handleNav(item.path);
                                                    setActiveDropdown(null);
                                                }
                                            }}
                                            className={`flex items-center gap-1 xl:gap-1.5 px-2.5 xl:px-3.5 py-2 rounded-full text-[10.5px] xl:text-xs font-extrabold uppercase tracking-normal xl:tracking-wider whitespace-nowrap transition-all duration-200 cursor-pointer ${
                                                active
                                                    ? 'bg-gradient-to-b from-[#ff9b28] to-[#e46200] text-white border border-orange-300/50 shadow-[0_4px_16px_rgba(255,122,0,0.45)]'
                                                    : 'text-slate-100 hover:text-white hover:bg-white/10 border border-transparent'
                                            }`}
                                        >
                                            <Icon size={15} strokeWidth={2.2} className="shrink-0" />
                                            <span>{item.label}</span>
                                            {item.hasDropdown && (
                                                <ChevronDown
                                                    size={13}
                                                    className={`opacity-80 transition-transform duration-200 shrink-0 ${
                                                        activeDropdown === item.label ? 'rotate-180' : ''
                                                    }`}
                                                />
                                            )}
                                        </button>

                                        {/* Resources Dropdown Menu */}
                                        {item.hasDropdown && item.label === 'Resources' && activeDropdown === 'Resources' && (
                                            <div className="absolute top-full left-0 mt-4 bg-[#071535] border border-sky-400/35 rounded-2xl shadow-2xl py-2 z-50 w-52">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        handleNav('/resources');
                                                        setActiveDropdown(null);
                                                    }}
                                                    className="w-full text-left px-5 py-2.5 text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/5 transition-colors border-b border-white/5 cursor-pointer"
                                                >
                                                    PYQ Papers
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        handleNav('/resources');
                                                        setActiveDropdown(null);
                                                    }}
                                                    className="w-full text-left px-5 py-2.5 text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                                                >
                                                    Study Material
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Auth Buttons (Desktop/Tablet) */}
                        <div className="hidden md:flex items-center gap-2 z-10 shrink-0 pl-1">
                            {currentUser ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => handleNav('/dashboard')}
                                        className="px-4 py-1.5 bg-blue-600 text-white rounded-full text-xs font-bold hover:bg-blue-500 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                                    >
                                        Dashboard
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:text-white border border-white/20 rounded-full hover:bg-white/10 transition-all cursor-pointer whitespace-nowrap"
                                    >
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => handleNav('/login')}
                                        className="px-4 py-1.5 text-xs font-bold text-white border border-sky-400/35 rounded-full hover:bg-white/10 transition-all cursor-pointer whitespace-nowrap"
                                    >
                                        Login
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleNav('/signup')}
                                        className="px-4 py-1.5 bg-blue-600 text-white rounded-full text-xs font-bold hover:bg-blue-500 transition-all active:scale-95 cursor-pointer whitespace-nowrap shadow-md shadow-blue-600/30"
                                    >
                                        Sign Up
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Mobile Menu Toggle */}
                        <div className="lg:hidden z-10 shrink-0">
                            <button
                                type="button"
                                aria-label="Toggle menu"
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="bg-white/10 hover:bg-white/15 p-2 rounded-full border border-sky-400/30 text-white cursor-pointer"
                            >
                                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                            </button>
                        </div>
                    </div>
                    </div>
                </div>

                {/* Mobile / Tablet Dropdown Menu */}
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            className="lg:hidden mt-2 rounded-3xl bg-[#071535]/98 backdrop-blur-xl border border-sky-400/40 shadow-2xl p-4 max-h-[80vh] overflow-y-auto"
                        >
                            <div className="space-y-1.5">
                                {navItems.map((item) => {
                                    const Icon = item.icon;
                                    const isDropdownOpen = mobileActiveDropdown === item.label;
                                    const active = isActive(item.path) || isDropdownOpen;
                                    return (
                                        <div key={item.label} className="w-full">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (item.hasDropdown) {
                                                        setMobileActiveDropdown(isDropdownOpen ? null : item.label);
                                                    } else {
                                                        handleNav(item.path);
                                                        setMobileMenuOpen(false);
                                                    }
                                                }}
                                                className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-extrabold uppercase tracking-wider transition-all flex justify-between items-center cursor-pointer ${
                                                    active
                                                        ? 'bg-gradient-to-r from-[#ff9824] to-[#e46200] text-white shadow-md shadow-orange-500/25'
                                                        : 'text-slate-200 hover:text-white hover:bg-white/5'
                                                }`}
                                            >
                                                <span className="flex items-center gap-3">
                                                    <Icon size={17} />
                                                    <span>{item.label}</span>
                                                </span>
                                                {item.hasDropdown && (
                                                    <ChevronDown
                                                        size={16}
                                                        className={`opacity-80 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                                                    />
                                                )}
                                            </button>

                                            {item.hasDropdown && isDropdownOpen && (
                                                <div className="pl-5 pr-2 py-2 space-y-1.5 border-l border-sky-400/25 ml-6 mt-1">
                                                    {item.label === 'Resources' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    handleNav('/resources');
                                                                    setMobileMenuOpen(false);
                                                                }}
                                                                className="w-full text-left py-1.5 text-sm font-semibold text-slate-200 hover:text-white"
                                                            >
                                                                PYQ Papers
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    handleNav('/resources');
                                                                    setMobileMenuOpen(false);
                                                                }}
                                                                className="w-full text-left py-1.5 text-sm font-semibold text-slate-200 hover:text-white"
                                                            >
                                                                Study Material
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-3 md:hidden">
                                {currentUser ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                handleNav('/dashboard');
                                                setMobileMenuOpen(false);
                                            }}
                                            className="w-full py-3 bg-blue-600 text-white text-xs font-black uppercase rounded-full"
                                        >
                                            Dashboard
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                handleLogout();
                                                setMobileMenuOpen(false);
                                            }}
                                            className="w-full py-3 text-white text-xs font-black uppercase border border-white/15 rounded-full"
                                        >
                                            Logout
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                handleNav('/login');
                                                setMobileMenuOpen(false);
                                            }}
                                            className="w-full py-3 text-white text-xs font-black uppercase border border-sky-400/35 rounded-full"
                                        >
                                            Login
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                handleNav('/signup');
                                                setMobileMenuOpen(false);
                                            }}
                                            className="w-full py-3 bg-blue-600 text-white text-xs font-black uppercase rounded-full"
                                        >
                                            Sign Up
                                        </button>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </nav>
    );
};

export default Navbar;
