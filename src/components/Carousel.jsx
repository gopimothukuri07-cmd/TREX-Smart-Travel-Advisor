import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Carousel({ items, activeIndex, onChange }) {
  const handlePrev = () => {
    onChange((activeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    onChange((activeIndex + 1) % items.length);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, items]);

  if (!items || items.length === 0) return null;

  return (
    <div className="relative w-full py-12 flex flex-col items-center justify-center overflow-hidden">
      {/* 3D Carousel Track */}
      <div className="relative w-full max-w-6xl h-[350px] md:h-[400px] flex items-center justify-center perspective-[1200px]">
        {/* Spotlight floor glow */}
        <div className="absolute bottom-0 w-3/4 h-24 bg-brand-cyan/20 blur-[60px] rounded-[100%] pointer-events-none transform rotate-x-60" />
        
        {/* Left Arrow Button */}
        <div className="absolute left-2 md:left-10 z-30">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePrev}
            className="w-10 h-10 md:w-12 md:h-12 rounded-full glass hover:border-brand-cyan/50 hover:shadow-neon-cyan flex items-center justify-center text-white transition-all"
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-brand-cyan" />
          </motion.button>
        </div>

        {/* Carousel Slide Cards */}
        <div className="flex items-center justify-center w-full h-full relative perspective-[1000px]">
          {items.map((item, idx) => {
            // Calculate relative offset of the slide from the active one
            let offset = idx - activeIndex;
            
            // Adjust offset for circular loops
            if (offset < -items.length / 2) offset += items.length;
            if (offset > items.length / 2) offset -= items.length;

            const isActive = idx === activeIndex;
            const isVisible = Math.abs(offset) <= 2; // only show active and its immediate neighbors

            if (!isVisible) return null;

            // Compute custom 3D transform values based on offset
            const rotateY = offset * 25; // 3D Angled Rotation
            const translateZ = isActive ? 100 : -120; // Active pushes forward, others push backward
            const translateX = offset * 180; // Distance spacing (responsive)
            const scale = isActive ? 1.15 : 0.85;
            const opacity = isActive ? 1 : 0.45;

            return (
              <motion.div
                key={item.id || item.name || idx}
                style={{
                  position: 'absolute',
                  transformOrigin: 'center center',
                  zIndex: isActive ? 20 : 10 - Math.abs(offset),
                }}
                animate={{
                  transform: `translateX(${translateX}px) rotateY(${rotateY}deg) translateZ(${translateZ}px)`,
                  scale,
                  opacity,
                }}
                whileHover={{
                  scale: isActive ? 1.22 : 0.9,
                  y: -8,
                }}
                transition={{
                  type: "spring",
                  stiffness: 140,
                  damping: 18
                }}
                onClick={() => {
                  if (!isActive) onChange(idx);
                }}
                className={`relative w-[210px] h-[280px] md:w-[250px] md:h-[320px] rounded-2xl cursor-pointer select-none flex flex-col p-5 justify-between transition-all duration-500 overflow-hidden ${
                  isActive 
                    ? 'border border-brand-cyan/60 shadow-[0_0_30px_rgba(6,182,212,0.5)] bg-brand-card/90 backdrop-blur-xl' 
                    : 'glass border border-gray-800 hover:border-gray-700/60'
                }`}
              >

                <div className="absolute -bottom-[20%] left-0 w-full h-1/4 bg-gradient-to-b from-brand-cyan/20 to-transparent blur-md opacity-50 transform scale-y-[-1] pointer-events-none" />
                {/* Neon Header Index */}
                <div className="flex justify-between items-center">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-brand-cyan glow-text-cyan' : 'text-gray-500'}`}>
                    ID: #{String(idx + 1).padStart(2, '0')}
                  </span>
                  {isActive && (
                    <motion.div 
                      layoutId="activeDot"
                      className="w-2 h-2 bg-brand-cyan rounded-full shadow-lg shadow-brand-cyan" 
                    />
                  )}
                </div>

                {/* Main Illustration Area (Photo or SVG) */}
                <div className="flex-1 flex justify-center items-center py-3 relative z-10">
                  {isActive && <div className="absolute inset-0 bg-brand-cyan/5 blur-[40px] rounded-full pointer-events-none" />}
                  <div className={`w-32 h-32 md:w-40 md:h-40 flex items-center justify-center transition-all duration-500 ${
                    isActive ? 'scale-110 filter drop-shadow-[0_15px_15px_rgba(0,0,0,0.8)]' : 'scale-90 opacity-60 filter drop-shadow-[0_5px_5px_rgba(0,0,0,0.5)]'
                  }`}>
                    {item.imgSrc ? (
                      <img
                        src={item.imgSrc}
                        alt={item.name}
                        className="w-full h-full object-contain"
                        draggable={false}
                      />
                    ) : item.svg ? (
                      item.svg
                    ) : (
                      <div className="w-16 h-16 bg-gray-800 rounded-xl flex items-center justify-center text-white text-lg font-bold">
                        {item.name[0]}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Label */}
                <div className="text-center mt-2">
                  <h4 className={`text-sm md:text-base font-bold tracking-wide transition-colors ${
                    isActive ? 'text-white' : 'text-gray-400'
                  }`}>
                    {item.name}
                  </h4>
                  {item.detailLabel && (
                    <span className="text-[10px] text-gray-500 block font-medium uppercase mt-0.5 tracking-widest">
                      {item.detailLabel}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Right Arrow Button */}
        <div className="absolute right-2 md:right-10 z-30">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleNext}
            className="w-10 h-10 md:w-12 md:h-12 rounded-full glass hover:border-brand-cyan/50 hover:shadow-neon-cyan flex items-center justify-center text-white transition-all"
          >
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-brand-cyan" />
          </motion.button>
        </div>

      </div>

      {/* Navigation Dot Track */}
      <div className="flex items-center gap-2 mt-4">
        {items.map((_, idx) => (
          <button
            key={idx}
            onClick={() => onChange(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === activeIndex 
                ? 'w-6 bg-brand-cyan shadow-sm shadow-brand-cyan' 
                : 'w-1.5 bg-gray-800 hover:bg-gray-700'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
