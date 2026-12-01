import React, { useState } from 'react';
import { 
  Smile, 
  Sparkles, 
  Droplet, 
  Flame, 
  HeartHandshake, 
  ChevronUp, 
  ChevronDown, 
  AlertCircle,
  Activity,
  ShieldCheck,
  ShieldAlert,
  Leaf
} from 'lucide-react';
import { Product, SkinType, SafetyLevel } from '../types';
import { SKIN_MODIFIERS, COMEDOGENIC_RATING } from '../utils/scoreEngine';

interface SkinProfileSafetyProps {
  product: Product;
}

interface SkinRow {
  id: SkinType | 'acne' | 'pregnancy';
  label: string;
  sublabel: string;
}

export default function SkinProfileSafety({ product }: SkinProfileSafetyProps) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const skinRows: SkinRow[] = [
    { id: 'normal', label: 'Normal Skin', sublabel: 'Balanced moisture & lipids' },
    { id: 'oily', label: 'Oily Skin', sublabel: 'Overactive sebum glands' },
    { id: 'dry', label: 'Dry Skin', sublabel: 'Tight, flaky moisture barrier' },
    { id: 'sensitive', label: 'Sensitive Skin', sublabel: 'Highly reactive acid mantle' },
    { id: 'combination', label: 'Combination Skin', sublabel: 'Varying zones (T-zone oily)' },
    { id: 'acne', label: 'Acne-Prone Skin', sublabel: 'Pore blockages & inflammation risks' },
    { id: 'pregnancy', label: 'Pregnancy', sublabel: 'Gestational skin safety checks' }
  ];

  const getSafetyBadgeStyle = (level: SafetyLevel) => {
    switch (level) {
      case 'HIGH RISK':
        return {
          bg: 'bg-red-950/20 text-red-400 border-red-950/50',
          dot: 'bg-red-500 shadow-md shadow-red-500/20',
          text: 'HIGH RISK'
        };
      case 'CONCERN':
        return {
          bg: 'bg-orange-950/20 text-orange-400 border-orange-950/45',
          dot: 'bg-orange-500 shadow-md shadow-orange-500/10',
          text: 'CONCERN'
        };
      case 'CAUTION':
        return {
          bg: 'bg-amber-950/15 text-amber-400 border-amber-950/45',
          dot: 'bg-amber-400 shadow-md shadow-amber-400/10',
          text: 'CAUTION'
        };
      case 'SAFE':
      default:
        return {
          bg: 'bg-emerald-950/20 text-emerald-400 border-[#10b981]/25',
          dot: 'bg-emerald-400 shadow-md shadow-emerald-400/20',
          text: 'SAFE'
        };
    }
  };

  const getSkinAnalysis = (rowId: string) => {
    const flagged: { name: string; safety: SafetyLevel; reason: string }[] = [];
    let computedLevel: SafetyLevel = 'SAFE';

    if (rowId === 'acne') {
      product.ingredients.forEach(ing => {
        const normName = ing.name.toLowerCase();
        // Check comedogenic dictionary
        const matchKey = Object.keys(COMEDOGENIC_RATING).find(key => normName.includes(key));
        if (matchKey) {
          const rating = COMEDOGENIC_RATING[matchKey];
          if (rating >= 3) {
            flagged.push({
              name: ing.name,
              safety: 'HIGH RISK',
              reason: `Highly comedogenic! Clogs facial pores with a rating scale of ${rating}/5.`
            });
          } else if (rating >= 1) {
            flagged.push({
              name: ing.name,
              safety: 'CAUTION',
              reason: `Mildly comedogenic. Pore blockage score of ${rating}/5.`
            });
          }
        }
      });
    } else if (rowId === 'pregnancy') {
      product.ingredients.forEach(ing => {
        const normName = ing.name.toLowerCase();
        if (normName.includes('retinol') || normName.includes('hydroquinone') || normName.includes('oxybenzone')) {
          flagged.push({
            name: ing.name,
            safety: 'HIGH RISK',
            reason: 'Embryogenesis risks reported. Contraindicated during gestation.'
          });
        } else if (normName.includes('salicylic') || ing.safetyLevel === 'CONCERN') {
          flagged.push({
            name: ing.name,
            safety: 'CAUTION',
            reason: 'Absorbed systemically at higher doses, advisable to restrict.'
          });
        }
      });
    } else {
      // Standard skin type matches
      const rules = SKIN_MODIFIERS[rowId as SkinType] || {};
      product.ingredients.forEach(ing => {
        const normName = ing.name.toLowerCase();
        const matchKey = Object.keys(rules).find(key => normName.includes(key));
        if (matchKey) {
          const item = rules[matchKey];
          flagged.push({
            name: ing.name,
            safety: item.level,
            reason: item.reason
          });
        }
      });
    }

    // Rate maximum level
    if (flagged.some(i => i.safety === 'HIGH RISK')) computedLevel = 'HIGH RISK';
    else if (flagged.some(i => i.safety === 'CONCERN')) computedLevel = 'CONCERN';
    else if (flagged.some(i => i.safety === 'CAUTION')) computedLevel = 'CAUTION';

    return {
      level: computedLevel,
      flagged
    };
  };

  const getComedoColor = (scale: number) => {
    if (scale >= 4) return 'text-red-400 bg-red-950/20 border-red-950/50';
    if (scale >= 2) return 'text-amber-400 bg-amber-950/15 border-amber-950/45';
    return 'text-emerald-400 bg-emerald-950/20 border-emerald-950/40';
  };

  return (
    <div className="w-full space-y-6" id="skin-safety-container">
      {/* 1. METRICS GRID BAR */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {/* COMEDO CARD */}
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex flex-col justify-between backdrop-blur-md">
          <span className="text-[10px] font-mono uppercase tracking-widest text-white/40">COMEDOGENIC SCALE</span>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className={`text-xl font-mono font-bold px-2 py-0.5 rounded border ${getComedoColor(product.comedogenicScale ?? 1)}`}>
              {product.comedogenicScale ?? 1}/5
            </span>
          </div>
          <span className="text-[9px] text-white/40 mt-2">Maximum pore clogging rating.</span>
        </div>

        {/* IRRITATION CARD */}
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex flex-col justify-between backdrop-blur-md">
          <span className="text-[10px] font-mono uppercase tracking-widest text-white/40">IRRITATION RISK</span>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className={`text-base font-mono uppercase font-bold tracking-wider px-2.5 py-1 leading-tight rounded border ${
              product.irritationRisk === 'High' ? 'text-red-400 bg-red-950/20 border-red-950/50' : 'text-emerald-400 bg-emerald-950/20 border-emerald-950/40'
            }`}>
              {product.irritationRisk || 'Low'}
            </span>
          </div>
          <span className="text-[9px] text-white/40 mt-2">Overall inflammatory hazard level.</span>
        </div>

        {/* ENDOCRINE CARD */}
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex flex-col justify-between col-span-2 md:col-span-1 backdrop-blur-md">
          <span className="text-[10px] font-mono uppercase tracking-widest text-white/40">ENDOCRINE HAZARD</span>
          <div className="flex items-baseline gap-1 mt-1.5">
            {product.endocrineDisruptorsDetected ? (
              <span className="text-red-400 bg-red-950/25 border border-red-950/50 text-[10px] hover:scale-102 transition-transform duration-200 mt-1.5 font-mono px-3 py-1 font-bold rounded-lg uppercase tracking-wider block">
                ⚠️ DETECTED
              </span>
            ) : (
              <span className="text-emerald-400 bg-emerald-950/30 border border-emerald-950/40 text-[10px] mt-1.5 font-mono px-3 py-1 font-bold rounded-lg uppercase tracking-wider block">
                ✓ ALL CLEAN
              </span>
            )}
          </div>
          <span className="text-[9px] text-white/40 mt-2">Hormonal mimicking traces audit.</span>
        </div>
      </div>

      {/* 2. CRUELTY FREE & PREGNANCY BADGES STRIP */}
      <div className="flex flex-wrap gap-2.5 bg-white/5 border border-white/10 p-3 rounded-xl items-center justify-between backdrop-blur-md">
        <div className="flex flex-wrap gap-2">
          {product.isCrueltyFree && (
            <span className="flex items-center gap-1.5 text-[9px] font-mono tracking-widest uppercase bg-[#00c9b1]/15 text-[#00c9b1] px-3 py-1.5 rounded-lg border border-white/5 font-bold">
              🐰 CRUELTY FREE
            </span>
          )}
          {product.isVegan && (
            <span className="flex items-center gap-1.5 text-[9px] font-mono tracking-widest uppercase bg-[#00c9b1]/15 text-[#00c9b1] px-3 py-1.5 rounded-lg border border-white/5 font-bold">
              🌱 100% VEGAN
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] font-mono text-white/40">PREGNANCY SAFE:</span>
          <span className={`text-[9px] font-mono uppercase tracking-widest px-2.5 py-1 rounded font-bold border ${
            product.pregnancySafe === 'Yes' 
              ? 'text-emerald-400 bg-emerald-950/30 border-emerald-950/40' 
              : product.pregnancySafe === 'No'
              ? 'text-red-400 bg-red-950/25 border-red-950/50'
              : 'text-amber-400 bg-amber-950/20 border-amber-950/45'
          }`}>
            {product.pregnancySafe || 'Yes'}
          </span>
        </div>
      </div>

      {/* 3. DETAILED SKIN ROWS BAR */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl backdrop-blur-md">
        <div className="border-b border-white/5 pb-4 mb-4">
          <h3 className="font-mono text-xs uppercase tracking-widest text-[#00c9b1] font-extrabold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#00c9b1]/80" />
            Skin Profile Safety Match
          </h3>
          <p className="text-[11px] font-sans text-white/40">
            Dermatological impact screening mapped relative to skin types, chemical sensitivities, and comedogenic factors.
          </p>
        </div>

        <div className="divide-y divide-white/5">
          {skinRows.map((row) => {
            const analysis = getSkinAnalysis(row.id);
            const badge = getSafetyBadgeStyle(analysis.level);
            const isExpanded = expandedRow === row.id;

            return (
              <div key={row.id} className="py-2.5 first:pt-0 last:pb-0">
                <div 
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors"
                  onClick={() => setExpandedRow(isExpanded ? null : row.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#00c9b1]">
                      {row.id === 'pregnancy' ? (
                        <HeartHandshake className="w-3.5 h-3.5" />
                      ) : row.id === 'acne' ? (
                        <Flame className="w-3.5 h-3.5" />
                      ) : (
                        <Droplet className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-sans font-bold text-white">{row.label}</h4>
                      <p className="text-[10px] font-sans text-white/40">{row.sublabel}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                      <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded border uppercase font-bold tracking-widest ${badge.bg}`}>
                        {badge.text}
                      </span>
                    </div>
                    {analysis.flagged.length > 0 && (
                      <span className="text-[10px] font-mono text-red-400 font-bold hidden sm:inline">
                        [{analysis.flagged.length} flagged]
                      </span>
                    )}
                    <div className="text-white/40">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-3.5 py-4 bg-white/5 border border-white/10 rounded-lg mt-2 space-y-3 backdrop-blur-md">
                    {analysis.flagged.length > 0 ? (
                      <>
                        <h5 className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1]">
                          Flagged Substances for {row.label}
                        </h5>
                        <div className="space-y-2.5">
                          {analysis.flagged.map((item, idx) => {
                            const itemMeta = getSafetyBadgeStyle(item.safety);
                            return (
                              <div key={idx} className="bg-white/5 border border-white/5 p-2.5 rounded-lg flex flex-col sm:flex-row justify-between gap-1.5">
                                <div>
                                  <span className="font-sans text-xs font-bold text-white block capitalize">{item.name}</span>
                                  <span className="text-[10px] font-sans text-white/50 leading-tight block">{item.reason}</span>
                                </div>
                                <span className={`text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded border self-start sm:self-center font-bold ${itemMeta.bg}`}>
                                  {item.safety}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-2">
                        <p className="text-xs font-sans text-emerald-400 font-medium">✓ Dermatologically fully compatible</p>
                        <p className="text-[10px] font-mono text-white/30 font-light mt-0.5">Zero dermal drying, pore blocking, or gestational concern factors identified.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
