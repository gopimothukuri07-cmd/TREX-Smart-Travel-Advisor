import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTravel } from '../context/TravelContext';
import { getVehicleSvg } from '../components/VehicleSVGs';
import { Compass, Cpu } from 'lucide-react';

const LOADING_MESSAGES = [
  { limit: 20, text: "Calculating Optimal Route..." },
  { limit: 40, text: "Checking Fuel & Energy Consumption..." },
  { limit: 60, text: "Comparing Alternative Vehicles..." },
  { limit: 80, text: "Generating Smart Recommendations..." },
  { limit: 95, text: "Preparing Performance Dashboard..." },
  { limit: 100, text: "Travel Plan Ready!" }
];

export default function LoadingScreen() {
  const navigate = useNavigate();
  const { selectedVehicle, distance } = useTravel();
  const [progress, setProgress] = useState(0);
  const [activeMessage, setActiveMessage] = useState(LOADING_MESSAGES[0].text);
  const hasNavigated = useRef(false);

  // Fallback: if somehow user lands here without context, send to dashboard anyway
  // (no redirect to /map — user already completed vehicle selection)
  const category = selectedVehicle?.category || "Car";

  // Handle progress counter ticker
  useEffect(() => {
    let timer;
    const interval = 35; // total loading time around 3.5 seconds
    
    const tick = () => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          if (!hasNavigated.current) {
            hasNavigated.current = true;
            // Auto-forward to dashboard after 1 second of showing "Travel Plan Ready!"
            setTimeout(() => {
              navigate('/dashboard');
            }, 1000);
          }
          return 100;
        }
        
        const nextProgress = prev + 1;
        
        // Find correct message based on progress threshold
        const msg = LOADING_MESSAGES.find(m => nextProgress <= m.limit);
        if (msg) {
          setActiveMessage(msg.text);
        }
        
        return nextProgress;
      });
    };

    timer = setInterval(tick, interval);
    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="relative min-h-screen w-full bg-brand-bg flex flex-col justify-center items-center overflow-hidden px-6">
      {/* Carbon fiber grid background */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

      {/* Decorative side lights */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-48 h-96 bg-brand-cyan/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-48 h-96 bg-brand-orange/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
        {/* Core HUD Spinner */}
        <div className="relative mb-12">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
            className="w-20 h-20 rounded-full border-2 border-dashed border-brand-cyan/25 flex items-center justify-center"
          >
            <div className="w-16 h-16 rounded-full border border-double border-brand-orange/20 flex items-center justify-center">
              <Cpu className="w-6 h-6 text-brand-cyan" />
            </div>
          </motion.div>
        </div>

        {/* Digital Percentage Display */}
        <div className="text-center mb-8">
          <span className="text-xs uppercase font-extrabold text-gray-500 tracking-widest block mb-1">
            Analyzing Engine Metrics
          </span>
          <motion.h2 
            key={progress}
            initial={{ scale: 0.95, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-6xl md:text-7xl font-black font-mono tracking-tight text-white glow-text-cyan"
          >
            {progress}%
          </motion.h2>
        </div>

        {/* The Animated Highway Container */}
        <div className="w-full relative py-12 mb-8 bg-gray-900/30 border-y border-gray-800/60 rounded-3xl overflow-hidden shadow-inner px-8">


          {/* Lane Divider Winding Road dashes */}
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1 bg-[repeating-linear-gradient(90deg,transparent,transparent_10px,#3b82f6_10px,#3b82f6_30px)] opacity-35" />

          {/* Road Track Line */}
          <div className="relative w-full h-16 flex items-center">
            
            {/* The Vehicle Icon */}
            <div 
              className="absolute top-1/2 -translate-y-1/2 transition-all duration-300 w-16 h-16 flex items-center justify-center"
              style={{ 
                left: `${progress * 0.82}%`, // scale down limit to fit finish line
                transform: 'translateY(-50%)' 
              }}
            >
              <motion.div
                animate={{ 
                  y: [-1.5, 1.5, -1.5],
                  rotate: progress < 100 ? [-0.5, 0.5, -0.5] : 0
                }}
                transition={{ repeat: Infinity, duration: 0.2, ease: "easeInOut" }}
                className="text-brand-cyan drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]"
              >
                {getVehicleSvg(category, "#06B6D4", "100%")}
              </motion.div>
            </div>

            {/* Checkered Finish Flag (🏁) */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center font-bold text-xl drop-shadow-[0_0_5px_rgba(255,255,255,0.4)]">
              🏁
            </div>

          </div>
        </div>

        {/* Dynamic Status Message Card */}
        <div className="glass px-6 py-3.5 rounded-2xl border-gray-850 w-full text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={activeMessage}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              className={`text-sm font-semibold tracking-wide ${
                progress === 100 ? 'text-brand-green glow-text-green' : 'text-gray-300'
              }`}
            >
              {activeMessage}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
