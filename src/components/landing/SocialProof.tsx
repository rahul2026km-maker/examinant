import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";
import {
  Brain3DIcon,
  Sheet3DIcon,
  Target3DIcon,
  Trophy3DIcon
} from "./AISimulationSection";

const laptopMobile3DImg = '/laptop_mobile_3d.png';

const AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=64&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=64&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=64&q=80'
];

const FEATURES = [
  {
    title: "100% Pattern Match",
    desc: "Real exam. Real pressure. Real results.",
    icon: <Target3DIcon />,
    bg: "bg-blue-950/20 border-blue-500/30"
  },
  {
    title: "AI-Driven Logic",
    desc: "Smart algorithms for smarter you.",
    icon: <Brain3DIcon />,
    bg: "bg-indigo-950/20 border-blue-500/30"
  },
  {
    title: "Physical OMR Sheets",
    desc: "Practice like real exams with OMR.",
    icon: <Sheet3DIcon />,
    bg: "bg-sky-950/20 border-blue-500/30"
  },
  {
    title: "Advanced Rankings",
    desc: "See where you stand. Rise above the rest.",
    icon: <Trophy3DIcon />,
    bg: "bg-amber-950/20 border-blue-500/30"
  }
];

const SocialProof = () => {
  const navigate = useNavigate();

  return (
    <section className="py-8 sm:py-12 bg-[#070D1E] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-[24px] border border-[#24385e] overflow-hidden shadow-2xl p-5 sm:p-7 lg:p-9 relative"
          style={{
            background:
              "radial-gradient(ellipse at 76% 35%, #17366c, transparent 49%), linear-gradient(120deg, #111f3e, #091427)"
          }}
        >
          {/* Ambient glow */}
          <div className="absolute -left-24 -bottom-24 w-72 h-72 rounded-full bg-[#FF7A00]/10 blur-[80px] pointer-events-none"></div>

          {/* 3-Part Compact Responsive Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-5 items-center relative z-10">
            {/* Left Content (5 cols) */}
            <div className="lg:col-span-5 text-left">
              <p className="font-bold text-[#64d5ff] tracking-[2px] text-[10px] sm:text-[11px] uppercase">
                Don&apos;t leave your rank to chance
              </p>

              <h2 className="font-black text-[#f7faff] text-3xl sm:text-4xl lg:text-[42px] leading-[1.06] tracking-[-0.04em] my-3">
                Eliminate <span className="text-[#579aff]">exam day</span>
                <br />
                <span className="text-[#ff9027]">anxiety</span> forever.
              </h2>

              <p className="text-[#bdcde4] text-xs sm:text-sm leading-relaxed max-w-[400px]">
                Practise under real exam conditions. Use AI feedback to spot weak topics and decide what to study next.
              </p>

              {/* Aspirants Social Proof */}
              <div className="flex flex-wrap items-center gap-3 mt-4 text-xs sm:text-sm">
                <div className="flex -space-x-2 shrink-0">
                  {AVATARS.map((src, idx) => (
                    <img
                      key={idx}
                      src={src}
                      alt="Student avatar"
                      className="w-8 h-8 rounded-full border-2 border-[#111f3e] object-cover"
                    />
                  ))}
                </div>
                <div className="leading-snug">
                  <div className="font-bold text-[#f7faff] text-xs sm:text-sm">12,000+ aspirants</div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#bdcde4]">
                    <span className="text-[#ff9027] tracking-tight">★★★★★</span>
                    <span>4.8/5</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 mt-5">
                <button
                  onClick={() => navigate("/signup")}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[10px] font-bold text-xs sm:text-sm text-[#211406] bg-gradient-to-br from-[#ff8213] to-[#ffac51] hover:brightness-110 transition-all shadow-lg shadow-orange-500/20 active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <span>Start Practice</span>
                  <ArrowRight size={15} />
                </button>
                <button
                  onClick={() => navigate("/test-series")}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[10px] font-bold text-xs sm:text-sm text-white bg-[#0b1934] border border-[#395276] hover:border-[#72bdff] hover:brightness-125 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <Play size={13} className="fill-white/80" />
                  <span>Try a Demo Test</span>
                </button>
              </div>
            </div>

            {/* Middle 3D Laptop & Phone (3 cols) */}
            <div className="lg:col-span-3 flex items-center justify-center relative min-h-[170px] sm:min-h-[200px]">
              <div className="absolute w-36 h-36 sm:w-44 sm:h-44 bg-blue-600/15 rounded-full blur-[38px] -z-10"></div>
              <div className="absolute w-44 h-12 sm:w-52 sm:h-14 bg-gradient-to-t from-blue-500/20 to-transparent rounded-full border border-blue-500/30 transform translate-y-12 rotate-[-5deg] -z-10"></div>
              <img
                src={laptopMobile3DImg}
                alt="3D Laptop with Mobile Mockup"
                className="w-48 sm:w-56 lg:w-full max-w-[280px] object-contain relative z-10 mix-blend-screen [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_75%)] contrast-[1.08] brightness-[1.05] drop-shadow-[0_0_30px_rgba(59,130,246,0.5)] animate-float"
              />
            </div>

            {/* Right 2x2 Neon Feature Cards (4 cols) */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FEATURES.map((feat) => (
                <div
                  key={feat.title}
                  className={`p-3.5 rounded-xl border ${feat.bg} flex flex-col justify-between relative overflow-hidden backdrop-blur-sm group hover:border-blue-400/50 transition-all duration-200`}
                >
                  {/* Glowing Neon Corner Light Flare */}
                  <div className="absolute top-0 left-0 w-12 h-[1px] bg-gradient-to-r from-cyan-400 to-transparent"></div>
                  <div className="absolute top-0 left-0 w-[1px] h-12 bg-gradient-to-b from-cyan-400 to-transparent"></div>
                  <div className="absolute top-[-1.5px] left-4 w-3 h-[3px] bg-white shadow-[0_0_8px_#fff] rounded-full"></div>

                  <div>
                    <div className="flex items-center gap-2">
                      <div className="shrink-0 scale-90">{feat.icon}</div>
                      <h3 className="text-xs font-bold text-white leading-tight">{feat.title}</h3>
                    </div>
                    <p className="text-[11px] text-slate-300 font-normal leading-relaxed mt-2">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SocialProof;
