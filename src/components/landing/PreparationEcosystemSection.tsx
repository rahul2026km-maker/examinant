import { useNavigate } from 'react-router-dom';
import {
  Layers,
  ClipboardCheck,
  Brain,
  BookOpen,
  Users,
  ChevronRight,
  Target,
  PlayCircle,
  Zap,
  LayoutDashboard,
  FileCheck2,
  FolderOpen,
  Bell,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const SUBJECT_BARS = [
  { subject: 'Physics', pct: 92 },
  { subject: 'Chemistry', pct: 88 },
  { subject: 'Maths', pct: 84 },
  { subject: 'GAT', pct: 90 },
  { subject: 'English', pct: 96 },
];

const ECOSYSTEM_PILLARS = [
  { icon: Target, label: 'Expert Guidance' },
  { icon: PlayCircle, label: 'Live & Recorded Classes' },
  { icon: Layers, label: 'Practice & Testing' },
  { icon: BookOpen, label: 'Rich Study Material' },
  { icon: Users, label: 'Peer Learning & Discussion' },
];

const PreparationEcosystemSection = () => {
  const navigate = useNavigate();
  const authContext = useAuth();
  const currentUser = authContext?.currentUser;
  const firstName =
    currentUser?.displayName?.split(' ')[0] || 'Aspirant';

  const leftCards = [
    {
      title: 'Advanced Test Series',
      desc: 'Exam-oriented tests with detailed performance analytics to identify strengths and improvement areas.',
      cta: 'Practice & Analyse',
      path: currentUser ? '/dashboard/market' : '/test-series',
      icon: ClipboardCheck,
      border: 'rgba(251, 146, 60, 0.72)',
      glow: '0 0 26px rgba(255, 122, 0, 0.16)',
      iconBg: 'linear-gradient(135deg, #ff9824, #ea580c)',
      btnClass:
        'bg-gradient-to-r from-[#78350f] to-[#9a3412] border-orange-400/70 text-amber-100 hover:from-[#ea580c] hover:to-[#f59e0b] hover:text-white',
    },
    {
      title: 'AI-Powered Performance Insights',
      desc: 'Understand your accuracy, time management, mistakes and subject-wise performance in real time.',
      cta: 'Measure Progress',
      path: currentUser ? '/dashboard/analytics' : '/login',
      icon: Brain,
      border: 'rgba(56, 189, 248, 0.7)',
      glow: '0 0 26px rgba(56, 189, 248, 0.16)',
      iconBg: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
      btnClass:
        'bg-gradient-to-r from-[#0c4a6e] to-[#1e3a8a] border-sky-400/70 text-sky-100 hover:from-[#2563eb] hover:to-[#0ea5e9] hover:text-white',
    },
  ];

  const rightCards = [
    {
      title: 'Complete Study Resources',
      desc: 'Daily practice questions, class notes, lecture presentations and previous-year question papers.',
      cta: 'Learn & Revise',
      path: currentUser ? '/dashboard/resources' : '/resources',
      icon: BookOpen,
      border: 'rgba(56, 189, 248, 0.7)',
      glow: '0 0 26px rgba(56, 189, 248, 0.16)',
      iconBg: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
      btnClass:
        'bg-gradient-to-r from-[#0c4a6e] to-[#1e3a8a] border-sky-400/70 text-sky-100 hover:from-[#2563eb] hover:to-[#0ea5e9] hover:text-white',
    },
    {
      title: 'Student Community',
      desc: 'A dedicated batch-wise discussion space to resolve doubts, share resources and exchange knowledge.',
      cta: 'Discuss & Grow',
      path: currentUser ? '/dashboard/community' : '/login',
      icon: Users,
      border: 'rgba(251, 146, 60, 0.72)',
      glow: '0 0 26px rgba(255, 122, 0, 0.16)',
      iconBg: 'linear-gradient(135deg, #fbbf24, #ea580c)',
      btnClass:
        'bg-gradient-to-r from-[#78350f] to-[#9a3412] border-orange-400/70 text-amber-100 hover:from-[#ea580c] hover:to-[#f59e0b] hover:text-white',
    },
  ];

  const renderCard = (card: (typeof leftCards)[number]) => {
    const Icon = card.icon;
    return (
      <div
        key={card.title}
        style={{
          borderColor: card.border,
          boxShadow: card.glow,
        }}
        className="rounded-2xl border bg-[#07122b]/90 p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-transform duration-200 hover:-translate-y-0.5"
      >
        <div className="flex items-start gap-3.5">
          <span
            style={{ background: card.iconBg }}
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg"
          >
            <Icon size={24} strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black text-white leading-tight">
              {card.title}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed mt-1">
              {card.desc}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(card.path)}
          className={`w-fit inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-xs font-extrabold transition-all cursor-pointer ${card.btnClass}`}
        >
          <span>{card.cta}</span>
          <ChevronRight size={14} />
        </button>
      </div>
    );
  };

  return (
    <section
      id="ecosystem"
      className="relative py-12 sm:py-16 bg-[#070D1E] text-white overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="relative rounded-[28px] border border-sky-400/25 p-5 sm:p-7 lg:p-10 overflow-hidden shadow-2xl"
          style={{
            background:
              'radial-gradient(ellipse 46% 42% at 84% 16%, rgba(14, 165, 233, 0.22), transparent 68%), radial-gradient(ellipse 42% 38% at 50% 62%, rgba(255, 122, 0, 0.14), transparent 72%), linear-gradient(180deg, #07122a 0%, #040a1a 100%)',
          }}
        >
          {/* Header Row */}
          <div className="relative mb-8">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-sky-300 border border-sky-400/55 bg-sky-500/10 mb-3">
              <Layers size={13} />
              Preparation Ecosystem
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-black text-white leading-[1.08] tracking-tight max-w-3xl">
              Prepare Smarter. Practice Better.
              <span className="block text-[#ff9824] mt-0.5">
                Progress Faster.
              </span>
            </h2>

            <p className="mt-3 pl-3.5 border-l-2 border-[#ff9824] text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              From daily practice to advanced performance analytics, everything
              required for effective exam preparation is available in one
              integrated platform.
            </p>
          </div>

          {/* 3-Column Showcase: 2 Cards Left | Laptop Dashboard Center | 2 Cards Right */}
          <div className="grid grid-cols-1 xl:grid-cols-[0.82fr_1.46fr_0.82fr] gap-5 items-center">
            {/* LEFT 2 CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
              {leftCards.map(renderCard)}
            </div>

            {/* CENTER LAPTOP DASHBOARD MOCKUP */}
            <div className="flex flex-col items-center">
              <div className="w-full rounded-2xl border-[3px] border-slate-300/70 bg-[#071127] overflow-hidden shadow-[0_20px_55px_rgba(0,0,0,0.7),0_0_32px_rgba(255,122,0,0.18)]">
                {/* Laptop Top Nav */}
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#040a18] border-b border-white/10 text-[10px]">
                  <span className="font-black text-white text-xs">
                    Examinan<span className="text-[#ff9824]">tt</span>
                  </span>
                  <div className="hidden sm:flex items-center gap-3 text-slate-300 font-semibold">
                    <span className="text-white">Dashboard</span>
                    <span>Tests</span>
                    <span>Classes</span>
                    <span>Resources</span>
                    <span>Community</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <Bell size={12} />
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[9px] font-black flex items-center justify-center">
                      {firstName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Dashboard Interior */}
                <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] bg-[#061024]">
                  {/* Mini Sidebar */}
                  <div className="hidden sm:flex flex-col gap-1.5 p-2.5 bg-[#040b1a] border-r border-white/10 text-[10px] font-bold">
                    <span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-orange-500 text-slate-950">
                      <LayoutDashboard size={11} /> Dashboard
                    </span>
                    <span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-300">
                      <PlayCircle size={11} /> My Classes
                    </span>
                    <span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-300">
                      <FileCheck2 size={11} /> Test Series
                    </span>
                    <span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-300">
                      <FolderOpen size={11} /> Resources
                    </span>
                    <span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-300">
                      <Users size={11} /> Community
                    </span>
                  </div>

                  {/* Main Content */}
                  <div className="p-3 sm:p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-black text-white leading-tight">
                          Hello, {firstName} 👋
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Keep learning. Keep improving.
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[9.5px] font-bold text-slate-200 whitespace-nowrap">
                        CUET UG 2027 Batch
                      </span>
                    </div>

                    {/* 3 KPI Tiles */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-xl bg-[#0b1a3a] border border-sky-400/20 p-2 flex items-center gap-2">
                        <Target size={16} className="text-sky-400 shrink-0" />
                        <div className="leading-tight min-w-0">
                          <p className="text-xs sm:text-sm font-black text-white">92.4%</p>
                          <p className="text-[8.5px] text-slate-300 truncate">Accuracy</p>
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#0b1a3a] border border-amber-400/20 p-2 flex items-center gap-2">
                        <Zap size={16} className="text-amber-400 shrink-0" />
                        <div className="leading-tight min-w-0">
                          <p className="text-xs sm:text-sm font-black text-white">96%</p>
                          <p className="text-[8.5px] text-slate-300 truncate">Focus Score</p>
                        </div>
                      </div>
                      <div className="rounded-xl bg-[#0b1a3a] border border-emerald-400/20 p-2 flex items-center gap-2">
                        <BookOpen size={16} className="shrink-0" style={{ color: '#34d399' }} />
                        <div className="leading-tight min-w-0">
                          <p className="text-xs sm:text-sm font-black text-white">78%</p>
                          <p className="text-[8.5px] text-slate-300 truncate">Syllabus</p>
                        </div>
                      </div>
                    </div>

                    {/* Charts Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {/* Performance Trend */}
                      <div className="rounded-xl bg-[#0a1733] border border-white/10 p-2.5">
                        <p className="text-[10px] font-extrabold text-white mb-2">
                          Performance Trend
                        </p>
                        <svg viewBox="0 0 180 78" className="w-full h-auto" aria-label="Performance trend chart">
                          <line x1="16" y1="64" x2="172" y2="64" stroke="#334155" strokeWidth="1" />
                          {[
                            { x: 24, h: 24 },
                            { x: 54, h: 32 },
                            { x: 84, h: 36 },
                            { x: 114, h: 46 },
                            { x: 144, h: 54 },
                          ].map((bar, i) => (
                            <rect
                              key={i}
                              x={bar.x}
                              y={64 - bar.h}
                              width="18"
                              height={bar.h}
                              rx="3"
                              fill="url(#ecoBarGrad)"
                            />
                          ))}
                          <polyline
                            points="33,40 63,32 93,28 123,18 153,10"
                            fill="none"
                            stroke="#7dd3fc"
                            strokeWidth="2"
                          />
                          {[
                            [33, 40],
                            [63, 32],
                            [93, 28],
                            [123, 18],
                            [153, 10],
                          ].map(([cx, cy], i) => (
                            <circle key={i} cx={cx} cy={cy} r="2.8" fill="#facc15" />
                          ))}
                          {['T1', 'T2', 'T3', 'T4', 'T5'].map((t, i) => (
                            <text key={t} x={33 + i * 30} y={74} textAnchor="middle" fontSize="8" fill="#94a3b8">
                              {t}
                            </text>
                          ))}
                          <defs>
                            <linearGradient id="ecoBarGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#38bdf8" />
                              <stop offset="100%" stopColor="#1e3a8a" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>

                      {/* Subject-wise Performance */}
                      <div className="rounded-xl bg-[#0a1733] border border-white/10 p-2.5">
                        <p className="text-[10px] font-extrabold text-white mb-2">
                          Subject-wise Performance
                        </p>
                        <div className="space-y-1.5">
                          {SUBJECT_BARS.map((s) => (
                            <div key={s.subject} className="flex items-center gap-2 text-[9px]">
                              <span className="w-12 text-slate-300 truncate">{s.subject}</span>
                              <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-[#60a5fa] to-[#fbbf24]"
                                  style={{ width: `${s.pct}%` }}
                                />
                              </div>
                              <span className="w-7 text-right font-bold text-slate-200">
                                {s.pct}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Laptop Base */}
              <div className="w-[104%] h-3 rounded-b-xl bg-gradient-to-b from-slate-300 to-slate-500 shadow-[0_8px_22px_rgba(255,122,0,0.45)]" />
            </div>

            {/* RIGHT 2 CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
              {rightCards.map(renderCard)}
            </div>
          </div>

          {/* Bottom 5-Item Pillar Strip */}
          <div className="mt-8 rounded-full border border-sky-400/25 bg-[#081532]/85 px-4 sm:px-6 py-3">
            <div className="flex flex-wrap items-center justify-center lg:justify-between gap-x-5 gap-y-2.5">
              {ECOSYSTEM_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.label}
                    className={`flex items-center gap-2 text-xs font-bold text-slate-100 ${
                      idx > 0 ? 'lg:border-l lg:border-white/15 lg:pl-5' : ''
                    }`}
                  >
                    <Icon size={16} className="text-sky-300 shrink-0" />
                    <span className="whitespace-nowrap">{pillar.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreparationEcosystemSection;
