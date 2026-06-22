import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Trophy, 
  Zap, 
  Scale, 
  Info,
  DollarSign,
  Clock,
  Gauge
} from 'lucide-react';
import { useTravel } from '../context/TravelContext';
import { vehicleDatabase, calculateTravelMetrics } from '../data/vehicles';
import { getVehicleSvg } from '../components/VehicleSVGs';
import { getVehicleImage } from './VehicleSelectionPage';

export default function CompareAllPage() {
  const navigate = useNavigate();
  const { distance, passengers, selectedVehicle, theme, source, destination } = useTravel();

  // Redirect if no route data
  useEffect(() => {
    if (!distance) {
      navigate('/map');
    }
  }, [distance, navigate]);

  // State for sorting
  const [sortConfig, setSortConfig] = useState({ key: 'cost', direction: 'asc' });

  const isLocationInAP = (loc) => {
    if (!loc || !loc.name) return false;
    return loc.name.toLowerCase().includes("andhra pradesh");
  };
  const isBothAP = isLocationInAP(source) && isLocationInAP(destination);

  // 1. Flatten database and calculate metrics for ALL vehicles
  const comparedData = useMemo(() => {
    if (!distance) return [];

    const allVehicles = [];
    Object.entries(vehicleDatabase).forEach(([category, brands]) => {
      Object.entries(brands).forEach(([brand, models]) => {
        models.forEach(model => {
          allVehicles.push({
            ...model,
            category,
            brand
          });
        });
      });
    });

    const dataWithMetrics = allVehicles.map(vehicle => {
      const isApsrtc = vehicle.brand === "APSRTC Bus";
      const isApsrtcRestricted = isApsrtc && !isBothAP;

      if (isApsrtcRestricted) {
        return {
          ...vehicle,
          cost: Infinity,
          timeHours: Infinity,
          fuelNeeded: 0,
          balancedScore: Infinity,
          isApsrtcRestricted: true
        };
      }

      const metrics = calculateTravelMetrics(distance, vehicle, passengers);
      
      // Calculate a "Balanced Score" (Lower is better)
      // Normalize cost and time (rough approximations for weighting)
      // Cost weight: 50%, Time weight: 30%, Comfort penalty (inverse): 20%
      const costFactor = metrics.cost / 1000; // arbitrary scale
      const timeFactor = metrics.timeHours * 2; // arbitrary scale
      const comfortFactor = (100 - (vehicle.comfort || 50)) / 10;
      
      const balancedScore = costFactor + timeFactor + comfortFactor;

      return {
        ...vehicle,
        cost: metrics.cost,
        timeHours: metrics.timeHours,
        fuelNeeded: metrics.fuelNeeded,
        bestUseCase: metrics.bestUseCase,
        balancedScore,
        isApsrtcRestricted: false
      };
    });

    return dataWithMetrics;
  }, [distance, passengers, source, destination, isBothAP]);

  // 2. Identify top picks
  const topPicks = useMemo(() => {
    const validCandidates = comparedData.filter(v => !v.isApsrtcRestricted);
    if (validCandidates.length === 0) return null;

    let cheapest = validCandidates[0];
    let fastest = validCandidates[0];
    let balanced = validCandidates[0];

    validCandidates.forEach(v => {
      if (v.cost < cheapest.cost) cheapest = v;
      if (v.timeHours < fastest.timeHours) fastest = v;
      if (v.balancedScore < balanced.balancedScore) balanced = v;
    });

    return { cheapest, fastest, balanced };
  }, [comparedData]);

  // 3. Sorting logic
  const sortedData = useMemo(() => {
    let sortableItems = [...comparedData];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
        
        // Handle nested or derived values if necessary, but we flattened them mostly
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [comparedData, sortConfig]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (columnName) => {
    if (sortConfig.key !== columnName) {
      return <ArrowUpDown className="w-3 h-3 text-gray-600 ml-1" />;
    }
    return sortConfig.direction === 'asc' ? 
      <ArrowUp className="w-3 h-3 text-brand-cyan ml-1" /> : 
      <ArrowDown className="w-3 h-3 text-brand-cyan ml-1" />;
  };

  const formatHours = (h) => {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  if (!distance || !topPicks) return null;

  return (
    <div className="relative min-h-screen w-full bg-brand-bg py-8 px-4 md:px-8 flex flex-col gap-6 overflow-x-hidden">
      {/* Background gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,rgba(6,182,212,0.05),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(249,115,22,0.05),transparent_50%)] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-brand-cyan tracking-widest uppercase mb-1">
            <Gauge className="w-4 h-4 text-brand-cyan" />
            Global Analysis
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Compare <span className="text-brand-cyan bg-clip-text text-transparent bg-gradient-to-r from-brand-cyan to-brand-accent">All Vehicles</span>
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Analyzing {comparedData.length} vehicles for a {distance} km journey ({passengers} passenger{passengers > 1 ? 's' : ''}).
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05, y: -2, boxShadow: "0 0 15px var(--theme-glow-cyan, rgba(6, 182, 212, 0.4))" }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/dashboard')}
          className="px-5 py-2.5 bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan rounded-xl flex items-center gap-2 transition-all font-semibold text-sm shadow-lg shadow-brand-cyan/5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </motion.button>
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col gap-8">
        
        {/* TOP PICKS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Cheapest */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-green rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-full"
          >
            <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none w-24 h-24 transform translate-x-4 -translate-y-4">
              {getVehicleSvg(topPicks.cheapest.category, "#10B981", "100%")}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-brand-green/20 flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-brand-green" />
                </div>
                <span className="text-xs font-bold text-brand-green uppercase tracking-wider">Cheapest Option</span>
              </div>
              <h3 className="text-xl font-bold text-white leading-tight">{topPicks.cheapest.name}</h3>
              <p className="text-xs text-gray-400 mb-4">{topPicks.cheapest.brand} • {topPicks.cheapest.category}</p>
            </div>
            <div>
              <div className="text-3xl font-black text-brand-green mb-1">₹{topPicks.cheapest.cost}</div>
              <div className="text-xs text-gray-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gray-500" /> {formatHours(topPicks.cheapest.timeHours)} transit
              </div>
            </div>
          </motion.div>

          {/* Fastest */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-orange rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-full"
          >
            <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none w-24 h-24 transform translate-x-4 -translate-y-4">
              {getVehicleSvg(topPicks.fastest.category, "#F97316", "100%")}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-brand-orange/20 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-brand-orange" />
                </div>
                <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">Fastest Option</span>
              </div>
              <h3 className="text-xl font-bold text-white leading-tight">{topPicks.fastest.name}</h3>
              <p className="text-xs text-gray-400 mb-4">{topPicks.fastest.brand} • {topPicks.fastest.category}</p>
            </div>
            <div>
              <div className="text-3xl font-black text-brand-orange mb-1">{formatHours(topPicks.fastest.timeHours)}</div>
              <div className="text-xs text-gray-300 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-gray-500" /> ₹{topPicks.fastest.cost} est. cost
              </div>
            </div>
          </motion.div>

          {/* Best Balanced */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-cyan rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-full"
          >
            <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none w-24 h-24 transform translate-x-4 -translate-y-4">
              {getVehicleSvg(topPicks.balanced.category, "#06B6D4", "100%")}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-brand-cyan/20 flex items-center justify-center">
                  <Scale className="w-4 h-4 text-brand-cyan" />
                </div>
                <span className="text-xs font-bold text-brand-cyan uppercase tracking-wider">Best Balanced</span>
              </div>
              <h3 className="text-xl font-bold text-white leading-tight">{topPicks.balanced.name}</h3>
              <p className="text-xs text-gray-400 mb-4">{topPicks.balanced.brand} • {topPicks.balanced.category}</p>
            </div>
            <div className="flex justify-between items-end">
              <div>
                <div className="text-2xl font-black text-white mb-0.5">₹{topPicks.balanced.cost}</div>
                <div className="text-xs text-brand-cyan font-medium">{formatHours(topPicks.balanced.timeHours)}</div>
              </div>
              <div className="bg-gray-900/60 px-2 py-1 rounded border border-gray-800 text-[10px] text-gray-300">
                {topPicks.balanced.comfort}% Comfort
              </div>
            </div>
          </motion.div>
        </div>

        {/* SMART RECOMMENDATION BANNER */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-brand-cyan/10 border border-brand-cyan/20 p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-start md:items-center"
        >
          <div className="w-12 h-12 rounded-full bg-brand-cyan/20 flex items-center justify-center flex-shrink-0">
            <Trophy className="w-6 h-6 text-brand-cyan" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-1">
              Smart Advisor Recommendation
            </h4>
            <p className="text-xs text-gray-300 leading-relaxed">
              Based on your {distance} km journey for {passengers} passenger(s), the <strong className="text-brand-cyan">{topPicks.balanced.name}</strong> offers the optimal balance of travel time ({formatHours(topPicks.balanced.timeHours)}) and cost (₹{topPicks.balanced.cost}), while maintaining a comfort rating of {topPicks.balanced.comfort}%. 
              {topPicks.balanced.cost > topPicks.cheapest.cost && ` It costs ₹${topPicks.balanced.cost - topPicks.cheapest.cost} more than the absolute cheapest option but saves significant time or adds necessary comfort.`}
            </p>
          </div>
        </motion.div>

        {/* COMPARISON TABLE */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-2xl border-gray-800 overflow-hidden shadow-2xl flex flex-col"
        >
          <div className="p-4 border-b border-gray-850 flex justify-between items-center bg-gray-900/40">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Complete Database Ranking</h3>
            <span className="text-[10px] text-gray-500 flex items-center gap-1">
              <Info className="w-3 h-3" /> Click headers to sort
            </span>
          </div>

          <div className="overflow-x-auto w-full scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-gray-950/60 border-b border-gray-850 text-[10px] uppercase tracking-wider text-gray-400 font-bold select-none">
                  <th className="p-4 w-16 text-center">Rank</th>
                  <th className="p-4 cursor-pointer hover:bg-gray-900/50 transition-colors" onClick={() => requestSort('name')}>
                    <div className="flex items-center">Vehicle Model {getSortIcon('name')}</div>
                  </th>
                  <th className="p-4 cursor-pointer hover:bg-gray-900/50 transition-colors" onClick={() => requestSort('fuelType')}>
                    <div className="flex items-center">Fuel Type {getSortIcon('fuelType')}</div>
                  </th>
                  <th className="p-4 cursor-pointer hover:bg-gray-900/50 transition-colors" onClick={() => requestSort('comfort')}>
                    <div className="flex items-center">Comfort {getSortIcon('comfort')}</div>
                  </th>
                  <th className="p-4 cursor-pointer hover:bg-gray-900/50 transition-colors" onClick={() => requestSort('timeHours')}>
                    <div className="flex items-center">Travel Time {getSortIcon('timeHours')}</div>
                  </th>
                  <th className="p-4 cursor-pointer hover:bg-gray-900/50 transition-colors" onClick={() => requestSort('fuelNeeded')}>
                    <div className="flex items-center">Fuel Needed {getSortIcon('fuelNeeded')}</div>
                  </th>
                  <th className="p-4 cursor-pointer hover:bg-gray-900/50 transition-colors bg-gray-900/30" onClick={() => requestSort('cost')}>
                    <div className="flex items-center justify-end text-brand-cyan">Total Cost {getSortIcon('cost')}</div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50 text-sm">
                <AnimatePresence>
                  {sortedData.map((vehicle, index) => {
                    const isSelected = selectedVehicle && selectedVehicle.name === vehicle.name;
                    
                    return (
                      <motion.tr 
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        key={`${vehicle.category}-${vehicle.brand}-${vehicle.name}`}
                        className={`transition-colors hover:bg-gray-900/40 ${isSelected ? 'bg-brand-cyan/5' : ''}`}
                      >
                        <td className="p-4 text-center font-mono text-xs text-gray-500">#{index + 1}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center p-1 border border-gray-800 overflow-hidden">
                              {getVehicleImage(vehicle) ? (
                                <img
                                  src={getVehicleImage(vehicle)}
                                  alt={vehicle.name}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                getVehicleSvg(vehicle.category, isSelected ? "#06B6D4" : "#9ca3af", "100%")
                              )}
                            </div>
                            <div>
                              <div className={`font-bold ${isSelected ? 'text-brand-cyan' : 'text-white'}`}>
                                {vehicle.name}
                                {isSelected && <span className="ml-2 px-1.5 py-0.5 rounded text-[8px] bg-brand-cyan text-black uppercase">Selected</span>}
                              </div>
                              <div className="text-[10px] text-gray-500">{vehicle.brand} • {vehicle.category}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${
                            vehicle.fuelType === 'Electric' ? 'bg-brand-green/10 text-brand-green border-brand-green/20' :
                            vehicle.fuelType === 'CNG' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                            vehicle.fuelType === 'JetFuel' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                            'bg-gray-800/50 text-gray-300 border-gray-700'
                          }`}>
                            {vehicle.fuelType}
                          </span>
                        </td>
                        {vehicle.isApsrtcRestricted ? (
                          <td colSpan={4} className="p-4 text-right font-semibold text-red-400 text-xs italic">
                            APSRTC bus services are available only within Andhra Pradesh.
                          </td>
                        ) : (
                          <>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <span className="text-white text-xs font-medium">{vehicle.comfort}%</span>
                                <div className="w-12 h-1 bg-gray-900 rounded-full overflow-hidden">
                                  <div className="h-full bg-brand-cyan" style={{ width: `${vehicle.comfort}%` }} />
                                </div>
                              </div>
                            </td>
                            <td className="p-4 font-medium text-gray-300">
                              {formatHours(vehicle.timeHours)}
                            </td>
                            <td className="p-4 text-xs text-gray-400">
                              {['Bus', 'Train', 'Flight'].includes(vehicle.category) ? '—' : `${vehicle.fuelNeeded} ${['Electric'].includes(vehicle.fuelType) ? 'kWh' : ['CNG'].includes(vehicle.fuelType) ? 'kg' : 'L'}`}
                            </td>
                            <td className="p-4 text-right font-black text-white bg-gray-900/10">
                              ₹{vehicle.cost}
                            </td>
                          </>
                        )}
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
