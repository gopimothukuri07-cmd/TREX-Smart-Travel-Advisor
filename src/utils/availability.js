// Utility to mock real-world availability of transport services

const AIRPORTS = [
  "hyderabad", "bengaluru", "chennai", "delhi", "mumbai", "kolkata", 
  "visakhapatnam", "vijayawada", "tirupati", "rajahmundry", "kurnool", "kadapa"
];

const MAJOR_RAILWAY_HUBS = [
  "hyderabad", "secunderabad", "bengaluru", "chennai", "delhi", "mumbai", 
  "kolkata", "visakhapatnam", "vijayawada", "tirupati", "guntur", "warangal", 
  "khammam", "nellore", "kurnool", "rajahmundry", "kakinada"
];

const ANDHRA_TELANGANA_CITIES = [
  "hyderabad", "secunderabad", "visakhapatnam", "vijayawada", "tirupati", "guntur",
  "warangal", "khammam", "nellore", "kurnool", "rajahmundry", "kakinada",
  "anantapur", "kadapa", "chittoor", "ongole", "eluru", "machilipatnam",
  "nizamabad", "karimnagar", "ramagundam", "mahbubnagar", "nalgonda", "macherla"
];

export function checkFlightAvailability(sourceName, destName) {
  if (!sourceName || !destName) return false;
  const s = sourceName.toLowerCase();
  const d = destName.toLowerCase();
  
  const sourceHasAirport = AIRPORTS.some(city => s.includes(city));
  const destHasAirport = AIRPORTS.some(city => d.includes(city));
  
  return sourceHasAirport && destHasAirport;
}

export function checkTrainAvailability(sourceName, destName, trainName = "") {
  if (!sourceName || !destName) return false;
  const s = sourceName.toLowerCase();
  const d = destName.toLowerCase();

  // Basic train availability: assuming most places have some train connection if they are somewhat major.
  // We'll restrict premium trains (Vande Bharat, Rajdhani) strictly to major hubs.
  const isSourceHub = MAJOR_RAILWAY_HUBS.some(city => s.includes(city));
  const isDestHub = MAJOR_RAILWAY_HUBS.some(city => d.includes(city));

  if (trainName.includes("Vande Bharat") || trainName.includes("Rajdhani")) {
    return isSourceHub && isDestHub;
  }

  // Standard trains available widely
  return true; 
}

export function checkBusAvailability(sourceName, destName, brand) {
  if (!sourceName || !destName) return false;
  const s = sourceName.toLowerCase();
  const d = destName.toLowerCase();

  if (brand === "APSRTC Bus") {
    // Both must be in AP/Telangana roughly
    const isSourceAPTS = ANDHRA_TELANGANA_CITIES.some(city => s.includes(city));
    const isDestAPTS = ANDHRA_TELANGANA_CITIES.some(city => d.includes(city));
    return isSourceAPTS && isDestAPTS;
  }

  return true;
}

export function getAvailableCategories(sourceName, destName) {
  const available = ["Bike", "Scooter", "Auto", "Car", "SUV", "Bus", "Train"];
  
  if (checkFlightAvailability(sourceName, destName)) {
    available.push("Flight");
  }
  
  return available;
}
