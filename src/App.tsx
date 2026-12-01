/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ScanLine, 
  BookOpen, 
  Scale, 
  Heart, 
  ShieldAlert, 
  AlertTriangle, 
  Activity, 
  Baby, 
  Sparkles, 
  CheckCircle, 
  ArrowRight,
  TrendingUp,
  User as UserIcon,
  ShoppingBag,
  Flame,
  UserCheck,
  ChevronRight,
  Plus,
  Trash2,
  Clock,
  ExternalLink,
  Loader2
} from 'lucide-react';

// Subcomponents imports
import Navbar from './components/Navbar';
import IngredientList from './components/IngredientList';
import AgeGroupSafety from './components/AgeGroupSafety';
import SkinProfileSafety from './components/SkinProfileSafety';
import BannedList from './components/BannedList';
import ScannerTab from './components/ScannerTab';
import CompareProducts from './components/CompareProducts';

// Types & DB imports
import { Product, User, HealthProfile, SavedProduct, ScanHistory } from './types';
import { 
  getCurrentUser, 
  getHealthProfile, 
  updateHealthProfile, 
  loginUser, 
  logoutUser, 
  getSavedProducts, 
  getScanHistory, 
  toggleSaveProduct, 
  isProductSaved, 
  addScanHistory,
  PRESEEDED_PRODUCTS,
  parseExternalProduct
} from './utils/database';

