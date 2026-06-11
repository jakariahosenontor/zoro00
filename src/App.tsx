/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Transaction, Game } from './types';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import DepositTab from './components/DepositTab';
import WithdrawTab from './components/WithdrawTab';
import ProfileView from './components/ProfileView';
import GamesLobby from './components/GamesLobby';
import AviatorGame from './components/AviatorGame';
import FlyxGame from './components/FlyxGame';
import SlotsGame from './components/SlotsGame';
import WildBountyShowdown from './components/WildBountyShowdown';
import LiveChat from './components/LiveChat';
import { PROMOTIONAL_SLIDES, HOT_GAMES, LIVE_GAMES } from './data/games';
import { Play, Sparkles, MessageSquare, ShieldCheck, HelpCircle, Trophy, Globe, Flame, Settings, Landmark, Gamepad2, UserCircle, ChevronUp, ChevronRight, Phone, X, Gift } from 'lucide-react';
import { useLanguage } from './LanguageContext';

export default function App() {
  const { language, setLanguage, t } = useLanguage();
  
  // Brand name strictly locked to Zoro00
  const [appName, setAppName] = useState<string>('Zoro00');
  const [showSidebar, setShowSidebar] = useState(false);

  // Tab controllers: Home, Games lobby, Finance Deposit/Withdraw tabs, Profile tab
  const [currentTab, setCurrentTab] = useState<'home' | 'games' | 'withdraw' | 'profile'>('home');
  const [financialSection, setFinancialSection] = useState<'deposit' | 'withdraw'>('deposit');

  // Wallet persistent states
  const [balance, setBalance] = useState<number>(2450.00);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Simulation overlays
  const [activePlayGame, setActivePlayGame] = useState<Game | null>(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  // Auto playing promotional sliders
  const [activeSlide, setActiveSlide] = useState(0);

  // Initializing persistent databases from localStorage
  useEffect(() => {
    const savedBalance = localStorage.getItem('zoro_wallet_balance');
    const savedTx = localStorage.getItem('zoro_wallet_transactions');
    const savedBrand = localStorage.getItem('zoro_brand_skin');

    if (savedBalance) {
      setBalance(Number(savedBalance));
    } else {
      localStorage.setItem('zoro_wallet_balance', '2450.00');
    }

    if (savedTx) {
      setTransactions(JSON.parse(savedTx));
    } else {
      // Setup some luxury initial transaction history logs
      const defaultTx: Transaction[] = [
        {
          id: 'init-1',
          type: 'withdrawal',
          amount: 200.00,
          method: 'Bkash',
          status: 'success',
          date: 'yesterday'
        },
        {
          id: 'init-2',
          type: 'deposit',
          amount: 50.00,
          method: 'Nagad',
          status: 'success',
          date: '3 days ago'
        }
      ];
      setTransactions(defaultTx);
      localStorage.setItem('zoro_wallet_transactions', JSON.stringify(defaultTx));
    }

    setAppName('Zoro00');
  }, []);

  // Update states on any write wagers
  const updateWallet = (newBalance: number, newTxList: Transaction[]) => {
    setBalance(newBalance);
    setTransactions(newTxList);
    localStorage.setItem('zoro_wallet_balance', String(newBalance));
    localStorage.setItem('zoro_wallet_transactions', JSON.stringify(newTxList));
  };

  // Automated slider rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % PROMOTIONAL_SLIDES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  // Transaction Event Handle callbacks
  const handleDepositSuccess = (amount: number, provider: string) => {
    const freshTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'deposit',
      amount,
      method: provider,
      status: 'success',
      date: 'just now'
    };

    const newBalance = balance + amount;
    const newTxList = [freshTx, ...transactions];
    updateWallet(newBalance, newTxList);
  };

  const handleWithdrawRequest = (amount: number, provider: string): boolean => {
    if (amount > balance) return false;

    const freshTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'withdrawal',
      amount,
      method: provider,
      status: 'pending',
      date: 'just now'
    };

    const newBalance = balance - amount;
    const newTxList = [freshTx, ...transactions];
    updateWallet(newBalance, newTxList);

    // Auto-approve pending after 15 seconds to simulate system
    setTimeout(() => {
      const savedTx = localStorage.getItem('zoro_wallet_transactions');
      if (savedTx) {
        const currentList: Transaction[] = JSON.parse(savedTx);
        const updated = currentList.map(t => t.id === freshTx.id ? { ...t, status: 'success' } : t);
        setTransactions(updated);
        localStorage.setItem('zoro_wallet_transactions', JSON.stringify(updated));
      }
    }, 15000);

    return true;
  };

  // Playing simulation events
  const handleGameLoss = (betAmount: number) => {
    const newBalance = Math.max(0, balance - betAmount);
    const freshTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'loss',
      amount: betAmount,
      status: 'success',
      date: 'just now'
    };
    const newTxList = [freshTx, ...transactions];
    updateWallet(newBalance, newTxList);
  };

  const handleGameWin = (profit: number, coefMultiplier: number) => {
    const freshTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'win',
      amount: profit,
      method: `Multiplier x${coefMultiplier}`,
      status: 'success',
      date: 'just now'
    };

    const newBalance = balance + profit;
    const newTxList = [freshTx, ...transactions];
    updateWallet(newBalance, newTxList);
  };

  const handleLaunchGameSimulator = (game: Game) => {
    // Standard Aviator and Slot triggers
    if (game.id === 'aviator') {
      setActivePlayGame({ ...game, id: 'aviator' });
    } else if (game.id === 'flyx') {
      setActivePlayGame({ ...game, id: 'flyx' });
    } else if (game.id === 'wild_bounty_showdown') {
      setActivePlayGame({ ...game, id: 'wild_bounty_showdown' });
    } else if (game.id === 'slots' || game.id === 'diamond_slots' || game.id === 'super_ace') {
      setActivePlayGame({ ...game, id: 'slots' });
    } else {
      // Default other games to slots or Aviator depending on category
      if (game.category === 'slots' || game.id.includes('baccarat')) {
        setActivePlayGame({ ...game, id: 'slots', title: game.title });
      } else {
        setActivePlayGame({ ...game, id: 'aviator', title: game.title });
      }
    }
  };

  const toggleBrandSkin = () => {
    setAppName('Zoro00');
    localStorage.setItem('zoro_brand_skin', 'Zoro00');
    setShowSidebar(false);
  };

  return (
    <div className="min-h-screen bg-surface-dim font-sans overflow-x-hidden relative flex flex-col justify-between max-w-4xl mx-auto shadow-2xl border-x border-[#3f1754]/20 pb-20">
      
      {/* Top Banner App Bar */}
      <Header 
        balance={balance} 
        onNavigateTab={(tab) => {
          setCurrentTab(tab);
          if (tab === 'withdraw') {
            setFinancialSection('deposit');
          }
        }}
        appName={appName}
        onToggleSidebar={() => setShowSidebar(!showSidebar)}
      />

      {/* Brand Sidebar Settings Drawer */}
      {showSidebar && (
        <div className="fixed inset-0 bg-black/75 z-[60] flex animate-fade-in">
          <div className="bg-surface-deep w-[280px] border-r border-[#3f1754] h-full flex flex-col shadow-2xl relative overflow-y-auto hide-scrollbar">
            
            <div className="p-4 space-y-4 pb-20">
              
              {/* 2x3 Grid */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <button 
                  onClick={() => { setCurrentTab('withdraw'); setFinancialSection('deposit'); setShowSidebar(false); }}
                  className="bg-surface-light hover:bg-surface-bright border border-outline-variant/10 rounded-xl p-3 flex flex-col items-center justify-center transition-colors aspect-square gap-2 group"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-800 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                  </div>
                  <span className="text-xs font-semibold text-white mt-1">{language === 'bn' ? 'ডিপোজিট' : 'Deposit'}</span>
                </button>

                <button 
                  onClick={() => { setCurrentTab('withdraw'); setFinancialSection('withdraw'); setShowSidebar(false); }}
                  className="bg-surface-light hover:bg-surface-bright border border-outline-variant/10 rounded-xl p-3 flex flex-col items-center justify-center transition-colors aspect-square gap-2 group"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-700 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform" style={{ borderRadius: '14px' }}>
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                  </div>
                  <span className="text-xs font-semibold text-white mt-1">{language === 'bn' ? 'উত্তোলন করুন' : 'Withdraw'}</span>
                </button>

                <button className="bg-surface-light hover:bg-surface-bright border border-outline-variant/10 rounded-xl p-3 flex flex-col items-center justify-center transition-colors aspect-square gap-2 group">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-400 to-red-600 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform" style={{ borderRadius: '14px' }}>
                    <Gift className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-white mt-1">{language === 'bn' ? 'প্রমোশন' : 'Promotion'}</span>
                </button>

                <button className="bg-surface-light hover:bg-surface-bright border border-outline-variant/10 rounded-xl p-3 flex flex-col items-center justify-center transition-colors aspect-square gap-2 group text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-pink-600 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform" style={{ borderRadius: '14px' }}>
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  </div>
                  <span className="text-[10px] sm:text-xs font-semibold text-white mt-1 leading-tight">{language === 'bn' ? 'আমন্ত্রণ করুন & উপার্জন করুন' : 'Invite & Earn'}</span>
                </button>

                <button className="bg-surface-light hover:bg-surface-bright border border-outline-variant/10 rounded-xl p-3 flex flex-col items-center justify-center transition-colors aspect-square gap-2 group">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform" style={{ borderRadius: '14px' }}>
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-white mt-1">{language === 'bn' ? 'পুরস্কার' : 'Reward'}</span>
                </button>

                <button className="bg-surface-light hover:bg-surface-bright border border-outline-variant/10 rounded-xl p-3 flex flex-col items-center justify-center transition-colors aspect-square gap-2 group">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform" style={{ borderRadius: '14px' }}>
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <span className="text-xs font-semibold text-white mt-1">{language === 'bn' ? 'ক্যাশব্যাক' : 'Cashback'}</span>
                </button>
              </div>

              {/* List Actions */}
              <div className="space-y-3 mt-6">
                <button 
                  onClick={() => { setCurrentTab('games'); setShowSidebar(false); }}
                  className="w-full bg-gradient-to-r from-[#4A1078] to-[#300C4D] hover:from-[#5b1591] hover:to-[#3e0f61] rounded-xl p-4 flex items-center justify-between transition-colors shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <Gamepad2 className="w-5 h-5 text-white" />
                    <span className="font-semibold text-sm text-white">{language === 'bn' ? 'খেলার কেন্দ্র' : 'Game Center'}</span>
                  </div>
                  <ChevronUp className="w-5 h-5 text-white/50" />
                </button>

                <button 
                  onClick={() => { setCurrentTab('profile'); setShowSidebar(false); }}
                  className="w-full bg-gradient-to-r from-[#4A1078] to-[#300C4D] hover:from-[#5b1591] hover:to-[#3e0f61] rounded-xl p-4 flex items-center justify-between transition-colors shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <UserCircle className="w-5 h-5 text-white" />
                    <span className="font-semibold text-sm text-white">{language === 'bn' ? 'সদস্য' : 'Member'}</span>
                  </div>
                  <ChevronUp className="w-5 h-5 text-white/50" />
                </button>

                <button 
                  onClick={() => { setIsSupportOpen(true); setShowSidebar(false); }}
                  className="w-full bg-gradient-to-r from-[#4A1078] to-[#300C4D] hover:from-[#5b1591] hover:to-[#3e0f61] rounded-xl p-4 flex items-center justify-between transition-colors shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-white" />
                    <span className="font-semibold text-sm text-white">{language === 'bn' ? 'গ্রাহক সেবা' : 'Customer Service'}</span>
                  </div>
                </button>
              </div>

              {/* Bottom Help Section */}
              <div className="mt-8">
                <button className="w-full bg-surface-light border border-surface-bright rounded-xl p-4 flex items-center justify-between transition-colors hover:bg-surface-container-highest">
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-[#8854c0]" />
                    <span className="font-semibold text-sm text-white">{language === 'bn' ? 'সাহায্য কেন্দ্র' : 'Help Center'}</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/30" />
                </button>
              </div>

              {/* Language Switcher Button Row requested by user */}
              <div className="space-y-3 mt-6">
                <div className="grid grid-cols-2 gap-2 p-1 bg-surface-container rounded-xl border border-outline-variant/10">
                  <button
                    onClick={() => setLanguage('bn')}
                    className={`py-2 text-center rounded-lg font-bold text-xs uppercase transition-all outline-none ${
                      language === 'bn'
                        ? 'bg-primary text-on-primary shadow-md font-extrabold'
                        : 'text-on-surface-variant hover:text-white hover:bg-white/5'
                    }`}
                  >
                    বাংলা
                  </button>
                  <button
                    onClick={() => setLanguage('en')}
                    className={`py-2 text-center rounded-lg font-bold text-xs uppercase transition-all outline-none ${
                      language === 'en'
                        ? 'bg-primary text-on-primary shadow-md font-extrabold'
                        : 'text-on-surface-variant hover:text-white hover:bg-white/5'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

            </div>
          </div>
          
          <div className="flex-1 relative cursor-pointer" onClick={() => setShowSidebar(false)}>
            <div className="absolute top-4 right-4 bg-black/50 p-2 rounded-full">
               <X className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      )}

      {/* Main Area */}
      <main className="mt-16 flex-1 flex flex-col">
        
        {/* Tab: HOME (Unified Screen 1 and 4 Layouts) */}
        {currentTab === 'home' && (
          <div className="space-y-4 flex-1 animate-fade-in">
            {/* Promo Slider Carousel */}
            <section className="relative w-full overflow-hidden aspect-[16/9] md:aspect-[16/7] bg-surface-deep border-b border-primary/10 select-none">
              <div className="w-full h-full flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
                {PROMOTIONAL_SLIDES.map((slide, idx) => (
                  <div key={slide.id} className="min-w-full w-full h-full relative font-display">
                    <img alt={slide.title} className="w-full h-full object-cover opacity-90 animate-slide-right" src={slide.image} />
                    <div className="absolute inset-0 hero-gradient flex flex-col justify-end p-4 pb-8">
                      <div className="animate-slide-left opacity-0 [animation-fill-mode:forwards] delay-200">
                        {slide.tag && (
                          <div className="flex items-center gap-1.5 mb-1.5 select-none">
                            <span className="text-[10px] font-display font-black tracking-[0.2em] text-primary uppercase bg-primary-container/20 px-2 py-0.5 rounded">
                              {slide.tag}
                            </span>
                          </div>
                        )}
                        <h2 className="font-display text-xl leading-tight text-white font-black italic uppercase tracking-tighter mb-1 select-text">
                          {slide.title}
                        </h2>
                        <p className="text-primary font-bold text-[10px] uppercase tracking-wider mb-3 leading-none opacity-90">
                          {slide.subtitle}
                        </p>
                        
                        <button 
                          onClick={() => {
                            if (slide.linkGameId === 'slots') {
                              handleLaunchGameSimulator({ id: 'slots', title: 'Diamond Slots', category: 'slots', image: '' });
                            } else if (slide.linkGameId === 'aviator' || slide.linkGameId === '9wickets_sports') {
                              handleLaunchGameSimulator({ id: 'aviator', title: 'Aviator', category: 'hot', image: '' });
                            } else {
                              setCurrentTab('games');
                            }
                          }}
                          className="bg-gradient-to-r from-gold-gradient-start to-[#ffd27d] text-on-primary font-display font-extrabold text-[10px] tracking-wider px-5 py-2 rounded-full uppercase active:scale-95 transition-transform"
                        >
                          {slide.actionText}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Slider Dots indicators */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                {PROMOTIONAL_SLIDES.map((_, dotIdx) => (
                  <button
                    key={dotIdx}
                    onClick={() => setActiveSlide(dotIdx)}
                    className={`h-1.5 rounded-full transition-all duration-300 outline-none ${
                      activeSlide === dotIdx ? 'w-5 bg-primary' : 'w-1.5 bg-surface-variant'
                    }`}
                  />
                ))}
              </div>
            </section>

            {/* Hot Games Section Component */}
            <section className="py-2 px-4 space-y-3">
              <div className="flex justify-between items-center mb-1">
                <h3 className="font-display font-extrabold text-sm text-on-surface uppercase tracking-wider">
                  {t('hotGames')}
                </h3>
                <button 
                  onClick={() => setCurrentTab('games')}
                  className="text-primary font-display font-extrabold text-[10px] tracking-widest uppercase hover:underline"
                >
                  {t('viewAll')}
                </button>
              </div>

              {/* Featured Aviator Large card */}
              <div 
                onClick={() => handleLaunchGameSimulator(HOT_GAMES[0])}
                className="relative w-full aspect-[16/10] bg-surface-container-highest rounded-2xl overflow-hidden border border-[#ffc880]/15 shadow-xl group active:scale-[0.99] transition-transform cursor-pointer"
              >
                <img alt="Aviator Live" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src={HOT_GAMES[0].image} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-win-green font-display font-black text-[10px] tracking-widest uppercase mb-1 block animate-pulse">
                        HOT FEATURED • TAP TO WAGER
                      </span>
                      <h3 className="font-display font-black text-lg text-white italic uppercase">{HOT_GAMES[0].title}</h3>
                    </div>
                    <button className="bg-primary text-on-primary font-display font-black text-xs px-4 py-1.5 rounded-full select-none">
                      {t('playNow')}
                    </button>
                  </div>
                </div>
              </div>

              {/* 2-Column Grid matching screenshots */}
              <div className="grid grid-cols-2 gap-3.5 mt-4">
                {HOT_GAMES.slice(1, 5).map(game => (
                  <div 
                    key={game.id}
                    onClick={() => handleLaunchGameSimulator(game)}
                    className="flex flex-col gap-1.5 group cursor-pointer"
                  >
                    <div className="aspect-square bg-surface-container-highest rounded-2xl overflow-hidden border border-outline-variant/10 relative active:scale-95 transition-all">
                      <img alt={game.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src={game.image} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end justify-center pb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="bg-primary text-on-primary font-display font-bold text-[9px] px-2 py-0.5 rounded shadow uppercase">
                          LAUNCH Game
                        </span>
                      </div>
                    </div>
                    <span className="font-display text-[11px] font-bold text-on-surface text-center truncate uppercase tracking-wide">
                      {game.title}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Live Sports Matches and Casino Lobby Component */}
            <section className="py-2 px-4 pb-20 space-y-3">
              <h3 className="font-display font-extrabold text-sm text-on-surface uppercase tracking-wider">
                👑 Live Dealer Matches
              </h3>

              <div className="grid grid-cols-2 gap-3.5">
                {LIVE_GAMES.slice(0, 4).map(game => (
                  <div 
                    key={game.id}
                    onClick={() => handleLaunchGameSimulator(game)}
                    className="flex flex-col gap-1.5 group cursor-pointer"
                  >
                    <div className="aspect-square bg-surface-container-highest rounded-2xl overflow-hidden border border-outline-variant/10 relative active:scale-95 transition-all">
                      <img alt={game.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src={game.image} />
                      <div className="absolute top-2 left-2">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse-red inline-block"></span>
                      </div>
                    </div>
                    <span className="font-display text-[11px] font-bold text-on-surface text-center truncate uppercase tracking-wide">
                      {game.title}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Tab: GAMES LOBBY (Unified Screen 3 layout) */}
        {currentTab === 'games' && (
          <div className="p-4 flex-1 animate-fade-in">
            <GamesLobby onPlayGame={(game) => handleLaunchGameSimulator(game)} />
          </div>
        )}

        {/* Tab: FINANCIAL WALLET CENTER (Unified Screen 2 layout) */}
        {currentTab === 'withdraw' && (
          <div className="p-4 flex-1 space-y-4 animate-fade-in font-sans">
            
            {/* Wallet Header Banner ad */}
            <section>
              <div className="relative w-full aspect-[21/9] rounded-2xl overflow-hidden shadow-xl border border-outline-variant/20 bg-surface-container-low select-none">
                <img 
                  alt="Zoro00 Wallet" 
                  className="w-full h-full object-cover opacity-90"
                  src={
                    financialSection === 'deposit'
                      ? "https://lh3.googleusercontent.com/aida-public/AB6AXuC2ht3mQs5y7IkMIr3KGJje6M61sZ1YcK1kDLt0Pn4zNccl_yzcdnWjpxoJAxb2PS2EZaxjvGGBD5Q4Ej-K35ci64LvPSbsXd6yJtdQ3qm1uFlva_LNYf1qoUHKZB5tI5cmmBJXTwSbDv4kNZP7GJdDrmJfrTgo8xElIB8Otzo8QhL35GFphE4_Wts_84CkExTRGj4NXZMWfwK8CL7FWioJ36SAskm3KoHril83xp0Ed04Ckj97hV9NQJi3DMU2qabQLXN_WNup_QE"
                      : "https://lh3.googleusercontent.com/aida-public/AB6AXuAQE_8Vy92njxoGHxpWZgiWTuzb1h9mVtlKEFBFLiz0zDX1BQRjHsQcU18VKRNAVoiKWRato-P_1XVdcN7UX9HdzLYpipWgHkzMym9JFvgKLrzlw92VPy9zoAFMC120JhRT6dGYuNl0NmGnEMprmHbvZCX5pfwlkYvcqs14Dp3cnl7ikoOxJx7HkfARsDO5H4q8UcQ6YKw0n42UmYYvdXHjEw2yy2HkNuIgEL2pCW_FS_Ak-i_OeaVhEIZ-s8zH1_bAtRuXJuNjD3g"
                  }
                />
              </div>
            </section>

            {/* Deposit vs Withdraw tabs toggles */}
            <div className="flex p-1 bg-surface-container-highest rounded-xl select-none font-display">
              <button 
                onClick={() => setFinancialSection('deposit')}
                className={`flex-1 py-3 text-center rounded-lg font-bold text-xs uppercase transition-all outline-none ${
                  financialSection === 'deposit' 
                    ? 'bg-primary-container text-on-primary-container shadow-md' 
                    : 'text-on-surface-variant hover:text-white'
                }`}
              >
                {t('deposit')}
              </button>
              <button 
                onClick={() => setFinancialSection('withdraw')}
                className={`flex-1 py-3 text-center rounded-lg font-bold text-xs uppercase transition-all outline-none ${
                  financialSection === 'withdraw' 
                    ? 'bg-primary-container text-on-primary-container shadow-md' 
                    : 'text-on-surface-variant hover:text-white'
                }`}
              >
                {t('withdraw')}
              </button>
            </div>

            {/* Display matched sections */}
            {financialSection === 'deposit' ? (
              <DepositTab onDepositSuccess={handleDepositSuccess} />
            ) : (
              <WithdrawTab 
                balance={balance} 
                transactions={transactions} 
                onWithdrawRequest={handleWithdrawRequest} 
              />
            )}
          </div>
        )}

        {/* Tab: PROFILE VIEW (Unified Screen 5 layout) */}
        {currentTab === 'profile' && (
          <div className="p-4 flex-1 animate-fade-in">
            <ProfileView 
              balance={balance} 
              transactions={transactions} 
              onNavigateTab={(tab) => {
                setCurrentTab(tab);
                if (tab === 'withdraw') {
                  setFinancialSection('deposit');
                }
              }}
              onOpenSupport={() => setIsSupportOpen(true)}
            />
          </div>
        )}

      </main>

      {/* Global Interactive game simulator overlays */}
      {activePlayGame && activePlayGame.id === 'aviator' && (
        <AviatorGame 
          balance={balance} 
          onGameWin={handleGameWin}
          onGameLoss={handleGameLoss}
          onClose={() => setActivePlayGame(null)}
        />
      )}

      {activePlayGame && activePlayGame.id === 'flyx' && (
        <FlyxGame 
          balance={balance} 
          onGameWin={handleGameWin}
          onGameLoss={handleGameLoss}
          onClose={() => setActivePlayGame(null)}
        />
      )}

      {activePlayGame && activePlayGame.id === 'wild_bounty_showdown' && (
        <WildBountyShowdown 
          balance={balance} 
          onGameWin={handleGameWin}
          onGameLoss={handleGameLoss}
          onClose={() => setActivePlayGame(null)}
        />
      )}

      {activePlayGame && activePlayGame.id === 'slots' && (
        <SlotsGame 
          balance={balance} 
          onGameWin={handleGameWin}
          onGameLoss={handleGameLoss}
          onClose={() => setActivePlayGame(null)}
        />
      )}

      {/* Float support chat simulator bottom right */}
      <button 
        onClick={() => setIsSupportOpen(true)}
        className="fixed bottom-20 right-4 w-12 h-12 bg-gradient-to-tr from-gold-gradient-start to-gold-gradient-end text-on-primary-container rounded-full shadow-2xl flex items-center justify-center active:scale-90 hover:scale-105 transition-all z-40 border border-white/20 select-none animate-bounce"
        style={{ animationDuration: '4s' }}
      >
        <MessageSquare className="w-5 h-5" />
      </button>

      {/* support chat dialog modal component */}
      <LiveChat 
        isOpen={isSupportOpen} 
        onClose={() => setIsSupportOpen(false)} 
        onTriggerDeposit={() => {
          setCurrentTab('withdraw');
          setFinancialSection('deposit');
        }}
      />

      {/* Bottom Layout Navigation Bar component */}
      <BottomNav currentTab={currentTab} onTabChange={setCurrentTab} />

    </div>
  );
}
