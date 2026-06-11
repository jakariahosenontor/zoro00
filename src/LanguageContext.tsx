import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, Language } from './translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['en'] | keyof typeof translations['bn']) => string;
  currencySymbol: string;
  formatCurrency: (amount: number, noFractions?: boolean) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('gamelobby_lang');
    return (saved === 'en' || saved === 'bn') ? saved : 'bn';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('gamelobby_lang', lang);
  };

  const t = (key: string): string => {
    const langDict = translations[language] || translations['bn'];
    return (langDict as any)[key] || (translations['bn'] as any)[key] || key;
  };

  const currencySymbol = language === 'bn' ? '৳' : 'tk';

  const formatCurrency = (amount: number, noFractions?: boolean): string => {
    const formatted = amount.toLocaleString('en-US', {
      minimumFractionDigits: noFractions ? 0 : 2,
      maximumFractionDigits: noFractions ? 0 : 2
    });
    return language === 'bn' ? `৳${formatted}` : `${formatted} tk`;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, currencySymbol, formatCurrency }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
