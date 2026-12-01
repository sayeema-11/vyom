import React, { useState } from 'react';
import { 
  Baby, 
  Smile, 
  Flame, 
  HeartHandshake, 
  Activity, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Eye, 
  Clock, 
  UserRound, 
  CircleDot 
} from 'lucide-react';
import { AgeGroup, Product, SafetyLevel } from '../types';
import { AGE_MODIFIERS } from '../utils/scoreEngine';

interface AgeGroupSafetyProps {
  product: Product;
}

interface AgeStageDetails {
  id: AgeGroup;
  label: string;
  sublabel: string;
  icon: React.ComponentType<any>;
}

export default function AgeGroupSafety({ product }: AgeGroupSafetyProps) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const stages: AgeStageDetails[] = [
    { id: 'infant', label: 'Infants', sublabel: '0 – 2 years', icon: Baby },
    { id: 'child', label: 'Children', sublabel: '3 – 12 years', icon: Smile },
    { id: 'teenager', label: 'Teenagers', sublabel: '13 – 17 years', icon: Flame },
    { id: 'adult', label: 'Adults', sublabel: '18 – 60 years', icon: UserRound },
    { id: 'elderly', label: 'Elderly', sublabel: '60+ years', icon: Activity },
    { id: 'pregnant', label: 'Pregnant Women', sublabel: 'Gestational phase', icon: HeartHandshake }
  ];

  const getSafetyMetadata = (level: SafetyLevel) => {
    switch (level) {
      case 'HIGH RISK':
        return {
          bgColor: 'bg-red-950/20 text-red-400 border-red-950/55',
          dotColor: 'bg-red-500 shadow-lg shadow-red-500/20',
          labelText: 'HIGH RISK'
        };
      case 'CONCERN':
        return {
          bgColor: 'bg-orange-950/20 text-orange-400 border-orange-950/40',
          dotColor: 'bg-orange-500 shadow-lg shadow-orange-500/10',
          labelText: 'CONCERN'
        };
      case 'CAUTION':
        return {
          bgColor: 'bg-amber-950/15 text-amber-400 border-amber-950/45',
          dotColor: 'bg-amber-400 shadow-lg shadow-amber-400/10',
          labelText: 'CAUTION'
        };
      case 'SAFE':
      default:
        return {
          bgColor: 'bg-emerald-950/20 text-emerald-400 border-[#10b981]/20',
          dotColor: 'bg-emerald-400 shadow-lg shadow-emerald-400/20',
          labelText: 'SECURE / SAFE'
        };
    }
  };

  const getStageAnalysis = (stageId: AgeGroup) => {
    const ageRules = AGE_MODIFIERS[stageId];
    const flaggedIngredients: { name: string; safety: SafetyLevel; reason: string }[] = [];

    product.ingredients.forEach(ing => {
      const ingName = ing.name.toLowerCase();
      
      // Match from AGE_MODIFIERS dictionary lookup
      let matchedKey = Object.keys(ageRules).find(key => 
        ingName === key || ingName.includes(key) || key.includes(ingName)
      );

      if (matchedKey) {
        const severity = ageRules[matchedKey];
        flaggedIngredients.push({
          name: ing.name,
          safety: severity,
          reason: ing.reason || 'Safety limits strictly modified by age guidelines.'
        });
      }
    });

    // Determine the general rating for this age stage
    let maxLevel: SafetyLevel = 'SAFE';
    if (flaggedIngredients.some(i => i.safety === 'HIGH RISK')) {
      maxLevel = 'HIGH RISK';
    } else if (flaggedIngredients.some(i => i.safety === 'CONCERN')) {
      maxLevel = 'CONCERN';
    } else if (flaggedIngredients.some(i => i.safety === 'CAUTION')) {
      maxLevel = 'CAUTION';
    }

    return {
      level: maxLevel,
      flagged: flaggedIngredients
    };
  };

  const toggleRow = (id: string) => {
    setExpandedRow(prev => prev === id ? null : id);
  };

  return (
    <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl backdrop-blur-md" id="age-safety-panel">
      {/* HEADER */}
      <div className="border-b border-white/5 pb-4 mb-4">
        <h3 className="font-mono text-xs uppercase tracking-widest text-[#00c9b1] font-extrabold flex items-center gap-2">
          <Baby className="w-4 h-4 text-[#00c9b1]/80" />
          Age Group Safety
        </h3>
        <p className="text-[11px] font-sans text-white/40">
          Evaluated against regulatory pediatric thresholds, elderly metabolic profiles, and pediatric dietary directives.
        </p>
      </div>

      <div className="divide-y divide-white/5">
        {stages.map((stage) => {
          const analysis = getStageAnalysis(stage.id);
          const meta = getSafetyMetadata(analysis.level);
          const Icon = stage.icon;
          const isExpanded = expandedRow === stage.id;

          return (
            <div key={stage.id} className="py-2.5 first:pt-0 last:pb-0 overflow-hidden">
              {/* INTERACTIVE ROW BLOCK */}
              <div 
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer transition-colors"
                onClick={() => toggleRow(stage.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#00c9b1]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-sans font-bold text-white">
                      {stage.label}
                    </h4>
                    <span className="text-[10px] font-mono text-white/40">
                      {stage.sublabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${meta.dotColor}`} />
                    <span className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded border font-semibold ${meta.bgColor}`}>
                      {meta.labelText}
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

              {/* DETAILS WRAPPER */}
              {isExpanded && (
                <div className="px-3.5 py-4 bg-white/5 border border-white/10 rounded-lg mt-2 space-y-3 backdrop-blur-md">
                  {analysis.flagged.length > 0 ? (
                    <>
                      <h5 className="text-[10px] font-mono uppercase tracking-widest text-[#00c9b1]">
                        Triggered Risk Ingredients
                      </h5>
                      <span className="text-[10px] text-white/50 block -mt-1 leading-relaxed">
                        These identified components specifically trigger warnings for {stage.label}:
                      </span>
                      <div className="space-y-2.5">
                        {analysis.flagged.map((item, idx) => {
                          const itemMeta = getSafetyMetadata(item.safety);
                          return (
                            <div key={idx} className="bg-white/5 border border-white/5 p-2.5 rounded-lg flex flex-col sm:flex-row justify-between gap-1.5">
                              <div>
                                <span className="font-sans text-xs font-bold text-white block capitalize">{item.name}</span>
                                <span className="text-[10px] font-sans text-white/40 leading-tight block">{item.reason}</span>
                              </div>
                              <span className={`text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded border self-start sm:self-center font-bold ${itemMeta.bgColor}`}>
                                {item.safety}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-2">
                      <p className="text-xs font-sans text-emerald-400 font-medium">✓ No ingredient infractions detected</p>
                      <p className="text-[10px] font-mono text-white/30">This food category appears highly suitable for {stage.label} diets.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
