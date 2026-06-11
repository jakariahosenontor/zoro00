import React, { useState, useEffect, useRef } from 'react';
import { Game } from '../types';
import { useLanguage } from '../LanguageContext';
import { X, Award, TrendingUp } from 'lucide-react';
import FlightCanvas from './FlightCanvas';

interface AviatorGameProps {
  balance: number;
  onGameWin: (profit: number, multiplier: number) => void;
  onGameLoss: (betAmount: number) => void;
  onClose: () => void;
}

export default function AviatorGame({ balance, onGameWin, onGameLoss, onClose }: AviatorGameProps) {
  const { t, language, formatCurrency, currencySymbol } = useLanguage();
  const [gameState, setGameState] = useState<'idle' | 'flying' | 'crashed'>('idle');
  const [winStatus, setWinStatus] = useState<'none' | 'won'>('none');
  const [lastWinInfo, setLastWinInfo] = useState<{profit: number, mult: number} | null>(null);
  const [betAmount, setBetAmount] = useState<string>('50');
  const [autoBetEnabled, setAutoBetEnabled] = useState<boolean>(false);
  const [autoCashOut, setAutoCashOut] = useState<string>('');
  const [multiplier, setMultiplier] = useState<number>(1.00);
  const [crashPoint, setCrashPoint] = useState<number>(1.00);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Real-time counter refs for WebGL 60FPS sync
  const rafRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const lastUiUpdateRef = useRef<number>(0);
  const multiplierRef = useRef<number>(1.00);
  const winStatusRef = useRef<'none' | 'won'>('none');
  const autoCashOutRef = useRef<number>(0);
  const autoBetRef = useRef<boolean>(false);

  useEffect(() => {
    winStatusRef.current = winStatus;
  }, [winStatus]);

  useEffect(() => {
    autoCashOutRef.current = Number(autoCashOut) || 0;
  }, [autoCashOut]);

  useEffect(() => {
    autoBetRef.current = autoBetEnabled;
  }, [autoBetEnabled]);

  // Auto-restart on crash
  useEffect(() => {
    if (gameState === 'crashed') {
      const timer = setTimeout(() => {
        setGameState('idle');
        setWinStatus('none');
        setLastWinInfo(null);
        setMultiplier(1.00);
        multiplierRef.current = 1.00;
        
        // Handle Auto Bet
        if (autoBetRef.current) {
           setTimeout(() => {
              document.getElementById('place-bet-btn')?.click();
           }, 500);
        }
      }, 3500); 
      return () => clearTimeout(timer);
    }
  }, [gameState]);

  const handlePlaceBet = () => {
    if (gameState !== 'idle') return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    
    setErrorMsg('');
    const wager = Number(betAmount);

    if (wager < 1 || wager > 100000) {
      setErrorMsg(language === 'bn' ? 'বাজির পরিমাণ ১ থেকে ১০০০০০ এর মধ্যে হতে হবে।' : 'Wager must be between 1 and 100000.');
      return;
    }

    if (wager > balance) {
      setErrorMsg(language === 'bn' ? 'এই বাজি ধরার জন্য আপনার পর্যাপ্ত ব্যালেন্স নেই।' : 'Insufficient balance funds to cover this bet.');
      return;
    }

    const rand = Math.random();
    let computedCrash = 1.00;
    if (rand < 0.1) {
      computedCrash = 1.00 + parseFloat((Math.random() * 0.15).toFixed(2));
    } else if (rand < 0.5) {
      computedCrash = 1.15 + parseFloat((Math.random() * 1.5).toFixed(2));
    } else if (rand < 0.85) {
      computedCrash = 2.65 + parseFloat((Math.random() * 4.5).toFixed(2));
    } else {
      computedCrash = 7.15 + parseFloat((Math.random() * 15.0).toFixed(2));
    }

    onGameLoss(wager);
    setCrashPoint(computedCrash);
    
    setMultiplier(1.00);
    multiplierRef.current = 1.00;
    startTimeRef.current = 0;
    lastUiUpdateRef.current = 0;
    setGameState('flying');

    const flightLoop = (time: number) => {
      rafRef.current = requestAnimationFrame(flightLoop);
      if (startTimeRef.current === 0) startTimeRef.current = time;
      
      const elapsed = time - startTimeRef.current;
      const seconds = Math.max(0, elapsed / 1000);
      
      // Calculate smooth continuous exponential multiplier
      const currentMult = 1.00 + Math.pow(seconds, 1.4) * 0.15;

      // Auto Cashout logic inside the render loop
      if (autoCashOutRef.current >= 1.01 && currentMult >= autoCashOutRef.current && winStatusRef.current !== 'won') {
         const cashOutMult = autoCashOutRef.current;
         const profit = Math.round(wager * cashOutMult);
         onGameWin(profit, cashOutMult);
         setWinStatus('won');
         setLastWinInfo({ profit, mult: cashOutMult });
      }

      if (currentMult >= computedCrash) {
        cancelAnimationFrame(rafRef.current);
        setGameState('crashed');
        setMultiplier(computedCrash);
        multiplierRef.current = computedCrash;
      } else {
        multiplierRef.current = currentMult;
        // Limit React UI state updates to roughly 30fps to avoid blocking the main thread while canvas renders 60fps
        if (time - lastUiUpdateRef.current > 33) {
          setMultiplier(currentMult);
          lastUiUpdateRef.current = time;
        }
      }
    };
    rafRef.current = requestAnimationFrame(flightLoop);
  };

  const handleCashOut = () => {
    if (gameState !== 'flying' || winStatus === 'won') return;
    
    // Explicit sync from Ref guaranteeing highest precise state capture
    const currentMultAtClick = multiplierRef.current;
    
    const profit = Math.round(Number(betAmount) * currentMultAtClick);
    onGameWin(profit, currentMultAtClick);
    setWinStatus('won');
    setLastWinInfo({ profit, mult: currentMultAtClick });
  };

  useEffect(() => {
    return () => {
       cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#0b0c10] border border-red-500/30 rounded-2xl w-full max-w-lg overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.15)] flex flex-col h-[520px]">
        {/* Game Header */}
        <div className="bg-[#12141c] border-b border-red-500/20 p-4 flex justify-between items-center shrink-0 z-10">
          <div className="flex items-center gap-2">
            <span className="bg-red-600 text-white font-display font-black text-xs px-2.5 py-1 rounded italic tracking-wider animate-pulse flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] text-on-surface-variant uppercase font-bold tracking-wider leading-none mb-1">
                {language === 'bn' ? 'ব্যালেন্স' : 'BALANCE'}
              </span>
              <span className="text-white font-mono font-bold text-sm leading-none bg-surface-container/50 px-2 py-1 rounded border border-outline-variant/10">
                {formatCurrency(balance)}
              </span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-on-surface-variant hover:text-white p-1 hover:bg-surface-bright/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Game Canvas Area - WebGL driven bounds */}
        <div className="flex-1 bg-[#07080c] relative flex flex-col overflow-hidden border-b border-outline-variant/10 select-none">
          
          <FlightCanvas 
            gameState={gameState} 
            multiplierRef={multiplierRef} 
            planeImgUrl="https://i.ibb.co.com/sctqSHM/IMG-20251109-060111.png"
          />

          {/* Foreground Overlay HUD Graphics */}
          <div className="absolute inset-0 p-6 pointer-events-none flex flex-col items-center justify-center">

            {gameState === 'idle' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                <div className="space-y-1 mt-4">
                  <img 
                    src="https://i.ibb.co.com/wZ5ZQgts/unnamed-2-removebg-preview.png" 
                    alt="UFC Aviator" 
                    className="w-48 mx-auto object-contain mb-4 drop-shadow-xl" 
                  />
                  <p className="text-on-surface-variant text-xs max-w-sm px-4 bg-black/60 py-2 rounded-lg backdrop-blur-sm border border-outline-variant/10">
                    {language === 'bn' ? 'আপনার বাজি স্থাপন করুন, আরোহী বক্ররেখাটি পর্যবেক্ষণ করুন এবং বিমানটি স্ক্রিন থেকে উড়ে যাওয়ার আগে ক্যাশআউট করুন!' : 'Place your wager, monitor the climbing curve, and cash out before the plane flies off-screen! Our audited crash logic promises extreme multipliers.'}
                  </p>
                </div>
              </div>
            )}

            {gameState === 'flying' && (
              <div className="absolute top-4 left-4 z-10 flex flex-col items-start pointer-events-none">
                {/* Corner Quick HUD */}
                <div className="text-left bg-black/40 px-5 py-2.5 rounded-2xl backdrop-blur-md border border-white/5">
                  <p className="text-red-500 font-display font-black text-5xl tracking-widest leading-none drop-shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse inline-block font-mono">
                    {multiplier.toFixed(2)}x
                  </p>
                  <span className="text-[10px] block text-on-surface-variant uppercase tracking-wider font-semibold mt-1">
                    {language === 'bn' ? 'চলতি লাভ' : 'Current Winnings'}
                  </span>
                  <span className="text-xs block text-win-green font-bold tracking-wide mt-1 bg-win-green/10 px-2 py-0.5 rounded inline-flex border border-win-green/20">
                    {language === 'bn' ? 'মূল্য' : 'VALUE'}: {formatCurrency(Number(betAmount) * multiplier, true)}
                  </span>
                </div>
                {winStatus === 'won' && lastWinInfo && (
                  <div className="mt-3 bg-win-green text-[#052e16] px-4 py-2 rounded-full font-bold text-sm animate-pulse shadow-[0_0_20px_rgba(34,197,94,0.4)] flex items-center gap-2 border-2 border-[#052e16]">
                     <Award className="w-4 h-4 fill-current" />
                     {language === 'bn' ? 'সফল ক্যাশআউট!' : 'CASHED OUT!'} +{formatCurrency(lastWinInfo.profit, true)}
                  </div>
                )}
              </div>
            )}

            {gameState === 'crashed' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 bg-black/60 w-full h-full">
                <div className="text-secondary font-display font-black text-5xl tracking-tight uppercase italic drop-shadow-[0_0_20px_rgba(239,68,68,0.6)] animate-bounce relative z-10">
                  💥 {language === 'bn' ? 'উড়ে চলে গেল!' : 'Flew Away!'}
                </div>
                <div className="space-y-1 bg-[#12141c]/90 px-6 py-4 rounded-2xl border border-red-500/20 shadow-2xl relative z-10 backdrop-blur-md">
                  <p className="text-white text-base">
                    {language === 'bn' ? 'বিমানটি ক্র্যাশ করেছে' : 'The prop plane has crashed landed at'} <span className="text-secondary font-extrabold font-mono text-xl">{multiplier.toFixed(2)}x</span> {language === 'bn' ? 'গুণকে।' : 'multiplier.'}
                  </p>
                  {winStatus === 'won' ? (
                     <p className="text-win-green font-bold text-xs mt-2 bg-win-green/10 px-3 py-1 rounded inline-block">
                       {language === 'bn' ? `আপনি এই ফ্লাইটে জয়ী হয়েছেন: ` : `You won on this flight: `}
                       {formatCurrency(lastWinInfo?.profit || 0)}
                     </p>
                  ) : (
                     <p className="text-red-500/80 font-bold text-xs mt-2">
                       {language === 'bn' ? `আপনার ${formatCurrency(Number(betAmount))} বাজিটি উড়ে চলে গেছে। পরবর্তী ফ্লাইটে চেষ্টা করুন!` : `Wager of ${formatCurrency(Number(betAmount))} lost on this flight. Better luck next takeoff!`}
                     </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Input controls board */}
        <div className="bg-[#1e2029] p-4 shrink-0 z-10 border-t border-outline-variant/10 shadow-[0_-10px_20px_rgba(0,0,0,0.4)]">
          <div className="grid grid-cols-2 gap-3 mb-3">
            {/* Bet Input */}
            <div>
              <label className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider block mb-1 font-sans">
                {language === 'bn' ? `বাজির পরিমাণ (${currencySymbol})` : `WAGER AMOUNT (${currencySymbol})`}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary font-bold font-mono">{currencySymbol}</span>
                <input
                  type="number"
                  disabled={gameState === 'flying'}
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  className="w-full bg-[#0b0c10] border border-outline-variant/20 rounded-xl pl-9 pr-3 py-2 text-sm text-white font-display font-bold focus:outline-none focus:border-red-500 h-10 outline-none shadow-inner"
                />
              </div>
            </div>

            {/* Quick selectors */}
            <div>
              <label className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider block mb-1 font-sans">
                {language === 'bn' ? 'তাড়াতাড়ি নির্বাচন' : 'QUICK SELECTION'}
              </label>
              <div className="grid grid-cols-3 gap-1.5 h-10 font-sans">
                {[10, 50, 100].map(amt => (
                  <button
                    key={amt}
                    type="button"
                    disabled={gameState === 'flying'}
                    onClick={() => setBetAmount(String(amt))}
                    className="bg-[#0b0c10] hover:bg-[#12141c] border border-outline-variant/10 disabled:opacity-50 text-[11px] font-display font-bold text-on-surface rounded-lg transition-colors flex items-center justify-center select-none shadow-sm"
                  >
                    {formatCurrency(amt, true)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-3">
             {/* Auto Cashout */}
            <div>
              <label className="text-[10px] flex items-center justify-between text-on-surface-variant font-bold uppercase tracking-wider mb-1 font-sans">
                <span>{language === 'bn' ? 'অটো ক্যাশআউট' : 'AUTO CASHOUT'}</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  disabled={gameState === 'flying'}
                  step="0.1"
                  min="1.01"
                  placeholder="e.g. 2.0"
                  value={autoCashOut}
                  onChange={(e) => setAutoCashOut(e.target.value)}
                  className="w-full bg-[#0b0c10] border border-outline-variant/20 rounded-xl px-3 py-2 text-sm text-white font-display font-bold focus:outline-none focus:border-win-green h-10 outline-none shadow-inner"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xs">x</span>
              </div>
            </div>

            {/* Auto Bet Toggle */}
            <div className="flex flex-col justify-end h-full py-1">
               <label className="flex items-center cursor-pointer mb-2">
                 <div className="relative">
                   <input
                     type="checkbox"
                     className="sr-only"
                     checked={autoBetEnabled}
                     onChange={() => setAutoBetEnabled(!autoBetEnabled)}
                     disabled={gameState === 'flying'}
                   />
                   <div className={`block w-10 h-6 rounded-full transition-colors ${autoBetEnabled ? 'bg-win-green' : 'bg-[#0b0c10] border border-outline-variant/20'}`}></div>
                   <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${autoBetEnabled ? 'transform translate-x-4' : ''}`}></div>
                 </div>
                 <div className="ml-3 text-[11px] text-white font-bold uppercase tracking-wider font-sans">
                   {language === 'bn' ? 'অটো বেট' : 'AUTO BET'}
                 </div>
               </label>
            </div>
          </div>

          {errorMsg && (
            <p className="text-secondary text-xs font-semibold mb-3 tracking-wide bg-red-950/20 p-2 rounded-lg border border-red-900/30">
              {errorMsg}
            </p>
          )}

          {/* Primary Action Button */}
          {gameState === 'flying' && winStatus === 'none' ? (
            <button
              onClick={handleCashOut}
              className="w-full bg-win-green text-[#052e16] font-display font-black text-base py-3.5 rounded-xl uppercase tracking-wider select-none active:scale-95 transition-transform shadow-[0_0_20px_rgba(34,197,94,0.3)] pointer-events-auto"
            >
              {language === 'bn' ? 'ক্যাশ আউট করুন' : 'CASH OUT'} ({formatCurrency(Number(betAmount) * multiplier, true)})
            </button>
          ) : (
            <button
              id="place-bet-btn"
              onClick={handlePlaceBet}
              disabled={gameState === 'crashed' || gameState === 'flying'}
              className={`w-full bg-red-600 hover:bg-red-500 text-white font-display font-black text-sm py-3.5 rounded-xl uppercase tracking-wider select-none active:scale-95 transition-transform ${
                (gameState === 'crashed' || gameState === 'flying') ? 'opacity-50 cursor-not-allowed' : 'shadow-[0_0_20px_rgba(239,68,68,0.2)]'
              }`}
            >
              {gameState === 'flying' ? (language === 'bn' ? 'ফ্লাইট চলছে...' : 'FLIGHT IN PROGRESS...') : (language === 'bn' ? 'ফ্লাইট বেট ধরুন' : 'TAKE OFF BET')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
