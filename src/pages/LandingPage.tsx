import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { getAllTestSeries, sortTestSeriesWithDemoFirst } from '../services/testSeriesService';
import type { TestSeries } from '../types/test.types';
import Navbar from '../components/landing/Navbar';
import HeroSlider from '../components/landing/HeroSlider';
import AISimulationSection from '../components/landing/AISimulationSection';
import PreparationEcosystemSection from '../components/landing/PreparationEcosystemSection';
import LiveClassroomSection from '../components/landing/LiveClassroomSection';
import ExamModesSection from '../components/landing/ExamModesSection';
import ContinueLearningSection from '../components/landing/ContinueLearningSection';
import PYQSection from '../components/landing/PYQSection';
import TestDevDept from '../components/landing/TestDevDept';
import CommunitySupportSection from '../components/landing/CommunitySupportSection';
import SocialProof from '../components/landing/SocialProof';
import Footer from '../components/landing/Footer';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Layers,
  BarChart3,
  Trophy,
  Target,
  Zap,
  Check,
  ArrowRight,
  Crown,
  Star,
  Flame,
} from 'lucide-react';
const EXAMS_LIST = [
  {
    name: 'NDA',
    students: '1,245+ Students',
    bgColor: 'bg-white',
    renderIcon: () => (
      <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 4L12 12C12 28 20 48 32 60C44 48 52 28 52 12L32 4Z" fill="#0B4F97" stroke="#D4AF37" strokeWidth="2" />
        <path d="M32 14V46" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
        <path d="M22 26C22 26 26 34 32 34C38 34 42 26 42 26" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" />
        <path d="M22 36C22 36 26 42 32 42C38 42 42 36 42 36" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="20" r="4" fill="#D4AF37" />
      </svg>
    )
  },
  {
    name: 'BOARDS',
    students: '3,876+ Students',
    bgColor: 'bg-white',
    renderIcon: () => (
      <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 50C18 45 32 48 32 48C32 48 46 45 58 50V16C46 11 32 14 32 14C32 14 18 11 6 16V50Z" fill="#10B981" stroke="#047857" strokeWidth="2" strokeLinejoin="round" />
        <path d="M32 14V48" stroke="#047857" strokeWidth="2" />
        <path d="M12 22H26" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M12 28H26" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M12 34H22" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M38 22H52" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M38 28H52" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M42 34H52" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  },
  {
    name: 'JEE MAINS/ADV',
    students: '8,765+ Students',
    bgColor: 'bg-white',
    renderIcon: () => (
      <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Circular joint head */}
        <circle cx="32" cy="14" r="4.5" stroke="#1D64D0" strokeWidth="3.5" fill="none" />
        <circle cx="32" cy="14" r="1.5" fill="#1D64D0" />
        {/* Left leg */}
        <path d="M29.5 17.5L18 52" stroke="#1D64D0" strokeWidth="4" strokeLinecap="round" />
        {/* Right leg */}
        <path d="M34.5 17.5L46 52" stroke="#1D64D0" strokeWidth="4" strokeLinecap="round" />
        {/* Curved arc (arch) */}
        <path d="M23 40C26 35 38 35 41 40" stroke="#1D64D0" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* Center screw dial */}
        <circle cx="32" cy="37" r="3" fill="#1D64D0" />
        <line x1="27" y1="37" x2="37" y2="37" stroke="#1D64D0" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  },
  {
    name: 'NEET UG',
    students: '6,432+ Students',
    bgColor: 'bg-white',
    renderIcon: () => (
      <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Strand 1 (Left to Right Wave) */}
        <path d="M20 12C20 22 44 22 44 32C44 42 20 42 20 52" stroke="#0EAD69" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* Strand 2 (Right to Left Wave) */}
        <path d="M44 12C44 22 20 22 20 32C20 42 44 42 44 52" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* Rungs (connecting bars) */}
        <line x1="23" y1="16" x2="41" y2="16" stroke="#34D399" strokeWidth="2" />
        <line x1="28" y1="24" x2="36" y2="24" stroke="#34D399" strokeWidth="2" />
        <line x1="28" y1="40" x2="36" y2="40" stroke="#34D399" strokeWidth="2" />
        <line x1="23" y1="48" x2="41" y2="48" stroke="#34D399" strokeWidth="2" />
      </svg>
    )
  },
  {
    name: 'SSC CGL',
    students: '9,876+ Students',
    bgColor: 'bg-white',
    renderIcon: () => (
      <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8 56H56" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
        <path d="M8 56V8" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
        <path d="M14 42L26 28L38 34L52 14" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M44 14H52V22" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="14" cy="42" r="3.5" fill="#7C3AED" />
        <circle cx="26" cy="28" r="3.5" fill="#7C3AED" />
        <circle cx="38" cy="34" r="3.5" fill="#7C3AED" />
        <circle cx="52" cy="14" r="3.5" fill="#7C3AED" />
      </svg>
    )
  },
  {
    name: 'BANKING (IBPS/SBI)',
    students: '4,321+ Students',
    bgColor: 'bg-white',
    renderIcon: () => (
      <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 8L6 20V24H58V20L32 8Z" fill="#1E40AF" stroke="#1E3A8A" strokeWidth="2" />
        <rect x="12" y="24" width="6" height="24" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
        <rect x="24" y="24" width="6" height="24" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
        <rect x="36" y="24" width="6" height="24" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
        <rect x="48" y="24" width="6" height="24" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
        <rect x="8" y="48" width="48" height="8" fill="#1E40AF" stroke="#1E3A8A" strokeWidth="2" />
      </svg>
    )
  },
  {
    name: 'RAILWAYS (RRB)',
    students: '5,621+ Students',
    bgColor: 'bg-white',
    renderIcon: () => (
      <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="14" y="10" width="36" height="40" rx="8" fill="#0D9488" stroke="#0f766e" strokeWidth="2" />
        <rect x="18" y="14" width="28" height="16" rx="4" fill="white" />
        <circle cx="22" cy="42" r="3.5" fill="white" />
        <circle cx="42" cy="42" r="3.5" fill="white" />
        <rect x="22" y="34" width="20" height="2.5" fill="white" />
      </svg>
    )
  },
  {
    name: 'DEFENCE (NDA/CDS)',
    students: '2,987+ Students',
    bgColor: 'bg-white',
    renderIcon: () => (
      <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 4L12 12C12 28 20 48 32 60C44 48 52 28 52 12L32 4Z" fill="#1D64D0" stroke="#0B4F97" strokeWidth="2" />
        <path d="M32 14V46" stroke="#0B4F97" strokeWidth="3" strokeLinecap="round" />
        <circle cx="32" cy="20" r="4" fill="#0B4F97" />
      </svg>
    )
  },
  {
    name: 'STATE PCS (UPSC)',
    students: '4,654+ Students',
    bgColor: 'bg-white',
    renderIcon: () => (
      <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="20" width="44" height="32" rx="4" fill="#4F46E5" stroke="#4338ca" strokeWidth="2" />
        <path d="M22 20V12C22 10.8954 22.8954 10 24 10H40C41.1046 10 42 10.8954 42 12V20" stroke="#4338ca" strokeWidth="3" />
        <rect x="28" y="30" width="8" height="6" rx="1" fill="#D4AF37" />
      </svg>
    )
  },
  {
    name: 'TEACHING (CTET/STET)',
    students: '3,210+ Students',
    bgColor: 'bg-white',
    renderIcon: () => (
      <svg className="w-8 h-8" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 8L58 20L32 32L6 20L32 8Z" fill="#0891B2" stroke="#0e7490" strokeWidth="2" />
        <path d="M16 25V39C16 43 23 46 32 46C41 46 48 43 48 39V25" stroke="#0e7490" strokeWidth="3" />
        <path d="M50 20V36C50 36 48 38 46 38" stroke="#D4AF37" strokeWidth="2" />
      </svg>
    )
  }
];