export default function App() {
  const [activePage, setActivePage] = useState<string>('home');
  const [activeCategory, setActiveCategory] = useState<'food' | 'cosmetic'>('food');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  
  // Auth States
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<HealthProfile>(getHealthProfile());
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  // Profile onboarding fields
  const [customAllergen, setCustomAllergen] = useState('');
  const [savedItems, setSavedItems] = useState<SavedProduct[]>([]);
  const [recentScans, setRecentScans] = useState<ScanHistory[]>([]);

  const reloadUserData = () => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    const p = getHealthProfile();
    setProfile(p);
    if (currentUser) {
      setSavedItems(getSavedProducts(currentUser.id));
      setRecentScans(getScanHistory(currentUser.id));
    }
  };

  useEffect(() => {
    reloadUserData();
    window.addEventListener('vyom_profile_updated', reloadUserData);
    window.addEventListener('vyom_saved_changed', reloadUserData);
    window.addEventListener('vyom_history_changed', reloadUserData);
    return () => {
      window.removeEventListener('vyom_profile_updated', reloadUserData);
      window.removeEventListener('vyom_saved_changed', reloadUserData);
      window.removeEventListener('vyom_history_changed', reloadUserData);
    };
  }, []);

  // Sync category search contexts
  const handleCategorySwitch = (category: 'food' | 'cosmetic') => {
    setActiveCategory(category);
    setSearchQuery('');
    setSearchResults([]);
  };

  // API Search query logic
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setActivePage('search');
    
    try {
      // 1. Is there matching keyword inside preseeded static catalog?
      const queryLower = searchQuery.toLowerCase().trim();
      const preseededMatched = Object.values(PRESEEDED_PRODUCTS).filter(p => 
        p.type === activeCategory &&
        (p.name.toLowerCase().includes(queryLower) || p.brand.toLowerCase().includes(queryLower) || p.category.toLowerCase().includes(queryLower))
      );

      // 2. Query Live Open Food Facts or Open Beauty Facts API
      const apiPrefix = activeCategory === 'food' ? 'openfoodfacts' : 'openbeautyfacts';
      const searchUrl = `https://world.${apiPrefix}.org/cgi/search.pl?search_terms=${encodeURIComponent(searchQuery)}&json=1`;
      
      const response = await fetch(searchUrl);
      if (response.ok) {
        const data = await response.json();
        const apiProducts = (data.products || []).slice(0, 10).map((rawProd: any) => 
          parseExternalProduct(rawProd, rawProd.code || 'off_9989', activeCategory, profile)
        );

        // Combine pre-seeds & live results, filter duplicates
        const combined = [...preseededMatched];
        apiProducts.forEach((ap: Product) => {
          if (!combined.some(cp => cp.id === ap.id)) {
            combined.push(ap);
          }
        });

        setSearchResults(combined);
      } else {
        setSearchResults(preseededMatched);
      }
    } catch (err) {
      console.error(err);
      // Failover safely to preseeded
      const queryLower = searchQuery.toLowerCase().trim();
      const preseededMatched = Object.values(PRESEEDED_PRODUCTS).filter(p => 
        p.type === activeCategory &&
        (p.name.toLowerCase().includes(queryLower) || p.brand.toLowerCase().includes(queryLower))
      );
      setSearchResults(preseededMatched);
    } finally {
      setIsSearching(false);
    }
  };

  // Click handler for search items
  const handleViewProduct = (prod: Product) => {
    setActiveProduct(prod);
    setActivePage('product-view');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Save scan to user history
    if (user) {
      addScanHistory(user.id, prod.id, prod.name, prod.brand, prod.type, prod.imageUrl);
    }
  };

  // Auth Operations
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim()) {
      setAuthMsg('Email address is required.');
      return;
    }
    if (authTab === 'signup' && !authName.trim()) {
      setAuthMsg('Name is required.');
      return;
    }

    const signedUser = loginUser(authEmail, authName || 'Subscribee');
    setUser(signedUser);
    setAuthMsg(null);
    window.dispatchEvent(new Event('vyom_auth_changed'));
    
    if (authTab === 'signup') {
      setActivePage('profile'); // Direct to profile configuration for onboarding
    } else {
      setActivePage('home');
    }
  };

  const handleToggleSave = (p: Product) => {
    if (!user) {
      setActivePage('auth');
      return;
    }
    toggleSaveProduct(user.id, p);
  };

  // Update allergies
  const handleToggleAllergenType = (allergy: string) => {
    const list = [...profile.allergies];
    const index = list.indexOf(allergy);
    if (index >= 0) {
      list.splice(index, 1);
    } else {
      list.push(allergy);
    }
    updateHealthProfile({ ...profile, allergies: list });
  };

  // Add custom allergen checks
  const handleAddCustomAllergen = (e: React.FormEvent) => {
    e.preventDefault();
    if (customAllergen.trim() && !profile.allergies.includes(customAllergen.trim())) {
      const updated = [...profile.allergies, customAllergen.trim()];
      updateHealthProfile({ ...profile, allergies: updated });
      setCustomAllergen('');
    }
  };

  // Calculate customized metric rating for sugar details
  const getPersonalRiskAlert = (p: Product) => {
    if (!profile) return null;
    const triggers: string[] = [];

    if (profile.dietType === 'vegan' && p.ingredients.some(i => i.reason.includes('animal') || i.reason.includes('Diet Infraction'))) {
      triggers.push('violates your strict Vegan lifestyle preset');
    }
    if (profile.dietType === 'diabetic' && p.ingredients.some(i => i.name.toLowerCase() === 'sugar')) {
      triggers.push('high glycemic refined sucrose detected');
    }
    if (profile.medicalFlags.includes('Hypertension') && p.ingredients.some(i => i.name.toLowerCase().includes('salt') || i.name.toLowerCase().includes('sodium'))) {
      triggers.push('high sodium content worsens high blood pressure standards');
    }
    if (profile.skinType === 'sensitive' && p.type === 'cosmetic' && p.ingredients.some(i => i.safetyLevel === 'HIGH RISK')) {
      triggers.push('active irritants/surfactants threat to sensible dermis layers');
    }

    if (triggers.length > 0) {
      return `Potential Profile Hazard: Not ideal because it contains ${triggers.join(', ')}.`;
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-[#0a0f1a] text-gray-200 selection:bg-[#00c9b1] selection:text-black relative overflow-hidden">
      {/* BACKGROUND NEON GLOW DECORATIONS */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-[#00c9b1]/5 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-[#00c9b1]/10 rounded-full blur-[150px] pointer-events-none z-0"></div>

      {/* GLOBAL HEADER BAR */}
      <Navbar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        activeCategory={activeCategory} 
        setActiveCategory={handleCategorySwitch} 
      />

      <main className="pb-16 relative z-10">
        {/* --- ROUTING MANAGER --- */}

        {/* 1. LANDING/HOME VIEW */}
        {activePage === 'home' && (
          <div className="max-w-5xl mx-auto px-6 py-12 space-y-12 animate-fade-in">
            {/* HERO HERO SECTION */}
            <div className="text-center py-10 max-w-3xl mx-auto space-y-6">
              <span className="font-mono text-xs text-[#00c9b1] uppercase tracking-widest font-bold block bg-white/5 border border-white/10 px-5 py-2 rounded-full w-fit mx-auto backdrop-blur-md">
                ⚡ 100+ BANNED INGREDIENTS TRACKED · 3M+ GLOBAL PRODUCTS
              </span>
              <h1 className="font-serif italic text-4xl md:text-6xl text-white leading-tight font-normal">
                Know what's inside your <span className="text-[#00c9b1] underline decoration-[#00c9b1]/30">food</span> & product labels
              </h1>
              <p className="text-sm text-white/60 max-w-xl mx-auto leading-relaxed">
                Decode organic cosmetic ingredients, identify hidden chemical hazards, and track age-group safety levels—from newborn infants to elder metabolic limits.
              </p>

              {/* SEARCH HUB BOX */}
              <form onSubmit={handleSearchSubmit} className="pt-6 max-w-xl mx-auto relative flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-3.5 w-5 h-5 text-white/40" />
                  <input
                    type="text"
                    placeholder={activeCategory === 'food' ? "Search 3M+ foods: 'Cerelac', 'Lay\'s', 'Ketchup'..." : "Search cosmetics: 'CeraVe', 'Lotion', 'Cream'..."}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 hover:border-white/20 text-sm text-gray-200 placeholder-white/30 pl-12 pr-4 py-3.5 rounded-xl focus:outline-none focus:border-[#00c9b1] focus:ring-2 focus:ring-[#00c9b1]/20 transition-all shadow-xl backdrop-blur-md"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 bg-[#00c9b1] text-[#0a0f1a] hover:bg-[#00bda6] rounded-xl font-bold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-lg shadow-[#00c9b1]/20 shrink-0"
                >
                  Decoder
                </button>
              </form>
            </div>

            {/* QUICK FEATURE CARD PANELS (Like VYOM - left-border teal accents with glassy frosted backgrounds) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6">
              <div 
                onClick={() => { setSearchQuery(activeCategory === 'food' ? 'lays' : 'moisturizer'); setActivePage('search'); }}
                className="bg-white/5 border-l-2 border-[#00c9b1] border-y border-r border-white/5 hover:border-white/10 p-6 rounded-r-2xl backdrop-blur-md hover:bg-white/10 hover:shadow-xl transition-all duration-300 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#00c9b1]/10 border border-[#00c9b1]/20 flex items-center justify-center text-[#00c9b1] mb-5 group-hover:scale-105 transition-all">
                  <Search className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-white group-hover:text-[#00c9b1] transition-colors">Search catalog items</h3>
                <p className="text-[11px] text-white/60 leading-normal mt-2">Lookup nutrient scores, chemical additives, and environmental tags instantly.</p>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#00c9b1] font-bold uppercase mt-5">
                  Query listings <ArrowRight className="w-3 h-3 text-[#00c9b1] transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>

              <div 
                onClick={() => setActivePage('scan')}
                className="bg-white/5 border-l-2 border-[#00c9b1] border-y border-r border-white/5 hover:border-white/10 p-6 rounded-r-2xl backdrop-blur-md hover:bg-white/10 hover:shadow-xl transition-all duration-300 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#00c9b1]/10 border border-[#00c9b1]/20 flex items-center justify-center text-[#00c9b1] mb-5 group-hover:scale-105 transition-all">
                  <ScanLine className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-white group-hover:text-[#00c9b1] transition-colors">Physical Barcode Scan</h3>
                <p className="text-[11px] text-white/60 leading-normal mt-2">Aim target barcodes using your built-in webcam system for instant match.</p>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#00c9b1] font-bold uppercase mt-5">
                  Initialize Scanner <ArrowRight className="w-3 h-3 text-[#00c9b1] transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>

              <div 
                onClick={() => setActivePage('scan')}
                className="bg-white/5 border-l-2 border-[#00c9b1] border-y border-r border-white/5 hover:border-white/10 p-6 rounded-r-2xl backdrop-blur-md hover:bg-white/10 hover:shadow-xl transition-all duration-300 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#00c9b1]/10 border border-[#00c9b1]/20 flex items-center justify-center text-[#00c9b1] mb-5 group-hover:scale-105 transition-all">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-white group-hover:text-[#00c9b1] transition-colors">Scan Labels (OCR)</h3>
                <p className="text-[11px] text-white/60 leading-normal mt-2">No barcode? Just upload/take an ingredient text picture to analyze directly.</p>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#00c9b1] font-bold uppercase mt-5">
                  Upload Label Photo <ArrowRight className="w-3 h-3 text-[#00c9b1] transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>
            </div>

            {/* PRE-SEEDED HIGHLIGHT EXHIBITION */}
            <div className="border-t border-white/5 pt-8">
              <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#00c9b1] font-bold mb-4">
                ⭐ Featured Intelligent Decodes
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {Object.values(PRESEEDED_PRODUCTS).map(p => (
                  <div 
                    key={p.id}
                    onClick={() => handleViewProduct(p)}
                    className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-white/20 hover:bg-white/10 transition-all duration-300 cursor-pointer group backdrop-blur-md shadow-lg"
                  >
                    <img 
                      src={p.imageUrl} 
                      alt="" 
                      className="w-full h-32 object-cover group-hover:scale-102 transition-transform duration-300" 
                    />
                    <div className="p-4 space-y-1.5">
                      <span className="text-[8px] font-mono uppercase bg-[#00c9b1]/15 text-[#00c9b1] px-2.5 py-1 rounded border border-white/5 font-bold">
                        {p.type === 'food' ? '🍎 Food' : '💄 Skincare'}
                      </span>
                      <div>
                        <h4 className="font-sans text-xs font-bold text-white/40">{p.brand}</h4>
                        <h5 className="font-bold text-sm text-white group-hover:text-[#00c9b1] leading-tight truncate transition-colors">{p.name}</h5>
                      </div>
                      <div className="flex gap-2 text-[10px] items-center pt-2 text-[#00c9b1] font-mono">
                        <span>{p.ingredients.length} factors analyzed</span>
                        <span>•</span>
                        <span className="font-bold">{p.ingredients.filter(i=>i.safetyLevel === 'HIGH RISK').length} hazardous</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* STATISTICS BAR (Like VYOM) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-white/5 border border-white/10 p-6 rounded-2xl shadow-xl backdrop-blur-md">
              <div className="text-center">
                <span className="block text-3xl font-mono font-black text-[#00c9b1] tracking-tight">3M+</span>
                <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-1">GLOBAL PRODUCTS</span>
              </div>
              <div className="text-center">
                <span className="block text-3xl font-mono font-black text-[#00c9b1] tracking-tight">6</span>
                <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-1">AGE STAGES TESTED</span>
              </div>
              <div className="text-center">
                <span className="block text-3xl font-mono font-black text-[#00c9b1] tracking-tight">100+</span>
                <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-1">BANNED CHEMICALS</span>
              </div>
              <div className="text-center">
                <span className="block text-3xl font-mono font-black text-[#00c9b1] tracking-tight">100%</span>
                <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-1">FREE INTELLIGENCE</span>
              </div>
            </div>
          </div>
        )}

        {/* 2. RESULTS SEARCH STREAM VIEW */}
        {activePage === 'search' && (
          <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-3">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[#00c9b1]">Search Query Results</span>
                <h2 className="font-serif italic text-2xl text-gray-200 mt-1">
                  Matching "{searchQuery}" Search Results
                </h2>
              </div>
              <button 
                onClick={() => setActivePage('home')}
                className="text-xs font-mono uppercase tracking-widest text-teal-400 hover:underline"
              >
                ← Back to main
              </button>
            </div>

            {isSearching ? (
              <div className="flex flex-col items-center justify-center p-20 text-center">
                <Loader2 className="w-10 h-10 text-teal-400 animate-spin mb-4" />
                <p className="text-xs font-mono uppercase text-gray-400">Interrogating global databases...</p>
              </div>
            ) : searchResults.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {searchResults.map((prod) => (
                  <div 
                    key={prod.id}
                    onClick={() => handleViewProduct(prod)}
                    className="bg-[#0d1424] border border-teal-950/60 rounded-2xl overflow-hidden hover:border-teal-500/40 hover:-translate-y-0.5 cursor-pointer transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="relative">
                        <img 
                          src={prod.imageUrl} 
                          alt={prod.name} 
                          className="w-full h-44 object-cover" 
                        />
                        {prod.nutriscore && (
                          <span className={`absolute top-2.5 right-2.5 px-3 py-1 bg-black/85 backdrop-blur-sm rounded-lg text-xs font-mono font-extrabold uppercase tracking-widest`}>
                            NUTRI: <span className="text-[#00c9b1]">{prod.nutriscore}</span>
                          </span>
                        )}
                      </div>
                      <div className="p-4 space-y-1">
                        <span className="text-[9px] font-mono bg-[#142337] border border-teal-950 text-teal-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                          {prod.category}
                        </span>
                        <h4 className="font-sans text-xs font-bold text-gray-400 mt-1.5">{prod.brand}</h4>
                        <h5 className="font-sans font-black text-base text-gray-200 leading-tight group-hover:text-[#00c9b1] transition-colors truncate">
                          {prod.name}
                        </h5>
                      </div>
                    </div>

                    {/* bottom footer */}
                    <div className="px-4 pb-4 pt-2 border-t border-teal-950/15 flex items-center justify-between text-[11px] font-mono text-gray-400">
                      <span>{prod.ingredients.length} elements</span>
                      <div className="flex gap-2.5 text-xs">
                        <span className="text-emerald-400 font-bold">{prod.overallScore.safe}S</span>
                        <span className="text-amber-400 font-bold">{prod.overallScore.caution}C</span>
                        <span className="text-red-400 font-bold">{prod.overallScore.concern}R</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-20 text-center bg-[#0d1424] border border-teal-950 rounded-2xl">
                <AlertTriangle className="w-12 h-12 text-teal-500/30 mb-3" />
                <h3 className="text-sm font-mono text-gray-300 uppercase font-black tracking-widest">No target products discovered</h3>
                <p className="text-xs text-gray-500 max-w-xs mt-1">Try other search terms, or type standard numerical barcodes in the barcode scan menu!</p>
              </div>
            )}
          </div>
        )}

        {/* 3. PRODUCT ANALYSIS PORTFOLIO PAGE */}
        {activePage === 'product-view' && activeProduct && (
          <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fade-in-up">
            {/* BACK NAVIGATION WITH ACTIONS */}
            <div className="flex justify-between items-center bg-[#0d1424]/45 border border-teal-950/45 p-3.5 rounded-xl">
              <button 
                onClick={() => {
                  if (searchResults.length > 0) setActivePage('search');
                  else setActivePage('home');
                }}
                className="text-xs font-mono uppercase tracking-wider text-teal-400 hover:underline"
              >
                ← Back to listings
              </button>
              <div className="flex gap-3">
                <button 
                  onClick={() => handleToggleSave(activeProduct)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono tracking-wide ${
                    user && isProductSaved(user.id, activeProduct.id) 
                      ? 'bg-rose-500/10 border-rose-500/50 text-rose-400' 
                      : 'bg-teal-950/20 border-teal-950/40 text-gray-400 hover:text-rose-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${user && isProductSaved(user.id, activeProduct.id) ? 'fill-current text-rose-500' : ''}`} />
                  {user && isProductSaved(user.id, activeProduct.id) ? 'SAVED_COLLECTION' : 'SAVE TO HISTORY'}
                </button>
              </div>
            </div>

            {/* --- COMPREHENSIVE ALERTS BAR (USER ALLERGENS TRIGGER) --- */}
            {activeProduct.allergensDetected && activeProduct.allergensDetected.length > 0 && (
              <div className="bg-red-950/25 border-l-4 border-red-500 p-4 rounded-r-xl flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <h4 className="text-red-400 font-bold font-mono text-xs uppercase tracking-wide">⚠️ CRITICAL ALLERGEN ALERT DETECTED</h4>
                  <p className="text-xs text-gray-300 mt-1 leading-normal">
                    This packaged item is formulated with allergen proteins: <span className="text-red-300 font-bold">{activeProduct.allergensDetected.join(', ')}</span>. Cross-verify ingredient ratios if you suffer clinical hypersensitivity.
                  </p>
                </div>
              </div>
            )}

            {/* BANNED INGREDIENT THREAT FLAG */}
            {activeProduct.ingredients.some(i => i.safetyLevel === 'HIGH RISK' && i.reason.includes('BANNED')) && (
              <div className="bg-red-950/30 border border-red-900/60 p-4.5 rounded-2xl flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-red-950/40 border border-red-900/40 flex items-center justify-center text-red-500 shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-red-400 font-mono text-xs uppercase font-extrabold tracking-widest block">🚫 BANNED CONSTITUENTS DETECTED</h3>
                  <p className="text-xs text-gray-400 leading-relaxed mt-1">
                    Ingredients inside this formulation (such as {activeProduct.ingredients.find(i=>i.safetyLevel==='HIGH RISK'&&i.reason.includes('BANNED'))?.name}) are flagged as strictly prohibited on the local/global public safety schedule.
                  </p>
                </div>
              </div>
            )}

            {/* --- SECTION 1: PRODUCT HEADER HERO --- */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-[#0d1424] border border-teal-950/30 p-5 md:p-6 rounded-2xl shadow-xl">
              {/* Product graphic column */}
              <div className="md:col-span-5 h-64 md:h-auto max-h-[350px] overflow-hidden rounded-xl border border-teal-950/40">
                <img 
                  src={activeProduct.imageUrl} 
                  alt={activeProduct.name} 
                  className="w-full h-full object-cover" 
                />
              </div>

              {/* Product metrics column */}
              <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase bg-[#142337] border border-teal-900/40 text-[#00c9b1] font-bold px-3 py-1.5 rounded-lg w-fit block">
                    {activeProduct.type === 'food' ? '🍎 Packaged food analysis' : '💄 Cosmetics analysis'}
                  </span>
                  <h2 className="font-sans text-xl font-bold text-gray-400">{activeProduct.brand}</h2>
                  <h1 className="font-serif italic text-3xl md:text-4xl text-white leading-tight">{activeProduct.name}</h1>
                  <p className="text-xs text-gray-500 font-light capitalize">{activeProduct.category}</p>
                </div>

                {/* FOOD SPECIFIC CLASSIFIERS METRICS OUTLINE */}
                {activeProduct.type === 'food' && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {activeProduct.nutriscore && (
                      <div className="flex items-center gap-1.5 bg-[#121a2e] border border-teal-950 px-3.5 py-1.5 rounded-lg text-xs font-mono">
                        <span className="text-gray-500">Nutriscore:</span>
                        <span className="uppercase text-[#00c9b1] font-extrabold">{activeProduct.nutriscore}</span>
                      </div>
                    )}
                    {activeProduct.ecoscore && (
                      <div className="flex items-center gap-1.5 bg-[#121a2e] border border-teal-950 px-3.5 py-1.5 rounded-lg text-xs font-mono">
                        <span className="text-gray-500">Ecoscore:</span>
                        <span className="uppercase text-[#00c9b1] font-extrabold">{activeProduct.ecoscore}</span>
                      </div>
                    )}
                    {activeProduct.novaGroup && (
                      <div className="flex items-center gap-1.5 bg-[#121a2e] border border-teal-950 px-3.5 py-1.5 rounded-lg text-xs font-mono">
                        <span className="text-gray-500">NOVA Group:</span>
                        <span className="uppercase text-[#00c9b1] font-extrabold">Group {activeProduct.novaGroup}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* --- SECTION 2: HAZARD METER BAR --- */}
                <div className="bg-[#101726] border border-teal-950/40 p-4 rounded-xl">
                  <h3 className="block text-[10px] font-mono uppercase tracking-widest text-gray-500">Hazard score balance</h3>
                  <div className="grid grid-cols-3 gap-2 mt-2 font-mono">
                    <div className="bg-[#121b2d] border border-teal-900/10 p-2.5 rounded-lg text-center">
                      <span className="block text-emerald-400 font-extrabold text-xl">{activeProduct.overallScore.safe}</span>
                      <span className="text-[9px] text-gray-500">SAFE ITEMS</span>
                    </div>
                    <div className="bg-[#121b2d] border border-teal-900/10 p-2.5 rounded-lg text-center">
                      <span className="block text-amber-500 font-extrabold text-xl">{activeProduct.overallScore.caution}</span>
                      <span className="text-[9px] text-gray-500">CAUTION</span>
                    </div>
                    <div className="bg-[#121b2d] border border-teal-900/10 p-2.5 rounded-lg text-center">
                      <span className="block text-red-400 font-extrabold text-xl">{activeProduct.overallScore.concern}</span>
                      <span className="text-[9px] text-gray-500">RISK / THREAT</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* PERSONALIZED USER SCORE INSIGHT */}
            {getPersonalRiskAlert(activeProduct) && (
              <div className="bg-amber-950/15 border border-amber-950/60 p-4.5 rounded-2xl flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-950/25 border border-amber-950/30 flex items-center justify-center text-amber-500 shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-amber-500 font-mono text-xs uppercase font-extrabold tracking-widest block">⚠️ PERSONAL RISK INDEX MATCHED</h3>
                  <p className="text-xs text-gray-400 leading-relaxed mt-1">
                    {getPersonalRiskAlert(activeProduct)} Mapped specifically based on your active custom health setting selections.
                  </p>
                </div>
              </div>
            )}

            {/* --- SECTION 3: DECODED INGREDIENTS LIST --- */}
            <div className="space-y-4">
              <IngredientList ingredients={activeProduct.ingredients} />
            </div>

            {/* --- SECTION 4: FOOD VS COSMETICS SPECIFIC DETAILS --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {activeProduct.type === 'food' ? (
                <>
                  {/* Age safety rows */}
                  <div className="lg:col-span-6 space-y-4">
                    <AgeGroupSafety product={activeProduct} />
                  </div>
                  {/* Nutrition table */}
                  <div className="lg:col-span-6 bg-[#0d1424] border border-teal-950/30 rounded-2xl p-5 md:p-6 shadow-xl">
                    <div className="border-b border-teal-950/40 pb-4 mb-4">
                      <h3 className="font-mono text-xs uppercase tracking-widest text-[#00c9b1] font-extrabold flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-[#00c9b1]/80" />
                        Nutrition Facts Panel
                      </h3>
                      <p className="text-[11px] font-sans text-gray-500">Value ratings indicate calorie density & recommended sugar indices limits.</p>
                    </div>
                    {/* nutrition table content */}
                    {activeProduct.nutritionFacts ? (
                      <div className="space-y-2 text-xs">
                        {activeProduct.nutritionFacts.map((fact, idx) => (
                          <div 
                            key={idx} 
                            className="flex justify-between items-center bg-[#12192b] border border-teal-950/35 p-3 rounded-lg"
                          >
                            <span className="font-sans text-gray-300 capitalize">{fact.name}</span>
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-gray-100 font-bold">{fact.value} {fact.unit}</span>
                              <span className={`text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded font-extrabold leading-loose border ${
                                fact.ratingValue === 'good' 
                                  ? 'text-emerald-400 bg-emerald-950/20 border-emerald-950/40' 
                                  : fact.ratingValue === 'excess' 
                                  ? 'text-red-400 bg-red-950/25 border-red-950/50' 
                                  : 'text-amber-400 bg-amber-950/15 border-amber-950/45'
                              }`}>
                                {fact.ratingValue || 'good'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-600 block italic">Nutrition data unavailable for product context.</span>
                    )}
                  </div>
                </>
              ) : (
                <div className="lg:col-span-12">
                  <SkinProfileSafety product={activeProduct} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. SCAN BARCODE HUB PAGE */}
        {activePage === 'scan' && (
          <ScannerTab 
            onProductFound={handleViewProduct} 
            activeCategory={activeCategory} 
          />
        )}

        {/* 5. USER PRE-LOGIN ONBOARD HUB */}
        {activePage === 'auth' && (
          <div className="max-w-md mx-auto py-12 px-4 font-sans animate-fade-in-up">
            <div className="bg-[#0b101c] border border-teal-950 p-6 rounded-3xl shadow-2xl relative space-y-6">
              
              {/* BRAND HEADER */}
              <div className="text-center">
                <div className="w-10 h-10 rounded-xl bg-[#00c9b1] text-black font-mono font-black border border-teal-500/30 flex items-center justify-center mx-auto mb-3">
                  V
                </div>
                <h2 className="font-serif italic text-2xl text-gray-100 font-normal">Welcome to Vyom</h2>
                <p className="text-xs text-gray-500 mt-1">Configure your clinical health settings, allergens warnings, and track safe products.</p>
              </div>

              {/* SUB TABS */}
              <div className="flex bg-[#12192b] border border-teal-950 p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className={`flex-1 py-1.5 text-center text-xs font-mono uppercase tracking-widest rounded ${
                    authTab === 'login' ? 'bg-[#00c9b1] text-black font-extrabold' : 'text-gray-400'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('signup')}
                  className={`flex-1 py-1.5 text-center text-xs font-mono uppercase tracking-widest rounded ${
                    authTab === 'signup' ? 'bg-[#00c9b1] text-black font-extrabold' : 'text-gray-400'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {/* AUTH FORM */}
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authTab === 'signup' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-gray-400 block font-bold">First & Last Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Sayeema Fathima"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full bg-[#12192b] border border-teal-950/40 text-xs text-gray-200 pl-3 pr-4 py-3 rounded-lg focus:outline-none focus:border-teal-500 transition-all font-mono"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-gray-400 block font-bold">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. name@domain.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-[#12192b] border border-teal-950/40 text-xs text-gray-200 pl-3 pr-4 py-3 rounded-lg focus:outline-none focus:border-teal-500 transition-all font-mono"
                  />
                </div>

                {authMsg && (
                  <div className="p-3 bg-red-950/15 border border-red-950/30 text-xs text-red-400 font-mono rounded">
                    {authMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-[#00c9b1] hover:bg-[#00bda6] text-black font-mono font-bold uppercase tracking-widest text-xs rounded-xl transition-all"
                >
                  {authTab === 'login' ? 'Confirm Sign In' : 'Setup Health Profile'}
                </button>
              </form>

              {/* MOCK GOOGLE OAUTH */}
              <div className="border-t border-teal-950/20 pt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const signed = loginUser('sayeemafathima8@gmail.com', 'Sayeema Fathima');
                    setUser(signed);
                    window.dispatchEvent(new Event('vyom_auth_changed'));
                    setActivePage('home');
                  }}
                  className="w-full text-center py-2.5 bg-[#12192b]/70 border border-teal-950/40 text-xs text-gray-400 hover:text-white rounded-xl flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-teal-400" /> Use Google Mock OAuth Integration
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 6. HEALTH SETTINGS CONFIGURATION PAGE */}
        {activePage === 'profile' && (
          <div className="max-w-3xl mx-auto px-4 py-8 font-sans animate-fade-in">
            <div className="mb-6 border-b border-teal-950 pb-4">
              <h2 className="font-serif italic text-3xl text-gray-100 font-normal">Health Profile settings</h2>
              <p className="text-xs text-gray-500 mt-1">Configure clinical parameters. Product hazard scales re-calculate relative to these custom profiles.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-[#0c1322] border border-teal-950 p-6 rounded-3xl shadow-xl">
              <div className="md:col-span-8 space-y-6">
                
                {/* 1. AGE CATEGORY SELECTOR */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-mono text-teal-400 uppercase tracking-widest font-bold">Age Group category</h4>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {(['infant', 'child', 'teenager', 'adult', 'elderly', 'pregnant'] as const).map(g => (
                      <button
                        key={g}
                        onClick={() => updateHealthProfile({ ...profile, ageGroup: g })}
                        className={`py-2 p-1.5 text-center font-mono rounded border capitalize transition-all ${
                          profile.ageGroup === g 
                            ? 'bg-[#00c9b1]/15 text-teal-400 border-teal-500' 
                            : 'bg-[#12192b] text-gray-400 border-teal-950/30'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. ALLERGY TRIGGERS CHIPS */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-mono text-teal-400 uppercase tracking-widest font-bold">Food Allergies Triggers</h4>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {['Gluten', 'Dairy', 'Peanuts', 'Soy', 'Eggs', 'Tree Nuts', 'Shellfish', 'Sesame'].map(allergy => {
                      const isActive = profile.allergies.includes(allergy);
                      return (
                        <button
                          key={allergy}
                          onClick={() => handleToggleAllergenType(allergy)}
                          className={`px-3.5 py-1.5 rounded-full border transition-all font-mono text-[10px] uppercase font-semibold ${
                            isActive 
                              ? 'bg-red-950/20 text-red-400 border-red-500' 
                              : 'bg-[#12192b] text-gray-400 border-teal-950/30 hover:border-teal-900'
                          }`}
                        >
                          {allergy}
                        </button>
                      );
                    })}
                  </div>

                  {/* Add custom brand allergens */}
                  <form onSubmit={handleAddCustomAllergen} className="flex gap-2 max-w-sm pt-1">
                    <input
                      type="text"
                      placeholder="Add custom brand allergen..."
                      value={customAllergen}
                      onChange={(e) => setCustomAllergen(e.target.value)}
                      className="bg-[#121a2c] flex-1 border border-teal-950/40 text-[10px] text-gray-300 font-mono px-3 py-1.5 rounded-lg focus:outline-none focus:border-teal-500"
                    />
                    <button 
                      type="submit"
                      className="px-3 bg-teal-500 hover:bg-teal-400 text-black font-bold uppercase font-mono text-[10px] rounded-lg"
                    >
                      Add
                    </button>
                  </form>
                </div>

                {/* 3. DIET PATTERNS ACCENTS */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-mono text-teal-400 uppercase tracking-widest font-bold">Diet type criteria</h4>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {(['vegan', 'vegetarian', 'jain', 'keto', 'diabetic', 'none'] as const).map(dt => (
                      <button
                        key={dt}
                        onClick={() => updateHealthProfile({ ...profile, dietType: dt })}
                        className={`py-2 text-center font-mono rounded border capitalize transition-all ${
                          profile.dietType === dt 
                            ? 'bg-teal-500/10 text-teal-400 border-[#00c9b1]/60' 
                            : 'bg-[#12192b] text-gray-400 border-teal-950/30'
                        }`}
                      >
                        {dt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. CLINICAL MEDICAL PATHWAY */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-mono text-teal-400 uppercase tracking-widest font-bold">Medical Flags Checks</h4>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {['Hypertension', 'Diabetes', 'PCOD', 'Thyroid'].map(flag => {
                      const isActive = profile.medicalFlags.includes(flag);
                      return (
                        <button
                          key={flag}
                          onClick={() => {
                            const list = [...profile.medicalFlags];
                            const idx = list.indexOf(flag);
                            if (idx >= 0) list.splice(idx,1);
                            else list.push(flag);
                            updateHealthProfile({ ...profile, medicalFlags: list });
                          }}
                          className={`px-3 py-1.5 rounded-lg border transition-all text-[10px] font-mono uppercase ${
                            isActive 
                              ? 'bg-amber-950/15 text-amber-500 border-amber-500' 
                              : 'bg-[#12192b] text-gray-400 border-teal-950/30'
                          }`}
                        >
                          {flag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5. DERMA SKIN TYPE MOISTURE */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-mono text-teal-400 uppercase tracking-widest font-bold">Skin type profile</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                    {(['oily', 'dry', 'combination', 'sensitive', 'normal'] as const).map(st => (
                      <button
                        key={st}
                        onClick={() => updateHealthProfile({ ...profile, skinType: st })}
                        className={`py-2 text-center font-mono rounded border capitalize transition-all ${
                          profile.skinType === st 
                            ? 'bg-teal-500/10 text-teal-400 border-[#00c9b1]/60' 
                            : 'bg-[#12192b] text-gray-400 border-teal-950/30'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* PROFILE CARD PREVIEW */}
              <div className="md:col-span-4 h-fit bg-[#121a2c] p-4.5 rounded-2xl border border-teal-950 space-y-4">
                <h4 className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">Active Configuration preset</h4>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-[#00c9b1]">
                    <UserIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-mono font-bold text-gray-200">Personalized Audit</h5>
                    <p className="text-[10px] font-serif italic text-gray-400">Score recalculates dynamically</p>
                  </div>
                </div>

                <div className="border-t border-teal-950/20 pt-3 space-y-2.5 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-gray-500">AGE STAGE:</span>
                    <span className="text-teal-400 font-bold uppercase">{profile.ageGroup}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">DIET TYPE:</span>
                    <span className="text-teal-400 font-bold uppercase">{profile.dietType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">ALLERGIES:</span>
                    <span className="text-red-400 font-bold">{profile.allergies.length || 'NONE'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">MEDICAL:</span>
                    <span className="text-amber-500 font-bold">{profile.medicalFlags.length || 'NONE'}</span>
                  </div>
                </div>

                <button 
                  onClick={() => setActivePage('home')}
                  className="w-full py-2 bg-[#00c9b1] hover:bg-[#00bda6] text-black font-mono uppercase text-[10px] font-extrabold tracking-widest rounded-lg transition-colors text-center"
                >
                  ✓ Finish Setup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 7. SAVED COLLECTIONS HISTORY HUB */}
        {activePage === 'saved' && (
          <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
            {/* SAVED LIST */}
            <div>
              <h2 className="font-serif italic text-3xl text-gray-100 font-normal">Saved collection</h2>
              <p className="text-xs text-gray-500 mt-1">Browse items stored in your local sandbox collection history.</p>

              {savedItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                  {savedItems.map((item) => (
                    <div 
                      key={item.productId}
                      onClick={() => {
                        const pre = PRESEEDED_PRODUCTS[item.productId];
                        if (pre) handleViewProduct(pre);
                      }}
                      className="bg-[#0c1322] border border-teal-950/50 rounded-2xl overflow-hidden hover:border-teal-500/30 transition-all cursor-pointer group"
                    >
                      <img 
                        src={item.imageUrl} 
                        alt="" 
                        className="w-full h-36 object-cover" 
                      />
                      <div className="p-4 space-y-1.5">
                        <span className="text-[8px] font-mono bg-[#142337] border border-teal-950 text-teal-400 px-2 py-0.5 rounded font-extrabold uppercase">
                          {item.productType}
                        </span>
                        <div>
                          <h4 className="text-xs text-gray-400 font-bold font-sans">{item.brand}</h4>
                          <h5 className="font-sans font-black text-sm text-gray-200 truncate group-hover:text-[#00c9b1] transition-all leading-tight">
                            {item.productName}
                          </h5>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-14 text-center mt-6 bg-[#0d1424] border border-teal-950/30 rounded-2xl">
                  <Heart className="w-10 h-10 text-teal-400/20 mb-3" />
                  <p className="text-xs text-gray-400 font-mono uppercase tracking-widest font-extrabold">Saved collection empty</p>
                  <p className="text-[11px] text-gray-600 mt-1 max-w-xs leading-normal">Browse and analyze ingredients. Toggle the Heart indicator to catalog items here.</p>
                </div>
              )}
            </div>

            {/* SCANNING HISTORY */}
            <div className="border-t border-teal-950/20 pt-8">
              <h2 className="font-serif italic text-2xl text-gray-200 font-normal">Recent scan history</h2>
              <p className="text-xs text-gray-500 mt-1">Standard sequence of EAN/UPC barcode numbers traced within active sessions.</p>

              {recentScans.length > 0 ? (
                <div className="space-y-2.5 mt-4">
                  {recentScans.map((h, idx) => (
                    <div 
                      key={idx}
                      onClick={() => {
                        const pre = PRESEEDED_PRODUCTS[h.barcode];
                        if (pre) handleViewProduct(pre);
                      }}
                      className="bg-[#0c1322] border border-teal-950/45 p-3 rounded-xl flex items-center justify-between hover:border-teal-500/25 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img 
                          src={h.imageUrl} 
                          alt="" 
                          className="w-10 h-10 object-cover rounded-lg border border-teal-950/40"
                        />
                        <div>
                          <h4 className="text-xs font-sans font-semibold text-gray-200">{h.brand} • {h.productName}</h4>
                          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">{h.barcode} ({h.productType})</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-gray-500" />
                        <span className="text-[10px] font-mono text-gray-500">
                          {new Date(h.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 italic mt-3">No scans recorded on current storage cache.</p>
              )}
            </div>
          </div>
        )}

        {/* 8. COMPLIANCE BANNED TRACKING */}
        {activePage === 'banned' && (
          <BannedList />
        )}

        {/* 9. SIDE-BY-SIDE ANALYZER COMPARISON MODULE */}
        {activePage === 'compare' && (
          <CompareProducts />
        )}
      </main>

      {/* FOOTER SECTION */}
      <footer className="border-t border-teal-950/20 bg-[#040811] py-8 text-center text-xs font-mono text-gray-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#00c9b1] text-black font-extrabold flex items-center justify-center font-mono text-xs">
              V
            </div>
            <span className="text-xs uppercase font-sans font-black text-gray-300">VYOM INTELLIGENCE</span>
          </div>
          <div className="flex flex-wrap gap-4 text-[10px] uppercase font-bold justify-center">
            <button onClick={() => setActivePage('home')} className="hover:text-teal-400">Home</button>
            <button onClick={() => setActivePage('banned')} className="hover:text-teal-400">Banned Additives</button>
            <button onClick={() => setActivePage('compare')} className="hover:text-teal-400">Compare Grid</button>
            <button onClick={() => setActivePage('scan')} className="hover:text-teal-400">Scanner</button>
          </div>
          <p className="text-[10px]">PURA · Decoded with FSSAI, SCCS, and FDA standards.</p>
        </div>
      </footer>
    </div>
  );
}
