import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Monitor,
  BarChart3,
  Filter,
  Bookmark,
  GraduationCap,
  Stethoscope,
  Landmark,
  Calendar,
  Layers,
  Check,
  ArrowRight,
} from 'lucide-react';
import { resourcePackageService } from '../../services/resourcePackageService';
import type { ResourcePackage } from '../../types/resource.types';

const FEATURE_ITEMS = [
  {
    title: 'Available in PDF',
    desc: 'All papers, year-wise',
    icon: FileText,
    bg: 'rgba(244, 63, 94, 0.18)',
    border: 'rgba(251, 113, 133, 0.4)',
    color: '#fb7185',
  },
  {
    title: 'Interactive Tests',
    desc: 'CBT mode (real exam feel)',
    icon: Monitor,
    bg: 'rgba(56, 189, 248, 0.18)',
    border: 'rgba(56, 189, 248, 0.4)',
    color: '#38bdf8',
  },
  {
    title: 'Detailed Solutions',
    desc: 'Step-by-step explanations',
    icon: BarChart3,
    bg: 'rgba(16, 185, 129, 0.18)',
    border: 'rgba(52, 211, 153, 0.4)',
    color: '#34d399',
  },
  {
    title: 'Smart Filters',
    desc: 'By year, shift, subject & topic',
    icon: Filter,
    bg: 'rgba(59, 130, 246, 0.2)',
    border: 'rgba(96, 165, 250, 0.4)',
    color: '#60a5fa',
  },
  {
    title: 'Save & Revisit',
    desc: 'Bookmark, track & practice later',
    icon: Bookmark,
    bg: 'rgba(245, 158, 11, 0.2)',
    border: 'rgba(251, 191, 36, 0.4)',
    color: '#fbbf24',
  },
];

interface PackageCardConfig {
  id: string;
  matchKey: string;
  title: string;
  subtitle: string;
  years: string;
  papersNote: string;
  ctaLabel: string;
  categoryQuery: string;
  icon: typeof GraduationCap;
  cardBg: string;
  borderColor: string;
  badgeBg: string;
  badgeText: string;
  iconBg: string;
  iconColor: string;
  accentColor: string;
  btnBg: string;
  btnShadow: string;
}

const DEFAULT_PACKAGES: PackageCardConfig[] = [
  {
    id: 'cuet-ug',
    matchKey: 'cuet',
    title: 'CUET UG PYQs',
    subtitle: 'Complete PYQ Package',
    years: '2022 – 2026',
    papersNote: '(Domain, GA, English)',
    ctaLabel: 'Explore CUET UG PYQs',
    categoryQuery: 'CUET',
    icon: GraduationCap,
    cardBg:
      'radial-gradient(ellipse 70% 55% at 20% 0%, rgba(139, 92, 246, 0.22), transparent 70%), linear-gradient(160deg, #13112b 0%, #0a1228 65%, #0d1028 100%)',
    borderColor: 'rgba(139, 92, 246, 0.5)',
    badgeBg: 'linear-gradient(90deg, #7c3aed, #6366f1)',
    badgeText: '#ffffff',
    iconBg: 'rgba(139, 92, 246, 0.28)',
    iconColor: '#c4b5fd',
    accentColor: '#c4b5fd',
    btnBg: 'linear-gradient(90deg, #5b21b6, #7c3aed)',
    btnShadow: '0 6px 20px rgba(124, 58, 237, 0.35)',
  },
  {
    id: 'neet-ug',
    matchKey: 'neet',
    title: 'NEET UG PYQs',
    subtitle: 'Complete PYQ Package',
    years: '2013 – 2026',
    papersNote: '(All Sets & Codes)',
    ctaLabel: 'Explore NEET UG PYQs',
    categoryQuery: 'NEET',
    icon: Stethoscope,
    cardBg:
      'radial-gradient(ellipse 70% 55% at 20% 0%, rgba(16, 185, 129, 0.22), transparent 70%), linear-gradient(160deg, #071e1e 0%, #091524 65%, #061c19 100%)',
    borderColor: 'rgba(16, 185, 129, 0.5)',
    badgeBg: 'linear-gradient(90deg, #10b981, #059669)',
    badgeText: '#ffffff',
    iconBg: 'rgba(16, 185, 129, 0.24)',
    iconColor: '#6ee7b7',
    accentColor: '#6ee7b7',
    btnBg: 'linear-gradient(90deg, #047857, #10b981)',
    btnShadow: '0 6px 20px rgba(16, 185, 129, 0.32)',
  },
  {
    id: 'ssc-cgl',
    matchKey: 'ssc',
    title: 'SSC CGL PYQs',
    subtitle: 'Complete PYQ Package',
    years: '2010 – 2026',
    papersNote: '(Tier 1 & Tier 2)',
    ctaLabel: 'Explore SSC CGL PYQs',
    categoryQuery: 'SSC',
    icon: Landmark,
    cardBg:
      'radial-gradient(ellipse 70% 55% at 20% 0%, rgba(245, 158, 11, 0.22), transparent 70%), linear-gradient(160deg, #1f140a 0%, #0b1224 65%, #1c1208 100%)',
    borderColor: 'rgba(245, 158, 11, 0.5)',
    badgeBg: 'linear-gradient(90deg, #f59e0b, #ea580c)',
    badgeText: '#ffffff',
    iconBg: 'rgba(245, 158, 11, 0.26)',
    iconColor: '#fcd34d',
    accentColor: '#fcd34d',
    btnBg: 'linear-gradient(90deg, #b45309, #ea580c)',
    btnShadow: '0 6px 20px rgba(234, 88, 12, 0.32)',
  },
];

