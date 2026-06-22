import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Navigation2, MapPin, ArrowRight } from 'lucide-react';

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 2800);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="relative min-h-screen w-full bg-brand-bg flex flex-col justify-center items-center overflow-hidden px-4">
      {/* Background Graphic Grid / Radial Effects */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-35" />

      {/* Decorative neon glow spheres */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand-cyan/10 rounded-full blur-[100px] animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-brand-accent/15 rounded-full blur-[100px] animate-pulse-slow" />

      {/* Main Card */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 max-w-xl w-full text-center flex flex-col items-center glass p-8 md:p-12 rounded-3xl border-gray-800 shadow-2xl"
      >
        {/* Animated Map Route SVG Background */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none opacity-20">
          <svg className="w-full h-full" viewBox="0 0 400 400" fill="none">
            <motion.path 
              d="M 50,300 C 150,200 100,100 250,150 C 350,180 300,350 350,350" 
              stroke="#06B6D4" 
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, ease: "easeInOut" }}
            />
            <motion.circle 
              cx="50" cy="300" r="6" fill="#F97316"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
            />
            <motion.circle 
              cx="350" cy="350" r="6" fill="#10B981"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 2 }}
            />
          </svg>
        </div>

        {/* Animated Logo Icon */}
        <motion.div 
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ 
            type: "spring", 
            stiffness: 100, 
            damping: 15,
            delay: 0.2 
          }}
          className="relative w-24 h-24 rounded-2xl bg-gradient-to-tr from-brand-accent to-brand-cyan flex justify-center items-center shadow-lg shadow-brand-cyan/20 mb-8"
        >
          <Compass className="w-12 h-12 text-white animate-spin-slow" />
          <motion.div 
            animate={{ 
              y: [-2, 2, -2],
              x: [-1, 1, -1]
            }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="absolute -top-1 -right-1 bg-brand-orange text-white p-1.5 rounded-lg shadow-md"
          >
            <Navigation2 className="w-4 h-4 transform rotate-45" />
          </motion.div>
        </motion.div>

        {/* Title & Description */}
        <motion.h1 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-white bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-100 to-gray-400"
        >
          Smart Travel Cost & <span className="text-brand-cyan bg-clip-text text-transparent bg-gradient-to-r from-brand-cyan to-brand-accent">Route Advisor</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="text-gray-400 text-sm md:text-base font-light max-w-md mb-8 leading-relaxed"
        >
          Compare vehicle parameters, calculate exact fuel costs, analyze transit times, and receive eco-friendly route recommendations.
        </motion.p>

        {/* Animated Progress Indicator */}
        <div className="w-full max-w-xs h-1.5 bg-gray-900 rounded-full overflow-hidden relative mb-8">
          <motion.div 
            initial={{ left: "-100%" }}
            animate={{ left: "0%" }}
            transition={{ duration: 2.5, ease: "easeInOut" }}
            className="absolute top-0 bottom-0 w-full bg-gradient-to-r from-brand-cyan to-brand-accent rounded-full"
          />
        </div>

        {/* Action Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/login')}
          className="z-20 px-6 py-3 bg-white/10 hover:bg-white/15 text-white border border-white/10 flex items-center gap-2 rounded-xl transition-all duration-300 font-medium group hover:border-brand-cyan/40 hover:shadow-neon-cyan"
        >
          Explore Dashboard
          <ArrowRight className="w-4 h-4 text-brand-cyan group-hover:translate-x-1 transition-transform" />
        </motion.button>
      </motion.div>

      {/* Decorative footer details */}
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-6 text-xs text-gray-500 tracking-wider"
      >
        POWERED BY OPENSTREETMAP & CO2 METRICS
      </motion.p>
    </div>
  );
}
