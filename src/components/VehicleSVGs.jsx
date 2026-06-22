import React from 'react';

// Glowing Sci-Fi Wireframe SVGs for Categories and Models
export function getVehicleSvg(category, color = "currentColor", size = "100%") {
  const c = color;
  
  switch (category) {
    case "Bike":
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Ground grid */}
          <line x1="10" y1="95" x2="110" y2="95" stroke={c} strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
          <line x1="20" y1="102" x2="100" y2="102" stroke={c} strokeWidth="1" strokeDasharray="2 2" opacity="0.2" />
          {/* Wheels */}
          <circle cx="35" cy="80" r="18" stroke={c} strokeWidth="2.5" strokeDasharray="4 2" />
          <circle cx="35" cy="80" r="8" stroke={c} strokeWidth="1.5" />
          <circle cx="85" cy="80" r="18" stroke={c} strokeWidth="2.5" strokeDasharray="4 2" />
          <circle cx="85" cy="80" r="8" stroke={c} strokeWidth="1.5" />
          {/* Frame */}
          <path d="M 35,80 L 52,50 L 80,50 L 85,80" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 52,50 L 68,80" stroke={c} strokeWidth="2" strokeLinecap="round" />
          {/* Seat & Fuel Tank */}
          <path d="M 42,46 C 48,46 54,42 62,42 L 72,50 L 50,50 Z" fill={`${c}20`} stroke={c} strokeWidth="2" strokeLinejoin="round" />
          <path d="M 38,46 L 48,46" stroke={c} strokeWidth="3" strokeLinecap="round" />
          {/* Handlebar */}
          <path d="M 76,32 L 80,50" stroke={c} strokeWidth="2" strokeLinecap="round" />
          <path d="M 68,34 L 84,30" stroke={c} strokeWidth="2.5" strokeLinecap="round" />
          {/* Engine representation */}
          <rect x="52" y="62" width="14" height="12" rx="2" stroke={c} strokeWidth="1.5" fill={`${c}10`} />
          <line x1="55" y1="66" x2="63" y2="66" stroke={c} strokeWidth="1.5" />
          <line x1="55" y1="70" x2="63" y2="70" stroke={c} strokeWidth="1.5" />
        </svg>
      );
      
    case "Scooter":
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="10" y1="95" x2="110" y2="95" stroke={c} strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
          {/* Wheels */}
          <circle cx="30" cy="82" r="14" stroke={c} strokeWidth="2.5" strokeDasharray="4 2" />
          <circle cx="90" cy="82" r="14" stroke={c} strokeWidth="2.5" strokeDasharray="4 2" />
          {/* Base Deck & Body */}
          <path d="M 30,82 L 40,82 L 78,82 C 84,82 86,76 88,70 L 92,54" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 30,82 C 26,76 26,62 36,52 L 48,48 C 54,46 58,54 58,62 L 54,82" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill={`${c}15`} />
          {/* Steering handlebar */}
          <path d="M 78,82 L 82,42" stroke={c} strokeWidth="2.5" />
          <path d="M 74,42 L 88,42" stroke={c} strokeWidth="3" strokeLinecap="round" />
          {/* Seat */}
          <path d="M 40,56 C 45,56 60,56 64,60 L 62,68 C 60,70 42,70 38,66 Z" fill={`${c}20`} stroke={c} strokeWidth="2" />
        </svg>
      );
      
    case "Auto":
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="10" y1="95" x2="110" y2="95" stroke={c} strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
          {/* Wheels */}
          <circle cx="32" cy="84" r="12" stroke={c} strokeWidth="2" />
          <circle cx="78" cy="84" r="12" stroke={c} strokeWidth="2" />
          <circle cx="48" cy="84" r="12" stroke={c} strokeWidth="2" strokeDasharray="3 2" /> {/* Rear hidden double wheel */}
          {/* Outer Shell */}
          <path d="M 24,84 L 20,60 L 32,32 L 68,32 L 86,52 L 90,84 Z" stroke={c} strokeWidth="2.5" strokeLinejoin="round" fill={`${c}10`} />
          {/* Windshield & Canopy divisions */}
          <path d="M 68,32 L 80,52 M 86,52 L 56,52 L 56,84" stroke={c} strokeWidth="1.5" />
          <path d="M 32,32 L 40,60 L 56,60" stroke={c} strokeWidth="1.5" />
          {/* Passenger Cabin Cutout */}
          <path d="M 28,56 C 35,56 46,56 46,64 L 46,78" stroke={c} strokeWidth="2" strokeLinecap="round" />
          {/* Front Light */}
          <polygon points="90,62 96,60 96,66 90,64" fill={c} opacity="0.8" />
        </svg>
      );

    case "Car":
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="10" y1="95" x2="110" y2="95" stroke={c} strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
          {/* Wheels */}
          <circle cx="35" cy="82" r="14" stroke={c} strokeWidth="3" strokeDasharray="4 2" />
          <circle cx="35" cy="82" r="5" stroke={c} strokeWidth="1" />
          <circle cx="85" cy="82" r="14" stroke={c} strokeWidth="3" strokeDasharray="4 2" />
          <circle cx="85" cy="82" r="5" stroke={c} strokeWidth="1" />
          {/* Body wireframe */}
          <path d="M 15,82 L 21,82 C 21,74 29,74 29,82 L 91,82 C 91,74 99,74 99,82 L 105,82 C 110,82 112,78 111,70 L 105,58 C 103,54 99,52 94,52 L 80,52 L 62,32 L 40,32 L 28,52 L 15,58 C 11,60 9,66 9,72 Z" stroke={c} strokeWidth="2.5" strokeLinejoin="round" fill={`${c}10`} />
          {/* Windows */}
          <path d="M 43,36 L 60,36 L 76,52 L 43,52 Z" stroke={c} strokeWidth="1.5" fill={`${c}15`} />
          <path d="M 31,52 L 40,36 L 40,52 Z" stroke={c} strokeWidth="1.5" />
          {/* Lights */}
          <path d="M 9,64 L 14,64" stroke={c} strokeWidth="2" strokeLinecap="round" />
          <path d="M 111,64 L 106,64" stroke="#F97316" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
      
    case "SUV":
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="10" y1="95" x2="110" y2="95" stroke={c} strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
          {/* Wheels */}
          <circle cx="35" cy="80" r="16" stroke={c} strokeWidth="3" strokeDasharray="4 2" />
          <circle cx="35" cy="80" r="6" stroke={c} strokeWidth="1.5" />
          <circle cx="85" cy="80" r="16" stroke={c} strokeWidth="3" strokeDasharray="4 2" />
          <circle cx="85" cy="80" r="6" stroke={c} strokeWidth="1.5" />
          {/* Bulky Body */}
          <path d="M 12,80 L 19,80 C 19,70 31,70 31,80 L 89,80 C 89,70 101,70 101,80 L 108,80 C 111,80 113,76 112,70 L 109,48 C 108,44 104,42 98,42 L 82,42 L 74,26 L 38,26 L 26,42 L 12,46 C 10,47 9,51 9,56 Z" stroke={c} strokeWidth="2.5" strokeLinejoin="round" fill={`${c}10`} />
          {/* Large Windows */}
          <path d="M 40,31 L 70,31 L 78,42 L 40,42 Z" stroke={c} strokeWidth="1.5" fill={`${c}15`} />
          <path d="M 29,42 L 37,31 L 37,42 Z" stroke={c} strokeWidth="1.5" />
          {/* Off road elements (Roof Rack & Spare Wheel) */}
          <line x1="42" y1="22" x2="68" y2="22" stroke={c} strokeWidth="2" strokeLinecap="round" />
          <line x1="46" y1="26" x2="46" y2="22" stroke={c} strokeWidth="1.5" />
          <line x1="64" y1="26" x2="64" y2="22" stroke={c} strokeWidth="1.5" />
          <path d="M 12,54 L 12,68" stroke={c} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
      
    case "Bus":
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="10" y1="95" x2="110" y2="95" stroke={c} strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
          {/* Wheels */}
          <circle cx="36" cy="84" r="12" stroke={c} strokeWidth="3.5" />
          <circle cx="84" cy="84" r="12" stroke={c} strokeWidth="3.5" />
          {/* Bus box */}
          <rect x="12" y="32" width="96" height="52" rx="4" stroke={c} strokeWidth="2.5" fill={`${c}10`} />
          {/* Windows grid */}
          <rect x="18" y="38" width="14" height="16" rx="2" stroke={c} strokeWidth="1.5" fill={`${c}15`} />
          <rect x="38" y="38" width="14" height="16" rx="2" stroke={c} strokeWidth="1.5" fill={`${c}15`} />
          <rect x="58" y="38" width="14" height="16" rx="2" stroke={c} strokeWidth="1.5" fill={`${c}15`} />
          <rect x="78" y="38" width="14" height="16" rx="2" stroke={c} strokeWidth="1.5" fill={`${c}15`} />
          {/* Driver Window */}
          <path d="M 96,38 L 104,38 L 104,54 L 96,54 Z" stroke={c} strokeWidth="1.5" />
          {/* Details */}
          <line x1="12" y1="62" x2="108" y2="62" stroke={c} strokeWidth="1.5" />
          <circle cx="102" cy="70" r="2.5" fill={c} />
        </svg>
      );
      
    case "Train":
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Tracks */}
          <line x1="10" y1="92" x2="110" y2="92" stroke={c} strokeWidth="1.5" />
          <line x1="10" y1="96" x2="110" y2="96" stroke={c} strokeWidth="1.5" />
          <line x1="20" y1="92" x2="20" y2="96" stroke={c} strokeWidth="1" />
          <line x1="40" y1="92" x2="40" y2="96" stroke={c} strokeWidth="1" />
          <line x1="60" y1="92" x2="60" y2="96" stroke={c} strokeWidth="1" />
          <line x1="80" y1="92" x2="80" y2="96" stroke={c} strokeWidth="1" />
          <line x1="100" y1="92" x2="100" y2="96" stroke={c} strokeWidth="1" />
          {/* Wheels */}
          <circle cx="30" cy="84" r="7" stroke={c} strokeWidth="2" />
          <circle cx="46" cy="84" r="7" stroke={c} strokeWidth="2" />
          <circle cx="74" cy="84" r="7" stroke={c} strokeWidth="2" />
          <circle cx="90" cy="84" r="7" stroke={c} strokeWidth="2" />
          {/* Aerodynamic Locomotive Body */}
          <path d="M 12,42 L 72,42 C 84,42 98,44 104,54 L 108,66 C 110,72 108,78 98,78 L 12,78 Z" stroke={c} strokeWidth="2.5" strokeLinejoin="round" fill={`${c}10`} />
          {/* Driver Cockpit Windshield */}
          <path d="M 90,48 L 100,50 L 98,60 C 94,60 88,58 88,54 Z" fill={`${c}25`} stroke={c} strokeWidth="1.5" />
          {/* Passenger Windows */}
          <rect x="20" y="48" width="10" height="10" rx="1.5" stroke={c} strokeWidth="1" />
          <rect x="36" y="48" width="10" height="10" rx="1.5" stroke={c} strokeWidth="1" />
          <rect x="52" y="48" width="10" height="10" rx="1.5" stroke={c} strokeWidth="1" />
          {/* Sleek Line details */}
          <path d="M 12,68 L 94,68" stroke={c} strokeWidth="1.5" opacity="0.6" />
        </svg>
      );
      
    case "Flight":
      return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Jet Body (side view) */}
          <path d="M 10,64 C 10,58 24,54 36,54 L 88,54 C 100,54 112,58 114,64 C 112,70 100,74 88,74 L 36,74 C 24,74 10,70 10,64 Z" stroke={c} strokeWidth="2" fill={`${c}10`} />
          {/* Tail Fin */}
          <path d="M 16,56 L 14,32 L 28,32 L 36,54" stroke={c} strokeWidth="2" strokeLinejoin="round" fill={`${c}15`} />
          {/* Wings */}
          <path d="M 60,64 L 44,88 L 54,88 L 74,64" stroke={c} strokeWidth="2.5" strokeLinejoin="round" fill={`${c}20`} />
          <path d="M 64,64 L 54,48 L 62,48 L 76,64" stroke={c} strokeWidth="2" strokeLinejoin="round" fill={`${c}15`} />
          {/* Engine Pod */}
          <rect x="44" y="74" width="16" height="6" rx="2" stroke={c} strokeWidth="1.5" fill={`${c}30`} />
          {/* Cabin Windows */}
          <circle cx="50" cy="62" r="1.5" fill={c} />
          <circle cx="58" cy="62" r="1.5" fill={c} />
          <circle cx="66" cy="62" r="1.5" fill={c} />
          <circle cx="74" cy="62" r="1.5" fill={c} />
          <circle cx="82" cy="62" r="1.5" fill={c} />
          {/* Cockpit */}
          <path d="M 106,60 L 110,61 C 108,64 104,66 102,66 Z" fill={c} opacity="0.8" />
        </svg>
      );
      
    default:
      return null;
  }
}

// Brand specific graphics / Badges for standard display
export function getBrandBadge(brand, color = "currentColor") {
  const c = color;
  // Create circular badge with initials for the brand
  const text = brand.split(' ').map(n => n[0]).join('').substring(0, 3).toUpperCase();
  
  return (
    <svg width="100%" height="100%" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="45" stroke={c} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.4" />
      <polygon points="60,18 96,38 96,82 60,102 24,82 24,38" stroke={c} strokeWidth="2" fill={`${c}05`} />
      <text x="60" y="66" fill={c} fontSize="18" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1">
        {text}
      </text>
    </svg>
  );
}
