import React, { useState, useEffect } from 'react';
import { Sparkles, Layers, Send } from 'lucide-react';

const PLATFORM_PRESETS = [
  { id: 'facebook_feed', name: 'Facebook Feed', size: '1200 x 1200', ratio: '1:1' },
  { id: 'instagram_story', name: 'Instagram Story', size: '1080 x 1920', ratio: '9:16' },
  { id: 'linkedin_banner', name: 'LinkedIn Banner', size: '1200 x 627', ratio: '1.91:1' },
  { id: 'twitter_post', name: 'Twitter / X Post', size: '1200 x 675', ratio: '16:9' }
];

const TONE_MATRIX = [
  { id: 'professional', name: 'Professional', icon: '💼', desc: 'Credible, analytical, authoritative', colorClass: 'bg-blue-50 border-blue-400 text-blue-800 ring-2 ring-blue-100/50' },
  { id: 'playful', name: 'Playful', icon: '🎉', desc: 'Friendly, humorous, relatable', colorClass: 'bg-amber-50 border-amber-400 text-amber-800 ring-2 ring-amber-100/50' },
  { id: 'bold', name: 'Bold', icon: '⚡', desc: 'Confident, disruptive, high-impact', colorClass: 'bg-purple-50 border-purple-400 text-purple-800 ring-2 ring-purple-100/50' },
  { id: 'urgent', name: 'Urgent', icon: '🚨', desc: 'Limited-time, scarcity, FOMO', colorClass: 'bg-rose-50 border-rose-400 text-rose-800 ring-2 ring-rose-100/50' }
];

const LOADING_STATUSES = [
  'Reading campaign goals...',
  'Generating headlines...',
  'Crafting body copy...',
  'Resizing layout parameters...',
  'Sourcing background graphic...',
  'Assembling ad creative...'
];

export default function AdForm({ onSubmit, isGenerating }) {
  const [brandName, setBrandName] = useState('');
  const [description, setDescription] = useState('');
  const [audience, setAudience] = useState('');
  const [platform, setPlatform] = useState(PLATFORM_PRESETS[0].id);
  const [tone, setTone] = useState(TONE_MATRIX[0].id);
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);

  // Rotate loading text dynamically while generating
  useEffect(() => {
    let interval = null;
    if (isGenerating) {
      setLoadingTextIndex(0);
      interval = setInterval(() => {
        setLoadingTextIndex((prev) => (prev + 1) % LOADING_STATUSES.length);
      }, 2000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isGenerating]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isGenerating) return;
    
    onSubmit({
      brandName,
      description,
      audience,
      platform: PLATFORM_PRESETS.find(p => p.id === platform)?.name || platform,
      tone
    });
  };

  return (
    <form 
      onSubmit={handleSubmit} 
      className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm relative"
    >
      <div>
        <h2 className="text-xl font-bold font-outfit text-slate-900 flex items-center gap-2">
          <Sparkles className="text-indigo-650 h-5 w-5" />
          Creative Parameters
        </h2>
        <p className="text-xs text-slate-500 mt-1 font-sans">
          Input your brand context and AI will compile high-performing social ad variations.
        </p>
      </div>

      <div className="space-y-4">
        {/* Brand Name Input */}
        <div>
          <label htmlFor="brandName" className="block text-xs font-bold tracking-wider text-slate-700 mb-1.5 uppercase">
            Brand Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="brandName"
            type="text"
            required
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            disabled={isGenerating}
            placeholder="e.g. ApexFitness"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 disabled:opacity-50"
          />
        </div>

        {/* Product/Service Description Textarea */}
        <div>
          <label htmlFor="description" className="block text-xs font-bold tracking-wider text-slate-700 mb-1.5 uppercase">
            Product/Service Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="description"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isGenerating}
            placeholder="e.g. Premium smartwatch that tracks fitness, recovery, and sleep. Integrates seamlessly with iOS and Android."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 disabled:opacity-50 resize-none"
          />
        </div>

        {/* Target Audience Input */}
        <div>
          <label htmlFor="audience" className="block text-xs font-bold tracking-wider text-slate-700 mb-1.5 uppercase">
            Target Audience <span className="text-rose-500">*</span>
          </label>
          <input
            id="audience"
            type="text"
            required
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            disabled={isGenerating}
            placeholder="e.g. Young executives, fitness enthusiasts"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 disabled:opacity-50"
          />
        </div>

        {/* Platform Aspect Ratio Preset Selector */}
        <div>
          <label htmlFor="platform" className="block text-xs font-bold tracking-wider text-slate-700 mb-1.5 uppercase">
            Platform Preset <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <select
              id="platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              disabled={isGenerating}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 disabled:opacity-50 appearance-none cursor-pointer"
            >
              {PLATFORM_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name} — {preset.size} ({preset.ratio})
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
              <Layers className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Campaign Tone Matrix */}
        <div>
          <label className="block text-xs font-bold tracking-wider text-slate-700 mb-2 uppercase">
            Campaign Tone <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {TONE_MATRIX.map((item) => {
              const isSelected = tone === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setTone(item.id)}
                  className={`flex flex-col items-left p-3 rounded-xl border text-left transition-all outline-none ${
                    isSelected
                      ? item.colorClass
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  } disabled:opacity-50`}
                >
                  <span className="text-lg mb-1">{item.icon}</span>
                  <span className="text-xs font-bold font-outfit">{item.name}</span>
                  <span className="text-[10px] text-slate-500 mt-0.5 leading-tight">{item.desc}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isGenerating}
        className={`w-full font-outfit font-bold rounded-xl py-3.5 flex items-center justify-center gap-2 transition-all ${
          isGenerating
            ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
            : 'bg-gradient-to-r from-indigo-600 to-purple-650 hover:from-indigo-750 hover:to-purple-750 text-white shadow-sm cursor-pointer hover:shadow'
        }`}
      >
        {isGenerating ? (
          <>
            <svg className="animate-spin h-4 w-5 text-indigo-650" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <div className="flex flex-col items-start leading-tight text-left">
              <span className="text-xs font-bold text-slate-800">Synthesizing...</span>
              <span className="text-[9px] text-slate-500">{LOADING_STATUSES[loadingTextIndex]}</span>
            </div>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>Assemble Ad Creative</span>
          </>
        )}
      </button>
    </form>
  );
}
