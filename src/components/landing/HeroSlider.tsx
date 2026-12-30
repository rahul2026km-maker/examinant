import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import heroBanner1 from '../../assets/hero_banner_1.webp';
import heroBanner2 from '../../assets/hero_banner_2.webp';
import heroBanner3 from '../../assets/hero_banner_3.jpg';
import heroBanner4 from '../../assets/hero_banner_4.webp';
import heroBanner5 from '../../assets/hero_banner_5.webp';

const BANNERS = [
  { mobile: heroBanner1, desktop: heroBanner1, alt: 'Examinantt — A Promise of Trust' },
  { mobile: heroBanner2, desktop: heroBanner2, alt: 'Smart Practice. Better Results. Bright Future.' },
  { mobile: heroBanner3, desktop: heroBanner3, alt: 'CUET UG Science Domain Admission Batch' },
  { mobile: heroBanner4, desktop: heroBanner4, alt: 'Udbhav Batch 2027 — SSC Foundation' },
  { mobile: heroBanner5, desktop: heroBanner5, alt: 'OMR Test — Practice Like the Real Exam' },
];

const HeroSlider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    // Preload background banners after a 2-second delay to keep the initial page load super fast
    const timer = setTimeout(() => {
      BANNERS.slice(1).forEach((banner) => {
        const imgMobile = new Image();
        imgMobile.src = banner.mobile;
        const imgDesktop = new Image();
        imgDesktop.src = banner.desktop;
      });
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full bg-[#070D1E] group">
      <div className="relative w-full aspect-[1280/720] max-w-[1280px] mx-auto overflow-hidden bg-[#081028]">
        <AnimatePresence>
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: '5%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-5%' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full"
          >
            {/* Mobile Image */}
            <img
              src={BANNERS[currentIndex].mobile}
              alt={`Slide ${currentIndex + 1} Mobile`}
              className="w-full h-full object-cover object-center md:hidden"
              fetchPriority={currentIndex === 0 ? "high" : "auto"}
            />
            {/* Desktop Image */}
            <img
              src={BANNERS[currentIndex].desktop}
              alt={`Slide ${currentIndex + 1} Desktop`}
              className="hidden md:block w-full h-full object-cover object-center"
              fetchPriority={currentIndex === 0 ? "high" : "auto"}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots */}
      <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2.5 p-2 rounded-full bg-black/20 backdrop-blur-sm border border-white/10">
        {BANNERS.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2.5 rounded-full transition-all duration-500 shadow-md ${idx === currentIndex
              ? 'bg-gradient-to-r from-blue-500 to-blue-400 w-8 shadow-blue-500/50'
              : 'bg-white/50 hover:bg-white/80 w-2.5'
              }`}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroSlider;
