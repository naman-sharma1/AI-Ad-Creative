import React from 'react';
import { History, Trash2, Layers, Calendar } from 'lucide-react';

export default function HistoryLog({ history, activeId, onSelect, onDelete }) {
  if (!history || history.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm">
        <div className="flex items-center gap-2 mb-1 justify-center">
          <History className="h-4.5 w-4.5 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-700 font-outfit">Generation History Log</h3>
        </div>
        <p className="text-xs text-slate-500 font-sans">Your generated creatives will reside here for instant recall.</p>
      </div>
    );
  }

  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="h-4.5 w-4.5 text-indigo-600" />
          <h2 className="text-base font-bold font-outfit text-slate-900">Generation History</h2>
        </div>
        <span className="text-[10px] bg-slate-100 text-slate-755 px-2 py-0.5 border border-slate-200 rounded-full font-semibold font-outfit">
          {history.length} Saved
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {history.map((ad) => {
          const isActive = ad.id === activeId;
          return (
            <div
              key={ad.id}
              onClick={() => onSelect(ad)}
              className={`interactive-card group relative bg-white border rounded-xl overflow-hidden cursor-pointer p-3 flex gap-3.5 items-center select-none ${
                isActive 
                  ? 'border-indigo-500 bg-indigo-50/20 shadow-sm' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Mini Image Preview */}
              <div className="h-12 w-12 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 border border-slate-200 relative">
                <img 
                  src={ad.imageUrl} 
                  alt="ad thumbnail" 
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 pointer-events-none" 
                />
              </div>

              {/* Ad Card Details */}
              <div className="flex-1 min-w-0 pr-6">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium">
                  <span className="truncate max-w-[80px] font-bold text-indigo-600 uppercase font-outfit">
                    {ad.brandName}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-0.5 truncate text-[9px] text-slate-500 bg-slate-50 px-1 py-0.2 rounded border border-slate-200">
                    <Layers className="h-2.5 w-2.5" />
                    {ad.platform.replace('Preset', '').split(' ')[0]}
                  </span>
                </div>
                
                <h4 className="text-xs font-bold text-slate-900 mt-1 truncate group-hover:text-indigo-600 transition-colors font-outfit">
                  {ad.headline}
                </h4>

                <div className="flex items-center gap-1 text-[9px] text-slate-400 mt-1">
                  <Calendar className="h-2.5 w-2.5" />
                  <span>{formatDate(ad.createdAt)}</span>
                </div>
              </div>

              {/* Trash/Delete Action */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(ad.id);
                }}
                className="absolute right-2 opacity-0 group-hover:opacity-100 p-1.5 rounded bg-slate-55 border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all cursor-pointer"
                title="Remove ad creative"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