const LandingPage = () => {
  const navigate = useNavigate();
  const [testSeries, setTestSeries] = useState<TestSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -240, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 240, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const fetchTestSeries = async () => {
      try {
        const data = await getAllTestSeries({ status: 'published' });
        setTestSeries(sortTestSeriesWithDemoFirst(data));
      } catch (error) {
        console.error("Error fetching test series:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTestSeries();
  }, []);

  const handleBuy = (seriesId: string) => {
    navigate(`/test-series/${seriesId}`);
  };

  const tsScrollRef = useRef<HTMLDivElement>(null);
  const [tsActiveSlide, setTsActiveSlide] = useState(0);

  const handleTsScroll = () => {
    const el = tsScrollRef.current;
    if (!el) return;
    const cardW = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 20
      : el.clientWidth;
    setTsActiveSlide(Math.min(Math.max(Math.round(el.scrollLeft / Math.max(cardW, 1)), 0), Math.max(testSeries.length - 1, 0)));
  };

  const scrollTsTo = (idx: number) => {
    const el = tsScrollRef.current;
    if (!el) return;
    const clamped = Math.min(Math.max(idx, 0), Math.max(testSeries.length - 1, 0));
    const card = el.children[clamped] as HTMLElement | undefined;
    if (card) {
      el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' });
      setTsActiveSlide(clamped);
    }
  };

  const TS_THEMES = [
    {
      border: 'rgba(56, 189, 248, 0.72)',
      glow: '0 0 24px rgba(56, 189, 248, 0.22)',
      bg: 'radial-gradient(ellipse 80% 50% at 80% 10%, rgba(14, 165, 233, 0.24), transparent 65%), linear-gradient(175deg, #061838 0%, #050f24 100%)',
      badgeLabel: 'Bestseller',
      badgeBg: 'linear-gradient(90deg, #facc15, #f59e0b)',
      badgeText: '#1e1b04',
      badgeIcon: Crown,
      btnBg: 'linear-gradient(90deg, #2563eb, #0284c7)',
    },
    {
      border: 'rgba(168, 85, 247, 0.72)',
      glow: '0 0 24px rgba(168, 85, 247, 0.22)',
      bg: 'radial-gradient(ellipse 80% 50% at 80% 10%, rgba(139, 92, 246, 0.24), transparent 65%), linear-gradient(175deg, #161032 0%, #0a0c20 100%)',
      badgeLabel: 'Trending',
      badgeBg: 'linear-gradient(90deg, #a855f7, #6366f1)',
      badgeText: '#ffffff',
      badgeIcon: Zap,
      btnBg: 'linear-gradient(90deg, #7c3aed, #6366f1)',
    },
    {
      border: 'rgba(251, 146, 60, 0.72)',
      glow: '0 0 24px rgba(251, 146, 60, 0.22)',
      bg: 'radial-gradient(ellipse 80% 50% at 80% 10%, rgba(245, 158, 11, 0.24), transparent 65%), linear-gradient(175deg, #221409 0%, #0c1020 100%)',
      badgeLabel: 'High Demand',
      badgeBg: 'linear-gradient(90deg, #fbbf24, #f97316)',
      badgeText: '#1f1203',
      badgeIcon: Flame,
      btnBg: 'linear-gradient(90deg, #f59e0b, #ea580c)',
    },
    {
      border: 'rgba(96, 165, 250, 0.72)',
      glow: '0 0 24px rgba(59, 130, 246, 0.22)',
      bg: 'radial-gradient(ellipse 80% 50% at 80% 10%, rgba(59, 130, 246, 0.25), transparent 65%), linear-gradient(175deg, #07193a 0%, #050f24 100%)',
      badgeLabel: 'Most Attempted',
      badgeBg: 'linear-gradient(90deg, #38bdf8, #2563eb)',
      badgeText: '#ffffff',
      badgeIcon: Star,
      btnBg: 'linear-gradient(90deg, #0284c7, #2563eb)',
    },
  ];



  return (
    <div className="font-sans antialiased bg-[#070D1E] text-slate-100 selection:bg-[#1D64D0] selection:text-white">
      <Navbar />

      {/* 1 & 2. Hero Slider */}
      <HeroSlider />

      {/* Exams Running Strip / Slider Carousel */}
      <div className="w-full bg-[#0B152B]/90 py-10 px-4 sm:px-8 md:px-12 border-y border-[#17254E] relative select-none mt-2">
        {/* Upper right decorative curves */}
        <div className="absolute right-0 top-0 bottom-0 w-[240px] pointer-events-none z-10 overflow-hidden hidden md:block">
          <svg className="w-full h-full" viewBox="0 0 240 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M240 10 C140 30, 130 90, 240 120" stroke="#0B4F97" strokeWidth="8" strokeLinecap="round" fill="none" opacity="0.9" />
            <path d="M240 25 C160 45, 150 95, 240 115" stroke="#FF6B00" strokeWidth="20" strokeLinecap="round" fill="none" opacity="0.95" />
          </svg>
        </div>

        {/* EXAMS RUNNING Badge */}
        <div className="absolute top-0 left-8 md:left-14 -translate-y-1/2 bg-[#0B4F97] text-white text-[10px] sm:text-xs font-extrabold px-4 py-1.5 rounded-full flex items-center gap-1.5 uppercase tracking-wider z-20">
          <span>🔥</span> Exams Running
        </div>

        {/* Outer Wrapper for Slider and Buttons */}
        <div className="max-w-7xl mx-auto relative px-6 sm:px-8">

          {/* Left Arrow Button */}
          <button
            onClick={scrollLeft}
            className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#0E1B38] rounded-full flex items-center justify-center border border-[#1E3360] text-slate-300 hover:text-white transition-all z-20 hover:scale-110 active:scale-95"
            title="Scroll Left"
          >
            <ChevronLeft size={20} className="stroke-[2.5]" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={scrollRight}
            className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#0E1B38] rounded-full flex items-center justify-center border border-[#1E3360] text-slate-300 hover:text-white transition-all z-20 hover:scale-110 active:scale-95"
            title="Scroll Right"
          >
            <ChevronRight size={20} className="stroke-[2.5]" />
          </button>

          {/* Carousel Slider */}
          <div
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto scroll-smooth [&::-webkit-scrollbar]:hidden [scrollbar-width:none] py-4 px-2 w-full"
          >
            {EXAMS_LIST.map((exam, idx) => {
              return (
                <div
                  key={idx}
                  className="relative flex items-center p-4 pt-6 bg-[#0E1B38] border border-[#1E3360] rounded-md w-[210px] shrink-0 hover:scale-[1.02] hover:border-blue-500/50 transition-all duration-300 shadow-lg"
                >
                  {/* LIVE Badge */}
                  <span className="absolute top-2.5 left-3 bg-[#FF6B00] text-white text-[8px] font-black px-1.5 py-0.5 rounded-md leading-none">
                    LIVE
                  </span>

                  <div className="flex items-center gap-3 w-full mt-1.5">
                    {/* Icon wrapper */}
                    <div className={`p-1.5 rounded-md ${exam.bgColor} flex items-center justify-center shrink-0 w-12 h-12`}>
                      {exam.renderIcon()}
                    </div>
                    {/* Text content */}
                    <div className="flex flex-col min-w-0">
                      <span className="text-[12px] font-extrabold text-white tracking-wide uppercase truncate leading-tight">
                        {exam.name}
                      </span>
                      <span className="text-[9px] font-bold text-orange-400 mt-1 leading-none">
                        Live Tests
                      </span>
                      <span className="text-[9px] font-medium text-slate-400 mt-1.5 leading-none">
                        {exam.students}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {/* 3. AI Analysis and Real Exam Simulation Demo */}
      <AISimulationSection />

      {/* Preparation Ecosystem */}
      <PreparationEcosystemSection />

      {/* 4. Live Classroom / Admission Batch Section */}
      <LiveClassroomSection />

      {/* Exam Mode 01 (CBT) & Exam Mode 02 (OMR) */}
      <ExamModesSection />

      {/* 6. Test Series Section */}
      <section
        id="test-series"
        className="pt-10 pb-14 sm:pt-14 sm:pb-18 text-white scroll-mt-24 relative overflow-x-clip"
        style={{
          background:
            'radial-gradient(ellipse 50% 40% at 50% 0%, rgba(29, 78, 216, 0.22), transparent 70%), linear-gradient(180deg, #040b1d 0%, #060f26 55%, #040917 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* HEADER with Decorative Side Icons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="relative text-center mb-8 sm:mb-10"
          >
            {/* Left Decorative Checklist SVG */}
            <div className="hidden lg:block pointer-events-none select-none absolute left-2 top-0 w-28 xl:w-32 opacity-90">
              <svg viewBox="0 0 140 120" className="w-full h-auto drop-shadow-[0_10px_24px_rgba(56,189,248,0.35)]" aria-hidden="true">
                <g transform="rotate(-12 64 60)">
                  <rect x="26" y="18" width="70" height="84" rx="10" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="2.5" />
                  <rect x="38" y="34" width="12" height="12" rx="3" fill="#0ea5e9" opacity="0.35" stroke="#7dd3fc" strokeWidth="1.5" />
                  <path d="M41 40l2.5 2.5 4.5-5" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" fill="none" />
                  <rect x="56" y="38" width="28" height="4" rx="2" fill="#93c5fd" />
                  <rect x="38" y="54" width="12" height="12" rx="3" fill="#0ea5e9" opacity="0.35" stroke="#7dd3fc" strokeWidth="1.5" />
                  <path d="M41 60l2.5 2.5 4.5-5" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" fill="none" />
                  <rect x="56" y="58" width="28" height="4" rx="2" fill="#93c5fd" />
                  <rect x="38" y="74" width="12" height="12" rx="3" fill="#0ea5e9" opacity="0.2" stroke="#7dd3fc" strokeWidth="1.5" />
                  <rect x="56" y="78" width="22" height="4" rx="2" fill="#60a5fa" />
                </g>
                <polygon points="94,68 94,96 102,88 109,98 114,95 107,85 117,85" fill="#0f172a" stroke="#7dd3fc" strokeWidth="1.8" strokeLinejoin="round" />
              </svg>
            </div>

            {/* Right Decorative Trophy SVG */}
            <div className="hidden lg:block pointer-events-none select-none absolute right-2 top-0 w-28 xl:w-32 opacity-95">
              <svg viewBox="0 0 140 120" className="w-full h-auto drop-shadow-[0_10px_28px_rgba(56,189,248,0.38)]" aria-hidden="true">
                <path d="M44 26h52v24c0 16-11 29-26 29s-26-13-26-29V26z" fill="#3b82f6" stroke="#93c5fd" strokeWidth="2.5" />
                <path d="M44 34H30c0 16 6 24 16 24M96 34h14c0 16-6 24-16 24" fill="none" stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" />
                <rect x="64" y="79" width="12" height="14" rx="2" fill="#60a5fa" />
                <rect x="48" y="93" width="44" height="11" rx="4" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2" />
                <polygon points="70,38 74,47 84,48 76,54 78,64 70,59 62,64 64,54 56,48 66,47" fill="#facc15" />
              </svg>
            </div>

            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-slate-100 bg-[#0b1836] border border-sky-400/40 px-4 py-1 rounded-full tracking-widest uppercase mb-3 shadow-sm">
              <span>🔥</span> Popular Test Series
            </span>

            <h3 className="text-3xl sm:text-4xl lg:text-[46px] font-black text-white tracking-tight leading-tight flex items-center justify-center gap-2 sm:gap-3">

              <span>
                Most Preferred{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-blue-400 to-sky-300">
                  Test Series
                </span>
              </span>

            </h3>

            <p className="mt-2.5 text-slate-300 max-w-xl mx-auto text-xs sm:text-sm leading-relaxed">
              Practice with our expert-curated test series, trusted by thousands of serious aspirants across India.
            </p>
          </motion.div>

          {/* CONTENT */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-700 border-t-[#1D64D0]"></div>
            </div>
          ) : testSeries.length > 0 ? (
            <>
              <div className="relative">
                {testSeries.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous test series"
                      onClick={() => scrollTsTo(tsActiveSlide - 1)}
                      className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#071535]/95 border border-sky-400/50 text-white items-center justify-center hover:bg-blue-600 transition-colors shadow-lg cursor-pointer"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      aria-label="Next test series"
                      onClick={() => scrollTsTo(tsActiveSlide + 1)}
                      className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#071535]/95 border border-sky-400/50 text-white items-center justify-center hover:bg-blue-600 transition-colors shadow-lg cursor-pointer"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}

                <div
                  ref={tsScrollRef}
                  onScroll={handleTsScroll}
                  className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {testSeries.map((series, index) => {
                    const theme = TS_THEMES[index % TS_THEMES.length];
                    const BadgeIcon = theme.badgeIcon;
                    const isFree =
                      series.name?.toLowerCase().includes('demo') ||
                      (series as any).isDemo ||
                      series.pricing?.type === 'free' ||
                      !series.pricing?.amount;
                    const totalTests = series.stats?.totalTests || 0;
                    const sellPrice = series.pricing?.amount || 0;
                    const mrp =
                      series.pricing?.originalAmount && series.pricing.originalAmount > sellPrice
                        ? series.pricing.originalAmount
                        : Math.round(sellPrice * 1.5);
                    const offPct = mrp > sellPrice && mrp > 0 ? Math.round(((mrp - sellPrice) / mrp) * 100) : 0;

                    return (
                      <article
                        key={series.id}
                        style={{
                          background: theme.bg,
                          borderColor: theme.border,
                          boxShadow: theme.glow,
                        }}
                        className="group snap-start shrink-0 w-[88%] sm:w-[calc(50%-10px)] lg:w-[calc((100%-40px)/3)] xl:w-[calc((100%-60px)/4)] rounded-2xl border p-4 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
                      >
                        <div>
                          {/* Top Badges */}
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black shadow-sm whitespace-nowrap"
                              style={{
                                background: isFree ? 'linear-gradient(90deg, #38bdf8, #2563eb)' : theme.badgeBg,
                                color: isFree ? '#ffffff' : theme.badgeText,
                              }}
                            >
                              <BadgeIcon size={11} />
                              {isFree ? 'Free Demo' : theme.badgeLabel}
                            </span>
                            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-slate-100 truncate max-w-[130px]">
                              {series.examCategory || 'Exam Prep'}
                            </span>
                          </div>

                          {/* Optional Thumbnail Preview */}
                          {series.thumbnailUrl && (
                            <div className="w-full h-28 rounded-xl overflow-hidden mb-3 border border-white/10 bg-slate-900">
                              <img
                                src={series.thumbnailUrl}
                                alt={series.name}
                                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                                loading="lazy"
                              />
                            </div>
                          )}

                          {/* Title */}
                          <h4 className="text-lg sm:text-xl font-black text-white leading-tight line-clamp-2 min-h-[2.8rem]">
                            {series.name}
                          </h4>

                          {/* Dynamic Tier Ribbon */}
                          {(() => {
                            const lower = (series.name || '').toLowerCase();
                            const isSilver = lower.includes('silver');
                            const isPlatinum = lower.includes('platinum');
                            const isGold = lower.includes('gold');
                            const label = isSilver
                              ? 'Silver Test Series'
                              : isPlatinum
                                ? 'Platinum Test Series'
                                : isGold
                                  ? 'Gold Test Series'
                                  : 'Official Test Series';
                            const cls = isSilver
                              ? 'bg-gradient-to-r from-slate-200 via-slate-100 to-slate-300 text-slate-900'
                              : isPlatinum
                                ? 'bg-gradient-to-r from-sky-200 via-white to-sky-300 text-slate-900'
                                : isGold
                                  ? 'bg-gradient-to-r from-[#fef08a] via-[#facc15] to-[#f59e0b] text-[#1f1602]'
                                  : 'bg-blue-500/20 border border-blue-400/40 text-sky-200';
                            return (
                              <div className={`mt-2 mb-3 inline-flex items-center px-3 py-1 rounded-full text-[11px] font-black shadow-sm ${cls}`}>
                                {label}
                              </div>
                            );
                          })()}

                          {/* 4-Column Mini Stats */}
                          <div className="grid grid-cols-4 divide-x divide-white/10 rounded-xl bg-black/30 border border-white/10 py-2 px-1 mb-3 text-center">
                            <div className="px-1">
                              <FileText size={13} className="mx-auto text-sky-300 mb-0.5" />
                              <p className="text-[10px] font-extrabold text-white leading-tight">
                                {totalTests > 0 ? `${totalTests}+` : '100+'}
                              </p>
                              <p className="text-[9px] text-slate-300 leading-tight">Tests</p>
                            </div>
                            <div className="px-1">
                              <Layers size={13} className="mx-auto text-sky-300 mb-0.5" />
                              <p className="text-[10px] font-extrabold text-white leading-tight">Full</p>
                              <p className="text-[9px] text-slate-300 leading-tight">Mocks</p>
                            </div>
                            <div className="px-1">
                              <BarChart3 size={13} className="mx-auto text-sky-300 mb-0.5" />
                              <p className="text-[10px] font-extrabold text-white leading-tight">AI</p>
                              <p className="text-[9px] text-slate-300 leading-tight">Analysis</p>
                            </div>
                            <div className="px-1">
                              <Trophy size={13} className="mx-auto text-amber-400 mb-0.5" />
                              <p className="text-[10px] font-extrabold text-white leading-tight">AIR</p>
                              <p className="text-[9px] text-slate-300 leading-tight">Ranking</p>
                            </div>
                          </div>

                          {/* 3 Key Highlights */}
                          <ul className="space-y-1.5 text-[11px] text-slate-200 mb-4">
                            <li className="flex items-start gap-2">
                              <span
                                className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5"
                                style={{ backgroundColor: '#16a34a' }}
                              >
                                <Check size={10} strokeWidth={3} />
                              </span>
                              <span>Latest Exam Pattern &amp; Syllabus</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span
                                className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5"
                                style={{ backgroundColor: '#16a34a' }}
                              >
                                <Check size={10} strokeWidth={3} />
                              </span>
                              <span>Subject, Unit &amp; Full-Length Mocks</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span
                                className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5"
                                style={{ backgroundColor: '#16a34a' }}
                              >
                                <Check size={10} strokeWidth={3} />
                              </span>
                              <span>Detailed Solutions &amp; Analytics</span>
                            </li>
                          </ul>
                        </div>

                        {/* Price + CTA Row */}
                        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                          <div>
                            {isFree ? (
                              <span className="text-lg font-black" style={{ color: '#34d399' }}>
                                Free
                              </span>
                            ) : (
                              <>
                                <div className="flex items-baseline gap-1.5">
                                  <span className="text-xl font-black text-white leading-none">
                                    ₹{series.pricing?.amount}
                                  </span>
                                  <span className="text-[11px] text-slate-400 line-through">
                                    ₹{mrp}
                                  </span>
                                </div>
                                <span className="mt-1 inline-block px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-400 text-slate-950">
                                  {offPct}% OFF
                                </span>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleBuy(series.id)}
                            style={{ background: theme.btnBg }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold text-white border border-white/25 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shadow-md"
                          >
                            <span>Explore Series</span>
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* Pagination Dots */}
              {testSeries.length > 1 && (
                <div className="mt-5 flex items-center justify-center gap-2">
                  {testSeries.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`View ${s.name}`}
                      onClick={() => scrollTsTo(idx)}
                      className={`h-2.5 w-2.5 rounded-full transition-all cursor-pointer ${idx === tsActiveSlide
                          ? 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.75)]'
                          : 'bg-white/25 hover:bg-white/45'
                        }`}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <div className="inline-block p-8 bg-[#0B152B] rounded-3xl shadow-xl border border-[#17254E]">
                <h3 className="text-2xl font-black text-white mb-2">Coming Soon</h3>
                <p className="text-slate-400 max-w-sm mx-auto text-sm">
                  Our expert faculty is currently crafting premium test series. Stay tuned for updates!
                </p>
              </div>
            </div>
          )}

          {/* Bottom 4-Item Trust Strip */}
          <div className="mt-8 rounded-2xl border border-sky-400/25 bg-[#091530]/85 px-4 sm:px-6 py-3.5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:divide-x lg:divide-white/15">
              {[
                { icon: Target, title: 'Exam-Specific', desc: 'Preparation' },
                { icon: Layers, title: 'Multi-Level', desc: 'Test Structure' },
                { icon: BarChart3, title: 'In-Depth', desc: 'Performance Analysis' },
                { icon: Zap, title: 'Real Exam', desc: 'Like Experience' },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className={`flex items-center justify-center gap-3 ${idx > 0 ? 'lg:pl-4' : ''}`}
                  >
                    <span className="w-9 h-9 rounded-full border border-sky-400/40 bg-sky-500/10 flex items-center justify-center text-sky-300 shrink-0">
                      <Icon size={17} />
                    </span>
                    <div className="leading-tight">
                      <p className="text-xs sm:text-sm font-extrabold text-white">{item.title}</p>
                      <p className="text-[11px] text-slate-300">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Centered CTA */}
          <div className="mt-7 flex items-center justify-center gap-4">
            <span className="hidden sm:block h-px flex-1 max-w-[200px] bg-gradient-to-r from-transparent to-sky-400/45" />
            <button
              type="button"
              onClick={() => navigate('/test-series')}
              className="inline-flex items-center gap-2.5 px-8 py-3 rounded-full bg-gradient-to-b from-[#1d4ed8] to-[#0f2964] hover:from-[#2563eb] hover:to-[#1d4ed8] text-white text-sm sm:text-base font-extrabold border border-sky-300/70 shadow-[0_0_24px_rgba(56,189,248,0.4)] transition-all cursor-pointer"
            >
              <Layers size={18} />
              <span>View All Test Series</span>
              <ArrowRight size={17} />
            </button>
            <span className="hidden sm:block h-px flex-1 max-w-[200px] bg-gradient-to-l from-transparent to-sky-400/45" />
          </div>
        </div>
      </section>

      {/* Trending Test series / PYQs (Resources) */}
      <PYQSection />

      {/* Community & Support */}
      <CommunitySupportSection />

      {/* Social Proof & Final CTA */}
      <SocialProof />

      {/* Our Team (Leadership & Academics) */}
      <TestDevDept />

      {/* 7. Footer */}
      <Footer />
    </div>
  );
};

export default LandingPage;
