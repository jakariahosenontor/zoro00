import React, { useState } from 'react';
import { Game } from '../types';
import { useLanguage } from '../LanguageContext';
import { X, Coins } from 'lucide-react';

interface SlotsGameProps {
  balance: number;
  onGameWin: (profit: number, multiplier: number) => void;
  onGameLoss: (betAmount: number) => void;
  onClose: () => void;
}

const SYMBOLS = ['🍒', '🔔', '7️⃣', '💎', '🍇', '🍋', '⭐'];
const MULTIPLIERS: Record<string, number> = {
  '🍒': 3,
  '🔔': 5,
  ' Grape': 4,
  '🍋': 2,
  '🍇': 4,
  '⭐': 10,
  '7️⃣': 20,
  '💎': 50
};

export default function SlotsGame({ balance, onGameWin, onGameLoss, onClose }: SlotsGameProps) {
  const { t, language, formatCurrency, currencySymbol } = useLanguage();
  const [gameState, setGameState] = useState<'idle' | 'spinning' | 'won' | 'lost'>('idle');
  const [betAmount, setBetAmount] = useState<string>('50');
  const [reels, setReels] = useState<string[]>(['💎', '7️⃣', '⭐']);
  const [winMessage, setWinMessage] = useState('');
  const [payoutAmount, setPayoutAmount] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-restart on win or loss
  React.useEffect(() => {
    if (gameState === 'won' || gameState === 'lost') {
      const timer = setTimeout(() => {
        setGameState('idle');
      }, 3500); // Wait 3.5s before restarting automatically
      return () => clearTimeout(timer);
    }
  }, [gameState]);

  const handleSpin = () => {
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

    // Deduct initial bet
    onGameLoss(wager);
    setGameState('spinning');
    setWinMessage('');
    setPayoutAmount(0);

    // Spin animation intervals
    let spinsCount = 0;
    const interval = setInterval(() => {
      setReels([
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
      ]);
      spinsCount++;

      if (spinsCount >= 15) {
        clearInterval(interval);
        
        // Compute final results
        const finalReels = [
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
        ];
        setReels(finalReels);

        const [r1, r2, r3] = finalReels;

        // Big Match checking
        if (r1 === r2 && r2 === r3) {
          // Triple Match!
          const mult = MULTIPLIERS[r1] || 5;
          const winnings = wager * mult;
          onGameWin(winnings, mult);
          setPayoutAmount(winnings);
          setWinMessage(language === 'bn' ? `জ্যাকপট! ট্রিপল ${r1} এ পেয়েছেন ${mult} গুণ!` : `JACKPOT! Triple ${r1} pays ${mult}x!`);
          setGameState('won');
        } else if (r1 === r2 || r2 === r3 || r1 === r3) {
          // Double Match
          const matchingSymbol = r1 === r2 ? r1 : r3;
          const mult = Math.max(1.5, (MULTIPLIERS[matchingSymbol] || 3) / 2);
          const winnings = Math.round(wager * mult);
          onGameWin(winnings, mult);
          setPayoutAmount(winnings);
          setWinMessage(language === 'bn' ? `ডাবল ${matchingSymbol} এ পেয়েছেন ${mult.toFixed(1)} গুণ!` : `Double ${matchingSymbol} pays ${mult.toFixed(1)}x!`);
          setGameState('won');
        } else {
          setGameState('lost');
        }
      }
    }, 80);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#0b0c10] border border-primary/30 rounded-2xl w-full max-w-md overflow-hidden shadow-[0_0_50px_rgba(245,166,35,0.15)] flex flex-col h-[500px]">
        {/* Slot Header */}
        <div className="bg-[#12141c] border-b border-primary/20 p-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <span className="bg-primary text-on-primary font-display font-black text-xs px-2.5 py-1 rounded tracking-wider flex items-center gap-1 uppercase select-none">
              <Coins className="w-3.5 h-3.5 fill-current" />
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

        {/* Reels Frame Area */}
        <div className="flex-1 bg-surface-deep relative p-6 flex flex-col justify-center items-center overflow-hidden border-b border-outline-variant/10 select-none">
          {/* Neon border wrapper */}
          <div className="bg-[#07080c] border-2 border-primary/40 rounded-2xl p-6 w-full max-w-sm shadow-[0_0_20px_rgba(245,166,35,0.1)] flex flex-col items-center space-y-6">
            
            {/* 3 Reels Display */}
            <div className="flex gap-4 justify-center items-center w-full">
              {reels.map((sym, index) => (
                <div 
                  key={index}
                  className={`w-20 h-24 bg-surface-dim border border-outline-variant/20 rounded-xl flex items-center justify-center text-4xl shadow-inner font-mono transition-transform ${
                    gameState === 'spinning' ? 'animate-bounce' : 'scale-100 hover:scale-105'
                  }`}
                >
                  {sym}
                </div>
              ))}
            </div>

            {/* Payline markers alignment indicator */}
            <div className="h-px bg-primary/20 w-full relative">
              <span className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 bg-surface-deep px-2 text-[9px] uppercase tracking-widest text-[#f5a623] font-bold">
                {language === 'bn' ? 'পে-লাইন সক্রিয়' : 'PAYLINE ACTIVE'}
              </span>
            </div>

            {/* Winnings Announcements feedback */}
            <div className="h-14 flex flex-col justify-center items-center text-center">
              {gameState === 'spinning' && (
                <p className="text-primary font-display font-extrabold uppercase animate-pulse text-xs tracking-wider">
                  🎰 {language === 'bn' ? 'স্লট ক্যারোসেল ঘুরছে...' : 'Spinning Slots Carousel...'}
                </p>
              )}
              {gameState === 'won' && (
                <div className="animate-fade-in text-center">
                  <p className="text-win-green font-display font-black text-sm tracking-wide uppercase">
                    {winMessage}
                  </p>
                  <p className="text-primary font-bold text-xs mt-1">
                    {language === 'bn' ? 'ক্রেডিট যোগ করা হয়েছে' : 'CREDIT ADDED'}: +{formatCurrency(payoutAmount, true)}
                  </p>
                </div>
              )}
              {gameState === 'lost' && (
                <p className="text-on-surface-variant font-medium text-xs">
                  {language === 'bn' ? 'মিল মেলেনি। আবার চেষ্টা করুন!' : 'No matches aligned. Try another wager roll!'}
                </p>
              )}
              {gameState === 'idle' && (
                <p className="text-on-surface-variant text-[11px] max-w-[240px]">
                  {language === 'bn' ? (
                    '🍒 এ ৩ গুণ • ⭐ এ ১০ গুণ • 7️⃣ এ ২০ গুণ • 💎 এ ৫০ গুণ জ্যাকপট! কাস্টম জয়ের জন্য ২ টি একই প্রতীক মেলান!'
                  ) : (
                    '🍒 pays 3x • ⭐ pays 10x • 7️⃣ pays 20x • 💎 JACKPOT pays 50x! Align 2 matching symbols for custom payouts!'
                  )}
                </p>
              )}
            </div>

          </div>
        </div>

        {/* Slot betting controls */}
        <div className="bg-[#12141c] p-4 shrink-0">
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
                  disabled={gameState === 'spinning'}
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  className="w-full bg-[#07080c] border border-outline-variant/20 rounded-xl pl-9 pr-3 py-2 text-sm text-white font-display font-bold focus:outline-none focus:border-primary h-10 outline-none"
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
                    disabled={gameState === 'spinning'}
                    onClick={() => setBetAmount(String(amt))}
                    className="bg-[#07080c] hover:bg-[#1c1f2b] disabled:opacity-50 text-[11px] font-display font-semibold text-on-surface border border-outline-variant/10 rounded-lg transition-colors flex items-center justify-center select-none"
                  >
                    {formatCurrency(amt, true)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {errorMsg && (
            <p className="text-secondary text-xs font-semibold mb-3 bg-red-950/20 p-2 rounded-lg border border-red-900/30">
              {errorMsg}
            </p>
          )}

          {/* SPIN trigger button */}
          <button
            onClick={handleSpin}
            disabled={gameState === 'spinning'}
            className={`w-full bg-gradient-to-r from-gold-gradient-start to-gold-gradient-end text-on-primary font-display font-black text-sm py-3.5 rounded-xl uppercase tracking-wider select-none active:scale-95 transition-transform ${
              gameState === 'spinning' ? 'opacity-50 cursor-wait' : 'shadow-lg shadow-black/30'
            }`}
          >
            {gameState === 'spinning' ? (language === 'bn' ? 'রিল ঘুরছে...' : 'Spinning Reels...') : (language === 'bn' ? 'স্পিন করুন' : 'SPIN THE CAROUSEL')}
          </button>
        </div>
      </div>
    </div>
  );
}
