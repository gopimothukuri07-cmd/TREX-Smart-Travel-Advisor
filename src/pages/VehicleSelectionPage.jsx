import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  ArrowRight, 
  Settings, 
  Users, 
  Gauge, 
  Fuel, 
  Layers, 
  Sparkles,
  ShieldCheck,
  Zap,
  Activity,
  ShieldAlert,
  Info
} from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { useAuth } from '../context/AuthContext';
import { saveRouteHistory } from '../services/firestoreService';
import { vehicleDatabase, FUEL_PRICES, CATEGORY_AVERAGE_SPEEDS, calculateTravelMetrics } from '../data/vehicles';
import { getAvailableCategories, checkBusAvailability } from '../utils/availability';
import Carousel from '../components/Carousel';
import { getVehicleSvg, getBrandBadge } from '../components/VehicleSVGs';

// Mapping of vehicle categories to user-provided local photos
const CATEGORY_IMAGES = {
  Bike:    '/vehicles/bike.jpg',
  Scooter: '/vehicles/scooter.jpg',
  "Auto Rickshaw": '/vehicles/auto.jpg',
  Car:     '/vehicles/car.jpg',
  SUV:     '/vehicles/suv.jpg',
  Bus:     '/vehicles/bus.jpg',
  Train:   '/vehicles/train.jpg',
  Flight:  '/vehicles/flight.jpg',
};

export const getVehicleImage = (vehicle) => {
  if (!vehicle) return null;
  if (vehicle.image) return vehicle.image;
  if (vehicle.img) return vehicle.img;

  if (vehicle.category === "Bus" && vehicle.brand === "APSRTC Bus") {
    const nameMap = {
      "Palle Velugu": "/vehicles/apsrtc/palle_velugu.jpg",
      "Express": "/vehicles/apsrtc/express.jpg",
      "Metro Luxury": "/vehicles/metro_luxury.jpg",
      "Super Deluxe": "/vehicles/apsrtc/super_deluxe.jpg",
      "Ultra Deluxe": "/vehicles/apsrtc/ultra_deluxe.jpg"
    };
    return nameMap[vehicle.name] || null;
  }

  // Generate unique AI vehicle image using Pollinations and cache it
  const cacheKey = `vehicle_img_${vehicle.name}_${vehicle.category}`;
  
  try {
    const cachedUrl = localStorage.getItem(cacheKey);
    if (cachedUrl) return cachedUrl;
    
    // Construct deterministic prompt based on vehicle details
    const prompt = encodeURIComponent(`${vehicle.name} ${vehicle.category} high quality clean white background facing slightly left studio lighting modern`);
    const generatedUrl = `https://image.pollinations.ai/prompt/${prompt}?nologo=true&width=800&height=600`;
    
    // Save generated URL to reuse
    localStorage.setItem(cacheKey, generatedUrl);
    
    return generatedUrl;
  } catch (err) {
    console.warn("localStorage is not available for image caching", err);
    return null;
  }
};

