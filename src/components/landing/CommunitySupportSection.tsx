import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  HelpCircle,
  Image as ImageIcon,
  Bell,
  ArrowRight,
  ChevronLeft,
  MoreVertical,
  FolderOpen,
  ThumbsUp,
  MessageSquare,
  Plus,
  Send,
  Check,
  Target,
  TrendingUp,
  Layers,
  Trophy,
  FileText,
  Calendar,
  Wifi,
  BatteryFull,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

type PhoneTab = 'community' | 'resources' | 'updates';

const LEFT_FEATURES = [
  {
    title: 'Separate Community for Each Batch',
    desc: 'Interact only with your batchmates & teachers',
    icon: Users,
    iconBg: 'rgba(37, 99, 235, 0.25)',
    iconColor: '#60a5fa',
    iconBorder: 'rgba(59, 130, 246, 0.45)',
  },
  {
    title: 'Ask & Solve Doubts',
    desc: 'Get timely help from teachers and peers',
    icon: HelpCircle,
    iconBg: 'rgba(139, 92, 246, 0.22)',
    iconColor: '#c084fc',
    iconBorder: 'rgba(168, 85, 247, 0.45)',
  },
  {
    title: 'Share Questions & Solutions',
    desc: 'Upload questions and solutions in image form',
    icon: ImageIcon,
    iconBg: 'rgba(20, 184, 166, 0.22)',
    iconColor: '#2dd4bf',
    iconBorder: 'rgba(45, 212, 191, 0.45)',
  },
  {
    title: 'Important Updates & Resources',
    desc: 'Get class links, study material, tests & more',
    icon: Bell,
    iconBg: 'rgba(245, 158, 11, 0.22)',
    iconColor: '#fbbf24',
    iconBorder: 'rgba(251, 191, 36, 0.45)',
  },
];

const RIGHT_CALLOUTS = [
  {
    title: 'Ask Doubts',
    subtitle: 'Anytime',
    icon: HelpCircle,
    iconBg: 'rgba(37, 99, 235, 0.3)',
    iconColor: '#60a5fa',
    border: 'rgba(56, 189, 248, 0.4)',
    align: 'self-center lg:self-start lg:ml-6',
  },
  {
    title: 'Share Questions',
    subtitle: '& Solutions',
    icon: ImageIcon,
    iconBg: 'rgba(20, 184, 166, 0.26)',
    iconColor: '#2dd4bf',
    border: 'rgba(45, 212, 191, 0.42)',
    align: 'self-center lg:self-start',
  },
  {
    title: 'Discuss with',
    subtitle: 'Batchmates',
    icon: Users,
    iconBg: 'rgba(139, 92, 246, 0.28)',
    iconColor: '#c084fc',
    border: 'rgba(168, 85, 247, 0.42)',
    align: 'self-center lg:self-end lg:mr-2',
  },
  {
    title: 'Get Answers from',
    subtitle: 'Your Batch Teachers',
    icon: MessageSquare,
    iconBg: 'rgba(245, 158, 11, 0.26)',
    iconColor: '#fbbf24',
    border: 'rgba(251, 191, 36, 0.45)',
    align: 'self-center lg:self-start lg:ml-4',
    verified: true,
  },
];

const WHY_BENEFITS = [
  {
    icon: Target,
    title: 'Doubt',
    sub: 'Resolution',
    color: '#38bdf8',
  },
  {
    icon: TrendingUp,
    title: 'Peer',
    sub: 'Learning',
    color: '#34d399',
  },
  {
    icon: Layers,
    title: 'Better',
    sub: 'Concept Clarity',
    color: '#a78bfa',
  },
  {
    icon: Users,
    title: 'Higher',
    sub: 'Engagement',
    color: '#fb923c',
  },
  {
    icon: Trophy,
    title: 'Stay Motivated',
    sub: '& Consistent',
    color: '#fbbf24',
  },
];

