import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Navigation, 
  Search, 
  ArrowRight, 
  Compass, 
  Loader2, 
  X,
  Map as MapIcon,
  HelpCircle,
  Calendar,
  Clock,
  Trash2,
  History,
  ChevronDown,
  ChevronUp,
  Users
} from 'lucide-react';
import MapComponent from '../components/MapComponent';
import { useTravel } from '../context/TravelContext';
import { useAuth } from '../context/AuthContext';
import { saveRecentSearch, getRecentSearches, saveRecentLocation, getRecentLocations, clearHistory as clearFirestoreHistory } from '../services/firestoreService';
import { searchLocations, getRoute, getCityFromCoordinates } from '../utils/geo';
import { useLocalSearchHistory } from '../utils/useLocalSearchHistory';

export default function MapSearchPage() {
  const navigate = useNavigate();
  const { 
    source, setSource, 
    destination, setDestination, 
    distance, setDistance,
    routeTime, setRouteTime,
    routePath, setRoutePath,
    passengers, setPassengers,
    travelDate, setTravelDate,
    resetTravel
  } = useTravel();

  // Search input values
  const [sourceQuery, setSourceQuery] = useState("");
  const [destQuery, setDestQuery] = useState("");
  
  // Suggestion results
  const [sourceSuggestions, setSourceSuggestions] = useState([]);
  const [destSuggestions, setDestSuggestions] = useState([]);
  
  // Active focus trackers
  const [activeInput, setActiveInput] = useState(null); // 'source' | 'destination' | null
  
  // Loading and error states
  const [isLocating, setIsLocating] = useState(false);
  const [isSearchingRoute, setIsSearchingRoute] = useState(false);
  const [searchError, setSearchError] = useState("");

  const searchPanelRef = useRef(null);

  // History State
  const [recentLocations, setRecentLocations] = useState([]);
  const [recentJourneys, setRecentJourneys] = useState([]);
  const { currentUser } = useAuth();

  // Local Search History (localStorage-based)
  const { history: localSearchHistory, addSearch, removeSearch, clearAllHistory } = useLocalSearchHistory();
  const [showRecentSearches, setShowRecentSearches] = useState(true);

  useEffect(() => {
    async function loadFirestoreHistory() {
      if (!currentUser?.uid) return;
      try {
        const searches = await getRecentSearches(currentUser.uid, 5);
        if (searches && searches.length > 0) {
          const formattedJourneys = searches.map(s => {
            const srcName = s.source.split(',')[0];
            const destName = s.destination.split(',')[0];
            return {
              name: `${srcName} → ${destName}`,
              source: { name: s.source },
              destination: { name: s.destination }
            };
          });
          setRecentJourneys(formattedJourneys);
        }

        const locations = await getRecentLocations(currentUser.uid, 10);
        if (locations && locations.length > 0) {
          setRecentLocations(locations);
        }
      } catch (e) {
        console.error("Failed to load search history from Firestore", e);
      }
    }
    loadFirestoreHistory();
  }, [currentUser]);

  const saveToHistory = async (src, dest) => {
    if (!currentUser?.uid) return;
    try {
      await saveRecentSearch(currentUser.uid, src.name, dest.name);
      await saveRecentLocation(currentUser.uid, src);
      await saveRecentLocation(currentUser.uid, dest);

      // Keep local state updated immediately for snappy UX
      const jName = `${src.name.split(',')[0]} → ${dest.name.split(',')[0]}`;
      const newJourney = { name: jName, source: src, destination: dest };
      setRecentJourneys(prev => [newJourney, ...prev.filter(j => j.name !== jName)].slice(0, 5));

      let locs = [...recentLocations];
      const updateLocs = (loc) => {
        locs = locs.filter(l => l.name !== loc.name);
        locs.unshift(loc);
      };
      updateLocs(src);
      updateLocs(dest);
      setRecentLocations(locs.slice(0, 10));
    } catch (err) {
      console.error('Error saving search history:', err);
    }
  };

  const clearHistory = async (e) => {
    e.stopPropagation();
    setRecentLocations([]);
    setRecentJourneys([]);
    if (currentUser?.uid) {
      try {
        await clearFirestoreHistory(currentUser.uid);
      } catch (err) {
        console.error('Error clearing history in Firestore:', err);
      }
    }
  };

  // Sync queries with context if they already exist (e.g. when returning from dashboard)
  useEffect(() => {
    if (source) setSourceQuery(source.name);
    if (destination) setDestQuery(destination.name);
  }, [source, destination]);

  // Handle outside clicks to close suggestion dropdowns
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchPanelRef.current && !searchPanelRef.current.contains(event.target)) {
        setActiveInput(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search queries for Nominatim autocomplete
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (sourceQuery.trim().length >= 3 && activeInput === 'source') {
        const results = await searchLocations(sourceQuery);
        setSourceSuggestions(results);
      } else {
        setSourceSuggestions([]);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [sourceQuery, activeInput]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (destQuery.trim().length >= 3 && activeInput === 'destination') {
        const results = await searchLocations(destQuery);
        setDestSuggestions(results);
      } else {
        setDestSuggestions([]);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [destQuery, activeInput]);

  // Detect current location
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setSearchError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setSearchError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const cityName = await getCityFromCoordinates(latitude, longitude);
          const locObj = { name: cityName, lat: latitude, lng: longitude };
          setSource(locObj);
          setSourceQuery(cityName);
          setActiveInput(null);

          // Automatically trigger route calculation if destination exists!
          if (destination) {
            setIsSearchingRoute(true);
            try {
              const routeData = await getRoute(locObj, destination);
              setDistance(routeData.distance);
              setRouteTime(routeData.durationText);
              setRoutePath(routeData.path);
            } catch (err) {
              setSearchError("Could not calculate road routes. Please try another destination.");
            } finally {
              setIsSearchingRoute(false);
            }
          }
        } catch (err) {
          setSearchError("Unable to reverse-geocode your coordinates.");
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        if (error.code === error.PERMISSION_DENIED) {
          setSearchError("Location access is required to use this feature.");
        } else {
          setSearchError("Location lookup failed. Please try again or type manually.");
        }
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Submit Search & Fetch OSRM polyline
  const handleFindRoute = async (e) => {
    if (e) e.preventDefault();
    
    if (!source || !destination) {
      setSearchError("Please select both a starting point and destination from the suggestions.");
      return;
    }

    setIsSearchingRoute(true);
    setSearchError("");

    try {
      const routeData = await getRoute(source, destination);
      setDistance(routeData.distance);
      setRouteTime(routeData.durationText);
      setRoutePath(routeData.path);
      setActiveInput(null);
      saveToHistory(source, destination);

      // Save to local search history (localStorage)
      addSearch({
        source,
        destination,
        travelDate,
        passengers,
        category
      });
    } catch (err) {
      console.error(err);
      setSearchError("Could not calculate road routes. Please try another pair of cities.");
    } finally {
      setIsSearchingRoute(false);
    }
  };

  const handleClearSearch = () => {
    resetTravel();
    setSourceQuery("");
    setDestQuery("");
  };

  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col md:flex-row bg-brand-bg">
      {/* Interactive Map Canvas */}
      <div className="absolute inset-0 z-0 w-full h-full">
        <MapComponent />
      </div>

      {/* Floating Control Panel */}
      <div 
        ref={searchPanelRef}
        className="absolute top-4 left-4 z-10 w-[calc(100%-2rem)] md:w-[400px] max-h-[calc(100vh-8rem)] flex flex-col gap-4"
      >
        {/* Floating Glass Search Card */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl shadow-2xl p-5 border-gray-800 flex flex-col gap-4"
        >
          {/* Header Title */}
          <div className="flex items-center justify-between border-b border-gray-850 pb-3">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-brand-cyan animate-pulse-slow" />
              <span className="font-semibold text-white tracking-wide text-sm uppercase">Route Advisor Planner</span>
            </div>
            {(source || destination) && (
              <button 
                onClick={handleClearSearch}
                className="text-xs text-gray-500 hover:text-brand-orange transition-colors flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>

          <form onSubmit={handleFindRoute} className="flex flex-col gap-3">
            {/* Source Input */}
            <div className="relative">
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Select Your Location</label>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={isLocating}
                  className="text-[10px] text-brand-cyan hover:text-brand-cyan/80 font-bold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isLocating ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Locating...
                    </>
                  ) : (
                    <>
                      <span>📍</span> Use Current Location
                    </>
                  )}
                </button>
              </div>
              <div className="flex items-center bg-gray-900/90 rounded-xl border border-gray-800/80 px-3.5 py-2 hover:border-gray-700 transition-colors focus-within:border-brand-cyan/60">
                <MapPin className="w-4 h-4 text-brand-green mr-2 flex-shrink-0" />
                <input 
                  type="text" 
                  value={sourceQuery}
                  placeholder="Type city or click location..."
                  onChange={(e) => {
                    setSourceQuery(e.target.value);
                    if (source) setSource(null); // clear coord reference when typing
                  }}
                  onFocus={() => setActiveInput('source')}
                  className="bg-transparent text-white text-sm outline-none w-full"
                />
              </div>

              {/* Source Suggestions & History */}
              <AnimatePresence>
                {activeInput === 'source' && (sourceQuery.length >= 3 ? sourceSuggestions.length > 0 : (recentLocations.length > 0 || recentJourneys.length > 0)) && (
                  <motion.ul 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="absolute z-20 left-0 right-0 top-full mt-1.5 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl overflow-hidden max-h-64 overflow-y-auto custom-scrollbar"
                  >
                    {sourceQuery.length < 3 && (recentJourneys.length > 0 || recentLocations.length > 0) && (
                      <div className="flex justify-between items-center px-4 py-2 bg-gray-850 border-b border-gray-800">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Search History</span>
                        <button type="button" onMouseDown={clearHistory} className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors">
                          <Trash2 className="w-3 h-3" /> Clear
                        </button>
                      </div>
                    )}
                    
                    {/* Recent Journeys */}
                    {sourceQuery.length < 3 && recentJourneys.length > 0 && (
                      <div className="mb-1">
                        <div className="px-4 py-1.5 text-[9px] text-brand-orange font-bold uppercase tracking-widest bg-brand-orange/5">Recent Journeys</div>
                        {recentJourneys.map((j, idx) => (
                          <li 
                            key={`j-${idx}`}
                            onMouseDown={() => {
                              setSource(j.source);
                              setSourceQuery(j.source.name);
                              setDestination(j.destination);
                              setDestQuery(j.destination.name);
                              setActiveInput(null);
                            }}
                            className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-brand-orange/10 text-gray-300 hover:text-white cursor-pointer transition-colors text-xs border-b border-gray-850"
                          >
                            <Clock className="w-3.5 h-3.5 text-brand-orange" />
                            <span>{j.name}</span>
                          </li>
                        ))}
                      </div>
                    )}

                    {/* Recent Locations */}
                    {sourceQuery.length < 3 && recentLocations.length > 0 && (
                      <div>
                        <div className="px-4 py-1.5 text-[9px] text-brand-cyan font-bold uppercase tracking-widest bg-brand-cyan/5">Recent Locations</div>
                        {recentLocations.map((item, idx) => (
                          <li 
                            key={`rl-${idx}`}
                            onMouseDown={() => {
                              setSource(item);
                              setSourceQuery(item.name);
                              setActiveInput(null);
                            }}
                            className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-brand-cyan/10 text-gray-300 hover:text-white cursor-pointer transition-colors text-sm border-b border-gray-850"
                          >
                            <MapPin className="w-3.5 h-3.5 text-gray-500" />
                            <span>{item.name}</span>
                          </li>
                        ))}
                      </div>
                    )}

                    {/* Search Autocomplete */}
                    {sourceQuery.length >= 3 && sourceSuggestions.map((item, idx) => (
                      <li 
                        key={idx}
                        onMouseDown={() => {
                          setSource(item);
                          setSourceQuery(item.name);
                          setSourceSuggestions([]);
                          setActiveInput(null);
                        }}
                        className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-brand-cyan/10 text-gray-300 hover:text-white cursor-pointer transition-colors text-sm border-b border-gray-850 last:border-b-0"
                      >
                        <MapPin className="w-3.5 h-3.5 text-brand-green" />
                        <span>{item.name}</span>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* Destination Input */}
            <div className="relative">
              <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider block mb-1">Select Destination</label>
              <div className="flex items-center bg-gray-900/90 rounded-xl border border-gray-800/80 px-3.5 py-2 hover:border-gray-700 transition-colors focus-within:border-brand-cyan/60">
                <MapIcon className="w-4 h-4 text-brand-orange mr-2 flex-shrink-0" />
                <input 
                  type="text" 
                  value={destQuery}
                  placeholder="Type destination city..."
                  onChange={(e) => {
                    setDestQuery(e.target.value);
                    if (destination) setDestination(null); // clear coord reference
                  }}
                  onFocus={() => setActiveInput('destination')}
                  className="bg-transparent text-white text-sm outline-none w-full"
                />
              </div>

              {/* Destination Suggestions */}
              <AnimatePresence>
                {activeInput === 'destination' && (destQuery.length >= 3 ? destSuggestions.length > 0 : recentLocations.length > 0) && (
                  <motion.ul 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="absolute z-20 left-0 right-0 top-full mt-1.5 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl overflow-hidden max-h-64 overflow-y-auto custom-scrollbar"
                  >
                    {destQuery.length < 3 && recentLocations.length > 0 && (
                      <div className="px-4 py-1.5 text-[9px] text-brand-cyan font-bold uppercase tracking-widest bg-brand-cyan/5 border-b border-gray-800">
                        Recent Locations
                      </div>
                    )}

                    {destQuery.length < 3 ? recentLocations.map((item, idx) => (
                      <li 
                        key={`rl-dest-${idx}`}
                        onMouseDown={() => {
                          setDestination(item);
                          setDestQuery(item.name);
                          setActiveInput(null);
                        }}
                        className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-brand-cyan/10 text-gray-300 hover:text-white cursor-pointer transition-colors text-sm border-b border-gray-850"
                      >
                        <MapPin className="w-3.5 h-3.5 text-gray-500" />
                        <span>{item.name}</span>
                      </li>
                    )) : destSuggestions.map((item, idx) => (
                      <li 
                        key={idx}
                        onMouseDown={() => {
                          setDestination(item);
                          setDestQuery(item.name);
                          setDestSuggestions([]);
                          setActiveInput(null);
                        }}
                        className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-brand-cyan/10 text-gray-300 hover:text-white cursor-pointer transition-colors text-sm border-b border-gray-850 last:border-b-0"
                      >
                        <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                        <span>{item.name}</span>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* Travel Seats Input (Optional but makes recommendations smarter) */}
            <div className="flex items-center justify-between mt-1">
              <span className="text-xs text-gray-400">Number of Passengers:</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPassengers(Math.max(1, passengers - 1))}
                  className="w-7 h-7 bg-gray-800 rounded-lg hover:bg-gray-700 text-white font-bold flex items-center justify-center text-xs transition-colors"
                >
                  -
                </button>
                <span className="text-sm font-semibold text-white px-2">{passengers}</span>
                <button
                  type="button"
                  onClick={() => setPassengers(Math.min(10, passengers + 1))}
                  className="w-7 h-7 bg-gray-800 rounded-lg hover:bg-gray-700 text-white font-bold flex items-center justify-center text-xs transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Travel Date Selector */}
            <div className="flex flex-col mt-2">
              <label className="text-[10px] text-gray-400 font-medium uppercase tracking-wider block mb-1">Travel Date (7-Day Forecast)</label>
              <div className="flex items-center bg-gray-900/90 rounded-xl border border-gray-800/80 px-3.5 py-2 hover:border-gray-700 transition-colors focus-within:border-brand-cyan/60">
                <Calendar className="w-4 h-4 text-brand-cyan mr-2 flex-shrink-0" />
                <input 
                  type="date"
                  value={travelDate}
                  min={new Date().toISOString().split('T')[0]}
                  max={new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="bg-transparent text-white text-sm outline-none w-full flex-1 [color-scheme:dark]"
                />
              </div>
            </div>

            {/* Error Message */}
            {searchError && (
              <div className="text-xs text-red-400 bg-red-950/45 border border-red-900/40 p-2.5 rounded-xl">
                {searchError}
              </div>
            )}

            {/* Search CTA */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isSearchingRoute || !sourceQuery || !destQuery}
              className="mt-2 py-3 bg-brand-cyan hover:bg-brand-cyan/90 text-black font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-brand-cyan/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isSearchingRoute ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Calculating Route...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Find Optimal Route
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* ======== RECENT SEARCHES SECTION (localStorage) ======== */}
        {localSearchHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass rounded-2xl shadow-2xl border-gray-800 overflow-hidden"
          >
            {/* Section Header */}
            <button
              type="button"
              onClick={() => setShowRecentSearches((v) => !v)}
              className="w-full flex items-center justify-between px-5 py-3 hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-brand-orange" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">Recent Searches</span>
                <span className="text-[10px] text-gray-500 font-medium">({localSearchHistory.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    clearAllHistory();
                  }}
                  className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors font-medium"
                >
                  <Trash2 className="w-3 h-3" /> Clear All
                </button>
                {showRecentSearches ? (
                  <ChevronUp className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                )}
              </div>
            </button>

            {/* Collapsible Card List */}
            <AnimatePresence>
              {showRecentSearches && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 pb-3 flex flex-col gap-2 max-h-60 overflow-y-auto custom-scrollbar">
                    {localSearchHistory.map((entry) => {
                      const srcShort = entry.source?.name?.split(',')[0] || 'Unknown';
                      const destShort = entry.destination?.name?.split(',')[0] || 'Unknown';
                      const dateLabel = entry.travelDate
                        ? new Date(entry.travelDate + 'T00:00:00').toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '';

                      return (
                        <motion.div
                          key={entry.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => {
                            // Auto-fill search fields with saved data
                            if (entry.source) {
                              setSource(entry.source);
                              setSourceQuery(entry.source.name || '');
                            }
                            if (entry.destination) {
                              setDestination(entry.destination);
                              setDestQuery(entry.destination.name || '');
                            }
                            if (entry.travelDate) setTravelDate(entry.travelDate);
                            if (entry.passengers) setPassengers(entry.passengers);
                            setActiveInput(null);
                          }}
                          className="group relative bg-gray-900/70 hover:bg-gray-800/80 border border-gray-800/60 hover:border-brand-orange/30 rounded-xl p-3 cursor-pointer transition-all"
                        >
                          {/* Delete button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeSearch(entry.id);
                            }}
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/20 rounded-md"
                            title="Remove this search"
                          >
                            <X className="w-3 h-3 text-red-400" />
                          </button>

                          {/* Route: Source → Destination */}
                          <div className="flex items-center gap-1.5 mb-2">
                            <MapPin className="w-3 h-3 text-brand-green flex-shrink-0" />
                            <span className="text-xs font-semibold text-white truncate">{srcShort}</span>
                            <ArrowRight className="w-3 h-3 text-gray-600 flex-shrink-0" />
                            <MapPin className="w-3 h-3 text-brand-orange flex-shrink-0" />
                            <span className="text-xs font-semibold text-white truncate">{destShort}</span>
                          </div>

                          {/* Meta info row */}
                          <div className="flex items-center gap-3 flex-wrap">
                            {dateLabel && (
                              <span className="flex items-center gap-1 text-[10px] text-gray-400">
                                <Calendar className="w-3 h-3" />
                                {dateLabel}
                              </span>
                            )}
                            <span className="flex items-center gap-1 text-[10px] text-gray-400">
                              <Users className="w-3 h-3" />
                              {entry.passengers || 1} {(entry.passengers || 1) > 1 ? 'Passengers' : 'Passenger'}
                            </span>
                            {entry.category && (
                              <span className="text-[10px] text-brand-cyan bg-brand-cyan/10 px-1.5 py-0.5 rounded font-medium">
                                {entry.category}
                              </span>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Floating Bottom Route Summary Card */}
      <AnimatePresence>
        {distance > 0 && routePath.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ duration: 0.5, type: 'spring', damping: 18 }}
            className="absolute bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-[450px] z-10"
          >
            <div className="glass rounded-2xl p-5 border-gray-800 shadow-2xl flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-[10px] font-bold text-brand-cyan uppercase tracking-widest mb-1">Route Visualised</div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2 flex-wrap">
                    <span>{source?.name.split(',')[0]}</span>
                    <ArrowRight className="w-4 h-4 text-gray-500" />
                    <span>{destination?.name.split(',')[0]}</span>
                  </h3>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total Distance</div>
                  <span className="text-xl font-black text-brand-cyan">{distance} km</span>
                </div>
              </div>

              <div className="flex gap-4 items-center bg-gray-900/60 p-3 rounded-xl border border-gray-850">
                <div className="flex-1">
                  <span className="text-xs text-gray-400 block">Est. Driving Duration</span>
                  <span className="text-sm font-semibold text-white">{routeTime}</span>
                </div>
                <div className="w-px h-8 bg-gray-800" />
                <div className="flex-1">
                  <span className="text-xs text-gray-400 block">Traveller Count</span>
                  <span className="text-sm font-semibold text-white">{passengers} {passengers > 1 ? "People" : "Person"}</span>
                </div>
              </div>

              {/* Local Guides Available */}
              <div className="bg-gradient-to-r from-brand-cyan/10 to-transparent p-3 rounded-xl border border-brand-cyan/20 flex items-center justify-between mt-1">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-cyan/20 flex items-center justify-center">
                    <HelpCircle className="w-4 h-4 text-brand-cyan" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">Local Guides in {destination?.name.split(',')[0]}</span>
                    <span className="text-[10px] text-gray-400">12+ available for your dates</span>
                  </div>
                </div>
                <button className="text-[10px] font-bold text-brand-cyan hover:text-white transition-colors bg-brand-cyan/10 px-3 py-1.5 rounded-lg border border-brand-cyan/20">
                  View Profiles
                </button>
              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/vehicles')}
                className="w-full py-3 bg-brand-orange hover:bg-brand-orange/95 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-brand-orange/20 transition-all uppercase tracking-wide text-xs"
              >
                View Vehicle Options
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
