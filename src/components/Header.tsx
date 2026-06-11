import React, { useState, useEffect } from 'react';
import { Menu, Wallet } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

interface HeaderProps {
  balance: number;
  onNavigateTab: (tab: 'home' | 'games' | 'withdraw' | 'profile') => void;
  appName?: string;
  onToggleSidebar?: () => void;
}

export default function Header({ balance, onNavigateTab, appName = "Zoro00", onToggleSidebar }: HeaderProps) {
  const { t, formatCurrency } = useLanguage();
  const [displayBalance, setDisplayBalance] = useState(balance);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const duration = 1000; // 1 second
    const startingBalance = displayBalance;
    const difference = balance - startingBalance;

    if (difference === 0) return;

    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // easeOutQuint easing for smoother deceleration
      const easeProgress = 1 - Math.pow(1 - progress, 5);
      
      setDisplayBalance(startingBalance + difference * easeProgress);

      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      } else {
        setDisplayBalance(balance);
      }
    };

    animationFrameId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [balance]);

  return (
    <header className="fixed top-0 left-0 w-full z-45 bg-surface-container-high border-b border-surface-variant flex justify-between items-center px-4 h-16 transition-transform">
      {/* Left Area: Menu and brand name */}
      <div className="flex items-center gap-3">
        <button 
          onClick={onToggleSidebar}
          className="text-primary hover:bg-surface-bright/20 p-1.5 rounded-full active:scale-95 transition-transform"
        >
          <Menu className="w-6 h-6" />
        </button>
        <span 
          onClick={() => onNavigateTab('home')}
          className="font-display text-xl font-black text-primary tracking-tighter cursor-pointer active:scale-95 transition-all select-none"
        >
          {appName}
        </span>
      </div>

      {/* Right Area: Real-time Balance display and Deposit shortcut triggers */}
      <div className="flex items-center gap-3">
        {/* Balance Badge */}
        <div className="bg-surface-deep px-3 py-1.5 rounded-full border border-outline-variant/30 flex items-center gap-1.5">
          <Wallet className="w-4 h-4 text-primary-container shrink-0" />
          <span className="font-display text-sm font-bold text-primary-fixed tracking-wide">
            {formatCurrency(displayBalance)}
          </span>
        </div>

        {/* Deposit Shortcut Call-to-action */}
        <button 
          onClick={() => onNavigateTab('withdraw')}
          className="bg-primary-container hover:bg-primary-container/90 text-on-primary-container font-sans text-xs font-semibold tracking-wider px-4 py-1.5 rounded-full shadow-[0_0_12px_rgba(245,166,35,0.2)] active:scale-95 transition-transform select-none uppercase"
        >
          {t('deposit')}
        </button>
      </div>
    </header>
  );
}