const CommunitySupportSection = () => {
  const navigate = useNavigate();
  const authContext = useAuth();
  const currentUser = authContext?.currentUser;
  const [activeTab, setActiveTab] = useState<PhoneTab>('community');

  const handleJoinClick = () => {
    if (currentUser) {
      navigate('/dashboard/community');
    } else {
      navigate('/login');
    }
  };

  return (
    <section
      id="community"
      className="py-10 sm:py-14 bg-[#070D1E] overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Showcase Card */}
        <div
          className="relative rounded-[28px] border border-[#1d315c] p-5 sm:p-7 lg:p-10 shadow-2xl overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 45% 55% at 50% 42%, rgba(29, 78, 216, 0.22), transparent 72%), radial-gradient(ellipse 40% 45% at 88% 85%, rgba(14, 165, 233, 0.16), transparent 65%), linear-gradient(140deg, #071128 0%, #050c1e 55%, #07132c 100%)',
          }}
        >
          {/* Ambient glow accents */}
          <div className="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full bg-blue-600/15 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-24 right-10 w-72 h-72 rounded-full bg-sky-500/15 blur-[100px]" />

          {/* 3-Column Content Grid */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.06fr_0.94fr_1fr] gap-8 xl:gap-10 items-center">
            {/* LEFT COLUMN: Copy + 4 Feature Cards + CTA */}
            <div className="flex flex-col items-start">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest text-sky-300 border border-sky-400/40 bg-sky-500/10 mb-4">
                Student Community
              </span>

              <h2 className="text-3xl sm:text-4xl xl:text-[42px] font-black text-white leading-[1.08] tracking-tight">
                Batchwise
                <span className="block mt-0.5">Student Community</span>
              </h2>
              <svg
                viewBox="0 0 260 12"
                className="w-[210px] sm:w-[250px] h-2.5 mt-1.5 mb-3"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 9C75 2 180 2 258 8"
                  stroke="#ff8c1a"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-slate-300 mb-3">
                Learn <span className="text-sky-400 mx-1">·</span> Discuss{' '}
                <span className="text-sky-400 mx-1">·</span> Solve{' '}
                <span className="text-sky-400 mx-1">·</span> Grow Together
              </p>

              <p className="text-sm text-slate-300 leading-relaxed max-w-md mb-6">
                A dedicated community for every batch, where you can ask doubts,
                share questions &amp; solutions, get guidance from your teachers,
                and stay connected with your batchmates throughout your
                preparation.
              </p>

              {/* 4 Feature Rows */}
              <div className="w-full space-y-2.5 mb-6">
                {LEFT_FEATURES.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl bg-[#0b1836]/80 border border-sky-400/20 hover:border-sky-400/45 transition-colors"
                    >
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                        style={{
                          backgroundColor: feat.iconBg,
                          borderColor: feat.iconBorder,
                          color: feat.iconColor,
                        }}
                      >
                        <Icon size={18} strokeWidth={2.2} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white leading-tight">
                          {feat.title}
                        </p>
                        <p className="text-xs text-slate-400 leading-snug mt-0.5">
                          {feat.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CTA Button */}
              <button
                type="button"
                onClick={handleJoinClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full bg-gradient-to-b from-[#2563eb] to-[#1d4ed8] hover:from-[#3b82f6] hover:to-[#2563eb] text-white text-sm sm:text-base font-extrabold border border-sky-300/60 shadow-[0_0_24px_rgba(56,189,248,0.45)] transition-all cursor-pointer active:scale-[0.98]"
              >
                <span>Join Your Batch Community</span>
                <ArrowRight size={18} />
              </button>
            </div>

            {/* CENTER COLUMN: Interactive Smartphone Mockup */}
            <div className="flex justify-center">
              <div className="w-full max-w-[330px] rounded-[36px] p-[3px] bg-gradient-to-b from-sky-200/80 via-sky-400/50 to-blue-600/75 shadow-[0_0_40px_rgba(56,189,248,0.28),0_20px_50px_rgba(0,0,0,0.65)]">
                <div className="rounded-[33px] bg-[#081229] overflow-hidden border border-[#1e3360]">
                  {/* Status Bar */}
                  <div className="flex items-center justify-between px-5 pt-3 pb-1.5 text-[11px] font-bold text-slate-200">
                    <span>10:24</span>
                    <div className="w-16 h-4 rounded-full bg-[#020612] border border-white/10" />
                    <div className="flex items-center gap-1.5">
                      <Wifi size={12} />
                      <BatteryFull size={13} />
                    </div>
                  </div>

                  {/* App Header */}
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#0b1733]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ChevronLeft size={18} className="text-slate-300 shrink-0" />
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-sky-400 flex items-center justify-center shrink-0">
                        <Users size={15} className="text-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-white truncate">
                          NEET UG 2027
                        </p>
                        <p className="text-[10px] text-slate-300 truncate">
                          Batch Community
                        </p>
                      </div>
                    </div>
                    <MoreVertical size={16} className="text-slate-300 shrink-0" />
                  </div>

                  {/* Interactive Tabs */}
                  <div className="grid grid-cols-3 gap-1.5 px-3 py-2.5 bg-[#09132b] border-b border-white/5">
                    {(
                      [
                        { id: 'community', label: 'Community', icon: MessageSquare },
                        { id: 'resources', label: 'Resources', icon: FolderOpen },
                        { id: 'updates', label: 'Updates', icon: Bell },
                      ] as const
                    ).map((tab) => {
                      const TabIcon = tab.icon;
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${isActive
                              ? 'bg-blue-600 text-white shadow-sm'
                              : 'bg-white/5 text-slate-300 hover:bg-white/10'
                            }`}
                        >
                          <TabIcon size={11} />
                          <span className="truncate">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Tab Content */}
                  <div className="p-3 space-y-2.5 min-h-[345px] bg-[#071024]">
                    {activeTab === 'community' && (
                      <>
                        {/* Student Question Card */}
                        <div className="rounded-2xl bg-[#0e1c3d] border border-white/10 p-2.5">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                                AV
                              </div>
                              <div className="min-w-0">
                                <p className="text-[11px] font-bold text-white truncate">
                                  Aditi Verma{' '}
                                  <span className="font-normal text-slate-400">
                                    2h ago
                                  </span>
                                </p>
                              </div>
                            </div>
                            <span
                              className="px-2 py-0.5 rounded-md text-[9px] font-bold text-white shrink-0"
                              style={{ backgroundColor: '#7c3aed' }}
                            >
                              Student
                            </span>
                          </div>
                          <p className="text-[10.5px] text-slate-200 leading-snug mb-2">
                            Can someone explain this question? I&apos;m confused
                            with the last step.
                          </p>
                          {/* Physics Question Diagram */}
                          <div className="rounded-xl bg-[#eef2f9] p-2 mb-2">
                            <svg
                              viewBox="0 0 260 66"
                              className="w-full h-auto"
                              aria-label="Inclined plane question diagram"
                            >
                              <line x1="12" y1="58" x2="108" y2="58" stroke="#334155" strokeWidth="2" />
                              <polygon points="16,58 98,58 98,16" fill="none" stroke="#334155" strokeWidth="2" />
                              <g transform="translate(52 38) rotate(-27)">
                                <rect x="-12" y="-16" width="24" height="16" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
                                <text x="0" y="-5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">m</text>
                              </g>
                              <text x="34" y="54" fontSize="8" fill="#334155">θ</text>
                              <text x="118" y="29" fontSize="10" fontWeight="600" fill="#1e293b">
                                Find acceleration of the
                              </text>
                              <text x="118" y="43" fontSize="10" fontWeight="600" fill="#1e293b">
                                block (no friction).
                              </text>
                            </svg>
                          </div>
                          <div className="flex items-center gap-4 text-[10px] text-slate-300">
                            <span className="inline-flex items-center gap-1">
                              <ThumbsUp size={11} className="text-amber-400" /> 12
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MessageSquare size={11} /> 8
                            </span>
                          </div>
                        </div>

                        {/* Teacher Solution Card */}
                        <div className="rounded-2xl bg-[#0e1c3d] border border-sky-400/25 p-2.5">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-500 to-blue-700 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                                TP
                              </div>
                              <p className="text-[11px] font-bold text-white truncate">
                                Teacher – Physics{' '}
                                <span className="text-sky-400">✓</span>{' '}
                                <span className="font-normal text-slate-400">
                                  1h ago
                                </span>
                              </p>
                            </div>
                            <span
                              className="px-2 py-0.5 rounded-md text-[9px] font-bold text-white shrink-0"
                              style={{ backgroundColor: '#2563eb' }}
                            >
                              Teacher
                            </span>
                          </div>
                          <p className="text-[10.5px] text-slate-200 leading-snug mb-2">
                            Here&apos;s the solution 👇
                          </p>
                          {/* Solution Diagram */}
                          <div className="relative rounded-xl bg-[#eef2f9] p-2 mb-2">
                            <svg
                              viewBox="0 0 260 72"
                              className="w-full h-auto"
                              aria-label="Inclined plane solution"
                            >
                              <line x1="12" y1="62" x2="104" y2="62" stroke="#334155" strokeWidth="2" />
                              <polygon points="16,62 94,62 94,20" fill="none" stroke="#334155" strokeWidth="2" />
                              <g transform="translate(50 42) rotate(-27)">
                                <rect x="-11" y="-15" width="22" height="15" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
                                <text x="0" y="-4" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0f172a">m</text>
                              </g>
                              <rect x="112" y="48" width="68" height="18" rx="4" fill="#fce7f3" stroke="#ec4899" strokeWidth="1" />
                              <text x="146" y="60" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e293b">
                                a = g sin θ
                              </text>
                              <text x="114" y="21" fontSize="10.5" fontWeight="700" fill="#0f172a">
                                F = mg sin θ
                              </text>
                              <text x="114" y="38" fontSize="10.5" fontWeight="700" fill="#0f172a">
                                a = F/m = g sin θ
                              </text>
                            </svg>
                            <span
                              className="absolute bottom-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-white shadow"
                              style={{ backgroundColor: '#16a34a' }}
                            >
                              <Check size={12} strokeWidth={3} />
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-[10px] text-slate-300">
                            <span className="inline-flex items-center gap-1">
                              <ThumbsUp size={11} className="text-amber-400" /> 36
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MessageSquare size={11} /> Reply
                            </span>
                          </div>
                        </div>
                      </>
                    )}

                    {activeTab === 'resources' && (
                      <div className="space-y-2.5 pt-1">
                        {[
                          { name: 'Physics Formula Sheet (Mechanics)', meta: 'PDF · 2.4 MB' },
                          { name: 'Electrostatics Practice DPP #4', meta: 'PDF · 1.1 MB' },
                          { name: 'NEET UG 2027 Full Mock Test #3', meta: 'Interactive Test · 180 Qs' },
                          { name: 'Organic Reactions Revision Map', meta: 'PDF · 3.8 MB' },
                        ].map((res) => (
                          <div
                            key={res.name}
                            className="flex items-center gap-3 p-3 rounded-xl bg-[#0e1c3d] border border-white/10"
                          >
                            <span className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
                              <FileText size={15} />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold text-white truncate">
                                {res.name}
                              </p>
                              <p className="text-[10px] text-slate-400">{res.meta}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTab === 'updates' && (
                      <div className="space-y-2.5 pt-1">
                        {[
                          {
                            title: 'Live Doubt Clearing Session',
                            time: 'Today · 6:00 PM',
                            desc: 'Laws of Motion & Friction with Physics Faculty.',
                          },
                          {
                            title: 'Weekly Mock Test Reminder',
                            time: 'Sunday · 10:00 AM',
                            desc: 'Full syllabus test opens for all batch students.',
                          },
                          {
                            title: 'New Study Notes Uploaded',
                            time: 'Yesterday',
                            desc: 'Check the Resources tab for Thermodynamics DPP.',
                          },
                        ].map((upd) => (
                          <div
                            key={upd.title}
                            className="p-3 rounded-xl bg-[#0e1c3d] border border-sky-400/20"
                          >
                            <div className="flex items-center gap-2 text-amber-400 text-[10px] font-bold mb-1">
                              <Calendar size={12} />
                              <span>{upd.time}</span>
                            </div>
                            <p className="text-[11.5px] font-bold text-white">
                              {upd.title}
                            </p>
                            <p className="text-[10px] text-slate-300 mt-0.5">
                              {upd.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Input Bar */}
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-[#0b1733] border-t border-white/10">
                    <span className="w-7 h-7 rounded-full bg-white/10 text-slate-200 flex items-center justify-center shrink-0">
                      <Plus size={14} />
                    </span>
                    <div className="flex-1 px-3 py-1.5 rounded-full bg-[#060f24] border border-white/10 text-[10.5px] text-slate-400 truncate">
                      Ask a doubt or share something...
                    </div>
                    <ImageIcon size={15} className="text-sky-300 shrink-0" />
                    <button
                      type="button"
                      onClick={handleJoinClick}
                      aria-label="Join community to send"
                      className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 hover:bg-blue-500 transition-colors cursor-pointer"
                    >
                      <Send size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Highlight Callouts + Students Photo */}
            <div className="flex flex-col items-center lg:items-stretch justify-between gap-4 h-full">
              {/* Highlighted Orange Callout Pill */}
              <div className="relative self-center lg:self-end w-full max-w-[300px]">
                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-orange-400/80 bg-gradient-to-r from-[#1a130b] via-[#0c1630] to-[#1a130b] shadow-[0_0_24px_rgba(255,122,0,0.28)]">
                  <span className="w-10 h-10 rounded-full bg-blue-600/30 border border-sky-400/45 flex items-center justify-center text-sky-300 shrink-0">
                    <Users size={18} />
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-extrabold text-amber-300">
                      Your Batch Community
                    </p>
                    <p className="text-xs font-medium text-slate-200">
                      (Private &amp; Focused)
                    </p>
                  </div>
                </div>
              </div>

              {/* Staggered Floating Callout Pills */}
              <div className="flex flex-col gap-2.5 w-full">
                {RIGHT_CALLOUTS.map((pill) => {
                  const Icon = pill.icon;
                  return (
                    <div
                      key={pill.title}
                      className={`relative flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-[#0b1836]/85 border backdrop-blur-sm shadow-lg w-fit max-w-full ${pill.align}`}
                      style={{ borderColor: pill.border }}
                    >
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: pill.iconBg,
                          color: pill.iconColor,
                        }}
                      >
                        <Icon size={16} />
                      </span>
                      <div className="leading-tight pr-1">
                        <p className="text-xs font-extrabold text-white">
                          {pill.title}
                        </p>
                        <p className="text-[11px] text-slate-300">
                          {pill.subtitle}
                        </p>
                      </div>
                      {pill.verified && (
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center text-white shrink-0 ml-1"
                          style={{ backgroundColor: '#16a34a' }}
                        >
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Students Collaborating Image */}
              <div className="relative mt-2 rounded-2xl overflow-hidden border border-sky-400/20 bg-[#070D1E] shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
                <img
                  src="/batch-community-students.jpg"
                  alt="Students collaborating on Examinantt"
                  className="w-full h-auto object-cover"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#071128] to-transparent" />
              </div>
            </div>
          </div>

          {/* Bottom Strip: Why It Helps in Your Preparation? */}
          <div className="relative z-10 mt-8 rounded-2xl border border-sky-400/25 bg-[#091530]/90 px-4 sm:px-6 py-4">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              {/* Heading */}
              <div className="flex items-center gap-3 shrink-0 xl:pr-5 xl:border-r xl:border-white/15">
                <span className="w-10 h-10 rounded-xl bg-blue-600/25 border border-sky-400/35 flex items-center justify-center text-sky-300 shrink-0">
                  <Users size={20} />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-extrabold text-white">
                    Why It Helps
                  </p>
                  <p className="text-xs font-semibold text-slate-300">
                    in Your Preparation?
                  </p>
                </div>
              </div>

              {/* 5 Benefit Items */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 flex-1">
                {WHY_BENEFITS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className={`flex items-center gap-2.5 ${idx > 0 ? 'lg:border-l lg:border-white/10 lg:pl-3' : ''
                        }`}
                    >
                      <Icon
                        size={20}
                        className="shrink-0"
                        style={{ color: item.color }}
                      />
                      <div className="leading-tight">
                        <p className="text-xs font-bold text-white">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-300">{item.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CommunitySupportSection;
