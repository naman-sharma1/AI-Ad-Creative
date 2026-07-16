import React, { useRef, useState } from 'react';
import { Download, Code, Check, Sparkles, Image as ImageIcon } from 'lucide-react';
import { toPng } from 'html-to-image';

export default function PreviewCanvas({ adData }) {
  const canvasRef = useRef(null);
  const [isExporting, setIsExporting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Resolves aspect ratios and heights
  const getAspectStyle = (platform) => {
    if (!platform) return 'aspect-square max-h-[440px]';
    const p = platform.toLowerCase();
    
    if (p.includes('story') || p.includes('9:16')) {
      return 'aspect-[9/16] max-h-[500px] w-auto';
    }
    if (p.includes('banner') || p.includes('1.91')) {
      return 'aspect-[1.91/1] w-full max-h-[350px]';
    }
    if (p.includes('post') || p.includes('16:9') || p.includes('twitter')) {
      return 'aspect-[16/9] w-full max-h-[380px]';
    }
    return 'aspect-square max-h-[440px] w-auto';
  };

  const handleDownload = async () => {
    if (!canvasRef.current || !adData) return;
    setIsExporting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 250));

      const dataUrl = await toPng(canvasRef.current, {
        cacheBust: true,
        quality: 0.95,
        pixelRatio: 2,
        style: {
          transform: 'scale(1)',
          borderRadius: '0px'
        }
      });

      const trigger = document.createElement('a');
      const filename = `${adData.brandName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_ad_${adData.id}.png`;
      trigger.download = filename;
      trigger.href = dataUrl;
      trigger.click();
    } catch (err) {
      console.error('[EXPORT] Image snapshot failed:', err);
      alert('Could not compile canvas to image.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyCode = () => {
    if (!adData) return;
    
    const isStory = adData.platform.toLowerCase().includes('story');
    const isBanner = adData.platform.toLowerCase().includes('banner');
    const isPost = adData.platform.toLowerCase().includes('post') || adData.platform.toLowerCase().includes('twitter');
    
    const aspectValue = isStory ? '9/16' : isBanner ? '1.91/1' : isPost ? '16/9' : '1/1';
    const widthConstraint = isStory ? '360px' : '600px';

    const snippet = `
<!-- AI Generated Ad Creative Overlay -->
<div style="position: relative; width: 100%; max-width: ${widthConstraint}; aspect-ratio: ${aspectValue}; overflow: hidden; border-radius: 12px; font-family: 'Inter', system-ui, sans-serif; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);">
  <img src="${adData.imageUrl}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover;" alt="Ad Background" />
  <div style="position: absolute; inset: 0; background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.4) 60%, rgba(0, 0, 0, 0.1) 100%); display: flex; flex-direction: column; justify-content: flex-end; padding: 20px; box-sizing: border-box;">
    <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6366f1; letter-spacing: 0.05em; margin-bottom: 6px;">
      ${adData.brandName}
    </div>
    <h2 style="font-size: 20px; font-weight: 700; color: #ffffff; margin: 0 0 8px 0; line-height: 1.25;">
      ${adData.headline}
    </h2>
    <p style="font-size: 13px; color: #d1d5db; margin: 0 0 16px 0; line-height: 1.4;">
      ${adData.bodyText}
    </p>
    <a href="#" style="display: inline-block; align-self: flex-start; background: #4f46e5; color: #ffffff; font-weight: 600; text-decoration: none; padding: 9px 18px; border-radius: 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; box-shadow: 0 2px 8px rgba(79, 70, 229, 0.25);">
      ${adData.ctaText}
    </a>
  </div>
</div>
`.trim();

    navigator.clipboard.writeText(snippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col h-full shadow-sm min-h-[440px]">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
        <div>
          <h2 className="text-lg font-bold font-outfit text-slate-900 flex items-center gap-2">
            <ImageIcon className="text-indigo-650 h-5 w-5" />
            Live Preview Canvas
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-sans">
            Compiled preview simulating live social platform placement.
          </p>
        </div>
        
        {adData && (
          <div className="flex items-center gap-2">
            {/* Copy HTML Code Button */}
            <button
              onClick={handleCopyCode}
              className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
              title="Copy clean responsive HTML snippet"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-600">Copied!</span>
                </>
              ) : (
                <>
                  <Code className="h-3.5 w-3.5" />
                  <span>Copy HTML</span>
                </>
              )}
            </button>
            
            {/* Download Image Button */}
            <button
              onClick={handleDownload}
              disabled={isExporting}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-750 text-xs font-bold text-white flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              {isExporting ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PNG</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 flex items-center justify-center bg-slate-50 rounded-xl p-4 border border-slate-200 overflow-hidden min-h-[350px]">
        {adData ? (
          /* Simulated Canvas Wrapper */
          <div 
            ref={canvasRef}
            className={`relative rounded-xl overflow-hidden shadow-md flex-shrink-0 w-full mx-auto select-none border border-slate-200 ${getAspectStyle(adData.platform)}`}
          >
            {/* Background Graphic */}
            <img 
              src={adData.imageUrl} 
              alt="Ad background template" 
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500 pointer-events-none"
              crossOrigin="anonymous"
            />

            {/* Readability gradient tint */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15 flex flex-col justify-end p-6 select-text pointer-events-auto">
              
              {/* Brand Label */}
              <div className="text-[10px] md:text-xs font-bold tracking-wider text-indigo-400 uppercase font-outfit mb-1 md:mb-1.5">
                {adData.brandName}
              </div>

              {/* Headline */}
              <h3 className="font-outfit font-bold text-white text-lg md:text-xl lg:text-2xl leading-tight mb-2 md:mb-3">
                {adData.headline}
              </h3>

              {/* Body Text */}
              <p className="text-slate-300 font-sans font-normal leading-relaxed mb-4 md:mb-5 text-xs md:text-sm">
                {adData.bodyText}
              </p>

              {/* Action Button */}
              <div className="w-full flex">
                <button 
                  type="button"
                  className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider font-outfit shadow-sm pointer-events-none"
                >
                  {adData.ctaText}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Empty Canvas Placeholder */
          <div className="text-center p-8 max-w-sm flex flex-col items-center">
            <div className="h-14 w-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-4 animate-soft-pulse">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-600 font-outfit">Canvas Awaiting Creation</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Fill out the Creative Parameters form on the left and click "Assemble Ad Creative" to load the generated visuals.
            </p>
          </div>
        )}
      </div>
      
      {adData && (
        <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500 bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
          <span>Mode: <strong className="text-slate-700 font-semibold uppercase">{adData.generationMode}</strong></span>
          <span>Size: <strong className="text-slate-700 font-semibold">{adData.platform}</strong></span>
        </div>
      )}
    </div>
  );
}
