import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, MapPin, DollarSign, Clock, ShieldCheck, LogOut, Star, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/authService';
import { toggleAvailability, getGuideProfile } from '../services/guideService';

export default function GuideDashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [profile, setProfile] = useState(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      if (!currentUser?.uid) return;
      try {
        const data = await getGuideProfile(currentUser.uid);
        if (data) {
          setProfile(data);
          setIsAvailable(data.availability);
        }
      } catch (err) {
        console.error('Error loading guide profile:', err);
      } finally {
        setLoadingProfile(false);
      }
    }
    loadProfile();
  }, [currentUser]);

  const guideName = profile?.guideName || currentUser?.displayName || 'Local Guide';
  const guideLocation = profile?.city && profile?.state ? `${profile.city}, ${profile.state}` : 'Not Set';
  const guideRating = profile?.rating || 5.0;
  const guideServiceCharge = profile?.serviceCharge || 0;

  const handleToggle = async () => {
    if (!currentUser?.uid) return;
    const nextVal = !isAvailable;
    setIsAvailable(nextVal);
    try {
      await toggleAvailability(currentUser.uid, nextVal);
    } catch (err) {
      console.error('Error updating availability:', err);
      setIsAvailable(!nextVal); // Rollback on error
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-brand-bg text-white flex items-center justify-center">
        <p className="text-gray-400">Loading guide portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg text-white p-6 relative overflow-hidden">
      {/* Background glowing effects */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-brand-cyan/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-purple/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            Local Guide Portal
            <ShieldCheck className="w-5 h-5 text-brand-green" />
          </h1>
          <p className="text-gray-400 text-sm">Manage your profile and travel requests.</p>
        </div>
        <button 
          onClick={handleLogout}
          className="p-2 bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        
        {/* Profile Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="col-span-1 glass p-6 rounded-2xl border border-gray-800 shadow-xl flex flex-col items-center text-center"
        >
          <div className="w-24 h-24 rounded-full bg-gray-800 border-4 border-gray-700 mb-4 overflow-hidden shadow-lg shadow-brand-cyan/20">
            <img src="https://i.pravatar.cc/150?img=11" alt="Profile" className="w-full h-full object-cover" />
          </div>
          <h2 className="text-xl font-bold mb-1">{guideName}</h2>
          <div className="flex items-center gap-1 text-xs text-brand-cyan mb-4 font-bold tracking-widest uppercase">
            <MapPin className="w-3 h-3" /> {guideLocation}
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex flex-col items-center">
              <span className="text-xl font-bold text-white">{guideRating.toFixed(1)}</span>
              <div className="flex text-brand-orange text-xs">
                <Star className="w-3 h-3 fill-current" />
                <Star className="w-3 h-3 fill-current" />
                <Star className="w-3 h-3 fill-current" />
                <Star className="w-3 h-3 fill-current" />
                <Star className="w-3 h-3 fill-current" />
              </div>
            </div>
            <div className="w-px h-8 bg-gray-800" />
            <div className="flex flex-col items-center">
              <span className="text-xl font-bold text-white">{profile?.tours || 0}</span>
              <span className="text-[10px] text-gray-500 uppercase">Tours</span>
            </div>
          </div>

          <div className="w-full bg-gray-900/50 rounded-xl p-4 border border-gray-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-400">Status</span>
              <span className={`text-xs font-bold px-2 py-1 rounded-md ${isAvailable ? 'bg-brand-green/20 text-brand-green' : 'bg-red-500/20 text-red-400'}`}>
                {isAvailable ? 'Available' : 'Busy'}
              </span>
            </div>
            <button 
              onClick={handleToggle}
              className="w-full py-2 bg-gray-800 hover:bg-gray-700 text-sm font-semibold rounded-lg transition-colors border border-gray-700 cursor-pointer"
            >
              Toggle Availability
            </button>
          </div>
        </motion.div>

        {/* Details & Requests */}
        <div className="col-span-1 md:col-span-2 flex flex-col gap-6">
          
          {/* Stats Row */}
          <div className="grid grid-cols-2 gap-4">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass p-5 rounded-2xl border border-gray-800 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-brand-cyan" />
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Earnings (Month)</p>
                <h3 className="text-2xl font-black text-white">₹{profile?.earnings !== undefined ? profile.earnings : '0'}</h3>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass p-5 rounded-2xl border border-gray-800 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center">
                <Clock className="w-6 h-6 text-brand-orange" />
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Hourly Rate</p>
                <h3 className="text-2xl font-black text-white">₹{guideServiceCharge}/hr</h3>
              </div>
            </motion.div>
          </div>

          {/* Incoming Requests */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass p-6 rounded-2xl border border-gray-800 flex-1"
          >
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-gray-800 pb-2">Active Requests</h3>
            
            {isAvailable ? (
              <div className="flex items-center justify-between p-4 bg-gray-900/50 border border-brand-cyan/30 rounded-xl hover:border-brand-cyan/60 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-800 overflow-hidden">
                    <img src="https://i.pravatar.cc/150?img=32" alt="Traveler" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white group-hover:text-brand-cyan transition-colors">Amit Sharma</h4>
                    <p className="text-xs text-gray-400">Needs guide in Guntur for 4 hours tomorrow.</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="w-8 h-8 rounded-full bg-brand-green/20 text-brand-green flex items-center justify-center hover:bg-brand-green hover:text-white transition-colors cursor-pointer">
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <button className="w-8 h-8 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors cursor-pointer">
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                <Clock className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-sm">You are currently set to busy.</p>
              </div>
            )}
          </motion.div>

        </div>
      </div>
    </div>
  );
}
