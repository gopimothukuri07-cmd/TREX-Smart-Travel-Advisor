import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Compass,
  Navigation2,
  MapPin,
  ArrowRight,
  Eye,
  EyeOff,
  User,
  Lock,
  Map,
  Car,
  Users,
  DollarSign,
  Route,
  BarChart3,
  ChevronRight,
  Loader2,
  UserPlus
} from 'lucide-react';
import { registerUser, loginUser, resetPassword } from '../services/authService';

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [role, setRole] = useState('traveler');
  const [isRegister, setIsRegister] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      if (isRegister) {
        // REGISTER NEW USER
        if (!name.trim()) { setErrorMsg('Please enter your full name.'); setIsLoading(false); return; }
        if (password.length < 6) { setErrorMsg('Password must be at least 6 characters.'); setIsLoading(false); return; }
        const firebaseRole = role === 'guide' ? 'localGuide' : 'traveler';
        await registerUser(email, password, name.trim(), firebaseRole);
        // After registration, redirect based on role
        if (role === 'guide') {
          navigate('/guide-dashboard');
        } else {
          navigate('/map');
        }
      } else {
        // LOGIN EXISTING USER
        const { user, userData } = await loginUser(email, password);
        if (userData?.role === 'localGuide') {
          navigate('/guide-dashboard');
        } else {
          navigate('/map');
        }
      }
    } catch (error) {
      // Firebase error messages made user-friendly
      const code = error.code || '';
      if (code === 'auth/user-not-found') setErrorMsg('No account found with this email.');
      else if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') setErrorMsg('Incorrect email or password.');
      else if (code === 'auth/email-already-in-use') setErrorMsg('An account with this email already exists.');
      else if (code === 'auth/invalid-email') setErrorMsg('Please enter a valid email address.');
      else if (code === 'auth/weak-password') setErrorMsg('Password must be at least 6 characters.');
      else setErrorMsg(error.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!email.trim()) { setErrorMsg('Please enter your email first, then click Forgot Password.'); return; }
    try {
      await resetPassword(email);
      setSuccessMsg('Password reset email sent! Check your inbox.');
    } catch (error) {
      setErrorMsg('Could not send reset email. Please check your email address.');
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050a12] flex overflow-hidden">

      {/* ===== LEFT SIDE: LOGIN FORM ===== */}
      <div className="relative z-10 w-full lg:w-[45%] xl:w-[42%] min-h-screen flex flex-col justify-between px-6 sm:px-10 lg:px-12 xl:px-16 py-8 bg-[#080d18]/95">

        {/* Subtle grid background */}
        <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,rgba(6,182,212,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(6,182,212,0.015)_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />

        {/* Top: Logo */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 flex items-center gap-3"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Compass className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white tracking-tight leading-none">
              Smart <span className="text-cyan-400">Travel</span>
            </h1>
            <p className="text-[11px] text-gray-500 font-medium tracking-wide">Cost & Route Advisor</p>
          </div>
        </motion.div>

        {/* Middle: Form Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative z-10 flex-1 flex flex-col justify-center max-w-sm w-full py-8"
        >
          {/* Welcome */}
          <span className="text-cyan-400 text-sm font-bold tracking-wider uppercase mb-3">Welcome Back!</span>

          {/* Headline */}
          <h2 className="text-[2.5rem] sm:text-[2.8rem] font-black text-white leading-[1.05] tracking-tight mb-3">
            Plan Smarter.<br />
            Travel <em className="text-cyan-400 not-italic" style={{ fontStyle: 'italic' }}>Better.</em>
          </h2>

          <p className="text-gray-500 text-sm font-light leading-relaxed mb-8 max-w-xs">
            Calculate travel cost, compare vehicles, and find the smartest route for your journey.
          </p>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Login / Register Toggle Tabs */}
            <div className="flex bg-[#0c1220] p-1 rounded-xl border border-gray-800/60 mb-2 relative">
              <motion.div 
                className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-cyan-500/10 border border-cyan-500/30 rounded-lg pointer-events-none"
                animate={{ left: !isRegister ? '4px' : 'calc(50% + 2px)' }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              />
              <button
                type="button"
                onClick={() => { setIsRegister(false); setErrorMsg(''); setSuccessMsg(''); }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors relative z-10 ${!isRegister ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setIsRegister(true); setErrorMsg(''); setSuccessMsg(''); }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors relative z-10 ${isRegister ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}
              >
                Register
              </button>
            </div>

            {/* Role Selection */}
            <div className="flex bg-[#0c1220] p-1 rounded-xl border border-gray-800/60 mb-2 relative">
              <motion.div 
                className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-cyan-500/10 border border-cyan-500/30 rounded-lg pointer-events-none"
                animate={{ left: role === 'traveler' ? '4px' : 'calc(50% + 2px)' }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              />
              <button
                type="button"
                onClick={() => setRole('traveler')}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-colors relative z-10 ${role === 'traveler' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}
              >
                Traveler
              </button>
              <button
                type="button"
                onClick={() => setRole('guide')}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-colors relative z-10 ${role === 'guide' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}
              >
                Local Guide
              </button>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            {/* Success Message */}
            {successMsg && (
              <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-xs font-medium">
                {successMsg}
              </div>
            )}

            {/* Name (Registration Only) */}
            {isRegister && (
              <div className="relative group">
                <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-cyan-400 transition-colors" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#0c1220] border border-gray-800/60 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                />
              </div>
            )}

            {/* Email / Phone */}
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-cyan-400 transition-colors" />
              <input
                type="text"
                placeholder="Email or Phone Number"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0c1220] border border-gray-800/60 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
              />
            </div>

            {/* Password */}
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-cyan-400 transition-colors" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0c1220] border border-gray-800/60 rounded-xl py-3.5 pl-11 pr-12 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-cyan-400 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Remember / Forgot */}
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-4 h-4 border border-gray-700 rounded bg-[#0c1220] peer-checked:bg-cyan-500 peer-checked:border-cyan-500 transition-all flex items-center justify-center">
                    {rememberMe && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-gray-400 group-hover:text-gray-300 transition-colors">Remember Me</span>
              </label>
              <button 
                type="button" 
                onClick={handleForgotPassword}
                className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            {/* Login / Register Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={isLoading ? {} : { scale: 1.01, boxShadow: "0 0 25px rgba(6, 182, 212, 0.35)" }}
              whileTap={isLoading ? {} : { scale: 0.98 }}
              className={`w-full py-3.5 bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-black font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-500/20 text-sm tracking-wide ${isLoading ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Please wait...
                </>
              ) : isRegister ? (
                <>
                  Register <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Login <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-800/60" />
            <span className="text-[11px] text-gray-600 uppercase tracking-wider font-medium">or continue with</span>
            <div className="flex-1 h-px bg-gray-800/60" />
          </div>

          {/* Social Login Buttons */}
          <div className="grid grid-cols-3 gap-3">
            {/* Google */}
            <motion.button
              whileHover={{ scale: 1.03, borderColor: "rgba(6, 182, 212, 0.3)" }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center justify-center py-3 bg-[#0c1220] border border-gray-800/60 rounded-xl hover:bg-[#101828] transition-all cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            </motion.button>

            {/* Facebook */}
            <motion.button
              whileHover={{ scale: 1.03, borderColor: "rgba(6, 182, 212, 0.3)" }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center justify-center py-3 bg-[#0c1220] border border-gray-800/60 rounded-xl hover:bg-[#101828] transition-all cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </motion.button>

            {/* Apple */}
            <motion.button
              whileHover={{ scale: 1.03, borderColor: "rgba(6, 182, 212, 0.3)" }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center justify-center py-3 bg-[#0c1220] border border-gray-800/60 rounded-xl hover:bg-[#101828] transition-all cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
              </svg>
            </motion.button>
          </div>

          {/* Toggle Sign In / Sign Up Link */}
          <p className="text-center text-xs text-gray-500 mt-6">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button 
              onClick={() => { setIsRegister(!isRegister); setErrorMsg(''); setSuccessMsg(''); }}
              className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors cursor-pointer"
            >
              {isRegister ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </motion.div>

        {/* Bottom spacer for mobile */}
        <div className="h-4 lg:h-0" />
      </div>

      {/* ===== CENTER DIVIDER: Navigation Arrow ===== */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.4, type: "spring" }}
        className="hidden lg:flex absolute left-[44.5%] xl:left-[41.5%] top-1/2 -translate-y-1/2 -translate-x-1/2 z-30 w-12 h-12 rounded-full bg-gradient-to-br from-[#0f1a2e] to-[#0a1020] border border-cyan-500/20 items-center justify-center shadow-xl shadow-cyan-500/10"
      >
        <ArrowRight className="w-5 h-5 text-cyan-400" />
      </motion.div>

      {/* ===== RIGHT SIDE: HERO SECTION ===== */}
      <div className="hidden lg:flex relative flex-1 min-h-screen flex-col overflow-hidden">

        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="/vehicles/login-hero.png"
            alt="Luxury Sports Car"
            className="w-full h-full object-cover object-center"
          />
          {/* Dark overlays for readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#080d18] via-[#080d18]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-transparent to-[#080d18]/40" />
          <div className="absolute inset-0 bg-[#050a12]/30" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 flex-1 flex flex-col justify-between p-8 xl:p-12">

          {/* Top: Heading + Description */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="max-w-md"
          >
            <h2 className="text-3xl xl:text-4xl font-extrabold text-white leading-tight mb-3">
              Smart Choices<br />
              <em className="text-cyan-400" style={{ fontStyle: 'italic' }}>Better Journeys</em>
            </h2>
            <p className="text-gray-400 text-sm font-light leading-relaxed max-w-xs">
              Optimize your travel cost, time, and comfort with intelligent route planning.
            </p>
          </motion.div>

          {/* Route Visualization: Vrindavan marker (top-right) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="absolute top-8 right-12 xl:right-20 flex items-start gap-2"
          >
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="absolute -inset-2 bg-orange-500/20 rounded-full blur-md" />
                <MapPin className="w-7 h-7 text-orange-500 relative z-10 fill-orange-500/30" />
              </div>
              <div className="mt-1.5 bg-[#0a1525]/80 backdrop-blur-md border border-cyan-500/15 rounded-lg px-3 py-1.5">
                <span className="text-white text-xs font-bold block leading-tight">Vrindavan</span>
                <span className="text-cyan-400 text-[10px] font-medium italic">Uttar Pradesh</span>
              </div>
            </div>
          </motion.div>

          {/* Glowing Route Line (SVG) */}
          <svg
            className="absolute right-0 top-0 w-[55%] h-full pointer-events-none z-5"
            viewBox="0 0 400 600"
            fill="none"
            preserveAspectRatio="none"
          >
            <defs>
              <filter id="routeGlow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="routeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="50%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            <motion.path
              d="M 320,50 C 310,100 180,130 200,200 C 220,270 350,280 300,350 C 250,420 130,400 160,470 C 190,530 250,530 200,560"
              stroke="url(#routeGradient)"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />

          </svg>

          {/* Guntur marker (center-left of hero) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.2, duration: 0.5 }}
            className="absolute bottom-[38%] left-[15%] flex items-start gap-2"
          >
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="absolute -inset-2 bg-cyan-500/20 rounded-full blur-md" />
                <MapPin className="w-7 h-7 text-cyan-400 relative z-10 fill-cyan-400/30" />
              </div>
              <div className="mt-1.5 bg-[#0a1525]/80 backdrop-blur-md border border-cyan-500/15 rounded-lg px-3 py-1.5">
                <span className="text-white text-xs font-bold block leading-tight">Guntur</span>
                <span className="text-cyan-400 text-[10px] font-medium italic">Andhra Pradesh</span>
              </div>
            </div>
          </motion.div>

          {/* Middle: Feature Highlights */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="flex flex-col gap-4 max-w-[250px]"
          >
            {[
              { icon: DollarSign, label: "Accurate Cost", sublabel: "Estimation", color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20" },
              { icon: Route, label: "Best Route", sublabel: "Recommendation", color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20" },
              { icon: BarChart3, label: "Multiple Vehicle", sublabel: "Comparison", color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20" },
            ].map((feat, idx) => (
              <motion.div
                key={feat.label}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 + idx * 0.15 }}
                className={`flex items-center gap-3 ${feat.bg} backdrop-blur-sm border ${feat.border} rounded-xl px-4 py-3`}
              >
                <div className={`w-9 h-9 rounded-lg ${feat.bg} border ${feat.border} flex items-center justify-center flex-shrink-0`}>
                  <feat.icon className={`w-4.5 h-4.5 ${feat.color}`} />
                </div>
                <div>
                  <span className="text-white text-sm font-bold block leading-tight">{feat.label}</span>
                  <span className="text-gray-400 text-xs font-light">{feat.sublabel}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Bottom: Statistics Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.5 }}
            className="flex items-center gap-0 bg-[#0a1220]/70 backdrop-blur-md border border-gray-800/40 rounded-2xl overflow-hidden"
          >
            {[
              { icon: Map, value: "1000+", label: "Routes Planned" },
              { icon: Car, value: "50+", label: "Vehicle Options" },
              { icon: Users, value: "10K+", label: "Happy Users" },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex-1 flex items-center gap-3 px-5 py-4 ${idx < 2 ? 'border-r border-gray-800/40' : ''}`}
              >
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/15 flex items-center justify-center flex-shrink-0">
                  <stat.icon className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <span className="text-white text-lg font-black block leading-none">{stat.value}</span>
                  <span className="text-gray-500 text-[10px] font-medium uppercase tracking-wider">{stat.label}</span>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Developer Credit */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-4 right-6 z-20"
        >
          <p className="text-[11px] text-gray-600 font-medium tracking-wide">
            Developed by – <span className="text-cyan-500 font-bold">Gopi Chandu</span>
          </p>
        </motion.div>
      </div>

      {/* ===== MOBILE HERO (shown below login on small screens) ===== */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-[#0a1220]/90 backdrop-blur-md border-t border-gray-800/40 px-4 py-3">
        <div className="flex items-center justify-between">
          {[
            { value: "1000+", label: "Routes" },
            { value: "50+", label: "Vehicles" },
            { value: "10K+", label: "Users" },
          ].map((stat, idx) => (
            <div key={stat.label} className="text-center flex-1">
              <span className="text-white text-sm font-black block">{stat.value}</span>
              <span className="text-gray-500 text-[9px] uppercase tracking-wider">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
