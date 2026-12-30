import { useState, useEffect } from 'react';
import {
  Layers,
  GraduationCap,
  Radio,
  PlayCircle,
  Users,
  ChevronRight,
  Hand,
  Image as ImageIcon,
  Mic,
  FileText,
  Send,
  Wifi,
  Maximize2,
  Pause,
  Check,
} from 'lucide-react';
import directorImg from '../../assets/director.png';

interface TransparentImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  threshold?: number;
  mode?: 'black' | 'green';
}

export const TransparentImage = ({ src, threshold = 40, mode = 'black', ...props }: TransparentImageProps) => {
  const [processedSrc, setProcessedSrc] = useState('');

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        if (mode === 'green') {
          if (g > 110 && r < 120 && b < 120) {
            data[i + 3] = 0;
          }
        } else {
          const maxVal = Math.max(r, g, b);
          if (maxVal < threshold) {
            data[i + 3] = 0;
          } else if (maxVal < threshold + 35) {
            const alpha = (maxVal - threshold) / 35;
            data[i + 3] = Math.floor(data[i + 3] * alpha);
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
      setProcessedSrc(canvas.toDataURL());
    };
  }, [src, threshold, mode]);

  if (!processedSrc) {
    return (
      <div
        className="animate-pulse bg-slate-800/40 rounded-3xl"
        style={{ width: props.width || '100%', height: props.height || '200px' }}
      />
    );
  }

  return <img src={processedSrc} {...props} />;
};

export const Target3DIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_8px_rgba(59,130,246,0.8)] shrink-0">
    <circle cx="12" cy="12" r="10" stroke="#3b82f6" strokeWidth="2" fill="url(#targetGrad)" />
    <circle cx="12" cy="12" r="6" stroke="#60a5fa" strokeWidth="1.5" />
    <circle cx="12" cy="12" r="2" fill="#06b6d4" />
    <path d="M12 12 L19 5" stroke="#FF7A00" strokeWidth="2.5" strokeLinecap="round" />
    <polygon points="19,5 18,8 15,7" fill="#FF7A00" />
    <defs>
      <radialGradient id="targetGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#000E2F" stopOpacity="0.9" />
      </radialGradient>
    </defs>
  </svg>
);

export const Brain3DIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_8px_rgba(99,102,241,0.8)] shrink-0">
    <path d="M12 4C9.5 4 7.5 5.5 6.5 7.5C5 8 4 9.5 4 11C4 13 5.5 14.5 7 14.5C7.5 15.5 8.5 16.5 10 17C10.5 18.5 12 19.5 13.5 19.5" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <path d="M12 4C14.5 4 16.5 5.5 17.5 7.5C19 8 20 9.5 20 11C20 13 18.5 14.5 17 14.5C16.5 15.5 15.5 16.5 14 17C13.5 18.5 12 19.5 10.5 19.5" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <circle cx="12" cy="7" r="1.5" fill="#a5b4fc" />
    <circle cx="9" cy="11" r="1.5" fill="#818cf8" />
    <circle cx="15" cy="11" r="1.5" fill="#818cf8" />
    <circle cx="12" cy="15" r="1.5" fill="#6366f1" />
    <line x1="12" y1="7" x2="9" y2="11" stroke="#4f46e5" strokeWidth="1" />
    <line x1="12" y1="7" x2="15" y2="11" stroke="#4f46e5" strokeWidth="1" />
    <line x1="9" y1="11" x2="12" y2="15" stroke="#4f46e5" strokeWidth="1" />
    <line x1="15" y1="11" x2="12" y2="15" stroke="#4f46e5" strokeWidth="1" />
  </svg>
);

export const Sheet3DIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_8px_rgba(56,189,248,0.8)] shrink-0">
    <rect x="5" y="3" width="14" height="18" rx="2" stroke="#38bdf8" strokeWidth="1.5" fill="url(#sheetGrad)" />
    <line x1="8" y1="7" x2="16" y2="7" stroke="#0ea5e9" strokeWidth="1.5" />
    <circle cx="9" cy="12" r="1.2" stroke="#38bdf8" strokeWidth="1" fill="#38bdf8" />
    <circle cx="12" cy="12" r="1.2" stroke="#38bdf8" strokeWidth="1" />
    <circle cx="15" cy="12" r="1.2" stroke="#38bdf8" strokeWidth="1" />
    <circle cx="9" cy="16" r="1.2" stroke="#38bdf8" strokeWidth="1" />
    <circle cx="12" cy="16" r="1.2" stroke="#38bdf8" strokeWidth="1" fill="#38bdf8" />
    <circle cx="15" cy="16" r="1.2" stroke="#38bdf8" strokeWidth="1" />
    <defs>
      <linearGradient id="sheetGrad" x1="5" y1="3" x2="19" y2="21">
        <stop offset="0%" stopColor="#0c4a6e" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#000E2F" stopOpacity="0.9" />
      </linearGradient>
    </defs>
  </svg>
);

