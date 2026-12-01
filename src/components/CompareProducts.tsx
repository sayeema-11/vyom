import React, { useState, useEffect } from 'react';
import { Product, ScanHistory } from '../types';
import { getScanHistory, getCurrentUser, PRESEEDED_PRODUCTS } from '../utils/database';
import { ArrowLeftRight, HelpCircle, Scale, ShieldAlert, Heart, RefreshCw } from 'lucide-react';

export default function CompareProducts() {
  const [history, setHistory] = useState<ScanHistory[]>([]);
  const [prodA, setProdA] = useState<Product | null>(null);
  const [prodB, setProdB] = useState<Product | null>(null);

  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      setHistory(getScanHistory(user.id));
    }
  }, []);

  const availableProducts: Product[] = [
    ...Object.values(PRESEEDED_PRODUCTS),
    // Map scanning history into basic Product records as options if they aren't preseeded
  ];

  const handleSelectProduct = (index: 'A' | 'B', productId: string) => {
    const target = availableProducts.find(p => p.id === productId);
    if (target) {
      if (index === 'A') setProdA(target);
      else setProdB(target);
    }
  };

  const getScoreColor = (safe: number, caution: number, concern: number) => {
    if (concern > 1) return 'text-red-400';
    if (caution > 2) return 'text-amber-400';
    return 'text-emerald-400';
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-6 font-sans relative z-10" id="vyom-compare-products">
      {/* HEADER SECTION */}
      <div className="mb-8 text-center md:text-left">
        <h2 className="font-serif italic text-3xl text-white font-normal">
          Side-By-Side Comparison
        </h2>
        <p className="text-sm font-sans text-white/50 mt-1 max-w-2xl">
          Instantly evaluate two products in parallel to spot healthier additives, safer cosmetic emollients, or reduced physiological toxicity.
        </p>
      </div>

      {/* SELECTORS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/5 border border-white/10 p-5 rounded-2xl shadow-xl backdrop-blur-md mb-6">
        {/* SELECTOR A */}
        <div className="space-y-2">
          <label className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1] font-bold block">
            Product A Selection
          </label>
          <select 
            onChange={(e) => handleSelectProduct('A', e.target.value)}
            value={prodA?.id || ''}
            className="w-full bg-white/5 border border-white/10 text-xs text-white py-3 px-4 rounded-xl focus:outline-none focus:border-[#00c9b1] focus:ring-2 focus:ring-[#00c9b1]/20 transition-all font-mono"
          >
            <option value="" className="bg-[#0a0f1a]">-- Choose Product A --</option>
            {availableProducts.map(p => (
              <option key={p.id} value={p.id} className="bg-[#0a0f1a]">({p.type === 'food' ? '🍎 Food' : '💄 Cosmetic'}) {p.brand} - {p.name}</option>
            ))}
          </select>
        </div>

        {/* SELECTOR B */}
        <div className="space-y-2">
          <label className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1] font-bold block">
            Product B Selection
          </label>
          <select 
            onChange={(e) => handleSelectProduct('B', e.target.value)}
            value={prodB?.id || ''}
            className="w-full bg-white/5 border border-white/10 text-xs text-white py-3 px-4 rounded-xl focus:outline-none focus:border-[#00c9b1] focus:ring-2 focus:ring-[#00c9b1]/20 transition-all font-mono"
          >
            <option value="" className="bg-[#0a0f1a]">-- Choose Product B --</option>
            {availableProducts.map(p => (
              <option key={p.id} value={p.id} className="bg-[#0a0f1a]">({p.type === 'food' ? '🍎 Food' : '💄 Cosmetic'}) {p.brand} - {p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* COMPARATIVE LAYOUT GRID */}
      {prodA || prodB ? (
        <div className="grid grid-cols-2 gap-4">
          {/* COLUMN A */}
          <div className="space-y-6">
            {prodA ? (
              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl shadow-xl backdrop-blur-md space-y-6">
                {/* 1. HERO HEADER */}
                <div className="text-center md:text-left space-y-2 pb-4 border-b border-white/5">
                  <span className="text-[9px] font-mono uppercase bg-[#00c9b1]/15 border border-[#00c9b1]/20 px-2.5 py-1 rounded text-[#00c9b1] font-bold">
                    {prodA.type === 'food' ? '🍎 PACKAGED FOOD' : '💄 COSMETIC FORMULA'}
                  </span>
                  <img 
                    src={prodA.imageUrl} 
                    alt={prodA.name} 
                    className="w-full h-32 md:h-40 object-cover rounded-xl mt-2 border border-white/5"
                  />
                  <div>
                    <h3 className="font-sans text-sm font-black text-white mt-1">{prodA.brand}</h3>
                    <h4 className="font-serif italic text-base text-white/60 leading-tight">{prodA.name}</h4>
                  </div>
                </div>

                {/* 2. INGREDIENT DOCK SCORE */}
                <div className="space-y-1 bg-white/5 border border-white/5 p-4 rounded-xl">
                  <span className="text-[9px] font-mono uppercase tracking-widest text-white/40">Hazard Profile Balance</span>
                  <div className="flex gap-4 items-baseline mt-1">
                    <span className="text-emerald-400 font-mono font-bold text-lg">{prodA.overallScore.safe} <span className="text-[10px] text-white/40 font-bold">SAFE</span></span>
                    <span className="text-amber-400 font-mono font-bold text-lg">{prodA.overallScore.caution} <span className="text-[10px] text-white/40 font-bold">CAUT</span></span>
                    <span className="text-rose-400 font-mono font-bold text-lg">{prodA.overallScore.concern} <span className="text-[10px] text-white/40 font-bold">RISK</span></span>
                  </div>
                </div>

                {/* 3. FLAGGED CHEMICALS DETAILS */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1] font-bold block">Flagged Ingredients</span>
                  <div className="space-y-1.5">
                    {prodA.ingredients.filter(i => i.safetyLevel !== 'SAFE').slice(0, 4).map((i, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/5 p-2 rounded-lg">
                        <span className="text-xs font-sans font-bold text-white block capitalize">{i.name}</span>
                        <span className="text-[10px] text-white/45 block leading-normal">{i.reason}</span>
                      </div>
                    ))}
                    {prodA.ingredients.filter(i => i.safetyLevel !== 'SAFE').length === 0 && (
                      <span className="text-xs font-sans text-emerald-400 block py-1 font-medium">✓ No chemical warnings flagged</span>
                    )}
                  </div>
                </div>

                {/* 4. METRICS / RATING PANEL */}
                {prodA.type === 'food' ? (
                  <div className="space-y-3 pt-3 border-t border-white/5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1] block font-bold">Nutrition Facts (per 100g)</span>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                      {prodA.nutritionFacts?.slice(0, 4).map((f, idx) => (
                        <div key={idx} className="bg-white/5 border border-white/5 p-2 rounded flex justify-between">
                          <span className="text-white/50">{f.name}</span>
                          <span className="text-white font-semibold">{f.value}{f.unit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 pt-3 border-t border-white/5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1] block font-bold">Dermal Safety metrics</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono">
                      <div className="bg-white/5 border border-white/5 p-2 rounded flex justify-between">
                        <span className="text-white/50">COMEDO RATE:</span>
                        <span className="text-white font-bold">{prodA.comedogenicScale}/5</span>
                      </div>
                      <div className="bg-white/5 border border-white/5 p-2 rounded flex justify-between">
                        <span className="text-white/50">IRRITATION:</span>
                        <span className="text-white font-bold">{prodA.irritationRisk}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-dashed border-white/10 rounded-2xl h-[300px] flex items-center justify-center p-6 text-center text-white/30 font-mono text-xs uppercase backdrop-blur-sm">
                Awaiting Product A choice
              </div>
            )}
          </div>

          {/* COLUMN B */}
          <div className="space-y-6">
            {prodB ? (
              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl shadow-xl backdrop-blur-md space-y-6">
                {/* 1. HERO HEADER */}
                <div className="text-center md:text-left space-y-2 pb-4 border-b border-white/5">
                  <span className="text-[9px] font-mono uppercase bg-[#00c9b1]/15 border border-[#00c9b1]/20 px-2.5 py-1 rounded text-[#00c9b1] font-bold">
                    {prodB.type === 'food' ? '🍎 PACKAGED FOOD' : '💄 COSMETIC FORMULA'}
                  </span>
                  <img 
                    src={prodB.imageUrl} 
                    alt={prodB.name} 
                    className="w-full h-32 md:h-40 object-cover rounded-xl mt-2 border border-white/5"
                  />
                  <div>
                    <h3 className="font-sans text-sm font-black text-white mt-1">{prodB.brand}</h3>
                    <h4 className="font-serif italic text-base text-white/60 leading-tight">{prodB.name}</h4>
                  </div>
                </div>

                {/* 2. INGREDIENT DOCK SCORE */}
                <div className="space-y-1 bg-white/5 border border-white/5 p-4 rounded-xl">
                  <span className="text-[9px] font-mono uppercase tracking-widest text-white/40">Hazard Profile Balance</span>
                  <div className="flex gap-4 items-baseline mt-1">
                    <span className="text-emerald-400 font-mono font-bold text-lg">{prodB.overallScore.safe} <span className="text-[10px] text-white/40 font-bold">SAFE</span></span>
                    <span className="text-amber-400 font-mono font-bold text-lg">{prodB.overallScore.caution} <span className="text-[10px] text-white/40 font-bold">CAUT</span></span>
                    <span className="text-rose-400 font-mono font-bold text-lg">{prodB.overallScore.concern} <span className="text-[10px] text-white/40 font-bold">RISK</span></span>
                  </div>
                </div>

                {/* 3. FLAGGED CHEMICALS DETAILS */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1] font-bold block">Flagged Ingredients</span>
                  <div className="space-y-1.5">
                    {prodB.ingredients.filter(i => i.safetyLevel !== 'SAFE').slice(0, 4).map((i, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/5 p-2 rounded-lg">
                        <span className="text-xs font-sans font-bold text-white block capitalize">{i.name}</span>
                        <span className="text-[10px] text-white/45 block leading-normal">{i.reason}</span>
                      </div>
                    ))}
                    {prodB.ingredients.filter(i => i.safetyLevel !== 'SAFE').length === 0 && (
                      <span className="text-xs font-sans text-emerald-400 block py-1 font-medium">✓ No chemical warnings flagged</span>
                    )}
                  </div>
                </div>

                {/* 4. METRICS / RATING PANEL */}
                {prodB.type === 'food' ? (
                  <div className="space-y-3 pt-3 border-t border-white/5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1] block font-bold">Nutrition Facts (per 100g)</span>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                      {prodB.nutritionFacts?.slice(0, 4).map((f, idx) => (
                        <div key={idx} className="bg-white/5 border border-white/5 p-2 rounded flex justify-between">
                          <span className="text-white/50">{f.name}</span>
                          <span className="text-white font-semibold">{f.value}{f.unit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 pt-3 border-t border-white/5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1] block font-bold">Dermal Safety metrics</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono">
                      <div className="bg-white/5 border border-white/5 p-2 rounded flex justify-between">
                        <span className="text-white/50">COMEDO RATE:</span>
                        <span className="text-white font-bold">{prodB.comedogenicScale}/5</span>
                      </div>
                      <div className="bg-white/5 border border-white/5 p-2 rounded flex justify-between">
                        <span className="text-white/50">IRRITATION:</span>
                        <span className="text-white font-bold">{prodB.irritationRisk}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-dashed border-white/10 rounded-2xl h-[300px] flex items-center justify-center p-6 text-center text-white/30 font-mono text-xs uppercase backdrop-blur-sm">
                Awaiting Product B choice
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-white/5 border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
          <Scale className="w-14 h-14 text-[#00c9b1]/20 mb-4 animate-bounce" />
          <h3 className="text-sm font-mono text-white uppercase font-black tracking-widest">Awaiting Parallel Selection</h3>
          <p className="text-xs text-white/40 max-w-sm mt-1 mb-5">Pick any two products inside the drop-downs above to begin structural safety analysis comparisons instantly.</p>
        </div>
      )}
    </div>
  );
}
