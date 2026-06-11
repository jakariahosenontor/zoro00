import React, { useState } from 'react';
import { CheckCircle2, Zap } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import NogodLogo from './NogodLogo';

interface DepositTabProps {
  onDepositSuccess: (amount: number, provider: string) => void;
}

export default function DepositTab({ onDepositSuccess }: DepositTabProps) {
  const { t, language, formatCurrency, currencySymbol } = useLanguage();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [selectedProvider, setSelectedProvider] = useState<string>('Bkash');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [lastAmount, setLastAmount] = useState(0);

  const QUICK_AMOUNTS = [100, 500, 1000, 5000, 10000, 50000];
  const PROVIDERS = [
    { name: 'Bkash', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e2/BKash_Logo.svg', color: 'bg-white hover:bg-gray-100' },
    { name: 'Nagad', iconComponent: NogodLogo, color: 'bg-white hover:bg-gray-100' }
  ];

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomAmount(e.target.value);
    setSelectedAmount(null);
  };

  const activeAmount = selectedAmount !== null ? selectedAmount : Number(customAmount) || 0;

  const handleConfirm = () => {
    if (activeAmount < 100 || activeAmount > 100000) {
      alert(language === 'bn' ? 'ডিপোজিট পরিমাণ ১০০ থেকে ১০০,০০০ এর মধ্যে হতে হবে।' : 'Deposit amount must be between 100 and 100,000.');
      return;
    }

    setIsProcessing(true);
    setLastAmount(activeAmount);

    setTimeout(() => {
      setIsProcessing(false);
      setShowCelebration(true);
      onDepositSuccess(activeAmount, selectedProvider);

      setTimeout(() => {
        setShowCelebration(false);
        setCustomAmount('');
        setSelectedAmount(null);
      }, 3000);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {showCelebration ? (
        <div className="bg-surface-light p-8 rounded-xl border border-primary/20 text-center animate-fade-in flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-win-green/20 text-win-green flex items-center justify-center animate-bounce">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-xl text-primary uppercase tracking-wide">
              {language === 'bn' ? 'ডিপোজিটের অনুরোধ করা হয়েছে!' : 'Deposit Requested!'}
            </h3>
            <p className="text-on-surface-variant text-sm mt-1 max-w-xs">
              {language === 'bn' ? (
                <>
                  <span className="text-primary font-semibold">{selectedProvider}</span> এর মাধ্যমে তৈরি করা <span className="text-white font-bold font-mono">{formatCurrency(lastAmount)}</span> ডিপোজিট প্রক্রিয়া সফল হয়েছে! আপনার ওয়ালেট ব্যালেন্স আপডেট করা হয়েছে।
                </>
              ) : (
                <>
                  Simulated deposit of <span className="text-white font-bold font-mono">{formatCurrency(lastAmount)}</span> via{' '}
                  <span className="text-primary font-semibold">{selectedProvider}</span> completed successfully! Your wallet balance has been updated instantly.
                </>
              )}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-surface-light p-4 rounded-xl border border-outline-variant/20">
          <h3 className="font-display font-bold text-base mb-4 text-primary flex items-center gap-1.5">
            <Zap className="w-5 h-5 text-gold-gradient-start" /> {t('depositTitle')}
          </h3>

          {/* Quick Amounts Grid */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {QUICK_AMOUNTS.map(amount => (
              <button
                key={amount}
                onClick={() => handleAmountSelect(amount)}
                className={`py-3 rounded-lg border font-display font-bold text-sm tracking-wide active:scale-95 transition-all ${
                  selectedAmount === amount
                    ? 'border-primary bg-primary/10 text-primary-fixed shadow-md shadow-primary/10'
                    : 'border-outline-variant/30 bg-surface-container hover:border-primary/50 text-on-surface'
                }`}
              >
                {formatCurrency(amount, true)}
              </button>
            ))}
          </div>

          {/* Custom Input */}
          <div className="mb-6">
            <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2 block">
              {language === 'bn' ? `অথবা কাস্টম ডিপোজিট পরিমাণ (${currencySymbol})` : `Or Custom Deposit Amount (${currencySymbol})`}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary font-bold font-mono">{currencySymbol}</span>
              <input
                type="number"
                placeholder={language === 'bn' ? 'ডিপোজিট পরিমাণ লিখুন' : 'Enter deposit amount'}
                value={customAmount}
                onChange={handleCustomAmountChange}
                className="w-full bg-surface-container border border-outline-variant/30 rounded-xl pl-9 pr-4 py-3 text-sm text-on-surface focus:outline-none focus:border-primary font-display font-bold outline-none"
              />
            </div>
          </div>

          {/* Provider Grid */}
          <h4 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-3 block">
            {t('selectMethod')}
          </h4>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {PROVIDERS.map(prov => (
              <button
                key={prov.name}
                onClick={() => setSelectedProvider(prov.name)}
                className={`flex flex-col items-center gap-2 p-3 bg-surface-container rounded-xl border active:scale-95 transition-all ${
                  selectedProvider === prov.name
                    ? 'border-primary bg-primary/5'
                    : 'border-outline-variant/30 hover:border-primary/40'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-display font-black text-white text-base shadow-inner p-1 ${prov.color}`}>
                  {(() => {
                    const Icon = (prov as any).iconComponent;
                    if (Icon) return <Icon className="w-full h-full object-contain" />;
                    if ((prov as any).iconUrl) return <img src={(prov as any).iconUrl} alt={prov.name} className="w-full h-full object-contain" />;
                    return prov.name.substring(0, 2);
                  })()}
                </div>
                <span className="text-xs text-on-surface select-none font-medium">{prov.name}</span>
              </button>
            ))}
          </div>

          {/* Confirm Button */}
          <button
            onClick={handleConfirm}
            disabled={isProcessing}
            className={`w-full bg-gradient-to-r from-gold-gradient-start to-gold-gradient-end text-on-primary font-display font-extrabold py-3.5 rounded-xl active:scale-95 transition-transform uppercase tracking-wider text-sm ${
              isProcessing ? 'opacity-50 cursor-wait' : 'shadow-lg hover:shadow-primary/10'
            }`}
          >
            {isProcessing ? (language === 'bn' ? 'লেনদেন প্রক্রিয়াকরণ করা হচ্ছে...' : 'Processing Transaction...') : t('depositBtn')}
          </button>
        </div>
      )}

      {/* Trust & Promotions Banner ad */}
      <div className="relative w-full aspect-[2/1] rounded-xl overflow-hidden border border-outline-variant/20 shadow-lg">
        <img
          alt="Deposit Promotion"
          className="w-full h-full object-cover opacity-80"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuC-Mj17YKWVgDQsJSLp5G5ULiYTCIUT6_M-yTpZ-Qzj4qz_G4DN-WR5M2dSZQRvv_hidsbOJeQDMtFcggzW7qBRuQ5IVQgC2BiRM3nYZjAf6XLruj5YpIyiZpBcuac7WfNS46RH9pq9TYFAV02Vfg82l3gLK86ZVCVVQfap8Dzyxf_IhpbW9XyNpbc8UyhIrvG_Tq0459-LWc0UaZse8nP7RS-nTxZjm940qw1T5wbPCqEglbIdZ_pJEC-vIj-9FAglUECTOpJ5B_k"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent flex flex-col justify-end p-4">
          <p className="text-[10px] text-primary font-bold tracking-widest uppercase mb-1">PROMOTION ACTIVE</p>
          <h4 className="font-display font-extrabold text-sm text-white uppercase tracking-tight">VIP Deposit Extravaganza</h4>
          <p className="text-on-surface-variant font-sans text-xs">Verify your Bkash transaction string to claim up to 100% cashback on your first wager of the day.</p>
        </div>
      </div>
    </div>
  );
}
