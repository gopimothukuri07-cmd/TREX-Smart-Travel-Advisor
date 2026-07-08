import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { TravelProvider, useTravel } from './context/TravelContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Splash from './pages/Splash';
import MapSearchPage from './pages/MapSearchPage';
import VehicleSelectionPage from './pages/VehicleSelectionPage';
import LoadingScreen from './pages/LoadingScreen';
import LoginPage from './pages/LoginPage';
import CompareAllPage from './pages/CompareAllPage';
import Dashboard from './pages/Dashboard';
import GuideDashboard from './pages/GuideDashboard';
import ThemeSettings from './components/ThemeSettings';
import DeveloperCredit from './components/DeveloperCredit';

// Simple auth loading spinner — does NOT use travel LoadingScreen to avoid redirect conflicts
function AuthSpinner() {
  return (
    <div className="min-h-screen w-full bg-[#050a12] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-500 animate-spin" />
        <p className="text-gray-500 text-xs tracking-widest uppercase">Authenticating...</p>
      </div>
    </div>
  );
}

// Protected Route for Travelers / All Authenticated Users
function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) return <AuthSpinner />;
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
}

// Protected Route for Local Guides only
function ProtectedGuideRoute({ children }) {
  const { currentUser, userData, loading } = useAuth();
  if (loading) return <AuthSpinner />;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (userData?.role !== 'localGuide') return <Navigate to="/map" replace />;
  return children;
}

function AppContent() {
  const { viewMode } = useTravel();
  const [isLargeScreen, setIsLargeScreen] = useState(window.innerWidth >= 768);

  useEffect(() => {
    const handleResize = () => setIsLargeScreen(window.innerWidth >= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const simulateMobile = viewMode === 'mobile' && isLargeScreen;

  return (
    <Router>
      <ThemeSettings />
      {simulateMobile ? (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center py-6 px-4 transition-all duration-300">
          <div className="w-[390px] h-[844px] bg-brand-bg rounded-[48px] border-[12px] border-slate-900 shadow-[0_0_60px_rgba(0,0,0,0.85)] overflow-hidden relative flex flex-col outline outline-4 outline-slate-800/80 transition-all duration-300">
            {/* Phone Status Bar Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-slate-900 rounded-b-2xl z-[9999] flex items-center justify-center">
              <div className="w-12 h-1.5 bg-slate-800 rounded-full" />
            </div>
            {/* Phone content container */}
            <div className="w-full h-full overflow-y-auto scrollbar-none relative flex flex-col pt-6">
              <div className="flex-1 w-full relative">
                <Routes>
                  <Route path="/" element={<Splash />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/map" element={<ProtectedRoute><MapSearchPage /></ProtectedRoute>} />
                  <Route path="/vehicles" element={<ProtectedRoute><VehicleSelectionPage /></ProtectedRoute>} />
                  <Route path="/loading" element={<LoadingScreen />} />
                  <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                  <Route path="/compare-all" element={<ProtectedRoute><CompareAllPage /></ProtectedRoute>} />
                  <Route path="/guide-dashboard" element={<ProtectedGuideRoute><GuideDashboard /></ProtectedGuideRoute>} />
                </Routes>
              </div>
            </div>
            {/* Home indicator bar at bottom */}
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-800 rounded-full z-[9999]" />
          </div>
        </div>
      ) : (
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/map" element={<ProtectedRoute><MapSearchPage /></ProtectedRoute>} />
          <Route path="/vehicles" element={<ProtectedRoute><VehicleSelectionPage /></ProtectedRoute>} />
          <Route path="/loading" element={<LoadingScreen />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/compare-all" element={<ProtectedRoute><CompareAllPage /></ProtectedRoute>} />
          <Route path="/guide-dashboard" element={<ProtectedGuideRoute><GuideDashboard /></ProtectedGuideRoute>} />
        </Routes>
      )}
      <DeveloperCredit />
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <TravelProvider>
        <AppContent />
      </TravelProvider>
    </AuthProvider>
  );
}

export default App;
