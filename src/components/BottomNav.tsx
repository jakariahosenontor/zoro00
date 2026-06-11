import React from 'react';
import { Home, Gamepad2, Landmark, User, Heart } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

interface BottomNavProps {
  currentTab: 'home' | 'games' | 'withdraw' | 'profile';
  onTabChange: (tab: 'home' | 'games' | 'withdraw' | 'profile') => void;
}

export default function BottomNav({ currentTab, onTabChange }: BottomNavProps) {
  const { t } = useLanguage();

  return (
    <nav className="fixed bottom-0 left-0 w-full z-45 flex justify-around items-center px-4 py-3 pb-safe bg-surface-deep border-t border-outline-variant/30 shadow-lg rounded-t-xl max-w-4xl mx-auto right-0">
      {/* Home Tab */}
      <button 
        onClick={() => onTabChange('home')}
        className={`flex flex-col items-center justify-center py-1 transition-all duration-150 select-none ${
          currentTab === 'home' 
            ? 'bg-primary-container/20 text-primary-fixed rounded-full px-4' 
            : 'text-on-surface-variant hover:text-primary active:scale-90'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px] font-semibold font-sans mt-0.5">{t('home')}</span>
      </button>

      {/* Games Tab */}
      <button 
        onClick={() => onTabChange('games')}
        className={`flex flex-col items-center justify-center py-1 transition-all duration-150 select-none ${
          currentTab === 'games' 
            ? 'bg-primary-container/20 text-primary-fixed rounded-full px-4' 
            : 'text-on-surface-variant hover:text-primary active:scale-90'
        }`}
      >
        <Gamepad2 className="w-5 h-5" />
        <span className="text-[10px] font-semibold font-sans mt-0.5">{t('games')}</span>
      </button>

      {/* Withdraw Tab */}
      <button 
        onClick={() => onTabChange('withdraw')}
        className={`flex flex-col items-center justify-center py-1 transition-all duration-150 select-none ${
          currentTab === 'withdraw' 
            ? 'bg-primary-container/20 text-primary-fixed rounded-full px-4' 
            : 'text-on-surface-variant hover:text-primary active:scale-90'
        }`}
      >
        <Landmark className="w-5 h-5" />
        <span className="text-[10px] font-semibold font-sans mt-0.5">{t('withdraw')}</span>
      </button>

      {/* Profile Tab */}
      <button 
        onClick={() => onTabChange('profile')}
        className={`flex flex-col items-center justify-center py-1 transition-all duration-150 select-none ${
          currentTab === 'profile' 
            ? 'bg-primary-container/20 text-primary-fixed rounded-full px-4' 
            : 'text-on-surface-variant hover:text-primary active:scale-90'
        }`}
      >
        <User className="w-5 h-5" />
        <span className="text-[10px] font-semibold font-sans mt-0.5">{t('profile')}</span>
      </button>
    </nav>
  );
}
