import React from 'react';
import { useLocation } from 'react-router-dom';

export default function DeveloperCredit() {
  const location = useLocation();
  
  // Hide on splash screen if desired, or keep it. The prompt says "Display on every page", so we display everywhere.
  
  // On the map search page, we place it slightly higher or position it carefully to not clash with Leaflet controls.
  const isMap = location.pathname === '/map';
  
  return (
    <div 
      className={`fixed z-[1010] pointer-events-none select-none text-[9px] md:text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-lg border shadow-lg transition-all duration-300 ${
        isMap 
          ? 'bottom-2 left-2 md:bottom-2 md:left-2 bg-gray-950/80 border-gray-850/80' 
          : 'bottom-2 right-2 bg-gray-950/40 border-gray-800/20'
      } backdrop-blur-md text-gray-500`}
    >
      Developed by - <span className="text-brand-cyan glow-text-cyan font-black">Gopi Chandu</span>
    </div>
  );
}
