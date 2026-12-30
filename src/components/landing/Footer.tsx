import logo from '../../assets/logo.png';
import { Link } from 'react-router-dom';
import {
    Mail,
    Phone,
    MapPin,
    Link2,
    Building2,
    Headphones,
    Layers,
    ChevronRight,
    ArrowRight,
    Users,
    BookOpen,
    ShieldCheck,
    Zap,
    Cloud,
    Stethoscope,
    Atom,
    Landmark,
} from 'lucide-react';

const quickLinks = [
    { label: 'Home', to: '/' },
    { label: 'Batches', to: '/courses' },
    { label: 'Test Series', to: '/test-series' },
    { label: 'Free Resources', to: '/resources' },
    { label: 'Test Series Enquiry', to: '/contact' },
];

const companyLinks = [
    { label: 'About Us', to: '/about' },
    { label: 'Public Notice', to: '#' },
    { label: 'Management', to: '#' },
    { label: 'Careers', to: '#' },
];

const supportLinks = [
    { label: 'Contact Us', to: '/contact' },
    { label: 'Privacy Policy', to: '/privacy' },
    { label: 'Refund Policy', to: '/refund-policy' },
    { label: 'Terms & Conditions', to: '/terms' },
    { label: 'Exam Motivation', to: '#' },
];

const examCategories = [
    {
        label: 'NEET',
        to: '/test-series?category=NEET',
        icon: Stethoscope,
        style: {
            background: 'linear-gradient(90deg, rgba(6, 78, 59, 0.72), rgba(16, 185, 129, 0.22))',
            borderColor: 'rgba(16, 185, 129, 0.45)',
        },
        iconColor: '#34d399',
    },
    {
        label: 'JEE',
        to: '/test-series?category=JEE',
        icon: Atom,
        style: {
            background: 'linear-gradient(90deg, rgba(12, 74, 110, 0.72), rgba(14, 165, 233, 0.22))',
            borderColor: 'rgba(56, 189, 248, 0.45)',
        },
        iconColor: '#38bdf8',
    },
    {
        label: 'SSC',
        to: '/test-series?category=SSC',
        icon: Landmark,
        style: {
            background: 'linear-gradient(90deg, rgba(120, 53, 15, 0.72), rgba(245, 158, 11, 0.22))',
            borderColor: 'rgba(251, 146, 60, 0.45)',
        },
        iconColor: '#fb923c',
    },
];

const SectionHeading = ({ icon: Icon, title }: { icon: typeof Link2; title: string }) => (
    <div className="mb-3">
        <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg border border-orange-400/70 bg-orange-500/10 flex items-center justify-center text-white shrink-0">
                <Icon size={14} strokeWidth={2} />
            </span>
            <h4 className="text-white font-extrabold text-[11px] xl:text-xs uppercase tracking-wider whitespace-nowrap">
                {title}
            </h4>
        </div>
        <div className="mt-1.5 ml-9 w-7 h-[2px] rounded-full bg-gradient-to-r from-[#ff8c1a] to-[#ff5500]" />
    </div>
);

const FooterLinkList = ({ items }: { items: { label: string; to: string }[] }) => (
    <ul className="divide-y divide-white/10">
        {items.map((item) => (
            <li key={item.label}>
                <Link
                    to={item.to}
                    className="group flex items-center justify-between py-2 text-xs sm:text-[13px] font-medium text-slate-200 hover:text-orange-300 transition-colors"
                >
                    <span>{item.label}</span>
                    <ChevronRight
                        size={14}
                        className="text-slate-400 group-hover:text-orange-400 group-hover:translate-x-0.5 transition-all shrink-0"
                    />
                </Link>
            </li>
        ))}
    </ul>
);

