import React, { useState } from 'react';
import { ChevronDown, ChevronUp, AlertCircle, CheckCircle, Info, ShieldAlert, Award } from 'lucide-react';
import { IngredientAnalysis } from '../types';

interface IngredientListProps {
  ingredients: IngredientAnalysis[];
}

export default function IngredientList({ ingredients }: IngredientListProps) {
  const [expandedIndices, setExpandedIndices] = useState<Record<number, boolean>>({});
  const [showAll, setShowAll] = useState(false);

  const toggleExpand = (index: number) => {
    setExpandedIndices(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const getSafetyColorClass = (level: string) => {
    switch (level) {
      case 'SAFE':
        return {
          bg: 'bg-emerald-950/30 text-emerald-400 border-emerald-950/60',
          dot: 'bg-emerald-400',
          indicator: 'border-emerald-500'
        };
      case 'CAUTION':
        return {
          bg: 'bg-amber-950/20 text-amber-400 border-amber-950/50',
          dot: 'bg-amber-400',
          indicator: 'border-amber-500'
        };
      case 'CONCERN':
        return {
          bg: 'bg-orange-950/30 text-orange-400 border-orange-900/40',
          dot: 'bg-orange-400',
          indicator: 'border-orange-500'
        };
      case 'HIGH RISK':
      default:
        return {
          bg: 'bg-red-950/45 text-red-400 border-red-950/60',
          dot: 'bg-red-500',
          indicator: 'border-red-500'
        };
    }
  };

  const initialCount = 4;
  const visibleIngredients = showAll ? ingredients : ingredients.slice(0, initialCount);

  return (
    <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl backdrop-blur-md" id="ingredient-list">
      {/* HEADER SECTION */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-[#00c9b1] font-extrabold flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#00c9b1]/80" />
            Decoded Ingredients
          </h3>
          <p className="text-[11px] font-sans text-white/40">
            Analyzing {ingredients.length} active substances found on the packaging label.
          </p>
        </div>
        <span className="font-mono text-xs text-white/60 bg-white/10 px-3 py-1 rounded-full border border-white/5">
          {ingredients.length} items
        </span>
      </div>

      {/* CARD STREAM */}
      <div className="space-y-3 border-l-2 border-[#00c9b1] pl-4 ml-1">
        {visibleIngredients.map((ing, idx) => {
          const colors = getSafetyColorClass(ing.safetyLevel);
          const isExpanded = !!expandedIndices[idx];

          return (
            <div 
              key={idx}
              className="bg-white/5 border border-white/10 rounded-xl transition-all duration-300 hover:border-[#00c9b1]/30 overflow-hidden backdrop-blur-md"
            >
              {/* PRIMARY HEADER BAR */}
              <div 
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 gap-2 cursor-pointer select-none"
                onClick={() => toggleExpand(idx)}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${colors.dot}`} />
                  <div>
                    <h4 className="text-sm font-sans font-semibold text-white capitalize">
                      {ing.name}
                    </h4>
                    <span className="text-[10px] font-mono tracking-wider uppercase text-[#00c9b1]/80">
                      {ing.category}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3.5">
                  <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded border font-semibold ${colors.bg}`}>
                    {ing.safetyLevel}
                  </span>
                  
                  {ing.comedogenicRating !== undefined && ing.comedogenicRating >= 3 && (
                    <span className="text-[9px] font-mono bg-red-950/15 border border-red-900/30 text-rose-400 px-2 py-0.5 rounded">
                      Comedo {ing.comedogenicRating}/5
                    </span>
                  )}
                  {ing.isEndocrineDisruptor && (
                    <span className="text-[9px] font-mono bg-amber-950/10 border border-amber-900/30 text-amber-500 px-2 py-0.5 rounded">
                      Endocrine Warn
                    </span>
                  )}

                  <button className="text-white/45 hover:text-white p-0.5">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* INLINE SUB-HIGHLIGHTS PANEL */}
              <div className="px-5 pb-3 border-t border-white/5 pt-1.5">
                <p className="text-xs font-sans italic text-white/50 flex items-center gap-1.5">
                  <span className="text-[#00c9b1] font-semibold">→</span> {ing.reason}
                </p>
              </div>

              {/* EXPANDED SCIENTIFIC DATA */}
              {isExpanded && (
                <div className="bg-[#080d19]/40 border-t border-white/5 p-4 space-y-3.5">
                  <div>
                    <h5 className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1] mb-1">
                      Technical Impact Summary
                    </h5>
                    <p className="text-xs font-sans text-white/70 leading-relaxed">
                      {ing.explanation}
                    </p>
                  </div>

                  {ing.bannedIn && ing.bannedIn.length > 0 && (
                    <div className="bg-red-950/15 border border-red-950/40 p-2.5 rounded-lg flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <div className="text-[10px]">
                        <span className="font-mono text-red-400 font-bold uppercase tracking-wider block">🚫 GLOBAL HAZARD WARNING</span>
                        <span className="text-white/60">Manufacture is classified prohibited as a consumer component within: </span>
                        <span className="font-mono font-bold text-red-300">{ing.bannedIn.join(', ')}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3">
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-mono text-white/40 mr-1.5">CITATIONS:</span>
                      {ing.sources.map((src, sIdx) => (
                        <span 
                          key={sIdx} 
                          className="text-[9px] font-mono font-semibold bg-white/5 text-[#00c9b1] px-1.5 py-0.5 rounded border border-white/10"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                    
                    <a 
                      href={`https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(ing.name)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-mono text-[#00c9b1] hover:underline flex items-center gap-1 self-end"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Info className="w-3 h-3" /> Literature search
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* SHOW ALL / SHOW LESS TOGGLE BUTTON */}
      {ingredients.length > initialCount && (
        <div className="mt-5 flex justify-center border-t border-white/5 pt-4">
          <button
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-1.5 px-4.5 py-2.5 bg-white/5 hover:bg-white/15 border border-white/10 hover:border-[#00c9b1]/40 text-xs font-mono uppercase tracking-widest text-[#00c9b1] rounded-xl transition-all cursor-pointer"
          >
            {showAll ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Show Less
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> Show All {ingredients.length} Ingredients
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
