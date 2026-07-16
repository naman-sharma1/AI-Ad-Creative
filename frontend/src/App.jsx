import React, { useState, useEffect } from 'react';
import AdForm from './components/AdForm';
import PreviewCanvas from './components/PreviewCanvas';
import HistoryLog from './components/HistoryLog';
import { generateAdCreative } from './utils/api';
import { 
  Sparkles, Activity, Wifi, WifiOff, AlertCircle, 
  ArrowRight, ChevronRight, Monitor, Cpu, Layers, 
  Play
} from 'lucide-react';
import axios from 'axios';

export default function App() {
  const [viewMode, setViewMode] = useState('landing'); // 'landing' or 'studio'
  const [activeAd, setActiveAd] = useState(null);
  const [history, setHistory] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [backendStatus, setBackendStatus] = useState({ connected: false, mode: 'offline' });

  // Load history log cache on initialization
  useEffect(() => {
    const cachedHistory = localStorage.getItem('ad_generator_history');
    if (cachedHistory) {
      try {
        const parsed = JSON.parse(cachedHistory);
        setHistory(parsed);
        if (parsed.length > 0) {
          setActiveAd(parsed[0]);
        }
      } catch (err) {
        console.error('[CACHE] History parsing error:', err);
      }
    }
  }, []);

  // Poll backend health status on dashboard load
  useEffect(() => {
    const checkServerHealth = async () => {
      try {
        const res = await axios.get('http://localhost:5000/health');
        if (res.data?.status === 'healthy') {
          setBackendStatus({
            connected: true,
            mode: res.data.mode
          });
        }
      } catch (err) {
        console.warn('[SERVER] Could not connect to backend server:', err.message);
        setBackendStatus({
          connected: false,
          mode: 'offline'
        });
      }
    };
    checkServerHealth();
  }, []);

  const handleGenerateAd = async (formData) => {
    setIsGenerating(true);
    setErrorMessage(null);
    try {
      const newAd = await generateAdCreative(formData);
      
      const updatedHistory = [newAd, ...history];
      setHistory(updatedHistory);
      setActiveAd(newAd);
      
      localStorage.setItem('ad_generator_history', JSON.stringify(updatedHistory));
      
      if (!backendStatus.connected) {
        setBackendStatus({ 
          connected: true, 
          mode: newAd.generationMode === 'gemini-api' ? 'production' : 'simulated' 
        });
      }
    } catch (err) {
      console.error('[GENERATOR] Ad assembly crashed:', err);
      setErrorMessage(err.message || 'Server connection timed out. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectAd = (ad) => {
    setActiveAd(ad);
    setErrorMessage(null);
  };

  const handleDeleteAd = (id) => {
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    
    if (activeAd && activeAd.id === id) {
      setActiveAd(updatedHistory.length > 0 ? updatedHistory[0] : null);
    }
    
    localStorage.setItem('ad_generator_history', JSON.stringify(updatedHistory));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between relative overflow-hidden font-sans dot-pattern">
      
      {/* Background soft color glow circles */}
      <div className="absolute top-[-10%] left-[10%] w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-5%] w-[450px] h-[450px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Navigation Header */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-40 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo and Brand Title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setViewMode('landing')}>
            <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-md">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold font-outfit tracking-wide text-slate-900">
                AdForge AI
              </h1>
              <p className="text-[9px] text-indigo-650 font-bold tracking-wider uppercase font-outfit">
                AI Creative Platform
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-6">
            <button 
              onClick={() => setViewMode('landing')}
              className={`text-xs font-bold uppercase tracking-wider transition-colors outline-none cursor-pointer ${
                viewMode === 'landing' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600 pb-1' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Overview
            </button>
            <button 
              onClick={() => setViewMode('studio')}
              className={`text-xs font-bold uppercase tracking-wider transition-colors outline-none cursor-pointer ${
                viewMode === 'studio' 
                  ? 'text-indigo-600 border-b-2 border-indigo-600 pb-1' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Ad Studio Console
            </button>
          </nav>

          {/* Connection Status Panel */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 shadow-sm text-[10px]">
              <Activity className="h-3 w-3 text-slate-500" />
              <span className="text-slate-500 font-medium">Server Status:</span>
              {backendStatus.connected ? (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-emerald-600 font-bold uppercase tracking-wider">
                    {backendStatus.mode === 'production' ? 'Connected' : 'Simulated'}
                  </span>
                </>
              ) : (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                  <span className="text-rose-600 font-bold uppercase tracking-wider">Offline</span>
                </>
              )}
            </div>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <div className="relative z-10 flex-1 w-full">
        
        {/* VIEW 1: LANDING PAGE */}
        {viewMode === 'landing' && (
          <div className="w-full">
            
            {/* HERO SECTION */}
            <section className="relative py-16 md:py-20 border-b border-slate-200/60 bg-white/70">
              <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                
                {/* Hero Content */}
                <div className="lg:col-span-6 space-y-6 text-left">
                  
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 text-xs font-bold text-indigo-700 shadow-sm">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>AI-Powered Copywriting & Visuals</span>
                  </div>
                  
                  <h2 className="text-4xl md:text-5xl lg:text-6xl font-black font-outfit text-slate-900 leading-tight">
                    Generate Highly Effective <br />
                    <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                      Ad Creatives
                    </span> <br />
                    In Seconds.
                  </h2>
                  
                  <p className="text-slate-555 text-sm md:text-base leading-relaxed max-w-xl">
                    Harness advanced AI text models and dynamic visual matching. Instantly compose, test, and export customized social ad assets built to scale.
                  </p>

                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-slate-500 pt-1">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-cyan-500 shadow-sm shadow-cyan-500/40" /> Real-time Layouts
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/40" /> Integrated copywriting
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-purple-500 shadow-sm shadow-purple-500/40" /> PNG & HTML Exports
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                    <button
                      onClick={() => setViewMode('studio')}
                      className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-750 text-white font-bold font-outfit text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:shadow-lg hover:-translate-y-0.5"
                    >
                      <span>Launch Ad Studio</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    
                    <a
                      href="#features"
                      className="px-8 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold font-outfit text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm hover:shadow"
                    >
                      <span>Explore Features</span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </a>
                  </div>
                </div>
                
                {/* Hero Visual Mockup */}
                <div className="lg:col-span-6">
                  <div className="relative mx-auto max-w-md lg:max-w-none border border-slate-200 rounded-2xl overflow-hidden bg-white p-2.5 shadow-xl">
                    
                    <img 
                      src="/hero-3d.png" 
                      alt="AdForge Mockup UI" 
                      className="w-full h-auto rounded-xl object-cover border border-slate-100" 
                    />
                    
                    {/* Floating HUD status labels to add visual touch */}
                    <div className="absolute top-6 left-6 z-20 px-3 py-1.5 rounded-lg bg-indigo-600 text-white border border-indigo-400/20 shadow-md text-[10px] font-bold font-outfit flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                      <span>STUDIO PLATFORM LIVE</span>
                    </div>
                  </div>
                </div>
                
              </div>
            </section>

            {/* KEY FEATURES SECTION */}
            <section id="features" className="py-16 md:py-20 border-b border-slate-200/60 max-w-7xl mx-auto px-6">
              
              <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
                <span className="text-xs font-bold text-indigo-650 uppercase tracking-wider">
                  Platform Capabilities
                </span>
                <h3 className="text-3xl font-bold font-outfit text-slate-900">
                  Designed for Marketing Efficiency
                </h3>
                <p className="text-slate-500 text-xs md:text-sm">
                  Everything you need to create, adjust, and prepare ad variations for deployment.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                {/* Feature 1 */}
                <div className="interactive-card bg-white border border-slate-200 border-t-4 border-t-cyan-500 p-6 rounded-2xl space-y-4 text-left shadow-sm">
                  <div className="h-11 w-11 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600">
                    <Monitor className="h-5.5 w-5.5" />
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 font-outfit">Multi-Platform Scaling</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    Auto-simulate aspect ratios for Facebook Feed (1:1), Instagram Story (9:16), LinkedIn Banner (1.91:1), and Twitter Posts (16:9) instantly inside a clean visual canvas.
                  </p>
                </div>

                {/* Feature 2 */}
                <div className="interactive-card bg-white border border-slate-200 border-t-4 border-t-indigo-500 p-6 rounded-2xl space-y-4 text-left shadow-sm">
                  <div className="h-11 w-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                    <Cpu className="h-5.5 w-5.5" />
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 font-outfit">AI Copywriter Engine</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    Generates highly compelling titles, descriptions, and CTA strings mapped to target parameters and selected tone requirements.
                  </p>
                </div>

                {/* Feature 3 */}
                <div className="interactive-card bg-white border border-slate-200 border-t-4 border-t-purple-500 p-6 rounded-2xl space-y-4 text-left shadow-sm">
                  <div className="h-11 w-11 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                    <Layers className="h-5.5 w-5.5" />
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 font-outfit">Flexible Exports</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    Instantly save your finalized graphic layouts to PNG files, or grab clean, responsive HTML/CSS snippets for immediate implementation.
                  </p>
                </div>

              </div>

            </section>

            {/* HOW IT WORKS SECTION */}
            <section className="py-16 border-b border-slate-200/60 max-w-7xl mx-auto px-6">
              
              <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
                <span className="text-xs font-bold text-indigo-650 uppercase tracking-wider">How It Works</span>
                <h3 className="text-3xl font-bold font-outfit text-slate-900">Ad Creation Pipeline</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-full bg-cyan-50 border border-cyan-100 flex items-center justify-center font-extrabold text-cyan-600 font-outfit">01</div>
                  <h4 className="text-sm font-extrabold text-slate-900 font-outfit">Enter Brand Details</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">Provide your product description, brand name, and target customer profiles.</p>
                </div>
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center font-extrabold text-indigo-600 font-outfit">02</div>
                  <h4 className="text-sm font-extrabold text-slate-900 font-outfit">Set Format & Tone</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">Select platforms and set tones like Bold, Professional, Playful, or Urgent.</p>
                </div>
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-full bg-purple-50 border border-purple-100 flex items-center justify-center font-extrabold text-purple-600 font-outfit">03</div>
                  <h4 className="text-sm font-extrabold text-slate-900 font-outfit">Synthesize Copy</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">AI automatically prepares targeted copy options and maps high-resolution images.</p>
                </div>
                <div className="space-y-3">
                  <div className="h-10 w-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center font-extrabold text-emerald-600 font-outfit">04</div>
                  <h4 className="text-sm font-extrabold text-slate-900 font-outfit">Download Asset</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">Preview dynamically, review generation histories, and export files.</p>
                </div>
              </div>

            </section>

            {/* CALL TO ACTION SECTION */}
            <section className="py-16 max-w-4xl mx-auto px-6 text-center">
              <div className="bg-gradient-to-r from-indigo-50 via-slate-50 to-purple-50 border border-slate-200 rounded-3xl p-8 md:p-12 space-y-6 shadow-sm">
                <h3 className="text-2xl md:text-4xl font-extrabold font-outfit text-slate-900 leading-tight">
                  Ready to Build Your Next Campaign?
                </h3>
                <p className="text-slate-550 text-xs md:text-sm max-w-lg mx-auto font-sans leading-relaxed">
                  Launch the interactive console to generate, resize, and preview marketing variations.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setViewMode('studio');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-550 text-white font-bold font-outfit text-sm inline-flex items-center gap-2 transition-all cursor-pointer shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  >
                    <span>Launch Ad Studio Console</span>
                    <Play className="h-4 w-4 fill-current text-white" />
                  </button>
                </div>
              </div>
            </section>

          </div>
        )}

        {/* VIEW 2: ACTIVE STUDIO CONSOLE */}
        {viewMode === 'studio' && (
          <main className="max-w-7xl mx-auto px-6 py-8 space-y-8 relative z-10 animate-fade-in">
            
            {/* Error Alert */}
            {errorMessage && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3 items-start animate-soft-pulse shadow-sm">
                <AlertCircle className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-rose-800">Assembly Pipeline Failed</h4>
                  <p className="text-xs text-rose-700 mt-1 font-sans">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Back Navigation Bar */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
              <div>
                <span className="text-[10px] text-indigo-650 font-bold uppercase tracking-wider font-outfit">Ad Studio</span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5 font-outfit">Creative Production Console</h3>
              </div>
              <button 
                onClick={() => setViewMode('landing')}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer shadow-sm hover:shadow"
              >
                ← Back to Overview
              </button>
            </div>

            {/* Dashboard Split Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Form Parameters Block */}
              <div className="lg:col-span-5 h-full">
                <AdForm onSubmit={handleGenerateAd} isGenerating={isGenerating} />
              </div>

              {/* Preview Canvas block */}
              <div className="lg:col-span-7 h-full">
                <PreviewCanvas adData={activeAd} />
              </div>

            </div>

            {/* History Log Section */}
            <div className="border-t border-slate-200/80 pt-8 mt-4">
              <HistoryLog 
                history={history} 
                activeId={activeAd ? activeAd.id : null} 
                onSelect={handleSelectAd}
                onDelete={handleDeleteAd}
              />
            </div>

          </main>
        )}

      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 px-6 text-center text-xs text-slate-500 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <p>© 2026 AdForge AI. Build stunning high-converting marketing designs.</p>
          <div className="flex gap-4 text-slate-550">
            <a href="#" className="hover:text-indigo-650 transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="#" className="hover:text-indigo-650 transition-colors">Terms of Service</a>
            <span>•</span>
            <a href="http://localhost:5000/health" target="_blank" rel="noreferrer" className="hover:text-indigo-650 transition-colors">API Docs</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