export const Trophy3DIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_8px_rgba(245,158,11,0.8)] shrink-0">
    <path d="M6 4 H18 V12 C18 15 15 17 12 17 C9 17 6 15 6 12 Z" fill="url(#trophyGrad)" stroke="#f59e0b" strokeWidth="1.5" />
    <path d="M10 17 L8 21 H16 L14 17 Z" fill="#d97706" />
    <path d="M6 6 C4 6 4 9 6 10" stroke="#f59e0b" strokeWidth="1.5" fill="none" />
    <path d="M18 6 C20 6 20 9 18 10" stroke="#f59e0b" strokeWidth="1.5" fill="none" />
    <defs>
      <linearGradient id="trophyGrad" x1="6" y1="4" x2="18" y2="17">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
  </svg>
);

type SideTab = 'chat' | 'questions' | 'participants';

const FEATURES = [
  {
    id: 'curriculum',
    title: 'Expert-designed Curriculum',
    desc: 'Learn through structured batches designed by experienced subject experts.',
    icon: GraduationCap,
    border: 'rgba(251, 146, 60, 0.72)',
    iconBg: 'rgba(245, 158, 11, 0.16)',
    iconColor: '#fbbf24',
    tab: 'chat' as SideTab,
  },
  {
    id: 'live',
    title: 'Interactive Live Classes',
    desc: 'Real-time chat, image-based question sharing and audio discussions with fellow learners.',
    icon: Radio,
    border: 'rgba(56, 189, 248, 0.65)',
    iconBg: 'rgba(14, 165, 233, 0.16)',
    iconColor: '#38bdf8',
    tab: 'chat' as SideTab,
  },
  {
    id: 'recorded',
    title: 'Recorded Classes',
    desc: 'Revisit lessons and learn at your own pace whenever you need.',
    icon: PlayCircle,
    border: 'rgba(251, 146, 60, 0.6)',
    iconBg: 'rgba(245, 158, 11, 0.16)',
    iconColor: '#fbbf24',
    tab: 'questions' as SideTab,
  },
  {
    id: 'community',
    title: 'Batch Learning Community',
    desc: 'Discuss concepts, exchange ideas and learn together with your batchmates.',
    icon: Users,
    border: 'rgba(56, 189, 248, 0.6)',
    iconBg: 'rgba(14, 165, 233, 0.16)',
    iconColor: '#38bdf8',
    tab: 'participants' as SideTab,
  },
];

