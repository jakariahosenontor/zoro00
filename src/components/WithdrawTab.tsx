import React, { useState } from 'react';
import { Transaction } from '../types';
import { ArrowUpRight, ArrowDownLeft, CheckCircle2, Clock } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import NogodLogo from './NogodLogo';

interface WithdrawTabProps {
  balance: number;
  transactions: Transaction[];
  onWithdrawRequest: (amount: number, provider: string) => boolean;
}

export default function WithdrawTab({ balance, transactions, onWithdrawRequest }: WithdrawTabProps) {
  const { t, language, formatCurrency, currencySymbol } = useLanguage();
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [selectedProvider, setSelectedProvider] = useState<string>('Bkash');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [txFilter, setTxFilter] = useState<'All' | 'Deposits' | 'Withdrawals' | 'Game Results'>('All');

  const PROVIDERS = [
    { name: 'Bkash', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e2/BKash_Logo.svg' },
    { name: 'Nagad', iconComponent: NogodLogo }
  ];

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const amount = Number(withdrawAmount);

    if (!amount || amount <= 0) {
      setErrorMsg(language === 'bn' ? 'অনুগ্রহ করে একটি সঠিক পরিমাণ প্রদান করুন।' : 'Please specify a positive valid amount.');
      return;
    }

    if (amount > balance) {
      setErrorMsg(language === 'bn' ? 'এই পরিমাণের জন্য আপনার অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই।' : 'Insufficient account funds for this withdrawal limit request.');
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      const processed = onWithdrawRequest(amount, selectedProvider);
      setIsProcessing(false);

      if (processed) {
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          setWithdrawAmount('');
        }, 3000);
      } else {
        setErrorMsg(language === 'bn' ? 'অনুরোধ ব্যর্থ হয়েছে। অনুগ্রহ করে লাইভ চ্যাট সাপোর্টে যোগাযোগ করুন।' : 'Action failed. Please contact priority live chat assistant.');
      }
    }, 1500);
  };

  const filteredTransactions = transactions.filter(tx => {
    if (txFilter === 'All') return true;
    if (txFilter === 'Deposits' && tx.type === 'deposit') return true;
    if (txFilter === 'Withdrawals' && tx.type === 'withdrawal') return true;
    if (txFilter === 'Game Results' && (tx.type === 'win' || tx.type === 'loss')) return true;
    return false;
  });

  return (
    <div className="space-y-6">
      {showSuccess ? (
        <div className="bg-surface-light p-8 rounded-xl border border-primary/20 text-center animate-fade-in flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-win-green/20 text-win-green flex items-center justify-center animate-bounce">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-xl text-primary uppercase tracking-wide">
              {language === 'bn' ? 'উত্তোলন অনুরোধ গৃহীত!' : 'Withdrawal Received!'}
            </h3>
            <p className="text-on-surface-variant text-sm mt-1 max-w-sm">
              {language === 'bn' ? (
                <>
                  নিরাপদ স্থানান্তর প্রক্রিয়া শুরু হয়েছে। {formatCurrency(Number(withdrawAmount))} আপনার{' '}
                  <span className="text-white font-bold">{selectedProvider}</span> ওয়ালেটে ২-২৪ ঘণ্টার মধ্যে পৌঁছে যাবে। আপনার লেনদেন ইতিহাস সংরক্ষিত করা হয়েছে।
                </>
              ) : (
                <>
                  Standard secure routing has initiated. {formatCurrency(Number(withdrawAmount))} will arrive in your{' '}
                  <span className="text-white font-bold">{selectedProvider}</span> wallet within 2-24 hours. Your transaction history has been logged.
                </>
              )}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-surface-light p-4 rounded-xl border border-outline-variant/20">
          <h3 className="font-display font-bold text-base mb-4 text-primary">
            {language === 'bn' ? 'তহবিল উত্তোলন করুন' : 'Withdraw Funds'}
          </h3>
          
          <form onSubmit={handleWithdrawSubmit} className="space-y-4">
            {/* Amount Field */}
            <div>
              <label className="text-xs font-semibold text-on-surface-variant mb-2 block uppercase tracking-wider">
                {language === 'bn' ? `উত্তোলনের পরিমাণ (${currencySymbol})` : `Amount to Withdraw (${currencySymbol})`}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary font-bold font-mono">{currencySymbol}</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-xl pl-9 pr-4 py-3 text-sm text-on-surface focus:outline-none focus:border-primary font-display font-bold outline-none"
                />
              </div>
            </div>

            {/* Methods */}
            <div>
              <label className="text-xs font-semibold text-on-surface-variant mb-2 block uppercase tracking-wider">
                {language === 'bn' ? 'পদ্ধতি / ওয়ালেট' : 'Method / Wallet'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PROVIDERS.map(p => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setSelectedProvider(p.name)}
                    className={`flex flex-col items-center gap-2 p-3 bg-surface-container rounded-xl border transition-all ${
                      selectedProvider === p.name
                        ? 'border-primary text-primary bg-primary/5'
                        : 'border-outline-variant/30 hover:border-primary/30 text-on-surface-variant'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-white p-1 flex items-center justify-center overflow-hidden">
                      {(() => {
                        const Icon = (p as any).iconComponent;
                        if (Icon) return <Icon className="w-full h-full object-contain" />;
                        if ((p as any).iconUrl) return <img src={(p as any).iconUrl} alt={p.name} className="w-full h-full object-contain" />;
                        return p.name.substring(0, 2);
                      })()}
                    </div>
                    <span className="text-xs font-bold leading-none select-none font-display uppercase">{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <p className="text-error text-xs font-semibold tracking-wide font-sans bg-error-container/20 p-2 rounded-lg border border-error-container/30">
                {errorMsg}
              </p>
            )}

            {/* Request Trigger */}
            <button
              type="submit"
              disabled={isProcessing}
              className={`w-full bg-primary text-on-primary hover:bg-opacity-95 font-display font-extrabold py-3.5 rounded-xl active:scale-95 transition-transform uppercase tracking-wider text-sm ${
                isProcessing ? 'opacity-50 cursor-wait' : 'shadow-lg shadow-black/30'
              }`}
            >
              {isProcessing ? (language === 'bn' ? 'নিরাপত্তা যাচাই করা হচ্ছে...' : 'Verifying Safe Routing...') : t('withdrawBtn')}
            </button>
          </form>

          <p className="text-center text-xs text-on-surface-variant mt-4 font-sans tracking-wide">
            {language === 'bn' ? (
              <>
                সাধারণ প্রক্রিয়া সময়: <span className="text-primary font-semibold">২-২৪ ঘণ্টা</span>
              </>
            ) : (
              <>
                Standard priority processing time: <span className="text-primary font-semibold">2-24 hours</span>
              </>
            )}
          </p>
        </div>
      )}

      {/* Recent History logger segment */}
      <div className="bg-surface-container-high p-4 rounded-xl border border-outline-variant/10">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-display font-bold text-sm text-on-surface">{t('recentWithdrawal')}</h4>
          <span className="text-[10px] text-primary font-bold uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
            AUDITED
          </span>
        </div>

        {/* Transaction Filters */}
        <div className="flex gap-2 mb-4 overflow-x-auto hide-scrollbar pb-1">
          {['All', 'Deposits', 'Withdrawals', 'Game Results'].map(filter => (
            <button
              key={filter}
              onClick={() => setTxFilter(filter as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                txFilter === filter
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-highest hover:text-white'
              }`}
            >
              {language === 'bn' 
                ? filter === 'All' ? 'সব' 
                  : filter === 'Deposits' ? 'ডিপোজিট' 
                  : filter === 'Withdrawals' ? 'উত্তোলন' 
                  : 'গেমের ফলাফল'
                : filter}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 max-h-[220px] overflow-y-auto hide-scrollbar pr-1">
          {filteredTransactions.length === 0 ? (
            <p className="text-center text-xs text-on-surface-variant py-4 italic">
              {language === 'bn' ? 'এখনো কোন লেনদেনের তথ্য পাওয়া যায়নি।' : 'No transactions registered on this blockchain terminal yet.'}
            </p>
          ) : (
            filteredTransactions.map(tx => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl border border-outline-variant/10 hover:bg-surface-container transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    tx.type === 'deposit' || tx.type === 'win'
                      ? 'bg-win-green/10 text-win-green'
                      : 'bg-secondary-container/10 text-secondary'
                  }`}>
                    {tx.type === 'deposit' || tx.type === 'win' ? (
                      <ArrowDownLeft className="w-5 h-5 shrink-0" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5 shrink-0" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white capitalize leading-tight">
                      {tx.type === 'deposit' 
                        ? (language === 'bn' ? 'তাৎক্ষণিক ডিপোজিট' : 'Instant Deposit') 
                        : tx.type === 'withdrawal' 
                          ? (language === 'bn' ? 'নিরাপদ উত্তোলন' : 'Secure Withdrawal') 
                          : tx.type === 'win' 
                            ? (language === 'bn' ? 'বাজি জয় লাভ' : 'Bet Win Multiplier') 
                            : (language === 'bn' ? 'বাজি স্লিপ' : 'Wager Slip')}
                    </p>
                    <p className="text-[10px] text-on-surface-variant font-mono mt-0.5">
                      {tx.method || 'Zoro00 Wager'} • {tx.date === 'yesterday' && language === 'bn' ? 'গতকাল' : tx.date}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-bold leading-none font-display ${
                    tx.type === 'deposit' || tx.type === 'win' ? 'text-win-green' : 'text-error'
                  }`}>
                    {tx.type === 'deposit' || tx.type === 'win' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                  <p className={`text-[9px] font-bold uppercase mt-1 tracking-wider inline-flex items-center gap-1 ${
                    tx.status === 'success' ? 'text-win-green' : tx.status === 'pending' ? 'text-primary' : 'text-error'
                  }`}>
                    {tx.status === 'pending' && <Clock className="w-2.5 h-2.5 animate-spin" />}
                    {tx.status === 'success' 
                      ? t('statusSuccess') 
                      : tx.status === 'pending' 
                        ? t('statusPending') 
                        : tx.status}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