const Footer = () => {
    return (
        <footer className="relative w-full bg-[#040814] text-slate-300 border-t border-white/10 overflow-x-clip">
            {/* Subtle top ambient glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/60 to-transparent" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-5">
                {/* Top Header Row: Brand + Tagline + Social Icons */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                        <Link to="/" className="flex items-center gap-2.5 shrink-0 w-fit">
                            <div className="w-10 h-10 rounded-full overflow-hidden shadow-[0_0_16px_rgba(255,122,0,0.5)] flex items-center justify-center shrink-0">
                                <img
                                    src={logo}
                                    alt="Examinantt Logo"
                                    className="w-full h-full object-cover scale-105"
                                />
                            </div>
                            <div className="flex flex-col items-start leading-none">
                                <span className="text-2xl font-black tracking-tight text-white">
                                    Examinan<span className="text-[#ff8c1a]">tt</span>
                                </span>
                                <svg
                                    viewBox="0 0 110 8"
                                    className="w-[104px] h-[6px] mt-0.5"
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
                        </Link>

                        <span className="hidden sm:block w-px h-7 bg-white/25" />

                        <p className="text-xs sm:text-sm italic text-slate-200 font-medium tracking-wide">
                            A promise of trust, the technology for learning.
                        </p>
                    </div>

                    {/* Follow Us + Brand-Colored Social Buttons */}
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2.5">
                            <span className="text-xs sm:text-sm font-semibold text-white">Follow Us</span>
                            <span className="w-6 h-[2.5px] rounded-full bg-gradient-to-r from-[#ff8c1a] to-[#ff5500]" />
                        </div>
                        <div className="flex items-center gap-2">
                            {/* YouTube */}
                            <a
                                href="https://youtube.com/@examinantt?si=eTXoEha258oq9d5Y"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="YouTube"
                                className="w-8 h-8 rounded-lg bg-[#FF0000] flex items-center justify-center text-white hover:scale-110 transition-transform shadow-sm"
                            >
                                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                                    <path d="M10 15l5.19-3L10 9v6zm11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z" />
                                </svg>
                            </a>
                            {/* Instagram */}
                            <a
                                href="https://www.instagram.com/examinantt?lqvp=MW9iZ3o1Z3E4NHRqbw=="
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram"
                                className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] flex items-center justify-center text-white hover:scale-110 transition-transform shadow-sm"
                            >
                                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                                    <rect x="3" y="3" width="18" height="18" rx="5" />
                                    <circle cx="12" cy="12" r="4" />
                                    <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
                                </svg>
                            </a>
                            {/* Facebook */}
                            <a
                                href="#"
                                aria-label="Facebook"
                                className="w-8 h-8 rounded-lg bg-[#1877F2] flex items-center justify-center text-white hover:scale-110 transition-transform shadow-sm"
                            >
                                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                                </svg>
                            </a>
                            {/* X */}
                            <a
                                href="https://x.com/Examinantt"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="X"
                                className="w-8 h-8 rounded-lg bg-[#111827] border border-white/25 flex items-center justify-center text-white hover:scale-110 transition-transform shadow-sm"
                            >
                                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </a>
                            {/* LinkedIn */}
                            <a
                                href="https://www.linkedin.com/company/examinantt-opc-private-limited/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="LinkedIn"
                                className="w-8 h-8 rounded-lg bg-[#0A66C2] flex items-center justify-center text-white hover:scale-110 transition-transform shadow-sm"
                            >
                                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                                    <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
                                </svg>
                            </a>
                            {/* Telegram */}
                            <a
                                href="https://t.me/examinantt_official"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Telegram"
                                className="w-8 h-8 rounded-lg bg-[#229ED9] flex items-center justify-center text-white hover:scale-110 transition-transform shadow-sm"
                            >
                                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                                    <path d="M21.944 4.667a1.5 1.5 0 0 0-2.063-.523L3.11 11.497c-1.12.49-1.063 2.094.088 2.505l4.23 1.509 1.624 5.016a1.1 1.1 0 0 0 1.882.404l2.502-2.61 4.496 3.312a1.45 1.45 0 0 0 2.283-.882l2.14-14.99a1.5 1.5 0 0 0-.411-1.094zM9.2 14.37l8.534-5.418c.26-.165.534.18.308.387l-6.97 6.38-.366 3.168-1.506-4.517z" />
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Orange Gradient Divider */}
                <div className="h-[1px] w-full bg-gradient-to-r from-orange-500/20 via-orange-400/80 to-orange-500/20 mb-6" />

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.22fr_0.86fr_0.82fr_0.96fr_1.06fr_1.08fr] gap-6 xl:gap-0 pb-6">
                    {/* Promo Card: Learn | Practice | Test | Excel */}
                    <div className="sm:col-span-2 lg:col-span-1 xl:pr-4">
                        <div className="h-full rounded-2xl border border-orange-400/75 bg-gradient-to-b from-[#0b1020] via-[#070b16] to-[#0d0906] p-4 shadow-[0_0_24px_rgba(255,122,0,0.22),inset_0_0_20px_rgba(255,122,0,0.06)] flex flex-col justify-between">
                            <p className="text-center text-[11px] xl:text-xs font-bold tracking-wide text-white whitespace-nowrap">
                                Learn <span className="text-orange-400/80 mx-0.5">|</span> Practice{' '}
                                <span className="text-orange-400/80 mx-0.5">|</span> Test{' '}
                                <span className="text-orange-400/80 mx-0.5">|</span> Excel
                            </p>

                            {/* Compact Stylized Illustration: Books + Grad Cap + Laptop */}
                            <div className="my-3 flex items-center justify-center">
                                <svg
                                    viewBox="0 0 240 112"
                                    className="w-full max-w-[235px] h-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
                                    aria-hidden="true"
                                >
                                    <defs>
                                        <linearGradient id="ftBlueBook" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor="#1d4ed8" />
                                            <stop offset="100%" stopColor="#3b82f6" />
                                        </linearGradient>
                                        <linearGradient id="ftOrangeBook" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor="#ea580c" />
                                            <stop offset="100%" stopColor="#fb923c" />
                                        </linearGradient>
                                        <linearGradient id="ftCap" x1="0" y1="0" x2="1" y2="1">
                                            <stop offset="0%" stopColor="#4f46e5" />
                                            <stop offset="100%" stopColor="#1e3a8a" />
                                        </linearGradient>
                                    </defs>
                                    {/* Ambient glow */}
                                    <ellipse cx="120" cy="96" rx="95" ry="11" fill="#f97316" opacity="0.16" />
                                    {/* Stacked Books */}
                                    <rect x="20" y="74" width="96" height="19" rx="5" fill="url(#ftBlueBook)" />
                                    <rect x="28" y="79" width="84" height="9" rx="3" fill="#e2e8f0" opacity="0.9" />
                                    <rect x="26" y="56" width="86" height="19" rx="5" fill="url(#ftOrangeBook)" />
                                    <rect x="33" y="61" width="74" height="9" rx="3" fill="#fef3c7" opacity="0.92" />
                                    {/* Graduation Cap */}
                                    <polygon points="72,18 118,34 72,49 26,34" fill="url(#ftCap)" stroke="#818cf8" strokeWidth="1" />
                                    <path d="M46 42v12c0 5 52 5 52 0V42" fill="#1e293b" stroke="#6366f1" strokeWidth="1" />
                                    <line x1="106" y1="36" x2="106" y2="61" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
                                    <circle cx="106" cy="63" r="3" fill="#fbbf24" />
                                    {/* Laptop Screen */}
                                    <g transform="translate(114 26) skewY(-3)">
                                        <rect x="0" y="0" width="98" height="62" rx="7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2.5" />
                                        <rect x="6" y="6" width="86" height="50" rx="4" fill="#f8fafc" />
                                        {/* Checkmark rows */}
                                        <circle cx="20" cy="21" r="6" fill="#10b981" />
                                        <path d="M17.5 21l2 2 3.5-4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                                        <rect x="32" y="18" width="46" height="5" rx="2.5" fill="#93c5fd" />
                                        <rect x="32" y="25" width="32" height="3.5" rx="1.75" fill="#cbd5e1" />
                                        <circle cx="20" cy="39" r="6" fill="#10b981" />
                                        <path d="M17.5 39l2 2 3.5-4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                                        <rect x="32" y="36" width="42" height="5" rx="2.5" fill="#93c5fd" />
                                        <rect x="32" y="43" width="26" height="3.5" rx="1.75" fill="#cbd5e1" />
                                        {/* Laptop base */}
                                        <polygon points="-10,64 106,64 114,72 -18,72" fill="#cbd5e1" />
                                        <rect x="34" y="66" width="28" height="3" rx="1.5" fill="#94a3b8" />
                                    </g>
                                </svg>
                            </div>

                            {/* 3 Compact Stats */}
                            <div className="grid grid-cols-3 divide-x divide-white/15 pt-2 border-t border-white/10 text-center">
                                <div className="px-1">
                                    <Users size={15} className="mx-auto text-orange-400 mb-1" />
                                    <p className="text-xs sm:text-sm font-extrabold text-white leading-tight">10K+</p>
                                    <p className="text-[10px] text-slate-300">Students</p>
                                </div>
                                <div className="px-1">
                                    <BookOpen size={15} className="mx-auto text-orange-400 mb-1" />
                                    <p className="text-xs sm:text-sm font-extrabold text-white leading-tight">1000+</p>
                                    <p className="text-[10px] text-slate-300">Tests</p>
                                </div>
                                <div className="px-1">
                                    <ShieldCheck size={15} className="mx-auto text-orange-400 mb-1" />
                                    <p className="text-xs sm:text-sm font-extrabold text-white leading-tight">Trusted</p>
                                    <p className="text-[10px] text-slate-300">by Aspirants</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="xl:px-4 xl:border-l xl:border-white/15">
                        <SectionHeading icon={Link2} title="Quick Links" />
                        <FooterLinkList items={quickLinks} />
                    </div>

                    {/* Company */}
                    <div className="xl:px-4 xl:border-l xl:border-white/15">
                        <SectionHeading icon={Building2} title="Company" />
                        <FooterLinkList items={companyLinks} />
                    </div>

                    {/* Help & Support */}
                    <div className="xl:px-4 xl:border-l xl:border-white/15">
                        <SectionHeading icon={Headphones} title="Help & Support" />
                        <FooterLinkList items={supportLinks} />
                    </div>

                    {/* Exam Categories */}
                    <div className="xl:px-4 xl:border-l xl:border-white/15">
                        <SectionHeading icon={Layers} title="Exam Categories" />
                        <div className="space-y-2.5">
                            {examCategories.map((cat) => {
                                const CatIcon = cat.icon;
                                return (
                                    <Link
                                        key={cat.label}
                                        to={cat.to}
                                        style={cat.style}
                                        className="group flex items-center justify-between px-3.5 py-2.5 rounded-xl border transition-all duration-200 hover:brightness-125"
                                    >
                                        <span className="flex items-center gap-3">
                                            <CatIcon size={18} style={{ color: cat.iconColor }} />
                                            <span className="text-sm font-extrabold tracking-wide text-white">
                                                {cat.label}
                                            </span>
                                        </span>
                                        <ChevronRight
                                            size={15}
                                            className="text-white/70 group-hover:text-white group-hover:translate-x-0.5 transition-all"
                                        />
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* Contact Us */}
                    <div className="xl:pl-4 xl:border-l xl:border-white/15">
                        <SectionHeading icon={Mail} title="Contact Us" />
                        <ul className="space-y-2.5 text-xs sm:text-[13px] mb-4">
                            <li>
                                <a
                                    href="mailto:support@examinantt.com"
                                    className="flex items-center gap-2.5 text-slate-200 hover:text-orange-300 transition-colors"
                                >
                                    <Mail className="w-4 h-4 text-orange-400 shrink-0" />
                                    <span className="break-all">support@examinantt.com</span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href="tel:+918881188678"
                                    className="flex items-center gap-2.5 text-slate-200 hover:text-orange-300 transition-colors"
                                >
                                    <Phone className="w-4 h-4 text-orange-400 shrink-0" />
                                    <span>888-1188-678</span>
                                </a>
                            </li>
                            <li>
                                <div className="flex items-start gap-2.5 text-slate-200">
                                    <MapPin className="w-4 h-4 text-orange-400 mt-0.5 shrink-0" />
                                    <span className="leading-snug">
                                        Examinantt Office, Near BBAU, Lucknow, U.P., India – 226025
                                    </span>
                                </div>
                            </li>
                        </ul>

                        <Link
                            to="/contact"
                            className="inline-flex w-full sm:w-auto xl:w-full items-center justify-center gap-2 px-6 py-2.5 rounded-full border border-orange-400/80 bg-gradient-to-b from-[#2a1608] to-[#120b05] text-white text-xs sm:text-sm font-bold shadow-[0_0_18px_rgba(255,122,0,0.35),inset_0_1px_0_rgba(255,180,100,0.35)] hover:from-[#ff8c1a] hover:to-[#e05d00] hover:shadow-[0_0_24px_rgba(255,122,0,0.55)] transition-all duration-200"
                        >
                            <span>Get in Touch</span>
                            <ArrowRight size={15} />
                        </Link>
                    </div>
                </div>

                {/* Orange Bottom Divider */}
                <div className="h-[1px] w-full bg-gradient-to-r from-orange-500/20 via-orange-400/75 to-orange-500/20 mb-4" />

                {/* Bottom Bar: Copyright + 3 Trust Badges + Tagline */}
                <div className="flex flex-col lg:flex-row items-center justify-between gap-3 sm:gap-4 text-[11px] text-slate-300">
                    <p className="text-center lg:text-left">
                        © 2026 Examinantt (OPC) Pvt. Ltd. All rights reserved.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 lg:border-x lg:border-white/15 lg:px-5">
                        <div className="flex items-center gap-1.5">
                            <ShieldCheck size={18} className="text-orange-400 shrink-0" />
                            <div className="leading-tight">
                                <p className="font-bold text-white italic">Secure &amp; Safe</p>
                                <p className="text-[10px] text-slate-400">Platform</p>
                            </div>
                        </div>
                        <span className="hidden sm:block w-px h-6 bg-white/15" />
                        <div className="flex items-center gap-1.5">
                            <Zap size={18} className="text-orange-400 shrink-0" />
                            <div className="leading-tight">
                                <p className="font-bold text-white italic">High-Performance</p>
                                <p className="text-[10px] text-slate-400">Test Engine</p>
                            </div>
                        </div>
                        <span className="hidden sm:block w-px h-6 bg-white/15" />
                        <div className="flex items-center gap-1.5">
                            <Cloud size={18} className="text-orange-400 shrink-0" />
                            <div className="leading-tight">
                                <p className="font-bold text-white italic">Anytime, Anywhere</p>
                                <p className="text-[10px] text-slate-400">Access</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col items-center lg:items-end shrink-0">
                        <p className="italic text-slate-200 font-medium text-center lg:text-right">
                            Designed for Smart Learning &amp; Exam Preparation.
                        </p>
                        <svg
                            viewBox="0 0 220 8"
                            className="w-[180px] sm:w-[210px] h-[6px] mt-0.5"
                            fill="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M2 6C65 1 155 1 218 5"
                                stroke="#ff8c1a"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </svg>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
