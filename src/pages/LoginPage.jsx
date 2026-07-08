import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass, ArrowRight, Eye, EyeOff, User, Lock,
  Map, Car, Users, DollarSign, Route, BarChart3,
  MapPin, UserPlus, LogIn, Loader2
} from 'lucide-react';
import { registerUser, loginUser, resetPassword, googleLogin } from '../services/authService';



export default function LoginPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [role, setRole] = useState('traveler');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const clearMsgs = () => { setErrorMsg(''); setSuccessMsg(''); };



  // ── Handle Login ────────────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    clearMsgs();
    if (!email.trim() || !password) { setErrorMsg('Please enter your email and password.'); return; }
    setIsLoading(true);
    try {
      const { userData } = await loginUser(email.trim(), password, rememberMe);
      if (userData?.role === 'localGuide') navigate('/guide-dashboard');
      else navigate('/map');
    } catch (err) {
      const code = err.code || '';
      if (code === 'auth/user-not-found' || code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setErrorMsg('Incorrect email or password. Please try again.');
      } else if (code === 'auth/too-many-requests') {
        setErrorMsg('Too many attempts. Please wait a moment and try again.');
      } else {
        setErrorMsg(err.message || 'Login failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── Handle Register ─────────────────────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    clearMsgs();
    if (!name.trim()) { setErrorMsg('Please enter your name.'); return; }
    if (!email.trim()) { setErrorMsg('Please enter your email.'); return; }
    if (password.length < 6) { setErrorMsg('Password must be at least 6 characters.'); return; }
    if (password !== confirmPassword) { setErrorMsg('Passwords do not match.'); return; }
    setIsLoading(true);
    try {
      const { userData } = await registerUser(email.trim(), password, name.trim(), role);
      if (userData?.role === 'localGuide') navigate('/guide-dashboard');
      else navigate('/map');
    } catch (err) {
      const code = err.code || '';
      if (code === 'auth/email-already-in-use') {
        setErrorMsg('This email is already registered. Please sign in instead.');
      } else {
        setErrorMsg(err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── Handle Forgot Password ──────────────────────────────────────────────
  const handleForgotPassword = async () => {
    clearMsgs();
    if (!email.trim()) { setErrorMsg('Enter your email above first, then click Forgot Password.'); return; }
    try {
      await resetPassword(email.trim());
      setSuccessMsg('Password reset email sent! Check your inbox.');
    } catch {
      setErrorMsg('Could not send reset email. Please check the email address.');
    }
  };

  // ── Handle Google Sign-In ───────────────────────────────────────────────
  const handleGoogle = async () => {
    clearMsgs();
    setIsLoading(true);
    try {
      const { userData } = await googleLogin();
      if (userData?.role === 'localGuide') navigate('/guide-dashboard');
      else navigate('/map');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setErrorMsg('Google sign-in failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050a12] flex overflow-hidden">

      {/* ── LEFT: FORM ────────────────────────────────────────── */}
      <div className="relative z-10 w-full lg:w-[45%] xl:w-[42%] min-h-screen flex flex-col justify-between px-6 sm:px-10 lg:px-12 xl:px-16 py-8 bg-[#080d18]/95">

        {/* Grid bg */}
        <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,rgba(6,182,212,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(6,182,212,0.015)_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />

        {/* Logo */}
        <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Compass className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white tracking-tight leading-none">TREX</h1>
            <p className="text-[11px] text-cyan-400 font-bold tracking-wide">Smart Travel Advisor</p>
          </div>
        </motion.div>

        {/* Form Content */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }} className="relative z-10 flex-1 flex flex-col justify-center max-w-sm w-full py-8">

          <span className="text-cyan-400 text-sm font-bold tracking-wider uppercase mb-3">
            {tab === 'login' ? 'Welcome Back!' : 'Create Account'}
          </span>
          <h2 className="text-[2.5rem] sm:text-[2.8rem] font-black text-white leading-[1.05] tracking-tight mb-3">
            Plan Smarter.<br />Travel <em className="text-cyan-400 not-italic" style={{ fontStyle: 'italic' }}>Better.</em>
          </h2>
          <p className="text-gray-500 text-sm font-light leading-relaxed mb-6 max-w-xs">
            Calculate travel cost, compare vehicles, and find the smartest route.
          </p>



          {/* Sign In / Register Tabs */}
          <div className="flex bg-[#0c1220] p-1 rounded-xl border border-gray-800/60 mb-4 relative">
            <motion.div
              className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-cyan-500/10 border border-cyan-500/30 rounded-lg pointer-events-none"
              animate={{ left: tab === 'login' ? '4px' : 'calc(50% + 2px)' }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            />
            <button type="button" onClick={() => { setTab('login'); clearMsgs(); }} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors relative z-10 flex items-center justify-center gap-1.5 ${tab === 'login' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}>
              <LogIn className="w-3.5 h-3.5" /> Sign In
            </button>
            <button type="button" onClick={() => { setTab('register'); clearMsgs(); }} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors relative z-10 flex items-center justify-center gap-1.5 ${tab === 'register' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}>
              <UserPlus className="w-3.5 h-3.5" /> Register
            </button>
          </div>

          {/* Role Selector (Register only) */}
          {tab === 'register' && (
            <div className="flex bg-[#0c1220] p-1 rounded-xl border border-gray-800/60 mb-4 relative">
              <motion.div
                className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-cyan-500/10 border border-cyan-500/30 rounded-lg pointer-events-none"
                animate={{ left: role === 'traveler' ? '4px' : 'calc(50% + 2px)' }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              />
              <button type="button" onClick={() => setRole('traveler')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors relative z-10 ${role === 'traveler' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}>Traveler</button>
              <button type="button" onClick={() => setRole('localGuide')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors relative z-10 ${role === 'localGuide' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`}>Local Guide</button>
            </div>
          )}

          {/* Error / Success */}
          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div key="err" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-medium mb-4">
                {errorMsg}
              </motion.div>
            )}
            {successMsg && (
              <motion.div key="suc" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-xs font-medium mb-4">
                {successMsg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ─── LOGIN FORM ─────────────────────────────────────── */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3">
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-cyan-400 transition-colors" />
                <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full bg-[#0c1220] border border-gray-800/60 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all" />
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-cyan-400 transition-colors" />
                <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full bg-[#0c1220] border border-gray-800/60 rounded-xl py-3.5 pl-11 pr-12 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all" />
                <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-cyan-400 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative">
                    <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} className="sr-only peer" />
                    <div className="w-4 h-4 border border-gray-700 rounded bg-[#0c1220] peer-checked:bg-cyan-500 peer-checked:border-cyan-500 transition-all flex items-center justify-center">
                      {rememberMe && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                    </div>
                  </div>
                  <span className="text-gray-400 group-hover:text-gray-300 transition-colors">Remember Me</span>
                </label>
                <button type="button" onClick={handleForgotPassword} className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors cursor-pointer">
                  Forgot Password?
                </button>
              </div>
              <motion.button type="submit" disabled={isLoading} whileHover={!isLoading ? { scale: 1.01, boxShadow: '0 0 25px rgba(6,182,212,0.35)' } : {}} whileTap={!isLoading ? { scale: 0.98 } : {}}
                className={`w-full py-3.5 bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-black font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-500/20 text-sm tracking-wide mt-2 ${isLoading ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}>
                {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</> : <>Login <ArrowRight className="w-4 h-4" /></>}
              </motion.button>
            </form>
          )}

          {/* ─── REGISTER FORM ──────────────────────────────────── */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="relative group">
                <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-cyan-400 transition-colors" />
                <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)}
                  className="w-full bg-[#0c1220] border border-gray-800/60 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all" />
              </div>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-cyan-400 transition-colors" />
                <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full bg-[#0c1220] border border-gray-800/60 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all" />
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-cyan-400 transition-colors" />
                <input type={showPassword ? 'text' : 'password'} placeholder="Password (min 6 chars)" value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full bg-[#0c1220] border border-gray-800/60 rounded-xl py-3.5 pl-11 pr-12 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all" />
                <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-cyan-400 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-cyan-400 transition-colors" />
                <input type={showPassword ? 'text' : 'password'} placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#0c1220] border border-gray-800/60 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all" />
              </div>
              <motion.button type="submit" disabled={isLoading} whileHover={!isLoading ? { scale: 1.01, boxShadow: '0 0 25px rgba(6,182,212,0.35)' } : {}} whileTap={!isLoading ? { scale: 0.98 } : {}}
                className={`w-full py-3.5 bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-black font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-500/20 text-sm tracking-wide mt-2 ${isLoading ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}>
                {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</> : <>Create Account <ArrowRight className="w-4 h-4" /></>}
              </motion.button>
            </form>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-800/60" />
            <span className="text-[11px] text-gray-600 uppercase tracking-wider font-medium">or</span>
            <div className="flex-1 h-px bg-gray-800/60" />
          </div>

          {/* Google Sign-In */}
          <motion.button type="button" onClick={handleGoogle} disabled={isLoading}
            whileHover={{ scale: 1.02, borderColor: 'rgba(6,182,212,0.3)' }} whileTap={{ scale: 0.97 }}
            className="w-full flex items-center justify-center gap-3 py-3 bg-[#0c1220] border border-gray-800/60 rounded-xl hover:bg-[#101828] transition-all cursor-pointer disabled:opacity-50 text-sm text-gray-300 font-medium">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </motion.button>

          {/* Switch tab link */}
          <p className="text-center text-xs text-gray-500 mt-6">
            {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setTab(tab === 'login' ? 'register' : 'login'); clearMsgs(); }} className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors cursor-pointer">
              {tab === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </motion.div>

        <div className="h-4 lg:h-0" />
      </div>

      {/* ── CENTER ARROW ──────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, duration: 0.4, type: 'spring' }}
        className="hidden lg:flex absolute left-[44.5%] xl:left-[41.5%] top-1/2 -translate-y-1/2 -translate-x-1/2 z-30 w-12 h-12 rounded-full bg-gradient-to-br from-[#0f1a2e] to-[#0a1020] border border-cyan-500/20 items-center justify-center shadow-xl shadow-cyan-500/10">
        <ArrowRight className="w-5 h-5 text-cyan-400" />
      </motion.div>

      {/* ── RIGHT: HERO ───────────────────────────────────────── */}
      <div className="hidden lg:flex relative flex-1 min-h-screen flex-col overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/vehicles/login-hero.png" alt="Luxury Sports Car" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080d18] via-[#080d18]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-transparent to-[#080d18]/40" />
          <div className="absolute inset-0 bg-[#050a12]/30" />
        </div>

        <div className="relative z-10 flex-1 flex flex-col justify-between p-8 xl:p-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }} className="max-w-md">
            <h2 className="text-3xl xl:text-4xl font-extrabold text-white leading-tight mb-3">Smart Choices<br /><em className="text-cyan-400" style={{ fontStyle: 'italic' }}>Better Journeys</em></h2>
            <p className="text-gray-400 text-sm font-light leading-relaxed max-w-xs">Optimize your travel cost, time, and comfort with intelligent route planning.</p>
          </motion.div>

          {/* Vrindavan marker */}
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, duration: 0.5 }} className="absolute top-8 right-12 xl:right-20 flex items-start gap-2">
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

          {/* ── Night Driving Route Animation ──────────────────── */}
          <svg className="absolute right-0 top-0 w-[55%] h-full pointer-events-none" style={{zIndex: 5}} viewBox="0 0 400 600" fill="none" preserveAspectRatio="none">
            <defs>
              {/* The road path (Guntur → Vrindavan) */}
              <path id="nightRoute"
                d="M 200,560 C 250,530 190,530 160,470 C 130,400 250,420 300,350 C 350,280 220,270 200,200 C 180,130 310,100 320,50"
              />

              {/* ── Headlight cone radial gradient (warm white, soft falloff) ── */}
              <radialGradient id="headlightCone" cx="0.5" cy="0.5" r="0.5" fx="0.3" fy="0.5">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="40%" stopColor="#ffffff" stopOpacity="0.8" />
                <stop offset="70%" stopColor="#ffffff" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </radialGradient>

              {/* ── Headlight mask shape ── */}
              <mask id="headlightMask" maskUnits="userSpaceOnUse">
                {/* Scene starts completely black */}
                <rect x="0" y="0" width="400" height="600" fill="#000000" />
                {/* The headlight cone reveals the road in front of the car */}
                <g>
                  {/* Subtle ambient circle immediately around the car */}
                  <circle cx="0" cy="0" r="38" fill="#ffffff" opacity="0.9" />
                  {/* Headlight cone shape pointing forward (+x is front) - even larger reach and span */}
                  <path d="M 18,-6 L 155,-55 Q 180,-20 180,0 Q 180,20 155,55 L 18,6 Z" fill="url(#headlightCone)" />
                  {/* Sync motion with the car */}
                  <animateMotion dur="8s" repeatCount="indefinite" rotate="auto" calcMode="spline"
                    keySplines="0.25 0.1 0.25 1" keyTimes="0;1">
                    <mpath href="#nightRoute" />
                  </animateMotion>
                </g>
              </mask>

              {/* ── Visual glow beam gradient for atmospheric glow ── */}
              <radialGradient id="visualGlow" cx="0.5" cy="0.5" r="0.5" fx="0.3" fy="0.5">
                <stop offset="0%" stopColor="#fdf4e3" stopOpacity="0.52" />
                <stop offset="40%" stopColor="#faecd3" stopOpacity="0.3" />
                <stop offset="75%" stopColor="#f5e6c8" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#f5e6c8" stopOpacity="0" />
              </radialGradient>

              {/* ── Tail light radial gradient (subtle red) ── */}
              <radialGradient id="tailGlow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#dc2626" stopOpacity="0.55" />
                <stop offset="45%" stopColor="#dc2626" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#991b1b" stopOpacity="0" />
              </radialGradient>

              {/* ── Soft road-edge shadow ── */}
              <filter id="roadSoftEdge" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" />
              </filter>

              {/* ── Headlight bloom ── */}
              <filter id="headlightBloom" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="12" result="bloom" />
                <feMerge>
                  <feMergeNode in="bloom" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* ── Vehicle ambient shadow ── */}
              <filter id="vehicleShadow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4" result="shadow" />
                <feMerge>
                  <feMergeNode in="shadow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* ═══════════════════════════════════════════════════
                LAYER 1: Masked Road (Only visible in headlight beam)
                ═══════════════════════════════════════════════════ */}
            <g mask="url(#headlightMask)">
              {/* Road body (dark asphalt texture) - even wider road */}
              <path
                d="M 200,560 C 250,530 190,530 160,470 C 130,400 250,420 300,350 C 350,280 220,270 200,200 C 180,130 310,100 320,50"
                stroke="#2c2c38"
                strokeWidth="26"
                strokeLinecap="round"
                fill="none"
              />
              {/* Road side solid markings */}
              <path
                d="M 200,560 C 250,530 190,530 160,470 C 130,400 250,420 300,350 C 350,280 220,270 200,200 C 180,130 310,100 320,50"
                stroke="#64748b"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
                opacity="0.8"
              />
              {/* Road center dashed line */}
              <path
                d="M 200,560 C 250,530 190,530 160,470 C 130,400 250,420 300,350 C 350,280 220,270 200,200 C 180,130 310,100 320,50"
                stroke="#e2e8f0"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray="10 18"
                fill="none"
                opacity="0.9"
              />
            </g>

            {/* ═══════════════════════════════════════════════════
                LAYER 2: Visible light beams (fog illumination)
                ═══════════════════════════════════════════════════ */}
            <g opacity="0.42" filter="url(#headlightBloom)">
              {/* Even larger atmospheric light beam */}
              <path d="M 22,-7 L 155,-55 Q 180,-20 180,0 Q 180,20 155,55 L 22,7 Z" fill="url(#visualGlow)" />
              <animateMotion dur="8s" repeatCount="indefinite" rotate="auto" calcMode="spline"
                keySplines="0.25 0.1 0.25 1" keyTimes="0;1">
                <mpath href="#nightRoute" />
              </animateMotion>
            </g>

            {/* ═══════════════════════════════════════════════════
                LAYER 3: Tail light glow (subtle red behind vehicle)
                ═══════════════════════════════════════════════════ */}
            <ellipse cx="-30" cy="0" rx="30" ry="15" fill="url(#tailGlow)" opacity="0.65">
              <animateMotion dur="8s" repeatCount="indefinite" rotate="auto" calcMode="spline"
                keySplines="0.25 0.1 0.25 1" keyTimes="0;1">
                <mpath href="#nightRoute" />
              </animateMotion>
            </ellipse>

            {/* ═══════════════════════════════════════════════════
                LAYER 4: The Vehicle
                ═══════════════════════════════════════════════════ */}
            <g filter="url(#vehicleShadow)">
              {/* Car body shell - scaled up to double initial size */}
              <rect x="-24" y="-14" width="48" height="28" rx="8" fill="#0f172a" stroke="#1f2937" strokeWidth="0.8" />
              {/* Roof panel */}
              <rect x="-15" y="-10" width="30" height="20" rx="5" fill="#1e293b" />
              {/* Windshield */}
              <rect x="4" y="-9" width="15" height="18" rx="3" fill="#475569" opacity="0.3" />
              {/* Rear window */}
              <rect x="-18" y="-8.5" width="11" height="17" rx="2.5" fill="#475569" opacity="0.2" />

              {/* Tires */}
              <rect x="9" y="-18" width="13" height="6.5" rx="2.5" fill="#090d16" />
              <rect x="9" y="11.5" width="13" height="6.5" rx="2.5" fill="#090d16" />
              <rect x="-22" y="-18" width="13" height="6.5" rx="2.5" fill="#090d16" />
              <rect x="-22" y="11.5" width="13" height="6.5" rx="2.5" fill="#090d16" />

              {/* Headlights */}
              <circle cx="24" cy="-8" r="2.5" fill="#fff" opacity="0.95" />
              <circle cx="24" cy="8" r="2.5" fill="#fff" opacity="0.95" />

              {/* Tail lights */}
              <rect x="-24" y="-10.5" width="3" height="4" fill="#dc2626" />
              <rect x="-24" y="6.5" width="3" height="4" fill="#dc2626" />

              {/* Motion */}
              <animateMotion dur="8s" repeatCount="indefinite" rotate="auto" calcMode="spline"
                keySplines="0.25 0.1 0.25 1" keyTimes="0;1">
                <mpath href="#nightRoute" />
              </animateMotion>
            </g>

            {/* ═══════════════════════════════════════════════════
                LAYER 5: Destination Markers (very faint base)
                ═══════════════════════════════════════════════════ */}
            <circle cx="200" cy="560" r="3" fill="#ffffff" opacity="0.08" />
            <circle cx="320" cy="50" r="3" fill="#ffffff" opacity="0.08" />
          </svg>

          {/* Guntur marker */}
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2, duration: 0.5 }} className="absolute bottom-[38%] left-[15%] flex items-start gap-2">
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

          {/* Feature cards */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8, duration: 0.6 }} className="flex flex-col gap-4 max-w-[250px]">
            {[
              { icon: DollarSign, label: 'Accurate Cost', sublabel: 'Estimation' },
              { icon: Route, label: 'Best Route', sublabel: 'Recommendation' },
              { icon: BarChart3, label: 'Multiple Vehicle', sublabel: 'Comparison' },
            ].map((feat, idx) => (
              <motion.div key={feat.label} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 + idx * 0.15 }} className="flex items-center gap-3 bg-cyan-500/10 backdrop-blur-sm border border-cyan-500/20 rounded-xl px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0">
                  <feat.icon className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <span className="text-white text-sm font-bold block leading-tight">{feat.label}</span>
                  <span className="text-gray-400 text-xs font-light">{feat.sublabel}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Stats bar */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.5 }} className="flex items-center gap-0 bg-[#0a1220]/70 backdrop-blur-md border border-gray-800/40 rounded-2xl overflow-hidden">
            {[
              { icon: Map, value: '1000+', label: 'Routes Planned' },
              { icon: Car, value: '50+', label: 'Vehicle Options' },
            ].map((stat, idx) => (
              <div key={stat.label} className={`flex-1 flex items-center gap-3 px-5 py-4 ${idx < 1 ? 'border-r border-gray-800/40' : ''}`}>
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

        {/* Dev credit */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="absolute bottom-4 right-6 z-20">
          <p className="text-[11px] text-gray-600 font-medium tracking-wide">Developed by – <span className="text-cyan-500 font-bold">Gopi Chandu</span></p>
        </motion.div>
      </div>

      {/* ── MOBILE STATS BAR ─────────────────────────────────── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-[#0a1220]/90 backdrop-blur-md border-t border-gray-800/40 px-4 py-3">
        <div className="flex items-center justify-between">
          {[{ value: '1000+', label: 'Routes' }, { value: '50+', label: 'Vehicles' }].map(stat => (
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
