import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlayCircle,
  Layers,
  BookOpen,
  Users,
  Calendar,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  GraduationCap,
  Stethoscope,
  Sigma,
  Landmark,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { courseService } from '../../services/courseService';
import type { Course } from '../../types/course.types';
import { useAuth } from '../../contexts/AuthContext';
import { entitlementService } from '../../services/entitlementService';

const CARD_THEMES = [
  {
    border: 'rgba(56, 189, 248, 0.72)',
    glow: '0 0 28px rgba(56, 189, 248, 0.2)',
    bg: 'radial-gradient(ellipse 80% 45% at 50% 0%, rgba(14, 165, 233, 0.18), transparent 68%), linear-gradient(180deg, #061736 0%, #050f24 100%)',
    chipBg: 'rgba(124, 58, 237, 0.28)',
    chipBorder: 'rgba(167, 139, 250, 0.6)',
    chipText: '#ddd6fe',
  },
  {
    border: 'rgba(16, 185, 129, 0.72)',
    glow: '0 0 28px rgba(16, 185, 129, 0.2)',
    bg: 'radial-gradient(ellipse 80% 45% at 50% 0%, rgba(16, 185, 129, 0.18), transparent 68%), linear-gradient(180deg, #051e22 0%, #050f22 100%)',
    chipBg: 'rgba(16, 185, 129, 0.24)',
    chipBorder: 'rgba(52, 211, 153, 0.6)',
    chipText: '#a7f3d0',
  },
  {
    border: 'rgba(251, 146, 60, 0.72)',
    glow: '0 0 28px rgba(251, 146, 60, 0.2)',
    bg: 'radial-gradient(ellipse 80% 45% at 50% 0%, rgba(245, 158, 11, 0.18), transparent 68%), linear-gradient(180deg, #21140a 0%, #090e20 100%)',
    chipBg: 'rgba(180, 83, 9, 0.3)',
    chipBorder: 'rgba(251, 146, 60, 0.6)',
    chipText: '#fed7aa',
  },
];

const FILTER_TABS = [
  { id: 'all', label: 'All Batches', icon: LayoutGrid },
  { id: 'cuet', label: 'CUET UG', icon: GraduationCap },
  { id: 'neet', label: 'NEET UG', icon: Stethoscope },
  { id: 'jee', label: 'JEE (Main+Adv.)', icon: Sigma },
  { id: 'ssc', label: 'SSC', icon: Landmark },
  { id: 'others', label: 'Others', icon: LayoutGrid },
];

const matchesFilter = (course: Course, filterId: string) => {
  if (filterId === 'all') return true;
  const hay = `${course.examCategory || ''} ${course.title || ''}`.toLowerCase();
  if (filterId === 'others') {
    return (
      !hay.includes('cuet') &&
      !hay.includes('neet') &&
      !hay.includes('jee') &&
      !hay.includes('ssc')
    );
  }
  return hay.includes(filterId);
};