const AISimulationSection = () => {
  const [activeFeature, setActiveFeature] = useState('curriculum');
  const [sideTab, setSideTab] = useState<SideTab>('chat');

  return (
    <section
      id="ai-simulation"
      className="relative py-12 sm:py-16 bg-[#070D1E] text-white overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="relative rounded-[28px] border border-sky-400/25 p-5 sm:p-7 lg:p-10 overflow-hidden shadow-2xl"
          style={{
            background:
              'radial-gradient(ellipse 46% 52% at 72% 45%, rgba(14, 165, 233, 0.2), transparent 72%), radial-gradient(ellipse 35% 40% at 96% 12%, rgba(245, 158, 11, 0.22), transparent 65%), linear-gradient(145deg, #071128 0%, #050b1c 58%, #07132c 100%)',
          }}
        >
          {/* Main 2-Column Responsive Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-[0.86fr_1.34fr] gap-8 xl:gap-10 items-stretch">
            {/* LEFT COLUMN: Title + 4 Interactive Cards */}
            <div>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-sky-300 border border-sky-400/55 bg-sky-500/10 mb-3.5">
                <Layers size={13} />
                Batch Learning Experience
              </span>

              <h2 className="text-3xl sm:text-4xl xl:text-[44px] font-black text-white leading-[1.08] tracking-tight">
                Learn from Experts.
                <span className="block text-[#ff9824] mt-1">
                  Grow with Every Class.
                </span>
              </h2>

              <p className="mt-4 pl-3.5 border-l-2 border-[#ff9824] text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
                Every Examinantt batch is thoughtfully designed by experienced
                subject experts to provide structured, interactive and flexible
                learning.
              </p>

              {/* 4 Feature Cards */}
              <div className="mt-6 space-y-3">
                {FEATURES.map((feat) => {
                  const Icon = feat.icon;
                  const isActive = activeFeature === feat.id;
                  return (
                    <button
                      key={feat.id}
                      type="button"
                      onClick={() => {
                        setActiveFeature(feat.id);
                        setSideTab(feat.tab);
                      }}
                      style={{
                        borderColor: isActive ? feat.border : 'rgba(56, 189, 248, 0.25)',
                      }}
                      className={`w-full text-left flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-[#0b1938] shadow-[0_0_22px_rgba(56,189,248,0.16)]'
                          : 'bg-[#07122a]/85 hover:bg-[#0a1734]'
                      }`}
                    >
                      <span
                        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-white/10"
                        style={{
                          backgroundColor: feat.iconBg,
                          color: feat.iconColor,
                        }}
                      >
                        <Icon size={21} strokeWidth={2} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-extrabold text-white leading-tight">
                          {feat.title}
                        </p>
                        <p className="text-[11.5px] text-slate-300 leading-snug mt-0.5">
                          {feat.desc}
                        </p>
                      </div>
                      <ChevronRight
                        size={17}
                        className={`shrink-0 transition-transform ${
                          isActive ? 'text-amber-300 translate-x-0.5' : 'text-slate-400'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT COLUMN: Live Metrics + Classroom Tablet Mockup */}
            <div className="flex flex-col justify-between gap-4">
              {/* Top 3 Live Classroom Highlights (fills upper right space) */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-2xl border border-sky-400/30 bg-[#081532]/90 px-3 py-2.5 sm:px-4 sm:py-3 flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-red-500/15 border border-red-400/40 text-red-400 flex items-center justify-center shrink-0">
                    <Radio size={15} />
                  </span>
                  <div className="leading-tight min-w-0">
                    <p className="text-xs sm:text-sm font-black text-white truncate">2,846+</p>
                    <p className="text-[10px] text-slate-300 truncate">Students Live</p>
                  </div>
                </div>
                <div className="rounded-2xl border border-amber-400/30 bg-[#081532]/90 px-3 py-2.5 sm:px-4 sm:py-3 flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                    <GraduationCap size={15} />
                  </span>
                  <div className="leading-tight min-w-0">
                    <p className="text-xs sm:text-sm font-black text-white truncate">4.9 / 5</p>
                    <p className="text-[10px] text-slate-300 truncate">Class Rating</p>
                  </div>
                </div>
                <div className="rounded-2xl border border-sky-400/30 bg-[#081532]/90 px-3 py-2.5 sm:px-4 sm:py-3 flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-300 flex items-center justify-center shrink-0">
                    <PlayCircle size={15} />
                  </span>
                  <div className="leading-tight min-w-0">
                    <p className="text-xs sm:text-sm font-black text-white truncate">1080p HD</p>
                    <p className="text-[10px] text-slate-300 truncate">Live &amp; Replay</p>
                  </div>
                </div>
              </div>

              <div className="relative flex-1 flex flex-col justify-center pt-3">
                {/* Floating LIVE Badge */}
                <div className="absolute right-3 sm:right-6 top-0 z-20 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs font-black tracking-wider shadow-[0_0_20px_rgba(239,68,68,0.6)]">
                  <Radio size={13} />
                  LIVE
                </div>

                {/* Tablet Frame */}
                <div className="rounded-[24px] p-[2.5px] bg-gradient-to-br from-sky-300/75 via-blue-500/40 to-orange-400/75 shadow-[0_20px_50px_rgba(0,0,0,0.65),0_0_32px_rgba(56,189,248,0.2)]">
                <div className="rounded-[22px] bg-[#071024] overflow-hidden">
                  {/* Top Bar */}
                  <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 bg-[#050c1d] border-b border-white/10 text-[11px]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-black text-white text-xs sm:text-sm truncate">
                        Examinan<span className="text-[#ff9824]">tt</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-slate-100 font-bold text-[10px] truncate">
                        <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                        Live Class · Physics
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 text-slate-300 shrink-0">
                      <span className="inline-flex items-center gap-1 font-bold text-[10.5px]">
                        <Users size={12} className="text-sky-300" /> 2,846
                      </span>
                      <Wifi size={12} className="hidden sm:block text-emerald-400" />
                      <Maximize2 size={12} className="hidden sm:block" />
                    </div>
                  </div>

                  {/* Tablet Interior */}
                  <div className="grid grid-cols-1 md:grid-cols-[1.45fr_0.95fr]">
                    {/* Video Chalkboard Panel */}
                    <div className="p-3 bg-[#081326] border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between">
                      <div className="relative rounded-xl bg-gradient-to-br from-[#0e1f2a] via-[#10222f] to-[#0b1822] border border-white/10 p-3 min-h-[245px] sm:min-h-[275px] overflow-hidden flex items-end justify-between gap-2">
                        {/* Teacher cutout */}
                        <div className="w-[42%] max-w-[140px] shrink-0 rounded-lg overflow-hidden border border-white/10 bg-[#07101f]">
                          <img
                            src={directorImg}
                            alt="Faculty teaching live"
                            className="w-full aspect-[4/5] object-cover object-top"
                            loading="lazy"
                          />
                        </div>

                        {/* Chalkboard Diagram */}
                        <div className="flex-1 self-stretch flex flex-col justify-between py-1">
                          <p className="text-center font-bold italic text-amber-300 text-xs sm:text-sm">
                            Motion in a Plane
                          </p>
                          <svg
                            viewBox="0 0 210 92"
                            className="w-full h-auto"
                            aria-label="Projectile motion diagram"
                          >
                            <line x1="14" y1="78" x2="122" y2="78" stroke="#cbd5e1" strokeWidth="1.5" />
                            <line x1="18" y1="82" x2="18" y2="12" stroke="#cbd5e1" strokeWidth="1.5" />
                            <path d="M18 78 Q66 4 114 78" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="4 3" />
                            <circle cx="66" cy="41" r="3" fill="#facc15" />
                            <line x1="18" y1="78" x2="40" y2="52" stroke="#38bdf8" strokeWidth="1.8" />
                            <text x="12" y="10" fontSize="8" fill="#cbd5e1">y</text>
                            <text x="125" y="80" fontSize="8" fill="#cbd5e1">x</text>
                            <text x="34" y="72" fontSize="8" fill="#38bdf8">θ</text>
                            {/* Formula Boxes */}
                            <rect x="126" y="14" width="78" height="28" rx="5" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
                            <text x="165" y="31" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#f8fafc">R = u²sin2θ/g</text>
                            <rect x="126" y="48" width="78" height="28" rx="5" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
                            <text x="165" y="65" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#f8fafc">H = u²sin²θ/2g</text>
                          </svg>
                          <p className="text-center text-[10px] italic text-slate-300">
                            Projectile Motion
                          </p>
                        </div>
                      </div>

                      {/* Playback Progress */}
                      <div className="mt-2.5 flex items-center gap-2 text-[10px] text-slate-300">
                        <Pause size={12} className="text-white shrink-0" />
                        <span className="shrink-0">24:16 / 58:20</span>
                        <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                          <div className="w-[42%] h-full rounded-full bg-gradient-to-r from-[#ff9824] to-[#facc15]" />
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-white/10 text-[9.5px] font-bold shrink-0">
                          1.25x
                        </span>
                      </div>

                      {/* Action Pills */}
                      <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-bold">
                        {[
                          { icon: Hand, label: 'Raise Hand' },
                          { icon: ImageIcon, label: 'Share Doubt' },
                          { icon: Mic, label: 'Audio Talk' },
                          { icon: FileText, label: 'Notes' },
                        ].map((btn) => {
                          const BtnIcon = btn.icon;
                          return (
                            <span
                              key={btn.label}
                              className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white/5 border border-white/10 text-slate-200 truncate"
                            >
                              <BtnIcon size={12} className="text-sky-300 shrink-0" />
                              <span className="truncate">{btn.label}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right Chat / Questions / Participants Panel */}
                    <div className="p-3 bg-[#060f22] flex flex-col justify-between min-h-[295px]">
                      <div>
                        <div className="grid grid-cols-3 border-b border-white/10 mb-2.5 text-[10.5px] font-bold">
                          {(
                            [
                              { id: 'chat', label: 'Chat' },
                              { id: 'questions', label: 'Questions' },
                              { id: 'participants', label: 'Peers' },
                            ] as const
                          ).map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setSideTab(t.id)}
                              className={`pb-2 border-b-2 transition-colors cursor-pointer ${
                                sideTab === t.id
                                  ? 'border-amber-400 text-white'
                                  : 'border-transparent text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>

                        {sideTab === 'chat' && (
                          <div className="space-y-2.5 text-[10.5px]">
                            <div className="flex items-start gap-2">
                              <span className="w-6 h-6 rounded-full bg-slate-600 text-white text-[9px] font-black flex items-center justify-center shrink-0">
                                AV
                              </span>
                              <div className="leading-snug">
                                <p className="font-bold text-slate-200">
                                  Aman Verma{' '}
                                  <span className="font-normal text-slate-500 text-[9px]">
                                    12:24 PM
                                  </span>
                                </p>
                                <p className="text-slate-300 mt-0.5">
                                  Sir, if θ = 45°, then range is maximum, right?
                                </p>
                              </div>
                            </div>

                            <div className="rounded-xl bg-[#0c1d3d] border border-sky-400/25 p-2 flex items-start gap-2">
                              <span className="px-1.5 py-0.5 rounded bg-orange-500 text-slate-950 text-[8.5px] font-black shrink-0">
                                Faculty
                              </span>
                              <div className="leading-snug">
                                <p className="text-slate-100">
                                  Yes Aman, for a given speed u, range is max at θ = 45°.{' '}
                                  <Check size={10} className="inline text-emerald-400" />
                                </p>
                              </div>
                            </div>

                            <div className="flex items-start gap-2">
                              <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-[9px] font-black flex items-center justify-center shrink-0">
                                PS
                              </span>
                              <div className="flex-1 leading-snug">
                                <p className="font-bold text-slate-200">
                                  Priya Singh{' '}
                                  <span className="font-normal text-slate-500 text-[9px]">
                                    12:27 PM
                                  </span>
                                </p>
                                <div className="mt-1 rounded-lg bg-[#e2e8f0] p-1.5 text-center text-[9px] font-bold text-slate-800">
                                  R = u² sin 2θ / g
                                </div>
                                <p className="text-slate-300 mt-0.5">
                                  Sir, is this derivation correct?
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {sideTab === 'questions' && (
                          <div className="space-y-2 text-[10.5px]">
                            {[
                              'Q. What is the time of flight formula?',
                              'Q. Recorded lecture PDF upload time?',
                              'Q. Next DPP submission deadline?',
                            ].map((q) => (
                              <div
                                key={q}
                                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-semibold"
                              >
                                {q}
                              </div>
                            ))}
                          </div>
                        )}

                        {sideTab === 'participants' && (
                          <div className="space-y-2 text-[10.5px]">
                            {['Aman Verma', 'Priya Singh', 'Rohan Gupta', 'Neha Sharma'].map((name) => (
                              <div
                                key={name}
                                className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/10"
                              >
                                <span className="font-bold text-slate-200">{name}</span>
                                <span className="text-[9px] font-bold text-emerald-400">● Online</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Message Input */}
                      <div className="mt-3 flex items-center gap-1.5">
                        <div className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0b1834] border border-white/10 text-[10px] text-slate-400 truncate">
                          Type a message...
                        </div>
                        <span className="w-7 h-7 rounded-lg bg-orange-500 text-slate-950 flex items-center justify-center shrink-0">
                          <Send size={12} />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              </div>

              {/* Floating Recorded Classes Pill */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#0c1d42] border border-sky-400/50 shadow-[0_0_20px_rgba(56,189,248,0.25)] w-fit">
                  <span className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <PlayCircle size={16} />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[10px] font-semibold text-sky-200">
                      Also Available
                    </p>
                    <p className="text-xs font-extrabold text-white">
                      Recorded Classes
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-orange-400/65 bg-[#1b1209] shadow-[0_0_20px_rgba(255,122,0,0.22)]">
                  <span className="w-7 h-7 rounded-full bg-orange-500 text-white flex items-center justify-center shrink-0">
                    <GraduationCap size={14} />
                  </span>
                  <p className="text-[11px] sm:text-xs font-bold text-white">
                    Not just watching lectures.{' '}
                    <span className="text-[#ff9824]">
                      Actively participating in learning.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AISimulationSection;