const PYQSection = () => {
  const navigate = useNavigate();
  const [packages, setPackages] = useState<ResourcePackage[]>([]);

  useEffect(() => {
    const unsubscribe = resourcePackageService.subscribe(
      (data) => setPackages(data.filter((pkg) => pkg.isFree !== false)),
      () => setPackages([])
    );
    return () => unsubscribe();
  }, []);

  const handleOpenPackage = (cfg: PackageCardConfig) => {
    const matched = packages.find((pkg) =>
      `${pkg.title || ''} ${pkg.examCategory || ''}`
        .toLowerCase()
        .includes(cfg.matchKey)
    );
    if (matched) {
      navigate(`/resources?package=${encodeURIComponent(matched.id)}`);
    } else {
      navigate(`/resources?category=${encodeURIComponent(cfg.categoryQuery)}`);
    }
  };

  return (
    <section
      id="pyqs"
      className="relative py-12 sm:py-16 bg-[#070D1E] text-white overflow-x-clip border-t border-[#17254E]/60"
    >
      {/* Subtle Background Glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-56 rounded-full bg-blue-600/10 blur-[110px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row with Left & Right Decorative Illustrations */}
        <div className="relative flex flex-col items-center text-center mb-8 sm:mb-10">
          {/* Left Illustration: Stacked PYQ PDF Papers */}
          <div className="hidden lg:block pointer-events-none select-none absolute left-0 xl:left-4 top-1 w-36 xl:w-44">
            <svg viewBox="0 0 180 120" className="w-full h-auto drop-shadow-[0_12px_28px_rgba(56,189,248,0.28)]" aria-hidden="true">
              <g transform="rotate(-14 60 65)">
                <rect x="24" y="22" width="66" height="82" rx="10" fill="#cbd5e1" opacity="0.55" />
              </g>
              <g transform="rotate(-6 78 62)">
                <rect x="40" y="18" width="68" height="86" rx="10" fill="#e2e8f0" opacity="0.82" />
              </g>
              <g transform="rotate(4 94 60)">
                <rect x="54" y="14" width="72" height="90" rx="11" fill="#f8fafc" />
                <text x="90" y="38" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1e3a8a">PYQ</text>
                <rect x="68" y="48" width="9" height="9" rx="2" fill="none" stroke="#64748b" strokeWidth="1.5" />
                <rect x="83" y="50" width="32" height="5" rx="2.5" fill="#94a3b8" />
                <rect x="68" y="64" width="9" height="9" rx="2" fill="none" stroke="#64748b" strokeWidth="1.5" />
                <rect x="83" y="66" width="28" height="5" rx="2.5" fill="#94a3b8" />
                <rect x="68" y="80" width="9" height="9" rx="2" fill="none" stroke="#64748b" strokeWidth="1.5" />
                <rect x="83" y="82" width="22" height="5" rx="2.5" fill="#cbd5e1" />
              </g>
              <circle cx="122" cy="86" r="19" fill="#1d4ed8" stroke="#7dd3fc" strokeWidth="2.5" />
              <path d="M122 77v13m0 0-5-5m5 5 5-5M114 95h16" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>

          {/* Right Illustration: PYQ Test (CBT) Laptop */}
          <div className="hidden lg:block pointer-events-none select-none absolute right-0 xl:right-4 top-2 w-40 xl:w-48">
            <svg viewBox="0 0 200 120" className="w-full h-auto drop-shadow-[0_12px_28px_rgba(56,189,248,0.28)]" aria-hidden="true">
              <g transform="skewY(-5) translate(16 14)">
                <rect x="6" y="6" width="144" height="84" rx="10" fill="#0f172a" stroke="#60a5fa" strokeWidth="2.5" />
                <rect x="14" y="14" width="128" height="68" rx="6" fill="#172554" />
                <text x="78" y="30" textAnchor="middle" fontSize="11" fontWeight="800" fill="#e0f2fe">PYQ Test (CBT)</text>
                <rect x="26" y="38" width="104" height="38" rx="5" fill="#dbeafe" opacity="0.95" />
                <circle cx="40" cy="49" r="3.5" fill="none" stroke="#1d4ed8" strokeWidth="1.5" />
                <rect x="50" y="47" width="60" height="4" rx="2" fill="#64748b" />
                <circle cx="40" cy="59" r="3.5" fill="#1d4ed8" />
                <rect x="50" y="57" width="52" height="4" rx="2" fill="#3b82f6" />
                <circle cx="40" cy="69" r="3.5" fill="none" stroke="#1d4ed8" strokeWidth="1.5" />
                <rect x="50" y="67" width="44" height="4" rx="2" fill="#94a3b8" />
              </g>
              <polygon points="8,98 176,84 188,92 14,108" fill="#93c5fd" opacity="0.85" />
              {/* Cursor arrow */}
              <polygon points="122,66 122,94 130,86 138,96 143,93 135,83 145,83" fill="#0f172a" stroke="#e0f2fe" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
          </div>

          <span className="inline-flex items-center px-4 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-[0.2em] text-sky-300 border border-sky-400/40 bg-sky-500/10 mb-3">
            Resources
          </span>

          <h2 className="relative text-3xl sm:text-4xl lg:text-[42px] font-black text-white tracking-tight leading-tight">
            Explore PYQs (Free)
          </h2>
          <svg
            viewBox="0 0 180 10"
            className="w-36 sm:w-44 h-2 mt-0.5 ml-28 sm:ml-40"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 7C55 2 125 2 178 6"
              stroke="#ff8c1a"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          <p className="mt-2.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-slate-200">
            Access Previous Year Question Papers
          </p>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-xl">
            Complete exam-wise PYQ packages with all papers in PDF and
            Interactive Test format — absolutely free.
          </p>
        </div>

        {/* 5-Feature Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-9">
          {FEATURE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-[#0b1630]/85 border border-sky-400/20 hover:border-sky-400/40 transition-colors"
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: item.bg,
                    borderColor: item.border,
                    color: item.color,
                  }}
                >
                  <Icon size={18} strokeWidth={2.2} />
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="text-xs font-extrabold text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Subheader Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#ff9824] to-[#ff5e00]" />
            <h3 className="text-base sm:text-lg font-extrabold text-white">
              Exam-wise PYQs Packages
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Pick your exam and start practicing previous year papers now.
          </p>
        </div>

        {/* 3 Exam-wise PYQ Package Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {DEFAULT_PACKAGES.map((pkg) => {
            const Icon = pkg.icon;
            return (
              <div
                key={pkg.id}
                onClick={() => handleOpenPackage(pkg)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleOpenPackage(pkg);
                }}
                style={{
                  background: pkg.cardBg,
                  borderColor: pkg.borderColor,
                }}
                className="group relative rounded-2xl border p-5 sm:p-6 shadow-xl overflow-hidden transition-all duration-200 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
              >
                {/* FREE Corner Ribbon */}
                <span
                  className="absolute top-3.5 right-0 px-3.5 py-1 rounded-l-full text-[10px] font-black uppercase tracking-wider shadow"
                  style={{
                    background: pkg.badgeBg,
                    color: pkg.badgeText,
                  }}
                >
                  Free
                </span>

                {/* Top Identity */}
                <div className="flex items-center gap-3.5 mb-5 pr-12">
                  <span
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: pkg.iconBg,
                      color: pkg.iconColor,
                    }}
                  >
                    <Icon size={24} strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-lg sm:text-xl font-black text-white leading-tight truncate">
                      {pkg.title}
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {pkg.subtitle}
                    </p>
                  </div>
                </div>

                {/* Meta Box: Years & Papers */}
                <div className="grid grid-cols-2 divide-x divide-white/10 rounded-xl bg-black/25 border border-white/10 px-3 py-3 mb-4">
                  <div className="flex items-center gap-2 pr-2 min-w-0">
                    <Calendar
                      size={16}
                      style={{ color: pkg.accentColor }}
                      className="shrink-0"
                    />
                    <div className="min-w-0 leading-tight">
                      <p className="text-[11px] font-bold text-white">
                        All Years
                      </p>
                      <p className="text-[10.5px] text-slate-300 truncate">
                        {pkg.years}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pl-2.5 min-w-0">
                    <Layers
                      size={16}
                      style={{ color: pkg.accentColor }}
                      className="shrink-0"
                    />
                    <div className="min-w-0 leading-tight">
                      <p className="text-[11px] font-bold text-white">
                        All Papers
                      </p>
                      <p className="text-[10px] text-slate-300 truncate">
                        {pkg.papersNote}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Included Formats */}
                <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold text-slate-200 pb-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: '#16a34a' }}
                    >
                      <Check size={10} strokeWidth={3} />
                    </span>
                    PDF Papers
                  </span>
                  <span className="w-px h-3.5 bg-white/15" />
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: '#16a34a' }}
                    >
                      <Check size={10} strokeWidth={3} />
                    </span>
                    Interactive Tests (CBT)
                  </span>
                </div>

                {/* Card CTA Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenPackage(pkg);
                  }}
                  style={{
                    background: pkg.btnBg,
                    boxShadow: pkg.btnShadow,
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs sm:text-sm font-extrabold text-white border border-white/25 hover:brightness-110 transition-all cursor-pointer"
                >
                  <span>{pkg.ctaLabel}</span>
                  <ArrowRight
                    size={15}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </button>
              </div>
            );
          })}
        </div>

        {/* Bottom Centered CTA with Side Hairlines */}
        <div className="flex items-center justify-center gap-4">
          <span className="hidden sm:block h-px flex-1 max-w-[200px] bg-gradient-to-r from-transparent to-sky-400/40" />
          <button
            type="button"
            onClick={() => navigate('/resources')}
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-gradient-to-b from-[#0f2964] to-[#08173c] hover:from-[#1d4ed8] hover:to-[#1e40af] text-white text-sm font-extrabold border border-sky-400/65 shadow-[0_0_22px_rgba(56,189,248,0.28)] transition-all cursor-pointer"
          >
            <span>View All PYQs Packages</span>
            <ArrowRight size={16} />
          </button>
          <span className="hidden sm:block h-px flex-1 max-w-[200px] bg-gradient-to-l from-transparent to-sky-400/40" />
        </div>
      </div>
    </section>
  );
};

export default PYQSection;
