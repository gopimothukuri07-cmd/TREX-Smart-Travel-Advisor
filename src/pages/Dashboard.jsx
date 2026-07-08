import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { 
  ArrowLeft, 
  Compass, 
  Navigation, 
  DollarSign, 
  Clock, 
  Gauge, 
  Leaf, 
  ThumbsUp, 
  ShieldAlert,
  Sparkles,
  Info,
  Calendar,
  CloudRain,
  Sun,
  Droplets,
  Wind,
  Search,
  CheckCircle,
  X,
  Star,
  MessageSquare,
  UserCheck
} from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { useAuth } from '../context/AuthContext';
import { getGuidesByCity } from '../services/guideService';
import { saveRouteHistory } from '../services/firestoreService';
import { getVehicleSvg } from '../components/VehicleSVGs';
import { vehicleDatabase, calculateTravelMetrics, CATEGORY_AVERAGE_SPEEDS } from '../data/vehicles';
import { fetchWeatherForecast } from '../utils/WeatherAPI';
import { getVehicleImage } from './VehicleSelectionPage';

// Same category → photo map used in the Vehicle Selection page
const CATEGORY_IMAGES = {
  Bike:    '/vehicles/bike.jpg',
  Scooter: '/vehicles/scooter.jpg',
  Auto:    '/vehicles/auto.jpg',
  Car:     '/vehicles/car.jpg',
  SUV:     '/vehicles/suv.jpg',
  Bus:     '/vehicles/bus.jpg',
  Train:   '/vehicles/train.jpg',
  Flight:  '/vehicles/flight.jpg',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { 
    source, 
    destination, 
    distance, 
    routeTime, 
    selectedVehicle, 
    metrics,
    setMetrics,
    alternatives, 
    smartRecommendation,
    travelDate,
    setTravelDate,
    resetTravel,
    selectedSpeed,
    setSelectedSpeed,
    passengers
  } = useTravel();

  const [weatherData, setWeatherData] = useState(null);
  const [isWeatherLoading, setIsWeatherLoading] = useState(false);
  const [redirectReady, setRedirectReady] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [consultationGuide, setConsultationGuide] = useState(null);
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [localGuides, setLocalGuides] = useState([]);
  const { currentUser } = useAuth();
  
  const [todayDateStr] = useState(() => new Date().toISOString().split('T')[0]);
  const [maxDateStr] = useState(() => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

  // Fetch weather data on mount or when date/destination changes
  useEffect(() => {
    async function loadWeather() {
      if (destination && destination.lat && destination.lng && travelDate) {
        setIsWeatherLoading(true);
        const data = await fetchWeatherForecast(destination.lat, destination.lng, travelDate);
        setWeatherData(data);
        setIsWeatherLoading(false);
      }
    }
    loadWeather();
  }, [destination, travelDate]);

  // Redirect if no vehicle/metrics — but wait one tick to allow TravelContext to recompute
  useEffect(() => {
    const timer = setTimeout(() => setRedirectReady(true), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (redirectReady && !selectedVehicle) {
      navigate('/map');
    }
  }, [redirectReady, selectedVehicle, navigate]);

  // Safety net: if metrics are null but we have all data needed, recompute them.
  // This handles edge cases where the TravelContext useEffect hasn't fired yet
  // by the time the Dashboard mounts after the LoadingScreen animation.
  useEffect(() => {
    if (!metrics && selectedVehicle && distance > 0) {
      const safeDistance = Math.max(1, Number(distance) || 1);
      const defaultSpeed = CATEGORY_AVERAGE_SPEEDS[selectedVehicle.category] || 60;
      const vTopSpeed = selectedVehicle.topSpeed || 120;
      const safeSpeed = selectedSpeed > 0
        ? selectedSpeed
        : Math.max(1, Math.min(defaultSpeed, vTopSpeed));
      const computedMetrics = calculateTravelMetrics(safeDistance, selectedVehicle, passengers, safeSpeed);
      setMetrics(computedMetrics);
    }
  }, [metrics, selectedVehicle, distance, selectedSpeed, passengers, setMetrics]);

  // Load guides from Firestore
  useEffect(() => {
    async function loadGuides() {
      if (!destination || !currentUser) return;
      try {
        // Query available guides for the destination city/state
        const city = destination.name.split(',')[0].trim();
        const guides = await getGuidesByCity(city);
        setLocalGuides(guides);
      } catch (err) {
        console.error('Error fetching guides:', err);
      }
    }
    loadGuides();
  }, [destination, currentUser]);

  if (!selectedVehicle) return (
    <div className="min-h-screen w-full bg-[#050a12] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-500 animate-spin" />
        <p className="text-gray-500 text-xs tracking-widest uppercase">Loading Dashboard...</p>
      </div>
    </div>
  );

  if (!metrics) {
    if (!redirectReady) {
      return (
        <div className="min-h-screen w-full bg-[#050a12] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-500 animate-spin" />
            <p className="text-gray-500 text-xs tracking-widest uppercase">Analyzing Travel Data...</p>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen w-full bg-[#050a12] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-gray-900 border border-red-500/30 rounded-2xl p-8 max-w-md w-full shadow-2xl">
          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
            <span className="text-2xl">⚠️</span>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Analysis Failed</h2>
          <p className="text-sm text-gray-400 mb-6">We couldn't calculate the metrics for your selected route. Please return and try a different vehicle or route.</p>
          <button 
            onClick={() => navigate('/map')}
            className="w-full py-3 bg-brand-cyan hover:bg-brand-cyan/85 text-brand-bg font-bold rounded-xl text-sm transition-all"
          >
            Start New Journey
          </button>
        </div>
      </div>
    );
  }


  // Compute progress bars
  // Cost Index: higher cost = higher bar. Scale relative to Rs. 4000
  const costPercent = Math.min(100, Math.max(10, Math.round(((metrics?.cost || 0) / 4000) * 100)));
  // Speed Index: relative to 200 km/h top speed
  const speedPercent = Math.min(100, Math.max(15, Math.round(((selectedVehicle?.topSpeed || 60) / 200) * 100)));
  const comfortPercent = selectedVehicle?.comfort || 50;
  const safetyPercent = selectedVehicle?.safety || 50;
  const ecoPercent = selectedVehicle?.eco || 50;

  // Format Recharts data (Compare Selected vs Alternatives)
  const chartData = [
    {
      name: selectedVehicle?.name || "Selected", // full name
      Cost: metrics?.cost || 0,
      Time: metrics?.timeHours || 0,
      isCurrent: true,
      category: selectedVehicle?.category || "Car"
    },
    ...(alternatives || []).map(alt => ({
      name: alt?.vehicle?.name || "Alternative", // full name
      Cost: alt?.metrics?.cost || 0,
      Time: alt?.metrics?.timeHours || 0,
      isCurrent: false,
      category: alt?.vehicle?.category || "Unknown"
    }))
  ].slice(0, 6); // Limit to 6 items max for readable chart

  // Removed hooks definition that was moved to top
  // Combined list of guides (DB guides + custom injector fallback if empty)
  const getLocalGuidesForRoute = () => {
    if (localGuides.length > 0) {
      return localGuides.map(g => ({
        name: g.guideName || 'Local Guide',
        location: g.city && g.state ? `${g.city}, ${g.state}` : (destination?.name || 'Local Region'),
        rating: g.rating || 5.0,
        tours: g.tours || 0,
        available: g.availability,
        specialty: g.description || 'Custom route advice & traveler support',
        image: g.image || `https://i.pravatar.cc/150?img=${g.uid ? g.uid.charCodeAt(0) % 70 : 12}`
      }));
    }

    // Fallback default list if no guides are registered in that city
    return [
      {
        name: "Srinivas Rao",
        location: "Macherla, AP",
        rating: 4.8,
        tours: 84,
        available: true,
        specialty: "Historical temples & local waterfalls",
        image: "https://i.pravatar.cc/150?img=12"
      },
      {
        name: "Ramesh Babu",
        location: "Guntur, AP",
        rating: 4.9,
        tours: 124,
        available: true,
        specialty: "APSRTC routes, highway stops & budget travel",
        image: "https://i.pravatar.cc/150?img=11"
      },
      {
        name: "K. Lakshmi",
        location: "Vijayawada, AP",
        rating: 4.7,
        tours: 95,
        available: false,
        specialty: "Family trips, safety coordination & hotels",
        image: "https://i.pravatar.cc/150?img=32"
      }
    ];
  };

  const isGuideOnline = getLocalGuidesForRoute().some(g => g.available);

  const handleConsultGuide = (guide) => {
    setConsultationGuide(guide);
    setShowConsultationModal(true);
    setSuccessMessage("");
  };

  const submitConsultation = (e) => {
    e.preventDefault();
    setSuccessMessage(`Request sent successfully! Guide ${consultationGuide.name} will contact you shortly.`);
    setTimeout(() => {
      setShowConsultationModal(false);
      setConsultationGuide(null);
    }, 2200);
  };

  // Calculate Trip Suitability Score
  const calculateSuitabilityScore = () => {
    let score = 85; // base score
    if (!selectedVehicle || !metrics) return score;
    
    if (distance > 500 && selectedVehicle.category === 'Bike') score -= 30;
    if (distance > 1000 && selectedVehicle.category === 'Bus') score -= 20;
    if (distance < 50 && selectedVehicle.category === 'Flight') score -= 50;
    if (weatherData && weatherData.rainChance > 50 && ['Bike', 'Scooter'].includes(selectedVehicle.category)) score -= 25;
    if (metrics.cost > 10000 && selectedVehicle.category !== 'Flight') score -= 15;
    
    // Boost score based on eco
    score += (ecoPercent - 50) * 0.1;
    
    return Math.max(10, Math.min(100, Math.round(score)));
  };
  const suitabilityScore = calculateSuitabilityScore();

  // Generate Trip Insights
  const generateInsights = () => {
    const insights = [];
    if (costPercent < 30) insights.push("✓ Cost-efficient for this distance");
    if (weatherData && weatherData.rainChance < 20) insights.push("✓ Excellent weather for this journey");
    if (weatherData && weatherData.rainChance > 50 && ['Car', 'SUV', 'Bus', 'Train'].includes(selectedVehicle.category)) insights.push("✓ Safe choice for rainy conditions");
    if (ecoPercent > 80) insights.push("✓ Highly eco-friendly option");
    if (speedPercent > 70) insights.push("✓ Fast travel time expected");
    if (distance > 200 && ['Car', 'SUV', 'Train', 'Flight'].includes(selectedVehicle.category)) insights.push("✓ Recommended for long-distance travel");
    if (insights.length === 0) insights.push("✓ Standard vehicle choice for this route");
    return insights.slice(0, 4);
  };
  const tripInsights = generateInsights();

  const handleReset = () => {
    resetTravel();
    navigate('/map');
  };

  const formatHours = (h) => {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="relative min-h-screen w-full bg-brand-bg py-8 px-4 md:px-8 flex flex-col gap-6 overflow-x-hidden">
      {/* Radial neon backglow */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_bottom_left,rgba(6,182,212,0.04),transparent_40%),radial-gradient(circle_at_top_right,rgba(249,115,22,0.03),transparent_40%)] pointer-events-none" />

      {/* Top Navigation / Dashboard Title */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-brand-cyan tracking-widest uppercase mb-1">
            <Compass className="w-4 h-4 text-brand-cyan" />
            Travel Intelligence Center
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Selected Vehicle <span className="text-brand-cyan bg-clip-text text-transparent bg-gradient-to-r from-brand-cyan to-brand-accent">Analysis</span>
          </h2>
        </div>

        <motion.button
          whileHover={{ 
            scale: 1.05, 
            y: -2, 
            boxShadow: "0 0 15px var(--theme-glow-cyan, rgba(6, 182, 212, 0.4))" 
          }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
          onClick={handleReset}
          className="px-5 py-2.5 bg-brand-cyan/10 hover:bg-brand-cyan/20 border border-brand-cyan/20 hover:border-brand-cyan/40 text-brand-cyan rounded-xl flex items-center gap-2 transition-all font-semibold text-sm shadow-lg shadow-brand-cyan/5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Start New Journey
        </motion.button>
      </div>

      {/* === TOTAL EXPENSES HERO BANNER === */}
      <div className="relative z-10 w-full max-w-7xl mx-auto mb-2">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative bg-gradient-to-r from-brand-orange/20 via-orange-500/10 to-brand-orange/5 border-2 border-brand-orange/50 rounded-2xl p-5 flex flex-col sm:flex-row items-center sm:items-stretch gap-4 shadow-[0_0_30px_rgba(249,115,22,0.2)]"
        >
          {/* Big Total Expenses display */}
          <div className="flex items-center gap-4 flex-1">
            <div className="w-14 h-14 rounded-xl bg-brand-orange/20 border border-brand-orange/40 flex items-center justify-center shrink-0">
              <DollarSign className="w-7 h-7 text-brand-orange" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-brand-orange/70 block">Total Expenses</span>
              <span className="text-4xl font-black text-brand-orange leading-none">₹{metrics?.cost || 0}</span>
              <span className="text-xs text-gray-400 mt-1 block">
                {selectedVehicle.category === 'Car' || selectedVehicle.category === 'SUV' || selectedVehicle.category === 'Bike' || selectedVehicle.category === 'Scooter'
                  ? 'Fuel Cost'
                  : selectedVehicle.category === 'Bus' ? 'APSRTC Bus Fare'
                  : selectedVehicle.category === 'Train' ? 'Train Fare (Estimated)'
                  : selectedVehicle.category === 'Flight' ? 'Flight Fare (Estimated)'
                  : 'Fuel / Fare Cost'}
              </span>
            </div>
          </div>
          {/* Quick summary chips */}
          <div className="flex sm:flex-col justify-center gap-2 sm:border-l sm:border-brand-orange/20 sm:pl-4">
            <div className="text-center">
              <span className="text-[9px] text-gray-500 uppercase tracking-wider block">Travel Time</span>
              <span className="text-sm font-black text-white">{formatHours(metrics.timeHours)}</span>
            </div>
            <div className="text-center">
              <span className="text-[9px] text-gray-500 uppercase tracking-wider block">Distance</span>
              <span className="text-sm font-black text-white">{distance} km</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main Grid Layout */}
      <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: VEHICLE DETAILS & SPEC PROGRESS BARS (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6 w-full">
          
          {/* Selected Vehicle Profile */}
          <div className="glass rounded-3xl p-6 border-gray-800 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-4 opacity-[0.07] pointer-events-none overflow-hidden w-24 h-24">
              {getVehicleImage(selectedVehicle) ? (
                <img src={getVehicleImage(selectedVehicle)} alt="" className="w-full h-full object-contain" />
              ) : (
                getVehicleSvg(selectedVehicle.category, "#06B6D4", "120px")
              )}
            </div>

            <div className="flex items-center justify-between border-b border-gray-850 pb-4 mb-4">
              <div>
                <span className="text-[10px] font-black text-brand-cyan uppercase tracking-widest block mb-0.5">Selected Machine</span>
                <h3 className="text-xl font-bold text-white leading-none">{selectedVehicle.name}</h3>
                <span className="text-xs text-gray-500 font-medium">{selectedVehicle.brand}</span>
              </div>
              <div className="w-16 h-16 glass rounded-xl border-gray-800 flex items-center justify-center bg-gray-900/30 overflow-hidden p-1">
                {getVehicleImage(selectedVehicle) ? (
                  <img
                    src={getVehicleImage(selectedVehicle)}
                    alt={selectedVehicle.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  getVehicleSvg(selectedVehicle.category, "#06B6D4", "100%")
                )}
              </div>
            </div>

            {/* Travel Specs Cards */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="bg-gray-950/50 p-3 rounded-xl border border-gray-850">
                <span className="text-[10px] text-gray-400 block uppercase tracking-wider mb-1">Estimated Cost</span>
                <span className="text-xl font-black text-brand-orange">₹{metrics?.cost || 0}</span>
                <span className="text-[9px] text-gray-500 block mt-0.5">Fuel / Ticket Cost</span>
              </div>
              
              <div className="bg-gray-950/50 p-3 rounded-xl border border-gray-850">
                <span className="text-[10px] text-gray-400 block uppercase tracking-wider mb-1">Travel Time</span>
                <span className="text-xl font-black text-white">{formatHours(metrics.timeHours)}</span>
                <span className="text-[9px] text-gray-500 block mt-0.5">Avg speed transit</span>
              </div>

              {selectedVehicle.category !== 'Bus' ? (
                <>
                  <div className="bg-gray-950/50 p-3 rounded-xl border border-gray-850">
                    <span className="text-[10px] text-gray-400 block uppercase tracking-wider mb-1">Fuel / Energy Needed</span>
                    <span className="text-xl font-black text-brand-cyan">
                      {metrics.fuelNeeded} {selectedVehicle.fuelType === "Electric" ? "kWh" : selectedVehicle.fuelType === "CNG" ? "kg" : "L"}
                    </span>
                    <span className="text-[9px] text-gray-500 block mt-0.5">Total consumption</span>
                  </div>

                  <div className="bg-gray-950/50 p-3 rounded-xl border border-gray-850">
                    <span className="text-[10px] text-gray-400 block uppercase tracking-wider mb-1">Total Distance</span>
                    <span className="text-xl font-black text-white">{distance} km</span>
                    <span className="text-[9px] text-gray-500 block mt-0.5">Planned routing</span>
                  </div>
                </>
              ) : (
                <div className="bg-gray-950/50 p-3 rounded-xl border border-gray-850 col-span-2">
                  <span className="text-[10px] text-gray-400 block uppercase tracking-wider mb-1">Total Distance</span>
                  <span className="text-xl font-black text-white">{distance} km</span>
                  <span className="text-[9px] text-gray-500 block mt-0.5">Planned routing</span>
                </div>
              )}
            </div>

            {/* Speed Slider or Fixed Regulations Notice */}
            {selectedVehicle.brand === "APSRTC Bus" ? (
              <div className="mb-4 bg-gray-950/50 border border-gray-850 p-3.5 rounded-xl flex items-start gap-2.5">
                <Gauge className="w-4.5 h-4.5 text-brand-cyan flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
                    Travel Speed
                  </span>
                  <span className="text-sm font-bold text-white block mt-0.5">
                    55 km/h (Fixed)
                  </span>
                  <p className="text-[10px] text-gray-500 leading-normal mt-1">
                    APSRTC buses operate according to government regulations and approved speed limits. Manual speed customization is disabled.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mb-4 bg-gray-950/50 border border-gray-850 p-3.5 rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-brand-cyan" /> Travel Speed
                  </span>
                  <span className="text-sm font-bold text-brand-cyan">
                    {selectedSpeed} km/h <span className="text-[10px] text-gray-500 font-normal">/ max {selectedVehicle.topSpeed} km/h</span>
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

            <div className="bg-gray-950/40 border border-gray-850 p-3.5 rounded-xl flex gap-2.5 items-start">
              <Info className="w-4.5 h-4.5 text-brand-cyan flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">Best Use Case</span>
                <p className="text-xs text-gray-300 leading-relaxed font-light mt-0.5">{metrics.bestUseCase}</p>
              </div>
            </div>
          </div>

          {/* Animated Horizontal Progress Bars */}
          <div className="glass rounded-3xl p-6 border-gray-800 shadow-2xl flex flex-col gap-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-gray-850 pb-2 flex items-center gap-2">
              <Gauge className="w-4 h-4 text-brand-cyan" />
              Performance & Cost Index
            </h3>

            {/* Cost bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold">
                <div className="flex flex-col">
                  <span className="text-gray-400">Cost Efficiency Index</span>
                  <span className="text-[9px] text-gray-500 font-normal">How economical this vehicle is for the trip</span>
                </div>
                <span className="text-brand-orange">{costPercent}%</span>
              </div>
              <div className="w-full h-3 bg-gray-950 rounded-full overflow-hidden p-0.5 border border-gray-850">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${costPercent}%` }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-brand-orange to-red-500 shadow-sm shadow-brand-orange/20"
                />
              </div>
            </div>

            {/* Speed bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold">
                <div className="flex flex-col">
                  <span className="text-gray-400">Speed Capability Index</span>
                  <span className="text-[9px] text-gray-500 font-normal">Velocity rating compared to fastest alternatives</span>
                </div>
                <span className="text-brand-yellow">{speedPercent}%</span>
              </div>
              <div className="w-full h-3 bg-gray-950 rounded-full overflow-hidden p-0.5 border border-gray-850">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${speedPercent}%` }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.15 }}
                  className="h-full rounded-full bg-gradient-to-r from-brand-yellow to-yellow-500 shadow-sm shadow-brand-yellow/20"
                />
              </div>
            </div>

            {/* Comfort bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold">
                <div className="flex flex-col">
                  <span className="text-gray-400">Comfort & Convenience Index</span>
                  <span className="text-[9px] text-gray-500 font-normal">Seating quality, AC, and travel smoothness</span>
                </div>
                <span className="text-brand-cyan">{comfortPercent}%</span>
              </div>
              <div className="w-full h-3 bg-gray-950 rounded-full overflow-hidden p-0.5 border border-gray-850">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${comfortPercent}%` }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                  className="h-full rounded-full bg-gradient-to-r from-brand-cyan to-blue-500 shadow-sm shadow-brand-cyan/20"
                />
              </div>
            </div>

            {/* Safety bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold">
                <div className="flex flex-col">
                  <span className="text-gray-400">Safety & Security Index</span>
                  <span className="text-[9px] text-gray-500 font-normal">Accident protection and structural safety rating</span>
                </div>
                <span className="text-brand-green">{safetyPercent}%</span>
              </div>
              <div className="w-full h-3 bg-gray-950 rounded-full overflow-hidden p-0.5 border border-gray-850">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${safetyPercent}%` }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.45 }}
                  className="h-full rounded-full bg-gradient-to-r from-brand-green to-emerald-500 shadow-sm shadow-brand-green/20"
                />
              </div>
            </div>

            {/* Eco Friendliness bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold">
                <div className="flex flex-col">
                  <span className="text-gray-400">Eco-Friendliness Index</span>
                  <span className="text-[9px] text-gray-500 font-normal">Carbon footprint and emissions scale</span>
                </div>
                <span className="text-brand-purple">{ecoPercent}%</span>
              </div>
              <div className="w-full h-3 bg-gray-950 rounded-full overflow-hidden p-0.5 border border-gray-850">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${ecoPercent}%` }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.6 }}
                  className="h-full rounded-full bg-gradient-to-r from-brand-purple to-purple-500 shadow-sm shadow-brand-purple/20"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: RECHARTS GRAPH, WEATHER & SMART RECOMMENDATION ENGINE (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6 w-full">

          {/* NEW: Live Weather Card */}
          {destination && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="glass rounded-3xl p-6 border-brand-cyan/20 relative overflow-hidden shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4"
            >
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
                <Sun className="w-40 h-40" />
              </div>
              
              <div className="flex flex-col gap-2 w-full md:w-auto">
                <div className="flex flex-col gap-1 z-10">
                  <span className="text-[10px] font-black text-brand-cyan uppercase tracking-widest block flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Travel Day Selector
                  </span>
                  <input 
                    type="date"
                    value={travelDate}
                    min={todayDateStr}
                    max={maxDateStr}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="bg-gray-950/80 border border-gray-800 text-white text-xs rounded-xl px-3 py-1.5 outline-none [color-scheme:dark] max-w-[170px]"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white leading-none mt-2 mb-1">
                    {destination.name.split(',')[0]}
                  </h3>
                  <p className="text-xs text-gray-400">Destination Weather Forecast</p>
                </div>
              </div>

              {isWeatherLoading ? (
                <div className="flex items-center justify-center w-32 py-4">
                  <div className="w-6 h-6 border-2 border-brand-cyan border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : weatherData ? (
                <div className="flex items-center gap-6 bg-gray-950/50 p-4 rounded-2xl border border-gray-800 z-10">
                  <div className="flex flex-col items-center justify-center pr-4 border-r border-gray-800">
                    <span className="text-3xl">{weatherData?.condition?.icon || '🌤️'}</span>
                    <span className="text-[10px] text-brand-cyan font-bold uppercase mt-1.5 tracking-wider text-center">{weatherData?.condition?.label || 'Clear'}</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-sm text-white font-black">
                      <span className="text-red-400">{weatherData.maxTemp}°C</span>
                      <span className="text-gray-500">/</span>
                      <span className="text-blue-400">{weatherData.minTemp}°C</span>
                    </div>
                    <div className="flex flex-col gap-1 text-xs text-gray-400 font-medium">
                      <span className="flex items-center gap-1.5"><CloudRain className="w-3.5 h-3.5 text-brand-cyan" /> {weatherData.rainChance}% Rain Chance</span>
                      <span className="flex items-center gap-1.5"><Droplets className="w-3.5 h-3.5 text-blue-400" /> {weatherData.humidity}% Humidity</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-gray-500 italic">Weather data unavailable</div>
              )}
            </motion.div>
          )}
          
          {/* Suitability Score & Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Trip Suitability Score Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="glass rounded-3xl p-6 border-brand-cyan/30 relative overflow-hidden shadow-2xl flex flex-col items-center justify-center text-center"
            >
              <h3 className="text-[10px] font-black text-brand-cyan uppercase tracking-widest mb-4">
                Overall Trip Suitability Score
              </h3>
              <div className="relative w-32 h-32 flex items-center justify-center mb-2">
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#1f2937" strokeWidth="8" />
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#06B6D4" strokeWidth="8" 
                    strokeDasharray={`${suitabilityScore * 2.82} 300`} 
                    strokeLinecap="round" transform="rotate(-90 50 50)" />
                </svg>
                <div className="flex flex-col items-center">
                  <span className="text-4xl font-extrabold text-white leading-none">{suitabilityScore}</span>
                  <span className="text-xs text-gray-400 font-medium mt-1">/ 100</span>
                </div>
              </div>
              <p className="text-xs text-gray-300 font-medium max-w-[200px]">
                {suitabilityScore >= 85 ? "Excellent choice for this journey" : 
                 suitabilityScore >= 70 ? "Good choice for this journey" : 
                 suitabilityScore >= 50 ? "Acceptable choice for this journey" : 
                 "Suboptimal choice for this journey"}
              </p>
            </motion.div>

            {/* AI Travel Intelligence Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="glass rounded-3xl p-6 border-brand-cyan/40 relative overflow-hidden shadow-[0_0_20px_rgba(6,182,212,0.15)] bg-gradient-to-b from-brand-card/90 to-brand-bg/90"
            >

              <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-brand-cyan/30 pb-2 mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-cyan" />
                AI Travel Intelligence
              </h3>
              <ul className="space-y-3 relative z-10">
                {tripInsights.map((insight, idx) => (
                  <li key={idx} className="flex gap-2.5 items-start text-sm text-gray-300 font-medium bg-black/20 p-2 rounded-lg border border-white/5">
                    <span className="text-brand-cyan font-bold text-base mt-[-2px]">{insight.split(' ')[0]}</span>
                    <span>{insight.substring(2)}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Explore Alternative Options Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-4"
          >
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: "0 0 20px var(--theme-glow-cyan, rgba(6, 182, 212, 0.4))" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsModalOpen(true)}
              className="w-full py-5 bg-brand-bg border border-brand-cyan/40 hover:bg-brand-cyan/10 text-brand-cyan font-bold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg text-sm tracking-widest cursor-pointer group"
            >
              <Search className="w-5 h-5 group-hover:rotate-12 transition-transform" /> Explore Alternative Travel Options
            </motion.button>
          </motion.div>

        </div>
      </div>

      {/* LOCAL GUIDE CONNECTIVITY HUB */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="w-full max-w-7xl mx-auto mt-8 relative z-10"
      >
        <div className="glass rounded-3xl p-6 border-brand-cyan/20 shadow-2xl relative overflow-hidden bg-gradient-to-r from-brand-card/90 to-brand-bg/90">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-cyan/5 rounded-full blur-[60px] pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-800 pb-4 mb-6">
            <div>
              <span className="text-[10px] font-black text-brand-cyan uppercase tracking-widest block mb-0.5">Destination Support</span>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Compass className="w-5 h-5 text-brand-cyan" /> Local Guide Connectivity Hub
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Direct route advice and safe navigation coordination from verified guides local to {destination?.name || "the destination"}.
              </p>
            </div>
            {isGuideOnline && (
              <div className="mt-3 md:mt-0 flex items-center gap-2 bg-brand-green/10 border border-brand-green/30 rounded-xl px-4 py-2">
                <div className="w-2 h-2 rounded-full bg-brand-green animate-ping" />
                <span className="text-xs font-semibold text-brand-green">1 Guide Session Connected</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(getLocalGuidesForRoute() || []).map((guide, idx) => (
              <div 
                key={idx} 
                className={`bg-gray-950/60 border rounded-2xl p-5 flex flex-col justify-between hover:border-brand-cyan/30 transition-all ${guide.isCustom ? 'border-brand-cyan/40 bg-cyan-950/10 shadow-[0_0_15px_rgba(6,182,212,0.05)]' : 'border-gray-850'}`}
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-gray-700 bg-gray-800 shrink-0">
                        <img src={guide.image} alt={guide.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                          {guide.name}
                          {guide.isCustom && <span className="text-[8px] bg-brand-cyan/20 text-brand-cyan px-1.5 py-0.5 rounded font-black uppercase">Online</span>}
                        </h4>
                        <span className="text-[10px] text-gray-500 font-medium block">{guide.location}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 bg-gray-900/80 px-2 py-0.5 rounded-lg border border-gray-800 shrink-0">
                      <Star className="w-3 h-3 text-brand-orange fill-brand-orange" />
                      <span className="text-xs font-bold text-white">{guide.rating}</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 font-semibold mb-3">
                    Specialty: <span className="text-gray-300 font-normal">{guide.specialty}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-gray-900 pt-4 mt-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${guide.available ? 'bg-brand-green' : 'bg-red-500'}`} />
                    <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">
                      {guide.available ? 'Active Now' : 'Busy'}
                    </span>
                  </div>
                  <button 
                    disabled={!guide.available}
                    onClick={() => handleConsultGuide(guide)}
                    className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-all flex items-center gap-1 ${
                      guide.available 
                        ? 'bg-brand-cyan text-brand-bg hover:bg-brand-cyan/85 cursor-pointer' 
                        : 'bg-gray-850 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <MessageSquare className="w-3 h-3" /> Consult Guide
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Consultation Request Modal */}
      <AnimatePresence>
        {showConsultationModal && consultationGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConsultationModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-gray-900 border border-brand-cyan/30 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.15)] overflow-hidden p-6"
            >
              <div className="flex items-center justify-between mb-4 border-b border-gray-800 pb-2">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-brand-cyan" /> Request Trip Consultation
                </h4>
                <button 
                  onClick={() => setShowConsultationModal(false)}
                  className="p-1 bg-gray-800/50 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {successMessage ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <CheckCircle className="w-12 h-12 text-brand-green mb-3" />
                  <p className="text-sm font-semibold text-white">{successMessage}</p>
                </div>
              ) : (
                <form onSubmit={submitConsultation} className="space-y-4">
                  <div className="flex items-center gap-3 bg-gray-950/40 p-3 rounded-xl border border-gray-850">
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-700">
                      <img src={consultationGuide.image} alt={consultationGuide.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h5 className="text-sm font-bold text-white">{consultationGuide.name}</h5>
                      <span className="text-[10px] text-gray-500">{consultationGuide.location}</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Your Query / Message</label>
                    <textarea 
                      required
                      placeholder="E.g., I want to check road safety or best routes for family travel..."
                      className="w-full bg-gray-950/60 border border-gray-850 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-brand-cyan/60 h-24 resize-none"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3 bg-brand-cyan hover:bg-brand-cyan/85 text-brand-bg font-bold rounded-xl text-sm transition-all shadow-md cursor-pointer"
                  >
                    Submit Request
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Alternatives Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl max-h-[90vh] bg-gray-900 border border-brand-cyan/30 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.15)] flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-950/50">
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Compass className="w-5 h-5 text-brand-cyan" /> Alternative Travel Options
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    These are optional alternatives for comparison. You are not expected to own these vehicles.
                  </p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 bg-gray-800/50 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8 custom-scrollbar">
                
                {/* Cost Comparison Chart */}
                <div className="glass rounded-2xl p-6 border-gray-800 shadow-lg">
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center justify-between">
                    <span>Alternative Travel Cost Comparison (₹)</span>
                  </h4>
                  <div className="w-full h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 60 }}>
                        <XAxis dataKey="name" stroke="#4b5563" fontSize={10} tickLine={false} angle={-35} textAnchor="end" interval={0} />
                        <YAxis stroke="#4b5563" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937', borderRadius: '12px', color: '#e5e7eb', fontSize: '12px' }}
                          labelStyle={{ color: '#e5e7eb', fontWeight: 'bold', marginBottom: '4px' }}
                          formatter={(value) => [
                            <span style={{ color: '#F97316', fontWeight: 'bold' }}>₹{value}</span>,
                            <span style={{ color: '#9ca3af' }}>Total Expense</span>
                          ]}
                        />
                        <Bar dataKey="Cost" radius={[6, 6, 0, 0]} barSize={28}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.isCurrent ? '#F97316' : '#06B6D4'} opacity={entry.isCurrent ? 1 : 0.65} />
                          ))}
                        </Bar>
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              {/* APSRTC Bus Comparison Table */}
              {(alternatives || []).filter(a => a?.vehicle?.category === 'Bus').length > 0 && (
                <div className="glass rounded-2xl p-5 border-gray-800 shadow-lg">
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="text-brand-cyan">🚌</span> APSRTC Bus Comparison
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-gray-700">
                          <th className="text-gray-400 uppercase tracking-wider pb-3 pr-4 font-semibold">Bus Type</th>
                          <th className="text-gray-400 uppercase tracking-wider pb-3 pr-4 font-semibold">Travel Time</th>
                          <th className="text-gray-400 uppercase tracking-wider pb-3 pr-4 font-semibold">Estimated Fare</th>
                          <th className="text-gray-400 uppercase tracking-wider pb-3 pr-4 font-semibold">Comfort</th>
                          <th className="text-gray-400 uppercase tracking-wider pb-3 font-semibold">Recommendation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(alternatives || []).filter(a => a?.vehicle?.category === 'Bus').map((alt, idx) => {
                          const costDiff = (metrics?.cost || 0) - (alt?.metrics?.cost || 0);
                          const isSelected = idx === 0;
                          return (
                            <tr key={idx} className={`border-b border-gray-800/50 hover:bg-white/5 transition-colors ${isSelected ? 'bg-brand-cyan/5' : ''}`}>
                              <td className="py-3 pr-4">
                                <div className="font-bold text-white">{alt?.vehicle?.name || 'Bus'}</div>
                                <div className="text-gray-500 text-[10px]">{alt?.vehicle?.brand}</div>
                              </td>
                              <td className="py-3 pr-4 font-semibold text-white">{formatHours(alt?.metrics?.timeHours || 0)}</td>
                              <td className="py-3 pr-4">
                                <span className="font-black text-brand-orange">₹{alt?.metrics?.cost || 0}</span>
                                {costDiff > 0 && <span className="ml-1 text-green-400 text-[10px]">↓₹{Math.round(costDiff)} cheaper</span>}
                              </td>
                              <td className="py-3 pr-4">
                                <div className="flex items-center gap-1.5">
                                  <div className="h-1.5 rounded-full bg-gray-700 w-16">
                                    <div className="h-full rounded-full bg-brand-cyan" style={{ width: `${alt?.vehicle?.comfort || 50}%` }} />
                                  </div>
                                  <span className="text-gray-400">{alt?.vehicle?.comfort || 50}</span>
                                </div>
                              </td>
                              <td className="py-3">
                                {alt?.vehicle?.name === 'Palle Velugu' && <span className="text-green-400 font-semibold">💰 Best Budget</span>}
                                {alt?.vehicle?.name === 'Express' && <span className="text-blue-400 font-semibold">⚡ Best Speed</span>}
                                {alt?.vehicle?.name === 'Metro Luxury' && <span className="text-brand-cyan font-semibold">❄️ AC Option</span>}
                                {alt?.vehicle?.name === 'Super Luxury' && <span className="text-purple-400 font-semibold">🛋️ Semi-Luxury</span>}
                                {alt?.vehicle?.name === 'Ultra Deluxe' && <span className="text-pink-400 font-semibold">✨ Premium</span>}
                                {alt?.vehicle?.name === 'Indra AC' && <span className="text-brand-cyan font-semibold">❄️ Affordable AC</span>}
                                {alt?.vehicle?.name === 'Amaravati' && <span className="text-yellow-400 font-semibold">⭐ Premium AC</span>}
                                {alt?.vehicle?.name === 'Garuda Plus' && <span className="text-orange-400 font-semibold">🦅 Luxury AC</span>}
                                {alt?.vehicle?.name === 'Vennela AC Sleeper' && <span className="text-pink-400 font-semibold">🌙 Sleeper</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Train & Cycle comparisons */}
              {(alternatives || []).filter(a => a?.vehicle?.category !== 'Bus').length > 0 && (
                <div className="glass rounded-2xl p-5 border-gray-800 shadow-lg">
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="text-brand-cyan">🚆</span> Other Travel Options
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(alternatives || []).filter(a => a?.vehicle?.category !== 'Bus').map((alt, idx) => {
                      const costDiff = (metrics?.cost || 0) - (alt?.metrics?.cost || 0);
                      const timeDiff = (metrics?.timeHours || 0) - (alt?.metrics?.timeHours || 0);
                      const icons = { Train: '🚆', Flight: '✈️', Cycle: '🚲', Walking: '🚶', Car: '🚗', Bike: '🏍️', Scooter: '🛵', 'Auto Rickshaw': '🛺', SUV: '🚙' };
                      return (
                        <div key={idx} className="bg-gray-950/60 border border-gray-800 rounded-2xl p-4 flex flex-col gap-2 hover:border-brand-cyan/30 transition-colors">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{icons[alt?.vehicle?.category] || '🚗'}</span>
                            <div>
                              <h5 className="text-sm font-bold text-white">{alt?.vehicle?.name || 'Alternative'}</h5>
                              <span className="text-[10px] text-gray-500 uppercase tracking-wider">{alt?.vehicle?.category}</span>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 mt-1">
                            <div className="bg-gray-900 rounded-lg p-2">
                              <div className="text-[9px] text-gray-500 uppercase tracking-wider">Fare</div>
                              <div className="text-sm font-black text-brand-orange">₹{alt?.metrics?.cost || 0}</div>
                              {costDiff > 0 && <div className="text-[9px] text-green-400 mt-0.5">↓₹{Math.round(costDiff)} saved</div>}
                            </div>
                            <div className="bg-gray-900 rounded-lg p-2">
                              <div className="text-[9px] text-gray-500 uppercase tracking-wider">Time</div>
                              <div className="text-sm font-black text-white">{formatHours(alt?.metrics?.timeHours || 0)}</div>
                              {timeDiff > 0 && <div className="text-[9px] text-green-400 mt-0.5">↓{Math.round(timeDiff * 60)}m faster</div>}
                            </div>
                          </div>
                          {alt?.metrics?.bestUseCase && (
                            <p className="text-[10px] text-gray-500 leading-relaxed">{alt.metrics.bestUseCase}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              </div>
              
              {/* Modal Footer */}
              <div className="p-4 border-t border-gray-800 bg-gray-950/50 flex justify-end">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 bg-gray-800 hover:bg-gray-700 text-white font-medium rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