export default function VehicleSelectionPage() {
  const navigate = useNavigate();
  const { 
    distance,
    source,
    destination,
    category, setCategory,
    brand, setBrand,
    selectedVehicle, setSelectedVehicle,
    metrics, setMetrics,
    selectedSpeed, setSelectedSpeed,
    passengers,
    travelDate
  } = useTravel();

  const { currentUser } = useAuth();

  // Wizard state: 1: Category, 2: Brand, 3: Model, 4: Profile Details
  const [step, setStep] = useState(1);

  // Carousel Indices
  const [catIdx, setCatIdx] = useState(0);
  const [brandIdx, setBrandIdx] = useState(0);
  const [modelIdx, setModelIdx] = useState(0);

  // Categories list - Filter based on Real-World Availability
  const categoriesList = getAvailableCategories(source?.name, destination?.name).filter(cat => Object.keys(vehicleDatabase).includes(cat));

  // Get brands based on current category selection
  const currentCategory = categoriesList[catIdx];
  const allBrandsForCategory = currentCategory ? Object.keys(vehicleDatabase[currentCategory]) : [];
  
  // Filter brands based on real-world availability
  const brandsList = allBrandsForCategory.filter(b => {
    if (currentCategory === "Bus") {
      return checkBusAvailability(source?.name, destination?.name, b);
    }
    return true;
  });
  
  // Get models based on current category + brand selection
  const currentBrand = brandsList[brandIdx] || "";
  const modelsList = (currentCategory && currentBrand) ? vehicleDatabase[currentCategory][currentBrand] : [];
  const currentModel = modelsList[modelIdx] || null;

  // Validation States
  const isAutoInvalid = currentCategory === 'Auto Rickshaw' && distance > 35;
  const isPrivateBusInvalid = currentCategory === 'Bus' && currentBrand === 'Private Bus';
  
  const isLocationInAP = (loc) => {
    if (!loc || !loc.name) return false;
    return loc.name.toLowerCase().includes("andhra pradesh");
  };
  const isApsrtcInvalid = currentCategory === 'Bus' && currentBrand === 'APSRTC Bus' && (!isLocationInAP(source) || !isLocationInAP(destination));

  // Protect route: if distance/source/destination are not defined, redirect back to map
  useEffect(() => {
    if (!distance || !source || !destination) {
      navigate('/map');
    }
  }, [distance, source, destination, navigate]);

  // Sync index states when step transitions to avoid out-of-bounds
  useEffect(() => {
    setBrandIdx(0);
    setModelIdx(0);
  }, [catIdx]);

  useEffect(() => {
    setModelIdx(0);
  }, [brandIdx]);

  // Step Navigations
  const nextStep = () => {
    if (step === 1) {
      setCategory(currentCategory);
      setStep(2);
    } else if (step === 2) {
      setBrand(currentBrand);
      setStep(3);
    } else if (step === 3) {
      if (currentModel) {
        setSelectedVehicle({
          name: currentModel.name,
          category: currentCategory,
          brand: currentBrand,
          ...currentModel
        });
      }
      setStep(4);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      navigate('/map');
    }
  };

  const handleConfirmAnalyze = async () => {
    if (!selectedVehicle) {
      alert("Please select a vehicle before proceeding.");
      return;
    }

    if (!distance || distance <= 0) {
      alert("Distance is missing. Please go back to the map and select a valid route.");
      return;
    }

    if (!source?.name || !destination?.name) {
      alert("Source or destination is missing. Please select a valid route on the map.");
      return;
    }

    // Synchronously compute metrics to ensure they are available before navigation.
    const safeDistance = Math.max(1, Number(distance) || 1);
    const defaultSpeed = CATEGORY_AVERAGE_SPEEDS[selectedVehicle.category] || 60;
    const vTopSpeed = selectedVehicle.topSpeed || 120;
    const safeSpeed = selectedSpeed > 0 ? selectedSpeed : Math.max(1, Math.min(defaultSpeed, vTopSpeed));

    const computedMetrics = calculateTravelMetrics(safeDistance, selectedVehicle, passengers, safeSpeed);
    setMetrics(computedMetrics);

    // Save to Firestore ONLY when button is explicitly clicked
    // Use a timeout race so a slow/hanging Firestore call never blocks navigation
    if (currentUser) {
      const saveTimeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Save timeout')), 3000)
      );
      Promise.race([
        saveRouteHistory(currentUser.uid, {
          source: source.name,
          destination: destination.name,
          vehicle: selectedVehicle.name,
          distance: safeDistance,
          cost: computedMetrics.cost || 0,
          time: computedMetrics.timeHours || 0,
          date: travelDate || new Date().toISOString().split('T')[0]
        }),
        saveTimeout
      ]).catch(err => {
        console.error('Failed to save route history:', err);
      });
    }

    navigate('/loading');
  };

  const formatHours = (h) => {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  // Carousel Item Formatters
  const categoryItems = categoriesList.map(cat => ({
    name: cat,
    // Use real photo if available, fall back to SVG wireframe
    imgSrc: CATEGORY_IMAGES[cat] || null,
    svg: CATEGORY_IMAGES[cat] ? null : getVehicleSvg(cat, "#06B6D4")
  }));

  const brandItems = brandsList.map(b => ({
    name: b,
    svg: getBrandBadge(b, "#06B6D4")
  }));

  const modelItems = modelsList.map(m => {
    const imgPath = getVehicleImage({ category: currentCategory, brand: currentBrand, name: m.name, ...m });
    return {
      name: m.name,
      detailLabel: `${m.fuelType} | ${m.seating} Seats`,
      imgSrc: imgPath,
      svg: imgPath ? null : getVehicleSvg(currentCategory, "#06B6D4")
    };
  });

  // Step Indicator labels
  const steps = [
    { num: 1, label: "Category" },
    { num: 2, label: "Brand" },
    { num: 3, label: "Model" },
    { num: 4, label: "Profile" }
  ];

  return (
    <div className="relative min-h-screen w-full bg-brand-bg py-8 px-4 flex flex-col justify-between overflow-x-hidden">
      {/* Background Graphic Grid */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" />

      {/* Header Panel */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-5">
        <div>
          <span className="text-xs font-bold text-brand-cyan tracking-widest uppercase block mb-1">Vehicle Selection System</span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">
            Choose Your <span className="text-brand-orange bg-clip-text text-transparent bg-gradient-to-r from-brand-orange to-red-500">Travel Machine</span>
          </h2>
        </div>
        
        {/* Route Summary Badge */}
        {source && destination && (
          <div className="glass px-4 py-2 rounded-xl text-xs md:text-sm font-medium border-gray-850 flex items-center gap-2 self-start md:self-auto">
            <span className="text-gray-400">{source.name.split(',')[0]}</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-cyan" />
            <span className="text-gray-400">{destination.name.split(',')[0]}</span>
            <div className="w-1.5 h-1.5 bg-brand-cyan rounded-full animate-pulse shadow-sm shadow-brand-cyan" />
            <span className="text-brand-cyan font-bold">{distance} km</span>
          </div>
        )}
      </div>

      {/* Wizard Progress Track */}
      <div className="relative z-10 w-full max-w-xl mx-auto my-6">
        <div className="flex justify-between items-center relative">
          {/* Progress bar background line */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-gray-800 z-0" />
          {/* Active progress fill */}
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-brand-cyan transition-all duration-500 z-0"
            style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
          />

          {steps.map((s) => (
            <div key={s.num} className="flex flex-col items-center relative z-10">
              <button
                onClick={() => {
                  // Allow jumping back to completed steps
                  if (s.num < step) setStep(s.num);
                }}
                disabled={s.num >= step}
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-500 border ${
                  s.num === step
                    ? 'bg-brand-cyan text-black border-brand-cyan shadow-neon-cyan scale-110'
                    : s.num < step
                    ? 'bg-brand-bg text-brand-cyan border-brand-cyan cursor-pointer'
                    : 'bg-gray-950 text-gray-600 border-gray-800 cursor-not-allowed'
                }`}
              >
                {s.num}
              </button>
              <span className={`text-[10px] uppercase font-bold tracking-wider mt-1.5 transition-colors duration-500 ${
                s.num === step ? 'text-white font-black' : s.num < step ? 'text-brand-cyan' : 'text-gray-600'
              }`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Carousel / Spec Content Area */}
      <div className="relative z-10 flex-1 flex items-center justify-center w-full max-w-4xl mx-auto my-4 min-h-[300px]">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="w-full text-center flex flex-col items-center"
            >
              <h3 className="text-lg md:text-xl font-bold text-white mb-2 uppercase tracking-wide">
                Step 1: Select Vehicle Category
              </h3>
              <p className="text-gray-400 text-xs md:text-sm font-light max-w-md mb-4">
                What is your preferred mode of transportation? Swipe to browse options.
              </p>
              <Carousel 
                items={categoryItems} 
                activeIndex={catIdx} 
                onChange={setCatIdx} 
              />
              
              <AnimatePresence>
                {isAutoInvalid && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mt-6 w-full max-w-md bg-red-900/20 border border-red-500/50 rounded-xl p-4 shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                  >
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-red-200 text-left leading-relaxed">
                        <strong className="text-red-400 block mb-1">Service Unavailable</strong>
                        Auto Rickshaw service is not available for distances greater than 35 km.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="w-full text-center flex flex-col items-center"
            >
              <h3 className="text-lg md:text-xl font-bold text-white mb-2 uppercase tracking-wide">
                Step 2: Brand Selection
              </h3>
              <p className="text-gray-400 text-xs md:text-sm font-light max-w-md mb-4">
                Select from standard manufacturers available in the <span className="text-brand-cyan font-bold">{currentCategory}</span> category.
              </p>
              <Carousel 
                items={brandItems} 
                activeIndex={brandIdx} 
                onChange={setBrandIdx} 
              />

              <AnimatePresence>
                {isPrivateBusInvalid && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mt-6 w-full max-w-md bg-orange-900/20 border border-orange-500/50 rounded-xl p-4 shadow-[0_0_15px_rgba(249,115,22,0.2)]"
                  >
                    <div className="flex items-start gap-3">
                      <Info className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-orange-200 text-left leading-relaxed">
                        <strong className="text-orange-400 block mb-1">Information</strong>
                        Currently, private bus fare information is not available.
                      </p>
                    </div>
                  </motion.div>
                )}
                {isApsrtcInvalid && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mt-6 w-full max-w-md bg-red-900/20 border border-red-500/50 rounded-xl p-4 shadow-[0_0_15px_rgba(239,68,68,0.2)]"
                  >
                    <div className="flex items-start gap-3">
                      <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-red-200 text-left leading-relaxed">
                        <strong className="text-red-400 block mb-1">Service Unavailable</strong>
                        APSRTC bus services are available only within Andhra Pradesh.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="w-full text-center flex flex-col items-center"
            >
              <h3 className="text-lg md:text-xl font-bold text-white mb-2 uppercase tracking-wide">
                Step 3: Select Model Spec
              </h3>
              <p className="text-gray-400 text-xs md:text-sm font-light max-w-md mb-4">
                Pick the exact model specs for <span className="text-brand-cyan font-bold">{currentBrand}</span>.
              </p>
              <Carousel 
                items={modelItems} 
                activeIndex={modelIdx} 
                onChange={setModelIdx} 
              />
            </motion.div>
          )}

          {step === 4 && selectedVehicle && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-2xl bg-brand-card/65 border border-gray-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden"
            >
              {/* Profile Background SVG Wireframe Glow */}
              <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none w-56 h-56 transform translate-x-12 translate-y-12">
                {getVehicleSvg(selectedVehicle.category, "#06B6D4", "100%")}
              </div>

              <div className="flex flex-col md:flex-row gap-6 items-center">
                {/* Left Side: Photo Illustration */}
                <div className="w-36 h-36 md:w-48 md:h-48 glass rounded-2xl border-gray-850 p-3 flex items-center justify-center bg-gray-900/40 relative shadow-inner overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-brand-cyan/5 to-transparent rounded-2xl pointer-events-none" />
                  {getVehicleImage(selectedVehicle) ? (
                    <img
                      src={getVehicleImage(selectedVehicle)}
                      alt={selectedVehicle.name}
                      className="w-full h-full object-contain relative z-10"
                    />
                  ) : (
                    getVehicleSvg(selectedVehicle.category, "#06B6D4", "100%")
                  )}
                </div>

                {/* Right Side: Specifications Details */}
                <div className="flex-1 w-full">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-cyan/15 text-brand-cyan text-[10px] font-bold uppercase tracking-wider">
                      {selectedVehicle.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-gray-800 text-gray-300 text-[10px] font-bold uppercase tracking-wider">
                      {selectedVehicle.brand}
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-white tracking-wide mb-4">
                    {selectedVehicle.name}
                  </h3>

                  {/* Specifications Grid */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="flex items-center gap-2.5 bg-gray-900/60 p-2.5 rounded-xl border border-gray-850">
                      <Activity className="w-4 h-4 text-brand-cyan" />
                      <div>
                        <span className="text-[10px] text-gray-400 block leading-tight font-medium uppercase tracking-wider">Mileage</span>
                        <span className="text-sm font-semibold text-white">
                          {selectedVehicle.mileage} {["Bike", "Scooter", "Auto Rickshaw", "Car", "SUV", "Bus"].includes(selectedVehicle.category) ? (selectedVehicle.fuelType === "CNG" ? "km/kg" : selectedVehicle.fuelType === "Electric" ? "km/kWh" : "km/L") : "km Equivalent"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 bg-gray-900/60 p-2.5 rounded-xl border border-gray-850">
                      <Fuel className="w-4 h-4 text-brand-orange" />
                      <div>
                        <span className="text-[10px] text-gray-400 block leading-tight font-medium uppercase tracking-wider">Fuel Type</span>
                        <span className="text-sm font-semibold text-white">{selectedVehicle.fuelType}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 bg-gray-900/60 p-2.5 rounded-xl border border-gray-850">
                      <Gauge className="w-4 h-4 text-brand-yellow" />
                      <div>
                        <span className="text-[10px] text-gray-400 block leading-tight font-medium uppercase tracking-wider">Top Speed</span>
                        <span className="text-sm font-semibold text-white">{selectedVehicle.topSpeed} km/h</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 bg-gray-900/60 p-2.5 rounded-xl border border-gray-850">
                      <Users className="w-4 h-4 text-brand-green" />
                      <div>
                        <span className="text-[10px] text-gray-400 block leading-tight font-medium uppercase tracking-wider">Seating Cap</span>
                        <span className="text-sm font-semibold text-white">{selectedVehicle.seating} Adults</span>
                      </div>
                    </div>
                  </div>

                  {/* Ratings Bar display */}
                  <div className="mt-5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400 flex items-center gap-1"><Settings className="w-3.5 h-3.5 text-brand-cyan" /> Comfort Index</span>
                      <span className="text-brand-cyan font-bold">{selectedVehicle.comfort}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-cyan" style={{ width: `${selectedVehicle.comfort}%` }} />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-brand-green" /> Safety Index</span>
                      <span className="text-brand-green font-bold">{selectedVehicle.safety}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-green" style={{ width: `${selectedVehicle.safety}%` }} />
                    </div>
                  </div>
                  </div>
                </div>

              {/* NEW: Trip Estimation Section */}
              <div className="mt-8 bg-gray-900/60 rounded-2xl border border-gray-850 p-5">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-brand-orange" /> Trip Estimation
                </h4>

                {/* SPEED SELECTOR SLIDER OR FIXED REGULATIONS NOTICE */}
                {selectedVehicle.brand === "APSRTC Bus" ? (
                  <div className="mb-5 bg-gray-950/40 p-4 rounded-xl border border-gray-850/50 flex items-start gap-3">
                    <Gauge className="w-5 h-5 text-brand-cyan shrink-0 mt-0.5 animate-pulse-slow" />
                    <div>
                      <span className="text-xs text-gray-400 block font-medium uppercase tracking-wider mb-1">
                        Travel Speed
                      </span>
                      <span className="text-sm font-bold text-white block">
                        55 km/h (Fixed)
                      </span>
                      <p className="text-[10px] text-gray-500 leading-relaxed mt-1">
                        APSRTC buses operate according to government regulations and approved speed limits. Manual speed customization is disabled.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mb-5 bg-gray-950/40 p-4 rounded-xl border border-gray-850/50">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-gray-400 flex items-center gap-1.5 font-medium uppercase tracking-wider">
                        <Gauge className="w-4 h-4 text-brand-cyan animate-pulse-slow" /> Travel Speed
                      </span>
                      <span className="text-sm font-bold text-brand-cyan">
                        {selectedSpeed} km/h <span className="text-xs text-gray-500 font-normal">/ max {selectedVehicle.topSpeed} km/h</span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max={selectedVehicle.topSpeed || 120}
                      value={selectedSpeed}
                      onChange={(e) => setSelectedSpeed(Number(e.target.value))}
                      className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-brand-cyan"
                    />
                    <div className="flex justify-between text-[9px] text-gray-500 mt-1 font-semibold">
                      <span>10 km/h</span>
                      <span>{selectedVehicle.topSpeed} km/h</span>
                    </div>
                  </div>
                )}

                {metrics && (() => {
                  const tripDistance = distance || 0;
                  const fuelType = selectedVehicle.fuelType || "Petrol";
                  const fuelPrice = FUEL_PRICES[fuelType] || 0;
                  
                  const fuelNeeded = metrics.fuelNeeded;
                  const fuelCost = metrics.cost || 0;
                  const isPersonal = ["Bike", "Scooter", "Auto Rickshaw", "Car", "SUV", "Walking", "Cycle"].includes(selectedVehicle.category);
                  const fuelUnit = isPersonal 
                    ? (fuelType === "CNG" ? "kg" : fuelType === "Electric" ? "kWh" : "L")
                    : "units";

                  const isBus = selectedVehicle.category === "Bus";

                  return (
                    <div className={`grid grid-cols-2 ${isBus ? 'md:grid-cols-4' : 'md:grid-cols-5'} gap-4 border-t border-gray-800/40 pt-4`}>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider mb-1 font-bold">Distance</span>
                        <span className="text-sm font-black text-white">{tripDistance} km</span>
                      </div>
                      {!isBus && (
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 uppercase tracking-wider mb-1 font-bold">Fuel Needed</span>
                          <span className="text-sm font-black text-brand-cyan">{fuelNeeded.toFixed(2)} {fuelUnit}</span>
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider mb-1 font-bold">
                          {isPersonal ? "Fuel Cost" : "Ticket Fare"}
                        </span>
                        <span className="text-sm font-black text-gray-300">₹{Math.round(fuelCost)}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider mb-1 font-bold">Travel Time</span>
                        <span className="text-sm font-black text-white">{formatHours(metrics.timeHours)}</span>
                      </div>
                      <div className="flex flex-col md:border-l md:border-gray-800 md:pl-4">
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider mb-1 font-bold">Est. Total Cost</span>
                        <span className="text-lg font-black text-brand-orange">₹{metrics.cost}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>



            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Action Footer Bar */}
      <div className="relative z-10 w-full max-w-4xl mx-auto border-t border-gray-800 pt-5 pb-6 md:pb-2 mt-auto flex items-center justify-between px-2 gap-3">
        <motion.button
          whileHover={{ 
            scale: 1.05, 
            y: -2, 
            boxShadow: "0 0 15px rgba(255, 255, 255, 0.1)" 
          }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
          onClick={prevStep}
          className="px-5 py-2.5 bg-transparent hover:bg-gray-800 text-gray-300 border border-gray-800 rounded-xl flex items-center gap-2 transition-all font-medium cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </motion.button>

        {step < 4 ? (
          <motion.button
            whileHover={{ 
              scale: 1.05, 
              y: -2, 
              boxShadow: "0 0 15px var(--theme-glow-cyan, rgba(6, 182, 212, 0.4))" 
            }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
            onClick={nextStep}
            disabled={(step === 2 && brandsList.length === 0) || isAutoInvalid || isPrivateBusInvalid || isApsrtcInvalid}
            className="px-6 py-2.5 bg-brand-cyan text-black hover:bg-brand-cyan/95 font-bold rounded-xl flex items-center gap-2 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Confirm & Next <ArrowRight className="w-4 h-4" />
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ 
              scale: 1.03, 
              y: -2, 
              boxShadow: "0 0 20px rgba(249, 115, 22, 0.5)" 
            }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
            onClick={handleConfirmAnalyze}
            className="flex-1 py-3 bg-brand-orange hover:bg-brand-orange/90 text-white font-extrabold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-brand-orange/25 uppercase text-sm tracking-widest cursor-pointer"
          >
            Analyze Trip Plan <Zap className="w-4 h-4 text-brand-yellow animate-bounce" />
          </motion.button>
        )}
      </div>
    </div>
  );
}
