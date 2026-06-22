import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Check, Palette, Monitor } from 'lucide-react';
import { useTravel } from '../context/TravelContext';

const THEME_OPTIONS = [
  { id: 'dark', name: 'Dark Space', bg: '#080C14', accent: '#06B6D4' },
  { id: 'light', name: 'Clean Light', bg: '#f8fafc', accent: '#2563eb' },
  { id: 'ocean', name: 'Ocean Abyss', bg: '#031525', accent: '#06B6D4' },
  { id: 'purple', name: 'Neon Purple', bg: '#0c0518', accent: '#d946ef' },
  { id: 'emerald', name: 'Emerald Matrix', bg: '#04140e', accent: '#10b981' },
  { id: 'sunset', name: 'Sunset Glow', bg: '#140804', accent: '#f97316' },
];

export default function ThemeSettings() {
  const { theme, setTheme, viewMode, setViewMode } = useTravel();
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={panelRef} className="fixed top-4 right-4 z-50 flex flex-col items-end">
      {/* Settings Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.08, rotate: 45 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 md:w-11 md:h-11 rounded-xl glass hover:border-brand-cyan/50 flex items-center justify-center text-white cursor-pointer shadow-lg shadow-black/10 focus:outline-none"
      >
        <Settings className="w-5 h-5 text-brand-cyan" />
      </motion.button>

      {/* Theme Picker Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mt-3 w-56 md:w-64 glass rounded-2xl border-gray-800 p-4 shadow-2xl relative overflow-hidden flex flex-col gap-3"
          >
            <div className="flex items-center gap-2 border-b border-gray-850 pb-2 mb-1">
              <Palette className="w-4 h-4 text-brand-cyan" />
              <span className="text-xs font-black text-white uppercase tracking-wider">Customize Theme</span>
            </div>

            <div className="flex flex-col gap-1.5">
              {THEME_OPTIONS.map((opt) => {
                const isSelected = theme === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    whileHover={{ x: 3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setTheme(opt.id);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs font-medium cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? 'bg-brand-cyan/15 border border-brand-cyan/35 text-white'
                        : 'bg-gray-900/40 hover:bg-gray-900/70 border border-transparent text-gray-400 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full border border-gray-700 flex items-center justify-center relative overflow-hidden"
                        style={{ backgroundColor: opt.bg }}
                      >
                        <div
                          className="w-1.5 h-1.5 rounded-full absolute"
                          style={{ backgroundColor: opt.accent }}
                        />
                      </div>
                      <span className="font-semibold">{opt.name}</span>
                    </div>

                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-brand-cyan" />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Device Mode Switcher Section */}
            <div className="flex items-center gap-2 border-t border-gray-850 pt-3 mt-1 pb-1">
              <Monitor className="w-4 h-4 text-brand-cyan" />
              <span className="text-xs font-black text-white uppercase tracking-wider">Device Mode</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('desktop')}
                className={`flex-1 py-1.5 rounded-xl text-center text-xs font-bold transition-all duration-200 cursor-pointer ${
                  viewMode === 'desktop'
                    ? 'bg-brand-cyan text-black'
                    : 'bg-gray-900/40 hover:bg-gray-900/70 text-gray-400 hover:text-white'
                }`}
              >
                Desktop
              </button>
              <button
                onClick={() => setViewMode('mobile')}
                className={`flex-1 py-1.5 rounded-xl text-center text-xs font-bold transition-all duration-200 cursor-pointer ${
                  viewMode === 'mobile'
                    ? 'bg-brand-cyan text-black'
                    : 'bg-gray-900/40 hover:bg-gray-900/70 text-gray-400 hover:text-white'
                }`}
              >
                Mobile
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
