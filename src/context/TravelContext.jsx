import React, { createContext, useContext, useState, useEffect } from 'react';
import { vehicleDatabase, calculateTravelMetrics, CATEGORY_AVERAGE_SPEEDS } from '../data/vehicles';
import { checkFlightAvailability, checkTrainAvailability, checkBusAvailability } from '../utils/availability';

const TravelContext = createContext();

export function useTravel() {
  return useContext(TravelContext);
}

const getLocalDateString = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - (offset * 60 * 1000));
  return localDate.toISOString().split('T')[0];
};

export function TravelProvider({ children }) {
  // Navigation / Route States
  const [source, setSource] = useState(null);
  const [destination, setDestination] = useState(null);
  const [distance, setDistance] = useState(0); // in km
  const [routeTime, setRouteTime] = useState(""); // text description e.g. "4h 45m"
  const [routePath, setRoutePath] = useState([]); // array of [lat, lng] for drawing Leaflet polyline
  const [passengers, setPassengers] = useState(1);
  const [travelDate, setTravelDate] = useState(() => getLocalDateString());

  // Vehicle Selection States
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  // View Mode State
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem('travel-advisor-viewmode') || 'desktop';
  });

  // Theme State
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('travel-advisor-theme') || 'dark';
  });

  // Speed State
  const [selectedSpeed, setSelectedSpeed] = useState(0);

  // Calculated Results
  const [metrics, setMetrics] = useState(null);
  const [alternatives, setAlternatives] = useState([]);
  const [smartRecommendation, setSmartRecommendation] = useState(null);

  // Sync theme with document element attribute
  useEffect(() => {
    localStorage.setItem('travel-advisor-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Sync viewMode with localStorage
  useEffect(() => {
    localStorage.setItem('travel-advisor-viewmode', viewMode);
  }, [viewMode]);

  // Initialize selectedSpeed when selectedVehicle changes
  useEffect(() => {
    if (selectedVehicle) {
      const defaultSpeed = CATEGORY_AVERAGE_SPEEDS[selectedVehicle.category] || 60;
      const vTopSpeed = selectedVehicle.topSpeed || 120;
      setSelectedSpeed(Math.max(1, Math.min(defaultSpeed, vTopSpeed)));
    } else {
      setSelectedSpeed(0);
    }
  }, [selectedVehicle]);

  // Reset all states for a new search
  const resetTravel = () => {
    setSource(null);
    setDestination(null);
    setDistance(0);
    setRouteTime("");
    setRoutePath([]);
    setCategory("");
    setBrand("");
    setSelectedVehicle(null);
    setMetrics(null);
    setAlternatives([]);
    setSmartRecommendation(null);
    setTravelDate(getLocalDateString());
  };

  // Recalculate metrics when selected vehicle, distance, passengers, or selectedSpeed changes
  useEffect(() => {
    // Treat any distance below 1 as 1 to avoid NaN/Infinity math errors
    const safeDistance = Math.max(1, Number(distance) || 1);
    
    if (selectedVehicle && safeDistance > 0) {
      // Compute a safe speed: use selectedSpeed if valid, otherwise fall back to category average
      // This eliminates the race condition where selectedSpeed is still 0
      // when this effect runs right after selectedVehicle is first set.
      const defaultSpeed = CATEGORY_AVERAGE_SPEEDS[selectedVehicle.category] || 60;
      const vTopSpeed = selectedVehicle.topSpeed || 120;
      const safeSpeed = selectedSpeed > 0
        ? selectedSpeed
        : Math.max(1, Math.min(defaultSpeed, vTopSpeed));

      // Calculate selected vehicle metrics using the safe speed
      const computedMetrics = calculateTravelMetrics(safeDistance, selectedVehicle, passengers, safeSpeed);
      setMetrics(computedMetrics);

      // Generate recommendation comparisons across multiple key options
      generateSmartRecommendations(safeDistance, selectedVehicle, passengers, computedMetrics);
    }
  }, [selectedVehicle, distance, passengers, selectedSpeed]);

  // Recommendation logic: compares selected vehicle to key templates from other categories
  const generateSmartRecommendations = (dist, currentVeh, seats, currentMetrics) => {
    const list = [];
    
    // Pick standard representative models for comparison
    let candidates = [
      // Category: Bike -> Hero Splendor Plus
      { category: "Bike", brand: "Hero", modelName: "Splendor Plus", ...vehicleDatabase.Bike.Hero.find(m => m.name === "Splendor Plus") },
      // Category: Scooter -> Ather 450X
      { category: "Scooter", brand: "Ather", modelName: "450X Gen 4", ...vehicleDatabase.Scooter.Ather.find(m => m.name === "450X Gen 4") },
      // Category: Auto Rickshaw -> RE Compact
      { category: "Auto Rickshaw", brand: "Bajaj", modelName: "RE Compact", ...vehicleDatabase["Auto Rickshaw"].Bajaj.find(m => m.name === "RE Compact") },
      // Category: Car -> Maruti Suzuki WagonR (CNG)
      { category: "Car", brand: "Maruti Suzuki", modelName: "WagonR CNG", ...vehicleDatabase.Car["Maruti Suzuki"].find(m => m.name === "WagonR CNG") },
      // Category: Car -> Tata Nexon EV
      { category: "Car", brand: "Tata", modelName: "Nexon EV", ...vehicleDatabase.Car.Tata.find(m => m.name === "Nexon EV") },
      ...vehicleDatabase.Bus["APSRTC Bus"].map(bus => ({ category: "Bus", brand: "APSRTC Bus", modelName: bus.name, ...bus })),
      { category: "Train", brand: "Indian Railways", modelName: "General Train", ...vehicleDatabase.Train["Indian Railways"].find(m => m.name === "General Train") },
      { category: "Flight", brand: "IndiGo", modelName: "Airbus A320neo", ...vehicleDatabase.Flight.IndiGo.find(m => m.name === "Airbus A320neo") },
      { category: "Cycle", brand: "Generics", modelName: "Cycle", ...vehicleDatabase.Cycle.Generics.find(m => m.name === "Cycle") }
    ];

    // Filter candidates to strictly enforce cross-category alternatives only
    let filteredCandidates = candidates.filter(cand => cand.category !== currentVeh.category);
    
    // If selected vehicle is Bike, strictly suggest only APSRTC buses, Train, Cycle
    if (currentVeh.category === "Bike") {
      filteredCandidates = filteredCandidates.filter(cand => 
        cand.category === "Bus" || cand.category === "Train" || cand.category === "Cycle"
      );
    }

    // Compute metrics for all filtered candidates
    filteredCandidates.forEach(cand => {
      // Real-World Availability Check
      if (cand.category === 'Flight' && !checkFlightAvailability(source?.name, destination?.name)) return;
      if (cand.category === 'Train' && !checkTrainAvailability(source?.name, destination?.name, cand.modelName)) return;
      if (cand.category === 'Bus' && !checkBusAvailability(source?.name, destination?.name, cand.brand)) return;
      
      const vSpec = {
        name: cand.modelName,
        category: cand.category,
        brand: cand.brand,
        mileage: cand.mileage,
        tankCapacity: cand.tankCapacity,
        topSpeed: cand.topSpeed,
        fuelType: cand.fuelType,
        seating: cand.seating,
        comfort: cand.comfort,
        safety: cand.safety,
        eco: cand.eco,
        bestUseCase: cand.bestUseCase
      };
      
      const calculated = calculateTravelMetrics(dist, vSpec, seats);
      list.push({
        vehicle: vSpec,
        metrics: calculated
      });
    });

    setAlternatives(list);

    // Run Recommendation Engine
    let recommended = null;
    let reasoning = "";
    let advantages = [];
    let estimatedSavings = 0;

    // Standard baseline is the selected vehicle. Compare and see if there is an option that is vastly superior.
    // Logic based on Distance & Passenger count:
    if (dist < 80) {
      if (seats === 1) {
        // Solo traveller: Cycle or Scooter or Auto Rickshaw
        const cycleSpec = filteredCandidates.find(c => c.category === "Cycle");
        const scooterSpec = filteredCandidates.find(c => c.category === "Scooter" && c.fuelType === "Electric");
        
        if (cycleSpec && dist <= 10) {
          const cycleMetrics = calculateTravelMetrics(dist, cycleSpec, seats);
          recommended = cycleSpec;
          recommended.name = cycleSpec.modelName;
          reasoning = `For very short solo journeys (${dist} km), cycling is the healthiest, zero-cost, and most eco-friendly transport option.`;
          advantages = [
            "100% active commute with zero emissions",
            "Zero fuel or ticket expenses",
            "Great workout and bypasses local traffic entirely"
          ];
          estimatedSavings = Math.max(0, currentMetrics.cost - cycleMetrics.cost);
        } else if (scooterSpec) {
          const atherMetrics = calculateTravelMetrics(dist, scooterSpec, seats);
          recommended = scooterSpec;
          recommended.name = scooterSpec.modelName;
          reasoning = "For short solo city commutes under 80 km, an electric scooter is the most efficient, emission-free, and budget-friendly choice.";
          advantages = [
            "Near-zero fuel expense (costs roughly ₹15-₹30 for electricity)",
            "Extremely easy to navigate through city traffic and narrow streets",
            "100% eco-friendly with zero local carbon emissions"
          ];
          estimatedSavings = Math.max(0, currentMetrics.cost - atherMetrics.cost);
        }
      } else {
        // Multi travelers: WagonR CNG or Nexon EV or Auto Rickshaw
        const evCar = filteredCandidates.find(c => c.category === "Car" && c.fuelType === "Electric");
        const autoRickshaw = filteredCandidates.find(c => c.category === "Auto Rickshaw");
        
        if (evCar) {
          const evMetrics = calculateTravelMetrics(dist, evCar, seats);
          recommended = evCar;
          recommended.name = evCar.modelName;
          reasoning = "For multiple passengers traveling short distances, a compact EV car maximizes safety and comfort while maintaining zero tailpipe emissions.";
          advantages = [
            "Comfortable seating for the entire group",
            "Superior 5-star safety crash rating protection",
            "Much cheaper cost per km compared to petrol/diesel cars"
          ];
          estimatedSavings = Math.max(0, currentMetrics.cost - evMetrics.cost);
        } else if (autoRickshaw && dist <= 35) {
          const autoMetrics = calculateTravelMetrics(dist, autoRickshaw, seats);
          recommended = autoRickshaw;
          recommended.name = autoRickshaw.modelName;
          reasoning = "For group travel under 35 km, an Auto Rickshaw is highly economical and readily available.";
          advantages = [
            "Cheaper than renting/driving a car",
            "Good for short city routes and easy hopping",
            "Affordable shared travel cost"
          ];
          estimatedSavings = Math.max(0, currentMetrics.cost - autoMetrics.cost);
        }
      }
    } else if (dist >= 80 && dist < 350) {
      // Medium distance (Intercity)
      // General Train is a good choice for intercity
      const generalTrain = filteredCandidates.find(c => c.category === "Train" && c.modelName === "General Train");
      const apsrtcExpress = filteredCandidates.find(c => c.category === "Bus" && c.modelName === "Express");
      
      if (generalTrain) {
        const trainMetrics = calculateTravelMetrics(dist, generalTrain, seats);
        recommended = generalTrain;
        recommended.name = "General Train";
        reasoning = "For medium intercity travel (80-350 km), the General Train provides comfortable, affordable, and eco-friendly travel while bypassing highway traffic congestion.";
        advantages = [
          "Bypasses highway congestion and road construction delays",
          "Affordable standard fare with comfortable seating",
          "Significantly safer and more eco-friendly than driving"
        ];
        estimatedSavings = Math.max(0, currentMetrics.cost - trainMetrics.cost);
      } else if (apsrtcExpress) {
        const busMetrics = calculateTravelMetrics(dist, apsrtcExpress, seats);
        recommended = apsrtcExpress;
        recommended.name = "APSRTC Express";
        reasoning = "For intercity routes where trains are unavailable, APSRTC Express buses offer highly reliable, scheduled connectivity.";
        advantages = [
          "Frequent departures throughout the day",
          "Extremely economical tickets with zero driving fatigue",
          "Direct point-to-point inter-district connectivity"
        ];
        estimatedSavings = Math.max(0, currentMetrics.cost - busMetrics.cost);
      }
    } else {
      // Long distance (350+ km)
      if (dist >= 500) {
        const flight = filteredCandidates.find(c => c.category === "Flight");
        if (flight) {
          const flightMetrics = calculateTravelMetrics(dist, flight, seats);
          recommended = flight;
          recommended.name = flight.modelName;
          reasoning = "For interstate distances exceeding 500 km, flying is highly recommended. It saves over 6-10 hours of tiring driving or rail transit time.";
          advantages = [
            "Saves considerable time (cruises at 800+ km/h)",
            "Maximum travel comfort with minimal exhaustion",
            "Safe, premium passenger support services"
          ];
          estimatedSavings = 0; // flights are premium
          reasoning += ` Saves approximately ${Math.max(0, Math.round(currentMetrics.timeHours - flightMetrics.timeHours))} hours compared to driving.`;
        }
      }
      
      if (!recommended) {
        const train = filteredCandidates.find(c => c.category === "Train");
        if (train) {
          const trainMetrics = calculateTravelMetrics(dist, train, seats);
          recommended = train;
          recommended.name = train.modelName;
          reasoning = "For long overnight journeys, rail transit provides comfortable sleeping berths at a fraction of the cost of driving fuel.";
          advantages = [
            "Comfortable sleeping berths for overnight travel",
            "Highly economical ticket fares (saves money compared to fuel)",
            "Low stress, allows you to sleep and arrive refreshed"
          ];
          estimatedSavings = Math.max(0, currentMetrics.cost - trainMetrics.cost);
        }
      }
    }

    // Fallback default: if no recommended found yet, pick the highest eco/cheapest option in filteredCandidates
    if (!recommended && filteredCandidates.length > 0) {
      // Prioritize Train or Cycle or lowest cost
      const fallback = filteredCandidates.find(c => c.category === "Train") || 
                       filteredCandidates.find(c => c.category === "Cycle") || 
                       filteredCandidates.find(c => c.category === "Bus") || 
                       filteredCandidates[0];
                       
      recommended = fallback;
      recommended.name = fallback.modelName;
      reasoning = `Your current choice is optimized. As a cross-category alternative, ${recommended.name} is recommended for this route.`;
      advantages = [
        "Cross-category choice for diverse trip goals",
        "Optimizes either trip cost, physical activity, or environmental carbon footprint"
      ];
      estimatedSavings = 0;
    }

    setSmartRecommendation({
      vehicle: recommended,
      reasoning,
      advantages,
      estimatedSavings
    });
  };

  return (
    <TravelContext.Provider value={{
      source,
      setSource,
      destination,
      setDestination,
      distance,
      setDistance,
      routeTime,
      setRouteTime,
      routePath,
      setRoutePath,
      passengers,
      setPassengers,
      travelDate,
      setTravelDate,
      category,
      setCategory,
      brand,
      setBrand,
      selectedVehicle,
      setSelectedVehicle,
      metrics,
      setMetrics,
      alternatives,
      smartRecommendation,
      resetTravel,
      theme,
      setTheme,
      selectedSpeed,
      setSelectedSpeed,
      viewMode,
      setViewMode
    }}>
      {children}
    </TravelContext.Provider>
  );
}
