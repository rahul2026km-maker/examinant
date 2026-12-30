import { useEffect, useRef, useState } from 'react';
import {
    ShieldCheck,
    Users,
    GraduationCap,
    BookOpen,
    Target,
    Stethoscope,
    Layers,
    Crown,
    Code2,
    Monitor,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import directorImg from '../../assets/director.png';
import sudhanshuImg from '../../assets/sudhanshu_sir.png';
import { teamService, type TeamMemberRecord } from '../../services/teamService';

interface TeamMember {
    id: string;
    name: string;
    role: string;
    department?: string;
    exams: string;
    message: string;
    photo?: string;
    accent: 'amber' | 'cyan' | 'purple';
    roleIcon: typeof Users;
    examIcon: typeof Target;
}

const ACCENT_STYLES: Record<
    TeamMember['accent'],
    {
        badgeBg: string;
        badgeBorder: string;
        badgeText: string;
        quoteColor: string;
        swoosh: string;
    }
> = {
    amber: {
        badgeBg: 'rgba(245, 158, 11, 0.14)',
        badgeBorder: 'rgba(251, 146, 60, 0.75)',
        badgeText: '#fdba74',
        quoteColor: '#fb923c',
        swoosh: '#f59e0b',
    },
    cyan: {
        badgeBg: 'rgba(14, 165, 233, 0.14)',
        badgeBorder: 'rgba(56, 189, 248, 0.75)',
        badgeText: '#7dd3fc',
        quoteColor: '#38bdf8',
        swoosh: '#f59e0b',
    },
    purple: {
        badgeBg: 'rgba(168, 85, 247, 0.14)',
        badgeBorder: 'rgba(192, 132, 252, 0.75)',
        badgeText: '#d8b4fe',
        quoteColor: '#c084fc',
        swoosh: '#f59e0b',
    },
};

/** Add more entries here and the carousel automatically becomes horizontally scrollable. */
const LEADERSHIP_TEAM: TeamMember[] = [
    {
        id: 'lead-aditya',
        name: 'Aditya Kushwaha',
        role: 'CEO & Director',
        exams: 'Vision | Mission | Student Success',
        message:
            'Our vision is to redefine the education system by making quality, technology-driven and affordable learning accessible to every serious aspirant.',
        photo: directorImg,
        accent: 'amber',
        roleIcon: Crown,
        examIcon: Target,
    },
    {
        id: 'lead-academic',
        name: 'Priya Singh',
        role: 'Academic Head',
        exams: 'Quality Teaching | Concept Clarity | Exam Prep',
        message:
            'We are committed to delivering high-quality, exam-focused learning with strong conceptual clarity, regular practice and the right strategy for success.',
        accent: 'cyan',
        roleIcon: GraduationCap,
        examIcon: BookOpen,
    },
    {
        id: 'lead-tech',
        name: 'Rohit Verma',
        role: 'Technology Head',
        exams: 'Innovation | Platform Development | User Experience',
        message:
            "We build and continuously improve Examinantt's technology platform to give you a seamless, reliable and interactive learning experience.",
        accent: 'cyan',
        roleIcon: Code2,
        examIcon: Monitor,
    },
];

/** Add more entries here and the carousel automatically becomes horizontally scrollable. */
const ACADEMICS_TEAM: TeamMember[] = [
    {
        id: 'acad-aditya',
        name: 'Aditya Kushwaha',
        role: 'Director & SSC Lead',
        department: '(Department of Academics)',
        exams: 'CGL | CHSL | CPO | MTS | GD',
        message:
            'We focus on strong fundamentals, regular practice and exam-oriented strategy to help you succeed in SSC exams with confidence.',
        photo: directorImg,
        accent: 'amber',
        roleIcon: Users,
        examIcon: Target,
    },
    {
        id: 'acad-sudhanshu',
        name: 'Sudhanshu Sir',
        role: 'NEET & JEE Test Developer',
        department: '(Department of Academics)',
        exams: 'NEET UG | JEE (Main) | JEE (Advanced)',
        message:
            'We provide a concept-driven, practice-rich and exam-aligned preparation for NEET and JEE to help you achieve your dream college.',
        photo: sudhanshuImg,
        accent: 'cyan',
        roleIcon: GraduationCap,
        examIcon: Stethoscope,
    },
    {
        id: 'acad-cuet',
        name: 'CUET Faculty Lead',
        role: 'CUET Division Head',
        department: '(Department of Academics)',
        exams: 'CUET UG (All Domains)',
        message:
            'We guide you with the right strategy, domain-wise preparation and continuous practice to help you score high in CUET UG.',
        accent: 'purple',
        roleIcon: BookOpen,
        examIcon: Layers,
    },
];

interface TeamCarouselProps {
    title?: string;
    showBadge?: boolean;
    subtitle: string;
    rightLabel: string;
    members: TeamMember[];
}

    const TeamCarousel = ({
        title,
        showBadge = true,
        subtitle,
        rightLabel,
        members,
    }: TeamCarouselProps) => {
        const scrollRef = useRef<HTMLDivElement>(null);
        const [activeSlide, setActiveSlide] = useState(0);

        const handleScroll = () => {
            const el = scrollRef.current;
            if (!el) return;
            const cardWidth = el.firstElementChild
                ? (el.firstElementChild as HTMLElement).offsetWidth + 20
                : el.clientWidth;
            const idx = Math.round(el.scrollLeft / Math.max(cardWidth, 1));
            setActiveSlide(Math.min(Math.max(idx, 0), members.length - 1));
        };

        const scrollToIndex = (index: number) => {
            const el = scrollRef.current;
            if (!el) return;
            const clamped = Math.min(Math.max(index, 0), members.length - 1);
            const card = el.children[clamped] as HTMLElement | undefined;
            if (card) {
                el.scrollTo({
                    left: card.offsetLeft - el.offsetLeft,
                    behavior: 'smooth',
                });
                setActiveSlide(clamped);
            }
        };

        return (
            <div
                className="relative rounded-[28px] border border-sky-400/25 p-5 sm:p-7 lg:p-9 overflow-hidden shadow-2xl"
                style={{
                    background:
                        'radial-gradient(ellipse 42% 40% at 10% 8%, rgba(14, 165, 233, 0.2), transparent 68%), radial-gradient(ellipse 42% 40% at 90% 10%, rgba(14, 165, 233, 0.16), transparent 68%), linear-gradient(180deg, #050d22 0%, #03091a 100%)',
                }}
            >
                {/* Top Header Bar */}
                <div className="relative mb-7">
                    {/* Left Brand Mark */}
                    <div className="hidden lg:flex lg:absolute lg:left-0 lg:top-0 flex-col items-start leading-none">
                        <span className="text-xl font-black tracking-tight text-white">
                            Examinan<span className="text-[#ff8c1a]">tt</span>
                        </span>
                        <svg viewBox="0 0 110 8" className="w-[88px] h-[5px] mt-0.5" fill="none" aria-hidden="true">
                            <path d="M2 6C30 1 72 1 108 5" stroke="#ff8c1a" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                    </div>

                    {/* Right Label */}
                    <div className="hidden lg:flex lg:absolute lg:right-0 lg:top-1.5 items-center gap-2.5">
                        <span className="text-xs sm:text-sm font-bold text-slate-200 whitespace-nowrap">
                            {rightLabel}
                        </span>
                        <span className="w-6 h-[2.5px] rounded-full bg-gradient-to-r from-[#ff8c1a] to-[#ff5500]" />
                    </div>

                    {/* Center Title Block */}
                    <div className="text-center lg:px-44">
                        {showBadge && (
                            <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-sky-300 border border-sky-400/60 bg-sky-500/10 shadow-[0_0_16px_rgba(56,189,248,0.2)] mb-2">
                                <Users size={13} />
                                Our Team
                            </span>
                        )}
                        <h3 className="text-2xl sm:text-3xl lg:text-[38px] font-black text-white tracking-tight leading-tight">
                            {title ? (
                                title
                            ) : (
                                <>
                                    Message from the{' '}
                                    <span className="relative inline-block">
                                        Examinan<span className="text-[#ff8c1a]">tt</span>
                                        <svg
                                            viewBox="0 0 160 10"
                                            className="absolute -bottom-1 left-0 w-full h-2"
                                            fill="none"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M2 7C48 1 112 1 158 6"
                                                stroke="#ff8c1a"
                                                strokeWidth="2.8"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                    </span>{' '}
                                    Team
                                </>
                            )}
                        </h3>
                        <div className="mt-2.5 flex items-center justify-center gap-3">
                            <span className="hidden sm:block w-14 h-px bg-sky-400/55" />
                            <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-slate-200">
                                {subtitle}
                            </p>
                            <span className="hidden sm:block w-14 h-px bg-sky-400/55" />
                        </div>
                    </div>
                </div>

                {/* Carousel Wrapper with Arrows */}
                <div className="relative">
                    {members.length > 1 && (
                        <>
                            <button
                                type="button"
                                aria-label="Previous team member"
                                onClick={() => scrollToIndex(activeSlide - 1)}
                                className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#071535]/95 border border-sky-400/45 text-white items-center justify-center hover:bg-blue-600 transition-colors shadow-lg cursor-pointer"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                type="button"
                                aria-label="Next team member"
                                onClick={() => scrollToIndex(activeSlide + 1)}
                                className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#071535]/95 border border-sky-400/45 text-white items-center justify-center hover:bg-blue-600 transition-colors shadow-lg cursor-pointer"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </>
                    )}

                    {/* Scrollable Track */}
                    <div
                        ref={scrollRef}
                        onScroll={handleScroll}
                        className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        {members.map((member) => {
                            const accent = ACCENT_STYLES[member.accent];
                            const RoleIcon = member.roleIcon;
                            const ExamIcon = member.examIcon;
                            return (
                                <article
                                    key={member.id}
                                    className="snap-start shrink-0 w-[88%] sm:w-[calc(50%-10px)] lg:w-[calc((100%-40px)/3)] rounded-2xl border border-sky-400/50 bg-[#050f26]/95 p-4 flex flex-col items-center text-center shadow-[0_12px_32px_rgba(0,0,0,0.45)] hover:border-sky-300/80 transition-colors"
                                >
                                    {/* Portrait Frame with Blue Halo & Orange Crescent Swoosh */}
                                    <div
                                        className="relative w-full aspect-[4/3.1] rounded-xl overflow-hidden mb-3.5 border border-white/5 flex items-end justify-center"
                                        style={{
                                            background:
                                                'radial-gradient(circle at 50% 42%, rgba(29, 98, 224, 0.72), rgba(7, 21, 56, 0.95) 68%)',
                                        }}
                                    >
                                        {member.photo ? (
                                            <img
                                                src={member.photo}
                                                alt={member.name}
                                                className="w-full h-full object-cover object-top"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center text-sky-200/80 pb-4">
                                                <div className="w-20 h-20 rounded-full bg-white/10 border border-sky-300/35 flex items-center justify-center mb-2">
                                                    <RoleIcon size={32} />
                                                </div>
                                                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-200/75">
                                                    {member.role}
                                                </span>
                                            </div>
                                        )}
                                        {/* Orange Bottom Crescent Accent */}
                                        <svg
                                            viewBox="0 0 320 68"
                                            preserveAspectRatio="none"
                                            className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-12 sm:h-14"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M0 44 C95 66, 235 66, 304 10 C295 46, 250 68, 160 68 L0 68 Z"
                                                fill={accent.swoosh}
                                            />
                                            <path
                                                d="M0 49 C105 70, 238 69, 320 18 L320 68 L0 68 Z"
                                                fill="#050f26"
                                            />
                                        </svg>
                                    </div>

                                    {/* Name */}
                                    <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">
                                        {member.name}
                                    </h4>

                                    {/* Role Badge */}
                                    <div
                                        className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border text-xs font-extrabold"
                                        style={{
                                            backgroundColor: accent.badgeBg,
                                            borderColor: accent.badgeBorder,
                                            color: accent.badgeText,
                                        }}
                                    >
                                        <RoleIcon size={13} />
                                        <span>{member.role}</span>
                                    </div>

                                    {/* Optional Department */}
                                    {member.department && (
                                        <p className="mt-1.5 text-[11px] italic text-slate-300">
                                            {member.department}
                                        </p>
                                    )}

                                    {/* Exams / Focus Line */}
                                    <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-200">
                                        <ExamIcon size={14} className="shrink-0 text-slate-200" />
                                        <span>{member.exams}</span>
                                    </div>

                                    {/* Quote Box */}
                                    <div className="mt-3.5 w-full flex-1 rounded-xl border border-sky-400/30 bg-[#040c1f]/90 px-3.5 py-3 text-left flex flex-col justify-between relative">
                                        <p className="text-xs italic text-slate-200 leading-relaxed pl-5 pr-2">
                                            <span
                                                className="absolute left-2.5 top-1 text-2xl font-black leading-none select-none"
                                                style={{ color: accent.quoteColor }}
                                                aria-hidden="true"
                                            >
                                                &ldquo;
                                            </span>
                                            {member.message}
                                        </p>
                                        <span
                                            className="self-end text-2xl font-black leading-none -mb-1 select-none"
                                            style={{ color: accent.quoteColor }}
                                            aria-hidden="true"
                                        >
                                            &rdquo;
                                        </span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>

                {/* Pagination Dots */}
                {members.length > 1 && (
                    <div className="mt-5 flex items-center justify-center gap-2">
                        {members.map((member, idx) => {
                            const isActive = idx === activeSlide;
                            return (
                                <button
                                    key={member.id}
                                    type="button"
                                    aria-label={`View ${member.name}`}
                                    onClick={() => scrollToIndex(idx)}
                                    className={`h-2.5 w-2.5 rounded-full transition-all cursor-pointer ${isActive
                                        ? 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.7)]'
                                        : 'bg-white/25 hover:bg-white/45'
                                        }`}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    const mapRecordToMember = (r: TeamMemberRecord): TeamMember => {
        const lowerName = (r.name || '').toLowerCase();
        const fallbackPhoto = lowerName.includes('aditya')
            ? directorImg
            : lowerName.includes('sudhanshu')
                ? sudhanshuImg
                : undefined;
        const roleLower = (r.role || '').toLowerCase();
        const roleIcon = roleLower.includes('ceo') || roleLower.includes('director')
            ? Crown
            : roleLower.includes('tech')
                ? Code2
                : roleLower.includes('cuet')
                    ? BookOpen
                    : roleLower.includes('academic') || roleLower.includes('neet') || roleLower.includes('jee')
                        ? GraduationCap
                        : Users;
        const examIcon = roleLower.includes('tech')
            ? Monitor
            : roleLower.includes('neet')
                ? Stethoscope
                : roleLower.includes('cuet')
                    ? Layers
                    : roleLower.includes('academic')
                        ? BookOpen
                        : Target;

        return {
            id: r.id,
            name: r.name,
            role: r.role,
            department: r.department || undefined,
            exams: r.exams || '',
            message: r.message,
            photo: r.photoUrl || fallbackPhoto,
            accent: r.accent || 'cyan',
            roleIcon,
            examIcon,
        };
    };

    const TestDevDept = () => {
        const navigate = useNavigate();
        const [remoteMembers, setRemoteMembers] = useState<TeamMemberRecord[]>([]);

        useEffect(() => {
            const unsubscribe = teamService.subscribe(
                (data) => setRemoteMembers(data),
                () => setRemoteMembers([])
            );
            return () => unsubscribe();
        }, []);

        const remoteLeadership = remoteMembers
            .filter((m) => m.section === 'leadership')
            .map(mapRecordToMember);
        const remoteAcademics = remoteMembers
            .filter((m) => m.section === 'academics')
            .map(mapRecordToMember);

        const leadershipList = remoteLeadership.length > 0 ? remoteLeadership : LEADERSHIP_TEAM;
        const academicsList = remoteAcademics.length > 0 ? remoteAcademics : ACADEMICS_TEAM;

        return (
            <section className="py-12 sm:py-16 bg-[#040814] text-white overflow-x-clip">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                    {/* 1. Leadership Team Carousel (live from Admin / Firestore, with default fallback) */}
                    <TeamCarousel
                        title="Meet The Minds Behind Every Test"
                        showBadge={false}
                        subtitle="The People Behind Your Preparation"
                        rightLabel="Our Leadership Team"
                        members={leadershipList}
                    />

                    {/* 2. Academics Department — Division Heads Carousel */}
                    <TeamCarousel
                        showBadge={true}
                        subtitle="Academics Department — Division Heads"
                        rightLabel="Academic Leadership"
                        members={academicsList}
                    />

                    {/* Feature Highlights + CTAs */}
                    <div className="pt-2 flex flex-col items-center gap-6">
                        <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-5">
                            {[
                                'Syllabus-Aligned Tests',
                                'Exam-Pattern Accurate',
                                'Multi-Stage Quality Checks',
                                'Designed for Rank Improvement',
                            ].map((b, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-2 text-slate-300 font-medium text-xs sm:text-sm whitespace-nowrap bg-white/[0.03] border border-white/5 px-3 py-1.5 rounded-lg"
                                >
                                    <ShieldCheck size={15} className="text-emerald-400 shrink-0" />
                                    <span>{b}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                            <button
                                type="button"
                                onClick={() => navigate('/resources')}
                                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-xs sm:text-sm transition-all shadow-md shadow-blue-600/20 w-full sm:w-auto active:scale-95 cursor-pointer"
                            >
                                View Sample Test Paper
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/test-series')}
                                className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/15 rounded-lg font-semibold text-xs sm:text-sm transition-all w-full sm:w-auto active:scale-95 cursor-pointer"
                            >
                                Try a Demo Test (Free)
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        );
    };

    export default TestDevDept;
