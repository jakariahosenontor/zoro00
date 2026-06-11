import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Transaction } from '../types';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useLanguage } from '../LanguageContext';
import { 
  User, 
  ShieldAlert, 
  Award, 
  ChevronRight, 
  MessageSquare, 
  ShieldCheck, 
  LogOut, 
  TrendingUp,
  Gift,
  UserPlus,
  Copy,
  Check,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  X
} from 'lucide-react';

interface ProfileViewProps {
  balance: number;
  transactions: Transaction[];
  onNavigateTab: (tab: 'home' | 'games' | 'withdraw' | 'profile') => void;
  onOpenSupport: () => void;
}

export default function ProfileView({ balance, transactions, onNavigateTab, onOpenSupport }: ProfileViewProps) {
  const { t, language, formatCurrency } = useLanguage();
  const [bioAuth, setBioAuth] = useState(true);
  const [referralCode, setReferralCode] = useState<string>('ZORO-GOLD-HR44');
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showTxHistory, setShowTxHistory] = useState(false);
  const [txFilter, setTxFilter] = useState<'All' | 'Deposits' | 'Withdrawals' | 'Game Results'>('All');
  const chartRef = useRef<SVGSVGElement>(null);

  const weeklyData = [
    { day: language === 'bn' ? 'সোম' : 'Mon', win: 1200, loss: 800 },
    { day: language === 'bn' ? 'মঙ্গল' : 'Tue', win: 2100, loss: 1500 },
    { day: language === 'bn' ? 'বুধ' : 'Wed', win: 800, loss: 1200 },
    { day: language === 'bn' ? 'বৃহঃ' : 'Thu', win: 3500, loss: 1000 },
    { day: language === 'bn' ? 'শুক্র' : 'Fri', win: 1500, loss: 2000 },
    { day: language === 'bn' ? 'শনি' : 'Sat', win: 5000, loss: 2500 },
    { day: language === 'bn' ? 'রবি' : 'Sun', win: 4200, loss: 1800 },
  ];

  const filteredTransactions = transactions.filter(tx => {
    if (txFilter === 'All') return true;
    if (txFilter === 'Deposits' && tx.type === 'deposit') return true;
    if (txFilter === 'Withdrawals' && tx.type === 'withdrawal') return true;
    if (txFilter === 'Game Results' && (tx.type === 'win' || tx.type === 'loss')) return true;
    return false;
  });

  // Render D3 chart for last 10 transaction events indicating balance growth
  useEffect(() => {
    if (!chartRef.current) return;
    
    const numTx = Math.min(10, transactions.length);
    let currentTempBalance = balance;
    const pathData = [currentTempBalance];
    
    // Go backwards in time from newest tx to oldest
    for (let i = 0; i < numTx; i++) {
        const tx = transactions[i];
        if (tx.status === 'success' || tx.status === 'pending') {
           if (tx.type === 'deposit' || tx.type === 'win') {
               currentTempBalance -= tx.amount;
           } else {
               currentTempBalance += tx.amount;
           }
        }
        pathData.push(currentTempBalance);
    }
    
    // Reverse to get chronological order (oldest -> newest)
    pathData.reverse();

    d3.select(chartRef.current).selectAll('*').remove();

    const margin = { top: 5, right: 5, bottom: 5, left: 5 };
    const width = 280 - margin.left - margin.right;
    const height = 60 - margin.top - margin.bottom;

    const svg = d3.select(chartRef.current)
        .attr('width', '100%')
        .attr('height', '60px')
        .attr('viewBox', `0 0 280 60`)
        .attr('preserveAspectRatio', 'none')
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
        .domain([0, Math.max(1, pathData.length - 1)])
        .range([0, width]);

    const yMin = d3.min(pathData) || 0;
    const yMax = d3.max(pathData) || balance;
    const yRange = yMax - yMin;
    
    const y = d3.scaleLinear()
        .domain([yMin - yRange * 0.1, yMax + yRange * 0.1])
        .range([height, 0]);

    const line = d3.line<number>()
        .x((d, i) => x(i))
        .y(d => y(d))
        .curve(d3.curveMonotoneX);

    // Area generation for a nice glow under the line
    const area = d3.area<number>()
        .x((d, i) => x(i))
        .y0(height)
        .y1(d => y(d))
        .curve(d3.curveMonotoneX);

    const defs = svg.append("defs");
    
    const lineGradient = defs.append("linearGradient")
      .attr("id", "line-gradient")
      .attr("gradientUnits", "userSpaceOnUse")
      .attr("x1", 0).attr("y1", height)
      .attr("x2", 0).attr("y2", 0);
    lineGradient.append("stop").attr("offset", "0%").attr("stop-color", "#f5a623");
    lineGradient.append("stop").attr("offset", "100%").attr("stop-color", "#c1eae9");

    const areaGradient = defs.append("linearGradient")
      .attr("id", "area-gradient")
      .attr("gradientUnits", "userSpaceOnUse")
      .attr("x1", 0).attr("y1", 0)
      .attr("x2", 0).attr("y2", height);
    areaGradient.append("stop").attr("offset", "0%").attr("stop-color", "#f5a623").attr("stop-opacity", 0.3);
    areaGradient.append("stop").attr("offset", "100%").attr("stop-color", "#f5a623").attr("stop-opacity", 0);

    // Append Area
    svg.append('path')
        .datum(pathData)
        .attr('fill', 'url(#area-gradient)')
        .attr('d', area);

    // Append Line
    svg.append('path')
        .datum(pathData)
        .attr('fill', 'none')
        .attr('stroke', 'url(#line-gradient)')
        .attr('stroke-width', 2.5)
        .attr('d', line);

    // Append Dots
    if (pathData.length <= 20) {
      svg.selectAll('.dot')
          .data(pathData)
          .enter().append('circle')
          .attr('class', 'dot')
          .attr('cx', (d, i) => x(i))
          .attr('cy', d => y(d))
          .attr('r', 3)
          .attr('fill', '#003D3D')
          .attr('stroke', '#ffc880')
          .attr('stroke-width', 1.5);
    }
  }, [balance, transactions]);

  // Generate a brand new unique referral invitation code
  const handleGenerateCode = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let randomId = '';
      for (let i = 0; i < 4; i++) {
        randomId += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      setReferralCode(`ZORO-VIP-${randomId}`);
      setIsGenerating(false);
    }, 800);
  };

  // Copy referral link to clipboard
  const handleCopyLink = () => {
    if (!referralCode) return;
    navigator.clipboard.writeText(`https://zoro00.casino/register?ref=${referralCode}`);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Profile Header Block */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Main User Profile Card */}
        <div className="md:col-span-2 bg-surface-container-high/60 backdrop-blur-md rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden border border-outline-variant/10">
          <div className="absolute top-2 right-2">
            <span className="bg-[#f5a623]/20 text-[#ffc880] px-3 py-1 rounded-full text-[10px] font-display font-extrabold uppercase tracking-widest flex items-center gap-1 select-none">
              <Award className="w-3.5 h-3.5 fill-current shrink-0 animate-bounce" /> {language === 'bn' ? 'র‍্যাংক #০৪' : 'Rank #04'}
            </span>
          </div>

          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-full border-2 border-[#f5a623] p-[3px] overflow-hidden">
              <img
                alt="HighRoller44"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAMUwSmDXZ1zya7Pl4ftsR6juOHvTn9tO44d95X2O8RV6CLc3FNqR0IYYEvmbOw1vLRAVJUhL5feJhz_pTJVHJeGKXkws4oMdJSxz0XhiBNKzRUnujqei5QlZ8DiTVHtz6q5x3Ov8k64uS-QS4lESUkM0kq-Z24XIYPylDl_lCHujfVue_BdbZIJ3W4p60br9JbK7-LknDKBeTgw0ZdnHXW8fO8y_8f_EOlsi7988RQrb2Z0wkHJGu-WlH3OcAFotImcSWuZCwVS_A"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
          </div>

          <div className="flex flex-col min-w-0">
            <h2 className="font-display font-extrabold text-[#c1eae9] text-base truncate select-all">
              HighRoller44
            </h2>
            <p className="text-primary font-display font-black text-xs uppercase tracking-wider select-none">
              {language === 'bn' ? 'ভিআইপি গোল্ড মেম্বার' : 'VIP Gold Member'}
            </p>
            <p className="text-on-surface-variant font-sans text-[10px] mt-1 select-none font-medium">
              {language === 'bn' ? 'আইডি: ৯৯২৮৩৪ • অক্টোবর ২০২৩ থেকে' : 'ID: 992834 • Since Oct 2023'}
            </p>
          </div>
        </div>

        {/* Level Stats Progress Card */}
        <div className="bg-surface-container-high rounded-xl p-4 flex flex-col justify-center items-center text-center border border-outline-variant/15">
          <span className="text-on-surface-variant font-display font-bold text-[10px] uppercase tracking-wider mb-2 select-none">
            {language === 'bn' ? 'ভিআইপি টিয়ার অগ্রগতি' : 'VIP Tier Progress'}
          </span>
          <div className="relative w-16 h-16 flex items-center justify-center select-none">
            {/* SVG Circle progress */}
            <svg className="w-full h-full -rotate-90">
              <circle
                className="text-surface-variant shrink-0"
                cx="32"
                cy="32"
                fill="transparent"
                r="28"
                stroke="currentColor"
                strokeWidth="4.5"
              />
              <circle
                className="text-[#f5a623] shrink-0"cx="32"
                cy="32"
                fill="transparent"
                r="28"
                stroke="currentColor"
                strokeDasharray="175.9"
                strokeDashoffset="44"
                strokeWidth="4.5"
              />
            </svg>
            <span className="absolute font-display font-black text-sm text-on-surface font-mono">
              75%
            </span>
          </div>
          <button className="mt-2 text-primary font-display font-extrabold text-[10px] uppercase tracking-wider hover:underline select-none outline-none">
            {language === 'bn' ? 'ভিআইপি টিয়ার পুরস্কার →' : 'VIP Tier Rewards →'}
          </button>
        </div>
      </section>

      {/* Wallet balance panel */}
      <section className="space-y-3">
        <h3 className="font-display font-extrabold text-sm text-on-surface px-1 uppercase tracking-wider select-none">
          {language === 'bn' ? 'আমার ওয়ালেট অ্যাকাউন্ট' : 'My Account Wallet'}
        </h3>
        
        <div className="bg-surface-light/30 backdrop-blur-md rounded-2xl p-4 border border-outline-variant/10 relative overflow-hidden select-none">
          {/* Accent glow line */}
          <div className="absolute top-0 left-0 w-1.5 h-full bg-[#f5a623]" />
          
          <div className="flex justify-between items-end mb-4 pl-1">
            <div>
              <p className="text-on-surface-variant font-display font-semibold text-[10px] uppercase tracking-widest leading-none mb-1">
                {language === 'bn' ? 'মোট উপলব্ধ ব্যালেন্স' : 'Total Balance Available'}
              </p>
              <p className="font-display font-black text-2xl text-primary font-mono select-all">
                {formatCurrency(balance)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-win-green font-display font-extrabold text-[10px] tracking-wider uppercase bg-win-green/10 px-2 py-0.5 rounded border border-win-green/20">
                PRO-SECURE
              </span>
            </div>
          </div>

          {/* D3 Balance Chart */}
          <div className="mb-4 pr-1">
            <p className="text-[9px] text-[#ffc880]/80 font-bold uppercase tracking-wider mb-1 pl-1">
              {language === 'bn' ? 'সাম্প্রতিক ব্যালেন্স গ্রোথ' : 'Recent Balance Growth'}
            </p>
            <div className="w-full flex justify-center items-center h-[60px]">
              <svg ref={chartRef} className="w-full overflow-visible" />
            </div>
          </div>

          {/* Quick Shortcuts Deposit & Withdraw */}
          <div className="grid grid-cols-2 gap-3 pl-1">
            <button
              onClick={() => onNavigateTab('withdraw')}
              className="bg-gradient-to-r from-gold-gradient-start to-gold-gradient-end text-on-primary font-display font-black text-xs py-3 rounded-xl flex items-center justify-center gap-1 bg-opacity-10 shadow-lg active:scale-95 transition-transform uppercase"
            >
              + {t('deposit')}
            </button>
            <button
              onClick={() => onNavigateTab('withdraw')}
              className="border border-[#f5a623] hover:bg-[#f5a623]/5 text-[#ffc880] font-display font-black text-xs py-3 rounded-xl flex items-center justify-center gap-1 active:scale-95 transition-transform uppercase"
            >
              {t('withdraw')}
            </button>
          </div>
        </div>
      </section>

      {/* Weekly Trends Chart */}
      <section className="space-y-3 font-sans">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-display font-extrabold text-sm text-on-surface uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary shrink-0" />
            {language === 'bn' ? 'সাপ্তাহিক ট্রেন্ডস' : 'Weekly Trends'}
          </h3>
        </div>
        <div className="bg-surface-container-high/60 backdrop-blur-md rounded-2xl p-4 border border-outline-variant/10">
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <XAxis dataKey="day" stroke="#a0aab0" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  contentStyle={{ backgroundColor: '#1a1d24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '10px', color: '#fff' }}
                  itemStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                <Bar dataKey="win" name={language === 'bn' ? 'জয়ী' : 'Win'} fill="#00e676" radius={[4, 4, 0, 0]} barSize={12} />
                <Bar dataKey="loss" name={language === 'bn' ? 'পরাজয়' : 'Loss'} fill="#ff1744" radius={[4, 4, 0, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Refer a Friend Section */}
      <section className="space-y-3 font-sans select-none animate-fade-in">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-display font-extrabold text-sm text-on-surface uppercase tracking-wider flex items-center gap-2">
            <Gift className="w-4 h-4 text-primary shrink-0 animate-bounce" />
            {language === 'bn' ? 'রেফার করুন ও কমিশন জিতুন' : 'Refer & Earn Commissions'}
          </h3>
          <span className="text-[9px] text-[#ffc880] font-bold uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded border border-[#f5a623]/25">
            {language === 'bn' ? 'আনলিমিটেড বোনাস' : 'Unlimited Bonuses'}
          </span>
        </div>

        <div className="bg-surface-container-high/60 backdrop-blur-md rounded-2xl p-5 border border-outline-variant/10 relative overflow-hidden">
          {/* Subtle Ambient Background glow circle */}
          <div className="absolute -right-16 -top-16 w-36 h-36 bg-primary/5 rounded-full blur-2xl pointer-events-none" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-3 flex flex-col justify-between">
              <div>
                <h4 className="font-display font-bold text-white text-sm uppercase tracking-wide flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-primary" /> {language === 'bn' ? 'বন্ধুদের আমন্ত্রণ জানান' : 'Invite Peers & Match Wagers'}
                </h4>
                <p className="text-on-surface-variant text-xs mt-1.5 leading-relaxed">
                  {language === 'bn' ? (
                    <>
                      আনলিমিটেড রিওয়ার্ড জিতুন! যখন আপনার বন্ধুরা আপনার ইউনিক আমন্ত্রণ কোড ব্যবহার করে সাইন আপ করবে, আপনি তাদের প্রথম ডিপোটিউন থেকে সরাসরি <span className="text-primary font-bold">১০% কমিশন বোনাস</span> লাভ করবেন।
                    </>
                  ) : (
                    <>
                      Earn unlimited rewards! When your friends sign up using your unique invite link, you immediately receive a <span className="text-primary font-bold">10% commission bonus</span> from every single one of their initial cashier deposits.
                    </>
                  )}
                </p>
              </div>

              {/* Referral live scoreboard */}
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="bg-[#07080c]/60 p-2 rounded-xl border border-outline-variant/10 text-center">
                  <span className="text-[8px] text-on-surface-variant uppercase tracking-wider font-bold block">{language === 'bn' ? 'ক্লিক' : 'Clicks'}</span>
                  <span className="font-display font-black text-xs text-[#c1eae9] font-mono block mt-0.5">142</span>
                </div>
                <div className="bg-[#07080c]/60 p-2 rounded-xl border border-outline-variant/10 text-center">
                  <span className="text-[8px] text-on-surface-variant uppercase tracking-wider font-bold block">{language === 'bn' ? 'রেজিস্টার' : 'Registers'}</span>
                  <span className="font-display font-black text-xs text-win-green font-mono block mt-0.5">8</span>
                </div>
                <div className="bg-[#07080c]/60 p-2 rounded-xl border border-outline-variant/10 text-center">
                  <span className="text-[8px] text-on-surface-variant uppercase tracking-wider font-bold block">{language === 'bn' ? 'কমিশন' : 'Commission'}</span>
                  <span className="font-display font-black text-xs text-primary font-mono block mt-0.5">{formatCurrency(85)}</span>
                </div>
              </div>
            </div>

            {/* Sharing center Box */}
            <div className="bg-surface-container rounded-xl p-4 border border-outline-variant/15 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] text-[#ffc880] font-display font-extrabold uppercase tracking-widest">
                    {language === 'bn' ? 'আপনার আমন্ত্রণ কোড' : 'Your Personalized Invite Code'}
                  </span>
                  <span className="text-[8px] bg-win-green/10 text-win-green font-mono font-bold px-1.5 py-0.2 rounded uppercase">
                    {language === 'bn' ? 'সরাসরি লিঙ্ক সক্রিয়' : 'Direct Link Active'}
                  </span>
                </div>
                
                {/* Visual rendering of Code Box */}
                <div className="flex gap-1.5 relative">
                  <input 
                    type="text" 
                    readOnly 
                    value={referralCode}
                    className="flex-1 bg-[#07080c] border border-outline-variant/30 rounded-lg py-2.5 text-xs text-center font-mono font-bold text-white uppercase tracking-wider focus:outline-none"
                  />
                  <button
                    onClick={handleCopyLink}
                    disabled={isGenerating}
                    className="bg-primary hover:bg-[#ffd27d] text-on-primary font-extrabold px-3 py-2.5 rounded-lg active:scale-95 transition-transform flex items-center justify-center relative outline-none shrink-0 border border-transparent"
                    title="Copy Invitation Link"
                  >
                    {copied ? <Check className="w-4 h-4 text-black shrink-0" /> : <Copy className="w-4 h-4 text-black shrink-0" />}
                  </button>
                </div>
              </div>

              {/* Action Regenerate Trigger row */}
              <div className="flex justify-between items-center pt-2 border-t border-outline-variant/10">
                <p className="text-[10px] text-on-surface-variant font-medium">
                  {copied ? (
                    <span className="text-win-green font-bold animate-pulse">{language === 'bn' ? '✓ লিঙ্ক কপি করা হয়েছে!' : '✓ Copied invite URL link!'}</span>
                  ) : (
                    language === 'bn' ? "আমন্ত্রণ লিঙ্ক শেয়ার করুন" : "Share generated link"
                  )}
                </p>
                <button
                  onClick={handleGenerateCode}
                  disabled={isGenerating}
                  className="text-primary hover:underline font-display font-black text-[10px] uppercase tracking-wider outline-none disabled:opacity-50"
                >
                  {isGenerating ? (language === 'bn' ? "কোড জেনারেট হচ্ছে..." : "Cycling keys...") : (language === 'bn' ? "🔄 নতুন কোড তৈরি করুন" : "🔄 Generate New Code")}
                </button>
              </div>
            </div>
          </div>

          {/* List scroll of recent simulated referral histories */}
          <div className="border-t border-outline-variant/10 mt-4 pt-3.5 space-y-2">
            <div className="flex justify-between items-center bg-[#07080c]/30 rounded px-2 py-1">
              <span className="text-[9px] text-on-surface-variant font-bold uppercase tracking-widest block">
                {language === 'bn' ? 'সাম্প্রতিক রেফারেল কার্যকলাপ' : 'Simulated Invite Activity Stream'}
              </span>
              <span className="text-[8px] text-[#f5a623] font-bold uppercase tracking-wider">
                {language === 'bn' ? 'রিয়েল-টাইম আপডেট' : 'Updated Real-time'}
              </span>
            </div>

            <div className="space-y-1.5 max-h-[140px] overflow-y-auto hide-scrollbar">
              <div className="flex justify-between items-center bg-[#07080c]/45 p-2 rounded-lg border border-outline-variant/5">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-win-green rounded-full shadow animate-pulse" />
                  <span className="text-[11px] text-[#c1eae9] font-semibold">siam_vip_baccarat</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-on-surface-variant">{language === 'bn' ? `প্রথম ডিপোজিট: ${formatCurrency(500)}` : `First Dep: ${formatCurrency(500)}`}</span>
                  <span className="text-xs font-bold text-win-green font-mono">+{formatCurrency(50)}</span>
                </div>
              </div>
              <div className="flex justify-between items-center bg-[#07080c]/45 p-2 rounded-lg border border-[#ffc880]/5">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-win-green rounded-full shadow animate-pulse" />
                  <span className="text-[11px] text-[#c1eae9] font-semibold">farhan_king44</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-on-surface-variant">{language === 'bn' ? `প্রথম ডিপোজিট: ${formatCurrency(350)}` : `First Dep: ${formatCurrency(350)}`}</span>
                  <span className="text-xs font-bold text-win-green font-mono">+{formatCurrency(35)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Settings Panels */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 select-none">
        
        {/* Transaction History log navigation list */}
        <div 
          onClick={() => setShowTxHistory(true)}
          className="bg-surface-light rounded-xl p-4 hover:bg-surface-bright/20 border border-outline-variant/10 cursor-pointer transition-colors group flex flex-col justify-between"
        >
          <div className="flex justify-between items-start mb-2">
            <div className="p-2 bg-surface-container rounded-lg text-primary">
              <TrendingUp className="w-5 h-5 shrink-0" />
            </div>
            <ChevronRight className="w-5 h-5 text-on-surface-variant group-hover:text-primary transition-colors" />
          </div>
          <div>
            <h4 className="font-display font-black text-sm text-white uppercase tracking-wide">
              {language === 'bn' ? 'লেনদেন লেজার' : 'Transaction Ledger'}
            </h4>
            <p className="text-on-surface-variant text-[11px] font-sans mt-0.5">
              {language === 'bn' ? 'আপনার ডিপোজিট, উত্তোলন ও গেমের জয়ের ইতিহাস দেখুন।' : 'Review your simulated deposits, withdrawals, and game winnings logs.'}
            </p>
          </div>
        </div>

        {/* Security parameters trigger bio verification toggle */}
        <div 
          onClick={() => setBioAuth(!bioAuth)}
          className="bg-surface-light rounded-xl p-4 hover:bg-surface-bright/20 border border-outline-variant/10 cursor-pointer transition-colors group flex flex-col justify-between"
        >
          <div className="flex justify-between items-start mb-2">
            <div className="p-2 bg-surface-container rounded-lg text-primary">
              <ShieldCheck className="w-5 h-5 shrink-0" />
            </div>
            <div className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase transition-all ${
              bioAuth ? 'bg-win-green/10 text-win-green border border-win-green/20' : 'bg-surface-variant text-on-surface-variant border border-outline-variant/15'
            }`}>
              {bioAuth ? (language === 'bn' ? 'বায়ো-লক অন' : 'BIO-SECURE ON') : (language === 'bn' ? 'বায়ো-লক অফ' : 'BIO-SECURE OFF')}
            </div>
          </div>
          <div>
            <h4 className="font-display font-black text-sm text-white uppercase tracking-wide">
              {language === 'bn' ? 'নিরাপত্তা নিয়ন্ত্রণ' : 'Account Security Center'}
            </h4>
            <p className="text-on-surface-variant text-[11px] font-sans mt-0.5">
              {language === 'bn' ? 'নিরাপদ বেটিং নিশ্চিত করতে আপনার ডিভাইস বায়োমেট্রিক্স সক্রিয় করুন।' : 'Tapped status: biometrics verification enabled for faster wagers.'}
            </p>
          </div>
        </div>

        {/* Live Support Priorities support triggers */}
        <div 
          onClick={onOpenSupport}
          className="bg-surface-light rounded-xl p-4 hover:bg-surface-bright/20 border border-outline-variant/10 cursor-pointer transition-colors group flex flex-col justify-between"
        >
          <div className="flex justify-between items-start mb-2">
            <div className="p-2 bg-surface-container rounded-lg text-primary">
              <MessageSquare className="w-5 h-5 shrink-0" />
            </div>
            <ChevronRight className="w-5 h-5 text-on-surface-variant group-hover:text-primary transition-colors" />
          </div>
          <div>
            <h4 className="font-display font-black text-sm text-white uppercase tracking-wide">
              {language === 'bn' ? 'লাইভ হেল্প ডেস্ক' : 'Priority Live Help Desk'}
            </h4>
            <p className="text-on-surface-variant text-[11px] font-sans mt-0.5">
              {language === 'bn' ? 'যেকোনো সমস্যায় লাইভ সাপোর্ট এজেন্টের সাথে সরাসরি আলোচনা করুন।' : 'Contact priority live support assistants for direct withdrawal help.'}
            </p>
          </div>
        </div>

        {/* Account Limits */}
        <div className="bg-surface-light rounded-xl p-4 border border-outline-variant/10 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2 font-display">
            <div className="p-2 bg-surface-container rounded-lg text-primary">
              <ShieldAlert className="w-5 h-5 shrink-0" />
            </div>
            <span className="text-[10px] font-extrabold uppercase text-on-surface-variant">
              {language === 'bn' ? 'দায়িত্বশীল খেলা' : 'Responsible Play'}
            </span>
          </div>
          <div>
            <h4 className="font-display font-black text-sm text-white uppercase tracking-wide">
              {language === 'bn' ? 'স্মার্ট বেটিং সীমা' : 'Smart Betting Limits'}
            </h4>
            <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden mt-2 mb-1">
              <div className="bg-[#f5a623] h-full w-[32%]" />
            </div>
            <p className="text-[9px] uppercase tracking-wider text-on-surface-variant font-bold">
              {language === 'bn' ? 'বাজেট ব্যবহার সীমা: ' : 'Account Budget Usage: '}<span className="text-primary font-mono">32%</span>
            </p>
          </div>
        </div>

      </section>

      {/* Logout Action */}
      <button 
        onClick={() => alert(language === 'bn' ? 'লগআউট সিমুলেশন সফল হয়েছে। সাধারণ প্রেসেটে ফিরে যেতে ব্রাউজার রিফ্রেশ করুন!' : 'Logout simulation: Session key invalidated. Simply refresh the browser to load initial presets!')}
        className="w-full py-4 text-secondary font-display font-black text-xs uppercase tracking-wider border border-secondary/20 rounded-xl hover:bg-secondary/5 transition-colors flex items-center justify-center gap-2 outline-none select-none"
      >
        <LogOut className="w-4 h-4" /> {language === 'bn' ? 'অ্যাকাউন্ট কী লগ আউট করুন' : 'Log out Account Key'}
      </button>

      {/* Transaction History Modal */}
      {showTxHistory && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-high w-full max-w-md rounded-2xl border border-outline-variant/10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-outline-variant/10 bg-surface-container/50">
              <h3 className="font-display font-extrabold text-lg text-primary uppercase tracking-wide">
                {language === 'bn' ? 'লেনদেন লেজার' : 'Transaction Ledger'}
              </h3>
              <button 
                onClick={() => setShowTxHistory(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors text-on-surface-variant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4">
              {/* Filters */}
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

              {/* List */}
              <div className="flex flex-col gap-2.5 overflow-y-auto hide-scrollbar max-h-[60vh] pr-1">
                {filteredTransactions.length === 0 ? (
                  <p className="text-center text-xs text-on-surface-variant py-8 italic">
                    {language === 'bn' ? 'এখনো কোন লেনদেনের তথ্য পাওয়া যায়নি।' : 'No transactions found.'}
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
        </div>
      )}
    </div>
  );
}
