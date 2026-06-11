import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Game } from '../types';
import { useLanguage } from '../LanguageContext';
import { X, Trophy, Coins, RotateCcw, Zap, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WildBountyShowdownProps {
  balance: number;
  onGameWin: (profit: number, multiplier: number) => void;
  onGameLoss: (amount: number) => void;
  onClose: () => void;
}

type SymbolType = 'A' | 'K' | 'Q' | 'J' | 'Hat' | 'Gun' | 'Bandit' | 'Wild' | 'Scatter';

interface Cell {
  id: string;
  type: SymbolType;
  isGold: boolean;
  isWinning: boolean;
}

const REEL_CONFIG = [3, 4, 5, 5, 4, 3];
const SYMBOLS: SymbolType[] = ['A', 'K', 'Q', 'J', 'Hat', 'Gun', 'Bandit', 'Wild', 'Scatter'];

const SYMBOL_EMOJIS: Record<SymbolType, string> = {
  'A': 'A', 'K': 'K', 'Q': 'Q', 'J': 'J',
  'Hat': '🎩', 'Gun': '🔫', 'Bandit': '🤠',
  'Wild': 'WILD', 'Scatter': 'SCATTER'
};

const renderSymbol = (type: SymbolType) => {
  if (['A','K','Q','J'].includes(type)) {
    return <span className="font-serif font-black text-3xl md:text-5xl text-transparent bg-clip-text bg-gradient-to-b from-[#f8fafc] to-[#94a3b8] drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">{type}</span>;
  }
  if (type === 'Wild') {
    return (
       <div className="flex flex-col items-center justify-center">
         <span className="text-3xl md:text-5xl filter drop-shadow-lg relative z-10">🤠</span>
         <span className="text-[11px] md:text-[14px] font-black text-yellow-300 -mt-3 relative z-20 uppercase tracking-widest drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)] bg-red-800/80 px-2 py-0.5 rounded border border-red-500/50">WILD</span>
       </div>
    );
  }
  if (type === 'Scatter') {
    return (
       <div className="flex flex-col items-center justify-center">
         <span className="text-3xl md:text-5xl filter drop-shadow-lg relative z-10 animate-pulse">💰</span>
         <span className="text-[9px] md:text-[11px] font-black text-white bg-gradient-to-r from-red-600 to-red-800 px-1.5 py-0.5 rounded -mt-2 relative z-20 border border-red-400 uppercase tracking-widest shadow-lg">SCATTER</span>
       </div>
    );
  }
  
  return <span className="text-3xl md:text-5xl filter drop-shadow-lg">{SYMBOL_EMOJIS[type]}</span>;
};

const PAYTABLE: Record<string, number[]> = {
  'Bandit': [10, 20, 30, 50],
  'Gun': [8, 15, 20, 30],
  'Hat': [5, 10, 15, 20],
  'A': [3, 5, 8, 10], 'K': [3, 5, 8, 10],
  'Q': [1, 2, 3, 5], 'J': [1, 2, 3, 5],
};

const generateCell = (type?: SymbolType, forceNormal = false): Cell => {
  let chosenType = type;
  if (!chosenType) {
    const r = Math.random();
    if (r < 0.05) chosenType = 'Scatter';
    else if (r < 0.1) chosenType = 'Wild';
    else {
      const basicSymbols = SYMBOLS.filter(s => s !== 'Scatter' && s !== 'Wild');
      chosenType = basicSymbols[Math.floor(Math.random() * basicSymbols.length)];
    }
  }

  const isGold = (!forceNormal && chosenType !== 'Wild' && chosenType !== 'Scatter') ? Math.random() > 0.85 : false;
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    type: chosenType,
    isGold,
    isWinning: false
  };
};

const generateBoard = (): Cell[][] => {
  return REEL_CONFIG.map(rows => Array.from({ length: rows }, () => generateCell()));
};

