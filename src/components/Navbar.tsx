import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ScanLine, 
  User as UserIcon, 
  BookOpen, 
  Coins, 
  Heart, 
  Menu, 
  X, 
  Scale, 
  Sparkles, 
  LogOut, 
  LogIn, 
  Compass,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { getCurrentUser, logoutUser } from '../utils/database';
import { User } from '../types';

interface NavbarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  activeCategory: 'food' | 'cosmetic';
  setActiveCategory: (cat: 'food' | 'cosmetic') => void;
}

export default function Navbar({ 
  activePage, 
  setActivePage, 
  activeCategory, 
  setActiveCategory 
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const fetchUser = () => {
    setUser(getCurrentUser());
  };

  useEffect(() => {
    fetchUser();
    // Listen for custom login/logout triggers
    window.addEventListener('vyom_auth_changed', fetchUser);
    return () => window.removeEventListener('vyom_auth_changed', fetchUser);
  }, []);

  const handleLogout = () => {
    logoutUser();
    fetchUser();
    window.dispatchEvent(new Event('vyom_auth_changed'));
    setActivePage('home');
    setIsOpen(false);
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Compass },
    { id: 'search', label: 'Search Ingredients', icon: Search },
    { id: 'scan', label: 'Scan Barcode', icon: ScanLine },
    { id: 'compare', label: 'Compare Products', icon: Scale },
    { id: 'banned', label: 'Banned Ingredients', icon: BookOpen },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-[#0a0f1a]/80 backdrop-blur-md border-b border-white/5 px-6 md:px-12 py-4 flex items-center justify-between" id="vyom-navbar">
      {/* BRAND LOGO */}
      <div 
        className="flex items-center gap-3 cursor-pointer select-none group"
        onClick={() => setActivePage('home')}
      >
        <span className="text-2xl font-bold tracking-tighter text-white">vyom</span>
      </div>

      {/* CENTER DOCK: DESKTOP CATEGORY TOGGLE */}
      {['home', 'search', 'scan'].includes(activePage) && (
        <div className="hidden md:flex items-center bg-white/5 border border-white/10 p-1 rounded-full">
          <button 
            onClick={() => {
              setActiveCategory('food');
              if (activePage === 'search') setActivePage('search');
            }}
            className={`px-6 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              activeCategory === 'food' 
                ? 'bg-[#00c9b1] text-[#0a0f1a] font-bold shadow-lg shadow-[#00c9b1]/20' 
                : 'text-white/60 hover:text-white'
            }`}
          >
            🍎 Food
          </button>
          <button 
            onClick={() => {
              setActiveCategory('cosmetic');
              if (activePage === 'search') setActivePage('search');
            }}
            className={`px-6 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              activeCategory === 'cosmetic' 
                ? 'bg-[#00c9b1] text-[#0a0f1a] font-bold shadow-lg shadow-[#00c9b1]/20' 
                : 'text-white/60 hover:text-white'
            }`}
          >
            💄 Cosmetics
          </button>
        </div>
      )}

      {/* DESKTOP NAV ITEMS */}
      <div className="hidden xl:flex items-center gap-6">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id || (item.id === 'search' && activePage.startsWith('search'));
          return (
            <button
              key={item.id}
              onClick={() => {
                setActivePage(item.id);
                setIsOpen(false);
              }}
              className={`flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider transition-colors duration-200 ${
                isActive 
                  ? 'text-[#00c9b1] font-bold border-b border-[#00c9b1]/50 pb-0.5' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* USER PROFILE & ACTIONS DOCK */}
      <div className="flex items-center gap-3">
        {user ? (
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActivePage('saved')}
              className={`p-2 rounded-lg bg-white/5 border ${activePage === 'saved' ? 'border-[#00c9b1] text-[#00c9b1] bg-white/10' : 'border-white/10 text-white/60 hover:text-white hover:bg-white/10'} transition-all`}
              title="Saved Products"
            >
              <Heart className="w-4 h-4 fill-current" />
            </button>
            <button 
              onClick={() => setActivePage('profile')}
              className={`flex items-center gap-2 px-3 py-1.5 bg-white/5 border ${activePage === 'profile' ? 'border-[#00c9b1]' : 'border-white/10'} rounded-lg transition-all text-xs font-mono hover:bg-white/10`}
            >
              <img 
                src={user.avatarUrl} 
                alt={user.name} 
                className="w-5 h-5 rounded-full object-cover border border-[#00c9b1]/40"
                referrerPolicy="no-referrer"
              />
              <span className="text-white/80 hidden md:inline max-w-[110px] truncate text-left">{user.name.split(' ')[0]}</span>
            </button>
            <button 
              onClick={handleLogout}
              className="p-2 text-white/60 hover:text-red-400 bg-red-950/10 border border-white/5 rounded-lg hover:bg-red-950/20 transition-all hidden md:flex"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setActivePage('auth')}
            className="flex items-center gap-1.5 px-4 py-2 border border-[#00c9b1]/30 bg-[#00c9b1]/10 hover:bg-[#00c9b1] hover:text-[#0a0f1a] text-[#00c9b1] rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-lg shadow-[#00c9b1]/15"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In
          </button>
        )}

        {/* HAMBURGER TRIGGER (MOBILE/TABLET) */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="xl:hidden p-2 bg-white/5 border border-white/10 rounded-lg text-white/60 hover:text-white"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* SLIDEOUT MOBILE NAVIGATION DRAWER */}
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 xl:hidden" onClick={() => setIsOpen(false)}>
          <div 
            className="absolute right-0 top-0 h-full w-72 bg-[#0a0f1a]/95 backdrop-blur-xl border-l border-white/10 p-6 flex flex-col justify-between shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <span className="font-mono text-xs uppercase tracking-widest text-[#00c9b1] font-bold">NAVIGATION</span>
                <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* MOBILE CATEGORY SELECTION */}
              {['home', 'search', 'scan'].includes(activePage) && (
                <div className="flex bg-white/5 border border-white/10 p-0.5 rounded-lg w-full">
                  <button 
                    onClick={() => {
                      setActiveCategory('food');
                      setIsOpen(false);
                    }}
                    className={`flex-1 py-1.5 text-center text-[11px] font-bold tracking-wider uppercase rounded ${
                      activeCategory === 'food' ? 'bg-[#00c9b1] text-[#0a0f1a]' : 'text-white/60'
                    }`}
                  >
                    🍎 FOOD
                  </button>
                  <button 
                    onClick={() => {
                      setActiveCategory('cosmetic');
                      setIsOpen(false);
                    }}
                    className={`flex-1 py-1.5 text-center text-[11px] font-bold tracking-wider uppercase rounded ${
                      activeCategory === 'cosmetic' ? 'bg-[#00c9b1] text-[#0a0f1a]' : 'text-white/60'
                    }`}
                  >
                    💄 COSMETICS
                  </button>
                </div>
              )}

              {/* MOBILE MENUS list */}
              <div className="flex flex-col gap-2.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id || (item.id === 'search' && activePage.startsWith('search'));
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActivePage(item.id);
                        setIsOpen(false);
                      }}
                      className={`flex items-center gap-3 w-full text-left px-3 py-3 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors border ${
                        isActive 
                          ? 'bg-[#00c9b1]/15 border-[#00c9b1]/35 text-[#00c9b1]' 
                          : 'border-transparent text-white/60 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#00c9b1]/80" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* MOBILE BOTTOM CONTAINER */}
            <div className="space-y-4">
              {user ? (
                <div className="border-t border-white/5 pt-4">
                  <div className="flex items-center gap-3 mb-4">
                    <img 
                      src={user.avatarUrl} 
                      alt="" 
                      className="w-8 h-8 rounded-full border border-[#00c9b1]/40"
                    />
                    <div>
                      <h4 className="text-xs font-mono text-white max-w-[180px] truncate">{user.name}</h4>
                      <p className="text-[10px] font-mono text-white/40 truncate">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-2.5">
                    <button 
                      onClick={() => {
                        setActivePage('profile');
                        setIsOpen(false);
                      }}
                      className="flex-1 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[10px] font-mono uppercase tracking-widest text-[#00c9b1] text-center font-bold"
                    >
                      Settings
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="px-3.5 py-1.5 bg-red-950/10 border border-white/5 hover:bg-red-950/20 rounded-lg text-center text-red-400"
                    >
                      <LogOut className="w-3.5 h-3.5 inline animate-pulse" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-t border-white/5 pt-4">
                  <button 
                    onClick={() => {
                      setActivePage('auth');
                      setIsOpen(false);
                    }}
                    className="w-full text-center py-2.5 bg-[#00c9b1] text-[#0a0f1a] font-bold uppercase text-xs tracking-widest rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-[#00c9b1]/15"
                  >
                    <LogIn className="w-4 h-4" />
                    Sign In to Vyom
                  </button>
                </div>
              )}
              <div className="text-center text-[9px] font-mono text-white/20">
                VYOM © 2026 · INGREDIENT INTELLIGENCE
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
