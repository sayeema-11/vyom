import React, { useState } from 'react';
import { BANNED_INGREDIENTS_LIST } from '../utils/scoreEngine';
import { Search, ShieldAlert, Globe, HelpCircle } from 'lucide-react';

export default function BannedList() {
  const [activeTab, setActiveTab] = useState<'food' | 'cosmetic'>('food');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBans = BANNED_INGREDIENTS_LIST.filter(item => {
    const matchesTab = item.type === activeTab;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.category.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.reason.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-6 font-sans relative z-10" id="banned-ingredients-page">
      {/* HEADER SECTION */}
      <div className="mb-8 text-center md:text-left">
        <h2 className="font-serif italic text-3xl text-white font-normal">
          Banned & Restricted Substances
        </h2>
        <p className="text-sm font-sans text-white/50 mt-1 max-w-2xl leading-relaxed">
          Comprehensive compliance listings representing toxic additives, carcinogens, and endocrine disruptive chemicals excluded by FSSAI (India), EU Annex II, and FDA constraints.
        </p>
      </div>

      {/* FILTER CONTROLS */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white/5 border border-white/10 p-4 rounded-2xl mb-6 shadow-xl backdrop-blur-md">
        {/* TABS */}
        <div className="flex bg-white/5 border border-white/10 p-1 rounded-full w-full md:w-auto">
          <button
            onClick={() => setActiveTab('food')}
            className={`flex-1 md:flex-none px-6 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300 ${
              activeTab === 'food' 
                ? 'bg-[#00c9b1] text-[#0a0f1a] font-bold shadow-lg shadow-[#00c9b1]/20' 
                : 'text-white/60 hover:text-white'
            }`}
          >
            🍎 Food Additives
          </button>
          <button
            onClick={() => setActiveTab('cosmetic')}
            className={`flex-1 md:flex-none px-6 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300 ${
              activeTab === 'cosmetic' 
                ? 'bg-[#00c9b1] text-[#0a0f1a] font-bold shadow-lg shadow-[#00c9b1]/20' 
                : 'text-white/60 hover:text-white'
            }`}
          >
            💄 Cosmetic Ingredients
          </button>
        </div>

        {/* SEARCH BAR */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-white/40" />
          <input
            type="text"
            placeholder="Filter banned ingredients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 text-xs text-white placeholder-white/30 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-[#00c9b1] transition-all font-mono"
          />
        </div>
      </div>

      {/* COMPLIANCE TABLE */}
      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
        {filteredBans.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-sans">
              <thead className="bg-[#0a0f1a]/50 font-mono tracking-wider text-[10px] text-white/40 uppercase border-b border-white/5">
                <tr>
                  <th className="px-5 py-4 font-bold">Ingredient Name</th>
                  <th className="px-5 py-4 font-bold">Category</th>
                  <th className="px-5 py-4 font-bold">Banned In</th>
                  <th className="px-5 py-4 font-bold">Reason for Ban</th>
                  <th className="px-5 py-4 text-center font-bold">Since</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {filteredBans.map((item, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-all group">
                    {/* name */}
                    <td className="px-5 py-4 font-bold text-white group-hover:text-[#00c9b1] transition-colors">
                      {item.name}
                    </td>
                    {/* category */}
                    <td className="px-5 py-4">
                      <span className="font-mono text-[10px] text-[#00c9b1]/80 px-2.5 py-1 rounded bg-[#00c9b1]/10 border border-[#00c9b1]/20">
                        {item.category}
                      </span>
                    </td>
                    {/* jurisdiction */}
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {item.bannedIn.map((country, cIdx) => (
                          <span 
                            key={cIdx} 
                            className="bg-red-950/15 text-red-400 border border-[#ef4444]/20 px-2 py-0.5 rounded font-mono text-[9px] uppercase font-bold"
                          >
                            {country}
                          </span>
                        ))}
                      </div>
                    </td>
                    {/* rationale */}
                    <td className="px-5 py-4 leading-relaxed max-w-xs md:max-w-md text-white/50 italic">
                      {item.reason}
                    </td>
                    {/* effective year */}
                    <td className="px-5 py-4 text-center font-mono text-white/30 font-bold">
                      {item.since || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center bg-white/5">
            <ShieldAlert className="w-12 h-12 text-[#00c9b1]/20 mb-3" />
            <p className="text-sm text-gray-300 font-semibold">No compounds found</p>
            <p className="text-xs text-white/30 max-w-xs mt-1">Try resetting your search query to explore standard food and skincare restriction lists.</p>
          </div>
        )}
      </div>

      {/* COMPLIANCE INFOGRAPHIC FOOTER */}
      <div className="mt-6 bg-white/5 border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg backdrop-blur-md">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[#00c9b1]">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-sans font-bold text-white">Continuous Regulatory Sync</h4>
            <p className="text-[10px] font-sans text-white/40 leading-tight">These parameters represent chemical substance schedules sourced via recent FSSAI audits & EU safety regulations updates.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <span className="text-[9px] font-mono bg-[#142337] text-teal-400 border border-teal-900/40 px-2.5 py-1.5 rounded-lg font-bold">FSSAI AUDITED</span>
          <span className="text-[9px] font-mono bg-[#142337] text-teal-400 border border-teal-900/40 px-2.5 py-1.5 rounded-lg font-bold">EU REGULATED</span>
          <span className="text-[9px] font-mono bg-[#142337] text-teal-400 border border-teal-900/40 px-2.5 py-1.5 rounded-lg font-bold">FDA TRACKED</span>
        </div>
      </div>
    </div>
  );
}