export default function LiveClassroomSection() {
  const navigate = useNavigate();
  const authContext = useAuth();
  const currentUser = authContext?.currentUser;

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeSlide, setActiveSlide] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    courseService
      .getPublishedCourses()
      .then((data) => {
        const sorted = [...data].sort(
          (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured))
        );
        setCourses(sorted);
      })
      .catch((err) => console.error('Error loading published batches:', err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setEnrolledCourseIds([]);
      return;
    }
    entitlementService
      .getStudentEnrollments(currentUser.uid)
      .then((enrollments) =>
        setEnrolledCourseIds(enrollments.map((e) => e.courseId).filter(Boolean))
      )
      .catch(() => setEnrolledCourseIds([]));
  }, [currentUser]);

  const filteredCourses = useMemo(
    () => courses.filter((c) => matchesFilter(c, activeFilter)),
    [courses, activeFilter]
  );

  useEffect(() => {
    setActiveSlide(0);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [activeFilter]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const cardW = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 20
      : el.clientWidth;
    const idx = Math.round(el.scrollLeft / Math.max(cardW, 1));
    setActiveSlide(
      Math.min(Math.max(idx, 0), Math.max(filteredCourses.length - 1, 0))
    );
  };

  const scrollToIndex = (index: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const clamped = Math.min(
      Math.max(index, 0),
      Math.max(filteredCourses.length - 1, 0)
    );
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
    <section
      id="batches"
      className="relative py-12 sm:py-16 text-white overflow-x-clip"
      style={{
        background:
          'radial-gradient(ellipse 46% 36% at 50% 0%, rgba(245, 158, 11, 0.14), transparent 72%), radial-gradient(ellipse 50% 45% at 10% 80%, rgba(14, 165, 233, 0.14), transparent 70%), linear-gradient(180deg, #04091a 0%, #061028 60%, #040918 100%)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-[0.18em] text-amber-200 border border-orange-400/70 bg-gradient-to-r from-[#241509] via-[#121629] to-[#241509] shadow-[0_0_20px_rgba(255,122,0,0.28)] mb-3">
            <span>🔥</span> Trending Batches
          </span>

          <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-black text-white tracking-tight leading-tight">
            Our Most <span className="text-[#ff9824]">Popular</span> Batches
          </h2>

          <div className="mt-2.5 flex items-center justify-center gap-3">
            <span className="hidden sm:block w-14 h-px bg-sky-400/40" />
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Expert-led, structured and exam-focused batches to help you achieve your goal.
            </p>
            <span className="hidden sm:block w-14 h-px bg-sky-400/40" />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-8">
          {FILTER_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-b from-[#ffa02b] to-[#e86a00] text-slate-950 border border-orange-200/70 shadow-[0_0_20px_rgba(255,122,0,0.45)]'
                    : 'bg-[#09142c]/90 text-slate-100 border border-sky-400/25 hover:border-sky-400/60 hover:bg-[#0d1c3d]'
                }`}
              >
                <Icon size={14} className={isActive ? 'text-slate-950' : 'text-sky-300'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-orange-400" size={38} />
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-sky-400/25 bg-[#09142c]/80 p-10 text-center">
            <h3 className="text-xl font-black text-white mb-2">
              No batches found in this category yet
            </h3>
            <p className="text-sm text-slate-300 mb-5">
              Switch back to All Batches or explore the full catalog.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="px-5 py-2.5 rounded-full bg-orange-500 hover:bg-orange-400 text-slate-950 text-xs font-extrabold cursor-pointer"
            >
              Show All Batches
            </button>
          </div>
        ) : (
          <>
            <div className="relative">
              {filteredCourses.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous batch"
                    onClick={() => scrollToIndex(activeSlide - 1)}
                    className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#071535]/95 border border-sky-400/50 text-white items-center justify-center hover:bg-orange-500 hover:text-slate-950 transition-colors shadow-lg cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next batch"
                    onClick={() => scrollToIndex(activeSlide + 1)}
                    className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#071535]/95 border border-sky-400/50 text-white items-center justify-center hover:bg-orange-500 hover:text-slate-950 transition-colors shadow-lg cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}

              <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {filteredCourses.map((course, idx) => {
                  const theme = CARD_THEMES[idx % CARD_THEMES.length];
                  const isEnrolled = enrolledCourseIds.includes(course.id);
                  const isFree =
                    course.accessType === 'free' ||
                    !course.pricing?.amount ||
                    course.pricing.amount <= 0;
                  const sellPrice = course.pricing?.amount ?? 0;
                  const mrp = course.pricing?.originalPrice ?? 0;
                  const discountPct =
                    !isFree && mrp > sellPrice
                      ? Math.round(((mrp - sellPrice) / mrp) * 100)
                      : 0;
                  const startLabel = course.examDate
                    ? new Date(course.examDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Admissions Open';
                  const slugOrId = course.slug || course.id;
                  const targetPath = isEnrolled
                    ? `/dashboard/courses/${course.id}/learn`
                    : `/courses/${slugOrId}`;

                  return (
                    <article
                      key={course.id}
                      style={{
                        background: theme.bg,
                        borderColor: theme.border,
                        boxShadow: theme.glow,
                      }}
                      className="group snap-start shrink-0 w-[90%] sm:w-[calc(50%-10px)] lg:w-[calc((100%-40px)/3)] rounded-2xl border overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
                    >
                      {/* Thumbnail Banner */}
                      <div className="relative w-full aspect-[16/9] bg-[#07122b] overflow-hidden border-b border-white/10">
                        {course.thumbnailUrl ? (
                          <img
                            src={course.thumbnailUrl}
                            alt={course.title}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full p-5 flex flex-col justify-between bg-gradient-to-br from-[#0e2659] via-[#091839] to-[#050e23]">
                            <span className="inline-flex w-fit px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] font-black uppercase tracking-wider text-white">
                              {course.examCategory || 'Admission Batch'}
                            </span>
                            <div>
                              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight line-clamp-2">
                                {course.title}
                              </h3>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        {/* Title (short & consistent) */}
                        <h3 className="text-sm sm:text-base font-extrabold text-white line-clamp-2 leading-snug min-h-[2.5rem]">
                          {course.title}
                        </h3>

                        {/* 4 Feature Icons Strip */}
                        <div className="grid grid-cols-4 gap-1.5 py-2 border-y border-white/10 text-[9.5px] sm:text-[10px] font-semibold text-slate-200">
                          <div className="flex items-center gap-1 min-w-0">
                            <PlayCircle size={13} className="text-amber-400 shrink-0" />
                            <span className="truncate leading-tight">Live Classes</span>
                          </div>
                          <div className="flex items-center gap-1 min-w-0">
                            <Layers size={13} className="text-sky-300 shrink-0" />
                            <span className="truncate leading-tight">Test Series</span>
                          </div>
                          <div className="flex items-center gap-1 min-w-0">
                            <BookOpen size={13} className="text-emerald-400 shrink-0" />
                            <span className="truncate leading-tight">PDF Notes</span>
                          </div>
                          <div className="flex items-center gap-1 min-w-0">
                            <Users size={13} className="text-purple-400 shrink-0" />
                            <span className="truncate leading-tight">Community</span>
                          </div>
                        </div>

                        {/* Start Date + Exam Category Pill */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-200 min-w-0">
                            <Calendar size={14} className="text-amber-400 shrink-0" />
                            <span className="truncate">
                              <strong className="text-white">Starts:</strong> {startLabel}
                            </span>
                          </div>
                          <span
                            className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border shrink-0 whitespace-nowrap"
                            style={{
                              backgroundColor: theme.chipBg,
                              borderColor: theme.chipBorder,
                              color: theme.chipText,
                            }}
                          >
                            {course.examCategory || 'Batch'}
                          </span>
                        </div>

                        {/* Price Row */}
                        <div className="flex items-center gap-2.5 flex-wrap pt-0.5">
                          {isFree ? (
                            <span
                              className="text-2xl font-black leading-none"
                              style={{ color: '#34d399' }}
                            >
                              FREE
                            </span>
                          ) : (
                            <>
                              <span className="text-2xl font-black text-white leading-none">
                                ₹{sellPrice.toLocaleString('en-IN')}
                              </span>
                              {mrp > sellPrice && (
                                <span className="text-sm text-slate-400 line-through">
                                  ₹{mrp.toLocaleString('en-IN')}
                                </span>
                              )}
                              {discountPct > 0 && (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-slate-950">
                                  {discountPct}% OFF
                                </span>
                              )}
                            </>
                          )}
                        </div>

                        {/* Full-Width CTA */}
                        <button
                          type="button"
                          onClick={() => navigate(targetPath)}
                          className={`w-full mt-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] ${
                            isEnrolled
                              ? 'text-white shadow-md'
                              : 'bg-gradient-to-b from-[#ffa02b] to-[#e86a00] hover:from-[#ffb04a] hover:to-[#f0760a] text-slate-950 border border-orange-200/70 shadow-[0_6px_20px_rgba(255,122,0,0.35)]'
                          }`}
                          style={
                            isEnrolled
                              ? { backgroundColor: '#16a34a' }
                              : undefined
                          }
                        >
                          {isEnrolled ? (
                            <>
                              <CheckCircle2 size={16} />
                              <span>Purchased (Access Batch)</span>
                            </>
                          ) : (
                            <span>Explore Batch</span>
                          )}
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Pagination Dots */}
            {filteredCourses.length > 1 && (
              <div className="mt-5 flex items-center justify-center gap-2">
                {filteredCourses.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={`View ${c.title}`}
                    onClick={() => scrollToIndex(idx)}
                    className={`h-2.5 w-2.5 rounded-full transition-all cursor-pointer ${
                      idx === activeSlide
                        ? 'bg-[#ff9824] shadow-[0_0_10px_rgba(255,152,36,0.75)]'
                        : 'bg-white/25 hover:bg-white/45'
                    }`}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Bottom Centered CTA */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <span className="hidden sm:block h-px flex-1 max-w-[200px] bg-gradient-to-r from-transparent to-white/25" />
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="inline-flex items-center gap-2 px-8 py-2.5 rounded-full bg-[#09142c] hover:bg-[#12254d] text-white text-sm font-extrabold border border-white/35 shadow-lg transition-all cursor-pointer"
          >
            <span>View All Batches</span>
            <ArrowRight size={16} />
          </button>
          <span className="hidden sm:block h-px flex-1 max-w-[200px] bg-gradient-to-l from-transparent to-white/25" />
        </div>
      </div>
    </section>
  );
}