export default function WildBountyShowdown({ balance, onGameWin, onGameLoss, onClose }: WildBountyShowdownProps) {
  const { t, language, formatCurrency } = useLanguage();
  const [board, setBoard] = useState<Cell[][]>(generateBoard());
  const [betAmount, setBetAmount] = useState<string>('100');
  const [multiplier, setMultiplier] = useState(1);
  const [freeSpins, setFreeSpins] = useState(0);
  const [inFreeSpinsMode, setInFreeSpinsMode] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [totalWin, setTotalWin] = useState(0);
  const [lastWin, setLastWin] = useState(0);

  const startSpin = useCallback(() => {
    if (isSpinning) return;

    let currentBet = Number(betAmount);
    if (!inFreeSpinsMode) {
      if (balance < currentBet || isNaN(currentBet) || currentBet <= 0) {
        return; // handle insufficient funds visually or silent
      }
      onGameLoss(currentBet);
    } else {
      currentBet = 0; // free spin
      setFreeSpins(prev => prev - 1);
    }

    setIsSpinning(true);
    setTotalWin(0);
    setLastWin(0);
    
    // Start base multiplier
    setMultiplier(inFreeSpinsMode ? 8 : 1);

    // Initial drop animation
    setBoard(board.map((reel, i) => Array.from({ length: REEL_CONFIG[i] }, () => generateCell(undefined, true))));

    setTimeout(() => {
       const initialBoard = generateBoard();
       setBoard(initialBoard);
       checkForWins(initialBoard, inFreeSpinsMode ? 8 : 1, 0);
    }, 500);

  }, [balance, betAmount, isSpinning, inFreeSpinsMode, onGameLoss, board]);

  const checkForWins = (currentBoard: Cell[][], currentMultiplier: number, currentWinAccumulator: number) => {
    const symbolTypesToCheck: SymbolType[] = ['A', 'K', 'Q', 'J', 'Hat', 'Gun', 'Bandit'];
    const winningCells = new Set<string>();
    let spinWin = 0;
    let scatterCount = 0;

    currentBoard.forEach(reel => reel.forEach(cell => {
      if (cell.type === 'Scatter') scatterCount++;
    }));

    symbolTypesToCheck.forEach(type => {
      let waysLength = 0;
      let totalWays = 1;

      for (let reelIdx = 0; reelIdx < 6; reelIdx++) {
        let matchCount = 0;
        currentBoard[reelIdx].forEach(cell => {
          if (cell.type === type || cell.type === 'Wild') {
            matchCount++;
          }
        });
        if (matchCount > 0) {
          waysLength++;
          totalWays *= matchCount;
        } else {
          break;
        }
      }

      if (waysLength >= 3) {
        const pay = PAYTABLE[type][waysLength - 3];
        spinWin += pay * totalWays;

        for (let reelIdx = 0; reelIdx < waysLength; reelIdx++) {
          currentBoard[reelIdx].forEach(cell => {
             if (cell.type === type || cell.type === 'Wild') {
                winningCells.add(cell.id);
             }
          });
        }
      }
    });

    if (winningCells.size > 0) {
       // Mark winning cells for animation
       const markedBoard = currentBoard.map(reel => reel.map(cell => 
         winningCells.has(cell.id) ? { ...cell, isWinning: true } : cell
       ));
       setBoard(markedBoard);

       const thisCascadeWin = spinWin * currentMultiplier * (Number(betAmount) / 10); // Base normalization
       const newTotalWin = currentWinAccumulator + thisCascadeWin;
       setLastWin(thisCascadeWin);
       setTotalWin(newTotalWin);

       setTimeout(() => {
          // Cascade down
          const nextBoard = currentBoard.map((reel, r) => {
             const remainingInReel = reel.map(cell => {
                if (winningCells.has(cell.id)) {
                    if (cell.isGold && cell.type !== 'Wild') {
                        return { ...cell, type: 'Wild', isGold: false, id: Math.random().toString(36).substring(7) } as Cell;
                    }
                    return null;
                }
                return cell;
             }).filter(Boolean) as Cell[];

             const missing = REEL_CONFIG[r] - remainingInReel.length;
             const newTopCells = Array.from({ length: missing }, () => generateCell());
             return [...newTopCells, ...remainingInReel];
          });

          setBoard(nextBoard);
          const nextMultiplier = Math.min(currentMultiplier * 2, 1024);
          setMultiplier(nextMultiplier);
          
          setTimeout(() => {
             checkForWins(nextBoard, nextMultiplier, newTotalWin);
          }, 300);

       }, 600); // Wait 600ms to show the win lines

    } else {
       // No more wins in this spin cascade
       if (scatterCount >= 3 && !inFreeSpinsMode) {
          // Trigger free spins
          setInFreeSpinsMode(true);
          setFreeSpins(10 + (scatterCount - 3) * 2);
       }

       if (inFreeSpinsMode && freeSpins > 0 && scatterCount >= 3) {
           // Retrigger
           setFreeSpins(prev => prev + 10 + (scatterCount - 3) * 2);
       }

       if (currentWinAccumulator > 0) {
         onGameWin(currentWinAccumulator, currentWinAccumulator / Number(betAmount));
       }

       if (inFreeSpinsMode && freeSpins <= 1 && winningCells.size === 0) {
           setInFreeSpinsMode(false);
       }

       setIsSpinning(false);
    }
  };

  // Auto layout configurations for columns
  const COL_CLASSES = "flex flex-col gap-1.5 md:gap-2 justify-end";
  
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }} 
      animate={{ opacity: 1, scale: 1 }} 
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="fixed inset-0 z-50 bg-gradient-to-b from-[#3a1b12] via-[#1a0c06] to-[#0a0402] text-white flex flex-col font-sans overflow-hidden"
    >
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1596726581177-33aee453da4d?auto=format&fit=crop&q=80&w=1200')] bg-cover bg-center opacity-20 mix-blend-overlay"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0402] via-transparent to-[#0a0402] opacity-80"></div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-4 bg-black/40 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center border border-amber-500/50">
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <span className="font-bold text-amber-400 font-mono tracking-wider">{formatCurrency(balance)}</span>
        </div>
        
        <h1 className="font-display font-black text-lg xl:text-xl text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-600 uppercase tracking-widest text-center shadow-black drop-shadow-xl flex-1 px-4 truncate">
          Wild Bounty Showdown
        </h1>

        <button 
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* Main Game Area */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 min-h-0">
         
         {/* Live Multiplier Display */}
         <div className="mb-8 bg-black/60 px-8 py-2.5 rounded-full border border-yellow-600/40 flex items-center gap-4 shadow-[0_0_30px_rgba(234,179,8,0.15)] relative z-20">
            <span className="text-sm text-yellow-600 uppercase font-black tracking-widest">{language === 'bn' ? 'টোটাল উইন' : 'TOTAL WIN'}</span>
            <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-yellow-400 to-yellow-600 font-mono drop-shadow-md">{formatCurrency(totalWin)}</span>
         </div>

         {/* Reels Container */}
         <div className="relative bg-[#2e1c14] p-3 md:p-6 rounded-2xl border-[6px] border-[#1d0d07] shadow-[inset_0_10px_30px_rgba(0,0,0,0.8),0_20px_50px_rgba(0,0,0,0.9)] backdrop-blur-3xl before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/5 before:to-transparent before:pointer-events-none before:rounded-lg">
           
           {/* Progressive Multiplier Indicator */}
           <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-gradient-to-b from-[#b91c1c] via-[#991b1b] to-[#7f1d1d] border-[3px] border-[#fca5a5] px-10 py-1.5 rounded-t-2xl min-w-[160px] text-center shadow-[0_-5px_20px_rgba(220,38,38,0.6),inset_0_2px_10px_rgba(255,255,255,0.4)] z-30">
              <span className="relative text-4xl block font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-[#fca5a5] drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] font-serif tracking-widest mt-1">x{multiplier}</span>
           </div>

           {inFreeSpinsMode && (
             <div className="absolute -top-10 right-4 bg-gradient-to-b from-[#9333ea] to-[#6b21a8] border-[3px] border-[#d8b4fe] px-5 py-2 rounded-xl text-center shadow-[0_0_25px_rgba(168,85,247,0.6)] z-20 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-white animate-spin-slow drop-shadow-md" />
                <span className="text-2xl font-black text-white font-mono drop-shadow-md">{freeSpins}</span>
             </div>
           )}

           {/* Wooden vertical dividers backplate */}
           <div className="absolute inset-x-4 inset-y-6 flex justify-between pointer-events-none opacity-20">
              {[...Array(5)].map((_, i) => (
                 <div key={i} className="w-1 bg-black h-full mx-10"></div>
              ))}
           </div>

           <div className="flex justify-center gap-1.5 md:gap-2.5 h-full mt-4 relative z-10">
              {board.map((reel, colIndex) => (
                 <div key={`col-${colIndex}`} className={COL_CLASSES}>
                    <AnimatePresence initial={false}>
                      {reel.map((cell) => (
                        <motion.div
                          layout
                          key={cell.id}
                          initial={{ y: -100, opacity: 0 }}
                          animate={{ 
                            y: 0, 
                            opacity: 1, 
                            scale: cell.isWinning ? 1.1 : 1 
                          }}
                          exit={{ opacity: 0, scale: 0 }}
                          transition={{ 
                            type: "spring", 
                            stiffness: 200, 
                            damping: 20, 
                            mass: 1 
                          }}
                          className={`
                            relative w-12 h-12 sm:w-[60px] sm:h-[60px] md:w-[76px] md:h-[76px] flex items-center justify-center rounded-lg md:rounded-xl shadow-inner transition-transform duration-300
                            ${cell.isGold ? 'bg-gradient-to-b from-[#fde047] via-[#eab308] to-[#854d0e] border-[3px] border-[#fef08a] shadow-[inset_0_2px_10px_rgba(255,255,255,0.7),0_5px_15px_rgba(234,179,8,0.3)]' 
                              : 'bg-gradient-to-b from-[#2e1d16] to-[#120804] border border-[#5a3a29] shadow-[inset_0_4px_10px_rgba(0,0,0,0.8)]'}
                            ${cell.type === 'Wild' ? '!bg-gradient-to-b !from-[#ef4444] !to-[#7f1d1d] !border-[3px] !border-[#fca5a5] shadow-[inset_0_2px_10px_rgba(255,255,255,0.4)]' : ''}
                            ${cell.type === 'Scatter' ? '!bg-gradient-to-b !from-[#a855f7] !to-[#4c1d95] !border-[3px] !border-[#d8b4fe] shadow-[inset_0_2px_10px_rgba(255,255,255,0.4)]' : ''}
                            ${cell.isWinning ? 'z-20 ring-4 ring-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.8)]' : ''}
                          `}
                        >
                           {renderSymbol(cell.type)}
                           {cell.isGold && (
                             <div className="absolute top-1 left-1.5 w-3 md:w-5 h-1 md:h-1.5 rounded-full bg-white/70 blur-[1px] rotate-[-15deg]"></div>
                           )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                 </div>
              ))}
           </div>
         </div>
      </div>

      {/* Control Panel */}
      <div className="relative z-10 bg-gradient-to-t from-black via-black/90 to-transparent p-4 pb-6 mt-auto">
        <div className="max-w-md mx-auto flex items-center justify-between gap-4">
          <div className="flex-1 bg-black/50 rounded-xl border border-white/10 p-1 flex items-center backdrop-blur-md shadow-inner">
            <button 
              onClick={() => setBetAmount(prev => Math.max(10, Number(prev) - 10).toString())}
              disabled={isSpinning || inFreeSpinsMode}
              className="w-12 h-12 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 rounded-lg disabled:opacity-50"
            ><span className="text-2xl">-</span></button>
            <div className="flex-1 text-center font-mono font-bold text-lg text-amber-100">
               {formatCurrency(Number(betAmount), true)} <br/>
               <span className="text-[10px] text-white/40 uppercase block -mt-1">{language === 'bn' ? 'বর্তমান বেট' : 'Current Bet'}</span>
            </div>
            <button 
              onClick={() => setBetAmount(prev => (Number(prev) + 10).toString())}
              disabled={isSpinning || inFreeSpinsMode}
              className="w-12 h-12 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 rounded-lg disabled:opacity-50"
            ><span className="text-2xl">+</span></button>
          </div>

          <button 
            onClick={startSpin}
            disabled={isSpinning || (!inFreeSpinsMode && balance < Number(betAmount))}
            className="group relative w-24 h-24 rounded-full flex items-center justify-center text-white disabled:opacity-50 disabled:grayscale transition-all hover:scale-105 active:scale-95 border-[6px] border-[#064e3b] shadow-[0_0_40px_rgba(16,185,129,0.3)] bg-gradient-to-b from-[#34d399] via-[#059669] to-[#064e3b]"
          >
            <div className="absolute inset-2 rounded-full border border-white/30 pointer-events-none"></div>
            {isSpinning ? (
               <RotateCcw className="w-10 h-10 animate-spin text-white drop-shadow-md" />
            ) : inFreeSpinsMode ? (
               <div className="text-center leading-tight">
                  <span className="font-black text-2xl drop-shadow-md">{freeSpins}</span>
                  <span className="block text-[10px] uppercase tracking-wider text-green-200">Free</span>
               </div>
            ) : (
               <RotateCcw className="w-10 h-10 drop-shadow-lg group-hover:rotate-180 transition-transform duration-700" />
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
