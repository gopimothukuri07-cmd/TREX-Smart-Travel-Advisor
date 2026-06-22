/**
 * APSRTC Fare Estimation Engine
 * Calculates approximate ticket fares for different APSRTC bus categories 
 * based on distance and APSRTC's rounding rules.
 */

// Approximate per-km tariff rates (Base Fare) for APSRTC categories
const APSRTC_TARIFFS = {
  "Palle Velugu": 1.05,
  "Express": 1.25,
  "Metro Luxury": 1.45,
  "Super Luxury": 1.55,
  "Ultra Deluxe": 1.70,
  "Indra AC": 1.90,
  "Amaravati": 2.10,
  "Garuda Plus": 2.30,
  "Vennela AC Sleeper": 2.60
};

export function calculateApsrtcFare(distanceKm, categoryName) {
  if (distanceKm <= 0) return 0;

  // 1. Get Base Rate
  const baseRate = APSRTC_TARIFFS[categoryName] || 1.20; // fallback to express rate
  
  // 2. Calculate raw distance fare
  let rawFare = distanceKm * baseRate;

  // 3. Toll fees completely removed

  // 4. Add Passenger/Diesel Cess (Fixed surcharges applied by APSRTC)
  let cess = 0;
  if (distanceKm > 30) {
    cess = categoryName === "Palle Velugu" ? 5 : 15;
  }

  // 5. Total Unrounded Fare
  const totalRawFare = rawFare + cess;

  // 6. Apply APSRTC Rounding Rule
  // APSRTC usually rounds off fares to the nearest multiple of ₹5 to avoid coin change issues
  const roundedFare = Math.round(totalRawFare / 5) * 5;

  return roundedFare > 0 ? roundedFare : 5; // Minimum fare of ₹5
}
