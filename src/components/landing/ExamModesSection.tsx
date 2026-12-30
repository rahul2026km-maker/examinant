import { useState } from 'react';
import {
  Monitor,
  Layers,
  GraduationCap,
  Brain,
  BookOpen,
  Target,
  Printer,
  PenLine,
  CheckCircle2,
  UploadCloud,
  Zap,
  BarChart3,
  Trophy,
  Clock,
  Flag,
  LayoutGrid,
  ArrowRight,
  Check,
  Star,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CBT_STEPS = [
  {
    num: '1',
    title: 'Start Your Test',
    desc: 'Select your test and begin on the Examinantt app or website.',
    color: '#2563eb',
  },
  {
    num: '2',
    title: 'Attempt Questions',
    desc: 'Read questions and select your answers directly on screen.',
    color: '#f59e0b',
  },
  {
    num: '3',
    title: 'Real Exam Interface',
    desc: 'Use timer, question palette and mark questions for review.',
    color: '#2563eb',
  },
  {
    num: '4',
    title: 'Automatic Submission',
    desc: 'The test is submitted automatically when time is over.',
    color: '#f59e0b',
  },
  {
    num: '5',
    title: 'Get Your Result',
    desc: 'View your score, detailed solutions and performance analytics.',
    color: '#2563eb',
  },
];

const CBT_FEATURES = [
  {
    title: 'Expert-Designed Tests',
    desc: 'Exam-focused questions curated by subject experts.',
    icon: GraduationCap,
    border: 'rgba(251, 146, 60, 0.55)',
    iconBg: 'rgba(245, 158, 11, 0.16)',
    iconColor: '#fbbf24',
  },
  {
    title: 'AI-Enabled Analytics',
    desc: 'Real + gamified analysis to track and improve your preparation.',
    icon: Brain,
    border: 'rgba(56, 189, 248, 0.55)',
    iconBg: 'rgba(14, 165, 233, 0.16)',
    iconColor: '#38bdf8',
  },
  {
    title: 'All Types of Tests',
    desc: 'Chapter-wise, unit-wise, subject-wise and full-length tests.',
    icon: Layers,
    border: 'rgba(251, 146, 60, 0.55)',
    iconBg: 'rgba(245, 158, 11, 0.16)',
    iconColor: '#fbbf24',
  },
  {
    title: 'Detailed Solutions',
    desc: 'Step-by-step explanations for every single question.',
    icon: BookOpen,
    border: 'rgba(56, 189, 248, 0.55)',
    iconBg: 'rgba(14, 165, 233, 0.16)',
    iconColor: '#38bdf8',
  },
];

const CBT_COVERAGE = [
  { icon: BookOpen, title: 'Chapter-wise Test', desc: 'Build strong concepts' },
  { icon: Layers, title: 'Unit-wise Test', desc: 'Complete unit practice' },
  { icon: LayoutGrid, title: 'Subject-wise Test', desc: 'Assess full subject' },
  { icon: Clock, title: 'Full-length Mock Test', desc: 'Real exam experience' },
];

const OMR_FLOW = [
  { icon: Monitor, title: 'Start Test', sub: 'Online', tone: 'blue' },
  { icon: Printer, title: 'Print', sub: 'OMR Sheet', tone: 'amber' },
  { icon: PenLine, title: 'Mark Answers', sub: 'on OMR', tone: 'blue' },
  { icon: CheckCircle2, title: 'Auto', sub: 'Submit', tone: 'amber' },
  { icon: UploadCloud, title: 'Upload OMR', sub: '& Get Result', tone: 'blue' },
];

const OMR_FEATURES = [
  {
    title: 'Expert-Designed Tests',
    desc: 'Exam-focused & high-quality questions by subject experts.',
    icon: GraduationCap,
    border: 'rgba(251, 146, 60, 0.55)',
    iconBg: 'rgba(245, 158, 11, 0.16)',
    iconColor: '#fbbf24',
  },
  {
    title: 'AI-Enabled Analytics',
    desc: 'Real + gamified analysis to track and improve your preparation.',
    icon: Brain,
    border: 'rgba(56, 189, 248, 0.55)',
    iconBg: 'rgba(14, 165, 233, 0.16)',
    iconColor: '#38bdf8',
  },
  {
    title: 'All Types of Tests',
    desc: 'Chapter-wise, unit-wise, subject-wise and full-length tests.',
    icon: Layers,
    border: 'rgba(251, 146, 60, 0.55)',
    iconBg: 'rgba(245, 158, 11, 0.16)',
    iconColor: '#fbbf24',
  },
  {
    title: 'Real Exam Interface',
    desc: 'Actual exam-like layout, timer and question navigation.',
    icon: Monitor,
    border: 'rgba(56, 189, 248, 0.55)',
    iconBg: 'rgba(14, 165, 233, 0.16)',
    iconColor: '#38bdf8',
  },
  {
    title: 'Detailed Solutions',
    desc: 'Step-by-step explanations for every single question.',
    icon: BookOpen,
    border: 'rgba(251, 146, 60, 0.55)',
    iconBg: 'rgba(245, 158, 11, 0.16)',
    iconColor: '#fbbf24',
  },
];

const OMR_BENEFITS = [
  { icon: Target, title: 'Real Exam Practice', desc: 'with physical OMR' },
  { icon: Zap, title: 'Accurate &', desc: 'AI-Powered Results' },
  { icon: BarChart3, title: 'In-depth Performance', desc: 'Analysis' },
  { icon: Trophy, title: 'Track, Improve', desc: 'and Stay Motivated' },
];

const SAMPLE_OPTIONS = [
  'A. Deccan Plateau',
  'B. Tibetan Plateau',
  'C. Brazilian Plateau',
  'D. Colorado Plateau',
];

const OMR_ROWS_LEFT = [
  { q: 1, filled: 1 },
  { q: 2, filled: 0 },
  { q: 3, filled: 2 },
  { q: 4, filled: 1 },
  { q: 5, filled: 3 },
  { q: 6, filled: 0 },
  { q: 7, filled: 2 },
];

const OMR_ROWS_RIGHT = [
  { q: 16, filled: 0 },
  { q: 17, filled: 1 },
  { q: 18, filled: 3 },
  { q: 19, filled: 2 },
  { q: 20, filled: 1 },
  { q: 21, filled: 0 },
  { q: 22, filled: 2 },
];

export default function ExamModesSection() {
  const navigate = useNavigate();
  const [selectedOpt, setSelectedOpt] = useState<number | null>(1);
  const [marked, setMarked] = useState(false);

  return (
    <div className="bg-[#040918] text-white overflow-x-clip">
      {/* ── EXAM MODE 01: COMPUTER-BASED TEST (CBT) ── */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="relative rounded-[28px] border border-sky-400/25 p-5 sm:p-7 lg:p-9 overflow-hidden shadow-2xl"
            style={{
              background:
                'radial-gradient(ellipse 40% 40% at 8% 10%, rgba(14, 165, 233, 0.18), transparent 68%), radial-gradient(ellipse 38% 36% at 92% 14%, rgba(245, 158, 11, 0.16), transparent 68%), linear-gradient(180deg, #061028 0%, #040a1a 100%)',
            }}
          >
            {/* Header */}
            <div className="text-center mb-7 sm:mb-9">
              <div className="flex flex-wrap items-center justify-center gap-2.5 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-sky-200 border border-sky-400/60 bg-blue-600/20 shadow-[0_0_14px_rgba(56,189,248,0.22)]">
                  <Layers size={13} />
                  Test Series – Exam Mode 01
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold text-amber-200 border border-orange-400/70 bg-orange-500/15 shadow-[0_0_14px_rgba(255,122,0,0.22)]">
                  <Monitor size={13} />
                  Computer-Based Test (CBT)
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-white leading-tight">
                Experience the <span className="text-[#ff9824]">Real Exam.</span>{' '}
                Practice Digitally.
              </h2>

              <div className="mt-2.5 flex items-center justify-center gap-3">
                <span className="hidden sm:block w-14 h-px bg-sky-400/40" />
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                  A computer-based examination environment designed to simulate
                  the actual exam experience with live timer, question palette,
                  and instant analytics.
                </p>
                <span className="hidden sm:block w-14 h-px bg-sky-400/40" />
              </div>
            </div>

            {/* 3-Column Main Showcase */}
            <div className="grid grid-cols-1 lg:grid-cols-[0.82fr_1.48fr_0.82fr] gap-5 xl:gap-6 items-center">
              {/* LEFT: How CBT Works? */}
              <div className="rounded-2xl border border-orange-400/50 bg-[#06122c]/90 p-4 sm:p-5 shadow-[0_0_24px_rgba(255,122,0,0.12)]">
                <h3 className="text-base sm:text-lg font-black text-white mb-4">
                  How CBT Works?
                </h3>
                <ol className="relative space-y-3.5">
                  <span
                    aria-hidden="true"
                    className="absolute left-[13px] top-3 bottom-3 w-px border-l border-dashed border-sky-400/40"
                  />
                  {CBT_STEPS.map((step) => (
                    <li key={step.num} className="relative flex items-start gap-3">
                      <span
                        className="relative z-10 w-7 h-7 rounded-full text-xs font-black text-white flex items-center justify-center shrink-0 shadow"
                        style={{ backgroundColor: step.color }}
                      >
                        {step.num}
                      </span>
                      <div className="leading-snug">
                        <p className="text-xs sm:text-[13px] font-extrabold text-amber-300">
                          {step.title}
                        </p>
                        <p className="text-[11px] text-slate-300 mt-0.5">
                          {step.desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* CENTER: Interactive CBT Laptop Mockup */}
              <div className="flex flex-col items-center">
                <div className="self-end mb-2.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-orange-400/70 bg-[#1c130a] text-amber-200 text-[11px] font-extrabold shadow-[0_0_16px_rgba(255,122,0,0.28)]">
                  <Target size={14} className="text-amber-400" />
                  Real Exam Interface
                </div>

                <div className="w-full rounded-2xl border-[3px] border-slate-300/70 bg-[#0b1733] overflow-hidden shadow-[0_18px_45px_rgba(0,0,0,0.65),0_0_32px_rgba(255,122,0,0.18)]">
                  {/* Top Browser/Exam Bar */}
                  <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-[#071128] border-b border-white/10 text-[11px]">
                    <span className="font-black text-white truncate">
                      Examinan<span className="text-[#ff9824]">tt</span>
                    </span>
                    <span className="hidden sm:inline font-bold text-slate-200 truncate">
                      CUET UG 2027 – Mock Test 01
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 text-amber-300 font-bold text-[10px]">
                        <Clock size={11} /> 00:14:58
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('/test-series')}
                        className="px-2.5 py-0.5 rounded-md bg-orange-500 hover:bg-orange-400 text-slate-950 font-black text-[10px] cursor-pointer"
                      >
                        Submit
                      </button>
                    </div>
                  </div>

                  {/* Mock Test Body */}
                  <div className="grid grid-cols-1 sm:grid-cols-[1.45fr_0.9fr] gap-2.5 p-2.5 sm:p-3 bg-[#e2e8f0]">
                    {/* Question Panel */}
                    <div className="rounded-xl bg-white p-3 text-slate-900 flex flex-col justify-between shadow-sm">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[9.5px] font-bold">
                            General Awareness
                          </span>
                          <span className="px-2 py-0.5 rounded bg-sky-100 text-blue-700 text-[9.5px] font-bold">
                            MCQ
                          </span>
                        </div>
                        <p className="text-[10px] font-semibold text-slate-500">
                          Question 1 of 25
                        </p>
                        <p className="text-xs font-extrabold text-slate-900 mt-1 mb-2.5">
                          Which is the largest plateau in the world?
                        </p>

                        <div className="space-y-1.5">
                          {SAMPLE_OPTIONS.map((opt, idx) => {
                            const active = selectedOpt === idx;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setSelectedOpt(idx)}
                                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left text-[11px] font-semibold transition-all cursor-pointer ${
                                  active
                                    ? 'bg-sky-50 border-blue-500 text-blue-900'
                                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                <span
                                  className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                    active
                                      ? 'border-blue-600'
                                      : 'border-slate-400'
                                  }`}
                                >
                                  {active && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                                  )}
                                </span>
                                <span className="truncate">{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-200 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setMarked((m) => !m)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10px] font-bold cursor-pointer ${
                            marked
                              ? 'bg-purple-100 border-purple-400 text-purple-800'
                              : 'bg-slate-100 border-slate-300 text-slate-700'
                          }`}
                        >
                          <Flag size={10} />
                          {marked ? 'Marked' : 'Mark for Review'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOpt(null);
                            setMarked(false);
                          }}
                          className="px-2.5 py-1 rounded-md border border-slate-300 bg-white text-slate-700 text-[10px] font-bold cursor-pointer hover:bg-slate-50"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    {/* Question Palette */}
                    <div className="rounded-xl bg-white p-2.5 text-slate-900 shadow-sm">
                      <p className="text-[11px] font-extrabold text-slate-800 mb-1.5">
                        Question Palette
                      </p>
                      <div className="grid grid-cols-2 gap-1 text-[9px] text-slate-600 mb-2">
                        <span className="flex items-center gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-sm inline-block"
                            style={{ backgroundColor: '#16a34a' }}
                          />
                          Answered
                        </span>
                        <span className="flex items-center gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-sm inline-block"
                            style={{ backgroundColor: '#7c3aed' }}
                          />
                          Marked
                        </span>
                      </div>
                      <div className="grid grid-cols-5 gap-1">
                        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
                          const isQ1Answered = n === 1 && selectedOpt !== null && !marked;
                          const isQ1Marked = n === 1 && marked;
                          const isStaticMarked = n === 3;
                          const bg = isQ1Marked || isStaticMarked
                            ? '#7c3aed'
                            : isQ1Answered
                            ? '#16a34a'
                            : n === 2
                            ? '#ef4444'
                            : '#f1f5f9';
                          const text =
                            isQ1Marked || isStaticMarked || isQ1Answered || n === 2
                              ? '#ffffff'
                              : '#334155';
                          return (
                            <span
                              key={n}
                              className="h-6 rounded text-[10px] font-bold flex items-center justify-center border border-slate-200"
                              style={{ backgroundColor: bg, color: text }}
                            >
                              {n}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
                {/* Laptop Base Bar */}
                <div className="w-[104%] h-3 rounded-b-xl bg-gradient-to-b from-slate-300 to-slate-500 shadow-[0_8px_22px_rgba(255,122,0,0.45)]" />
              </div>

              {/* RIGHT: 4 Feature Cards */}
              <div className="space-y-3">
                {CBT_FEATURES.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      style={{ borderColor: feat.border }}
                      className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#07132d]/90 border shadow-lg"
                    >
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: feat.iconBg,
                          color: feat.iconColor,
                        }}
                      >
                        <Icon size={20} />
                      </span>
                      <div className="leading-snug min-w-0">
                        <p className="text-xs sm:text-[13px] font-extrabold text-white">
                          {feat.title}
                        </p>
                        <p className="text-[11px] text-slate-300 mt-0.5">
                          {feat.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Strip: Test Coverage */}
            <div className="mt-7 rounded-2xl border border-sky-400/25 bg-[#081532]/90 p-3 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <span className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ff9e24] to-[#ea580c] text-slate-950 text-xs sm:text-sm font-black shrink-0 shadow-md">
                <Target size={16} />
                Test Coverage
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
                {CBT_COVERAGE.map((cov, idx) => {
                  const Icon = cov.icon;
                  return (
                    <div
                      key={cov.title}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300 flex items-center justify-center shrink-0">
                          <Icon size={17} />
                        </span>
                        <div className="leading-tight min-w-0">
                          <p className="text-xs font-extrabold text-white truncate">
                            {cov.title}
                          </p>
                          <p className="text-[10.5px] text-slate-300 truncate">
                            {cov.desc}
                          </p>
                        </div>
                      </div>
                      {idx < CBT_COVERAGE.length - 1 && (
                        <ArrowRight
                          size={15}
                          className="hidden lg:block text-amber-400 shrink-0"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── EXAM MODE 02: OMR-BASED ONLINE TEST ── */}
      <section className="pb-12 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="relative rounded-[28px] border border-sky-400/25 p-5 sm:p-7 lg:p-9 overflow-hidden shadow-2xl"
            style={{
              background:
                'radial-gradient(ellipse 40% 40% at 8% 12%, rgba(245, 158, 11, 0.16), transparent 68%), radial-gradient(ellipse 38% 36% at 92% 10%, rgba(14, 165, 233, 0.18), transparent 68%), linear-gradient(180deg, #061028 0%, #040a1a 100%)',
            }}
          >
            {/* Header */}
            <div className="text-center mb-6 sm:mb-8">
              <div className="flex flex-wrap items-center justify-center gap-2.5 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-sky-200 border border-sky-400/60 bg-blue-600/20 shadow-[0_0_14px_rgba(56,189,248,0.22)]">
                  <Layers size={13} />
                  Test Series – Exam Mode 02
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold text-amber-200 border border-orange-400/70 bg-orange-500/15 shadow-[0_0_14px_rgba(255,122,0,0.22)]">
                  <BookOpen size={13} />
                  OMR-Based Online Test
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-white leading-tight">
                Practice Online. Attempt on{' '}
                <span className="text-[#ff9824]">OMR.</span> Analyse Digitally.
              </h2>

              <div className="mt-2.5 flex items-center justify-center gap-3">
                <span className="hidden sm:block w-14 h-px bg-sky-400/40" />
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                  A flexible test mode that combines the convenience of online
                  delivery with the real exam feel of a physical OMR sheet —
                  just scan, upload, and get instant AI-powered results.
                </p>
                <span className="hidden sm:block w-14 h-px bg-sky-400/40" />
              </div>
            </div>

            {/* 5-Step Flow Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3 mb-7">
              {OMR_FLOW.map((step, idx) => {
                const Icon = step.icon;
                const isAmber = step.tone === 'amber';
                return (
                  <div key={step.title} className="relative flex items-center">
                    <div
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border shadow-md"
                      style={{
                        borderColor: isAmber
                          ? 'rgba(251, 146, 60, 0.7)'
                          : 'rgba(56, 189, 248, 0.6)',
                        background: isAmber
                          ? 'linear-gradient(135deg, rgba(120,53,15,0.45), rgba(15,23,42,0.9))'
                          : 'linear-gradient(135deg, rgba(12,74,110,0.45), rgba(15,23,42,0.9))',
                      }}
                    >
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          color: isAmber ? '#fbbf24' : '#38bdf8',
                          backgroundColor: isAmber
                            ? 'rgba(245, 158, 11, 0.16)'
                            : 'rgba(14, 165, 233, 0.16)',
                        }}
                      >
                        <Icon size={16} />
                      </span>
                      <div className="leading-tight min-w-0">
                        <p className="text-[11px] sm:text-xs font-extrabold text-white truncate">
                          {step.title}
                        </p>
                        <p className="text-[10.5px] text-slate-300 truncate">
                          {step.sub}
                        </p>
                      </div>
                    </div>
                    {idx < OMR_FLOW.length - 1 && (
                      <ArrowRight
                        size={14}
                        className="hidden lg:block absolute -right-2.5 z-10 text-amber-400"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Main Grid: Visual Workflow Trio + 5 Feature Cards */}
            <div className="grid grid-cols-1 xl:grid-cols-[1.58fr_0.82fr] gap-5 items-stretch">
              {/* LEFT: Laptop → Physical OMR Sheet → Phone Result */}
              <div className="rounded-2xl border border-sky-400/20 bg-[#050f25]/80 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[1.15fr_0.95fr_0.85fr] gap-4 items-center">
                {/* Mini Laptop */}
                <div className="rounded-xl border-2 border-slate-300/60 bg-white text-slate-900 overflow-hidden shadow-xl">
                  <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#071128] text-white text-[9.5px] font-bold">
                    <span>
                      Examinan<span className="text-[#ff9824]">tt</span>
                    </span>
                    <span className="text-amber-300">02:59:36</span>
                  </div>
                  <div className="p-2.5">
                    <span className="inline-block px-2 py-0.5 rounded bg-blue-600 text-white text-[8.5px] font-bold mb-1.5">
                      General Awareness
                    </span>
                    <p className="text-[10px] font-extrabold text-slate-900 mb-2">
                      Q.1 Which is the largest plateau in the world?
                    </p>
                    <div className="space-y-1">
                      {SAMPLE_OPTIONS.map((opt, idx) => (
                        <div
                          key={opt}
                          className={`px-2 py-1 rounded border text-[9px] font-semibold ${
                            idx === 1
                              ? 'bg-sky-50 border-blue-400 text-blue-900'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Physical OMR Answer Sheet */}
                <div className="rounded-xl bg-[#f8fafc] text-slate-900 p-3 shadow-2xl border border-slate-200 rotate-0 md:-rotate-2">
                  <div className="text-center border-b border-slate-200 pb-1.5 mb-2">
                    <p className="text-[10px] font-black text-slate-900">
                      Examinan<span className="text-orange-500">tt</span>
                    </p>
                    <p className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-orange-500 text-white inline-block mt-0.5">
                      OMR Answer Sheet
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[8.5px]">
                    <div className="space-y-1">
                      <div className="grid grid-cols-5 text-center font-bold text-slate-500">
                        <span />
                        <span>A</span>
                        <span>B</span>
                        <span>C</span>
                        <span>D</span>
                      </div>
                      {OMR_ROWS_LEFT.map((row) => (
                        <div
                          key={row.q}
                          className="grid grid-cols-5 items-center text-center"
                        >
                          <span className="font-bold text-slate-600">
                            {row.q}
                          </span>
                          {[0, 1, 2, 3].map((b) => (
                            <span
                              key={b}
                              className={`w-3 h-3 mx-auto rounded-full border ${
                                b === row.filled
                                  ? 'bg-slate-900 border-slate-900'
                                  : 'border-slate-400 bg-white'
                              }`}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1 border-l border-slate-200 pl-2">
                      <div className="grid grid-cols-5 text-center font-bold text-slate-500">
                        <span />
                        <span>A</span>
                        <span>B</span>
                        <span>C</span>
                        <span>D</span>
                      </div>
                      {OMR_ROWS_RIGHT.map((row) => (
                        <div
                          key={row.q}
                          className="grid grid-cols-5 items-center text-center"
                        >
                          <span className="font-bold text-slate-600">
                            {row.q}
                          </span>
                          {[0, 1, 2, 3].map((b) => (
                            <span
                              key={b}
                              className={`w-3 h-3 mx-auto rounded-full border ${
                                b === row.filled
                                  ? 'bg-slate-900 border-slate-900'
                                  : 'border-slate-400 bg-white'
                              }`}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mobile Result Screen */}
                <div className="mx-auto w-full max-w-[195px] rounded-[24px] border-[3px] border-sky-300/70 bg-[#07122a] p-3 text-center shadow-[0_0_24px_rgba(56,189,248,0.28)]">
                  <p className="text-[10px] font-black text-white mb-2">
                    Examinan<span className="text-[#ff9824]">tt</span>
                  </p>
                  <div
                    className="w-10 h-10 rounded-full mx-auto flex items-center justify-center text-white mb-2 shadow-lg"
                    style={{ backgroundColor: '#16a34a' }}
                  >
                    <Check size={20} strokeWidth={3} />
                  </div>
                  <p className="text-[10px] font-bold text-slate-200 leading-tight mb-2">
                    OMR Uploaded and Processed!
                  </p>
                  <div
                    className="rounded-xl p-2 mb-2 border"
                    style={{
                      backgroundColor: 'rgba(16, 185, 129, 0.14)',
                      borderColor: 'rgba(52, 211, 153, 0.45)',
                    }}
                  >
                    <p className="text-[9px] text-slate-300">Your Score</p>
                    <p
                      className="text-lg font-black leading-tight"
                      style={{ color: '#6ee7b7' }}
                    >
                      192 / 250
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/test-series')}
                    className="w-full py-1.5 px-2 rounded-full bg-gradient-to-r from-[#ff9824] to-[#ea580c] text-slate-950 text-[9.5px] font-black cursor-pointer hover:brightness-110"
                  >
                    View Detailed Analysis →
                  </button>
                </div>
              </div>

              {/* RIGHT: 5 Feature Cards */}
              <div className="space-y-2.5 flex flex-col justify-between">
                {OMR_FEATURES.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      style={{ borderColor: feat.border }}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#07132d]/90 border shadow-lg"
                    >
                      <span
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: feat.iconBg,
                          color: feat.iconColor,
                        }}
                      >
                        <Icon size={18} />
                      </span>
                      <div className="leading-snug min-w-0">
                        <p className="text-xs font-extrabold text-white">
                          {feat.title}
                        </p>
                        <p className="text-[10.5px] text-slate-300 mt-0.5">
                          {feat.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Strip: Key Benefits */}
            <div className="mt-7 rounded-2xl border border-sky-400/25 bg-[#081532]/90 p-3 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <span className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ff9e24] to-[#ea580c] text-slate-950 text-xs sm:text-sm font-black shrink-0 shadow-md">
                <Star size={16} />
                Key Benefits
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
                {OMR_BENEFITS.map((ben) => {
                  const Icon = ben.icon;
                  return (
                    <div
                      key={ben.title}
                      className="flex items-center gap-2.5 min-w-0"
                    >
                      <span className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300 flex items-center justify-center shrink-0">
                        <Icon size={17} />
                      </span>
                      <div className="leading-tight min-w-0">
                        <p className="text-xs font-extrabold text-white truncate">
                          {ben.title}
                        </p>
                        <p className="text-[10.5px] text-slate-300 truncate">
                          {ben.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
