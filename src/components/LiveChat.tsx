import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { useLanguage } from '../LanguageContext';
import { X, Send, Bot, User } from 'lucide-react';

interface LiveChatProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerDeposit: () => void;
}

export default function LiveChat({ isOpen, onClose, onTriggerDeposit }: LiveChatProps) {
  const { t, language, formatCurrency } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize welcome message based on language selector
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        sender: 'support',
        text: language === 'bn' 
          ? 'হ্যালো! আমি Zoro00 ভিআইপি এআই সহযোগী। আজ আপনাকে কীভাবে সাহায্য করতে পারি? আপনি বিকাশ/নগদ ডিপোজিট, উইথড্র বা এভিয়েটর গেম সম্পর্কে যেকোনো প্রশ্ন করতে পারেন!' 
          : 'Hello! I am Zoro00 Priority AI Assistant. How can I help you win today? You can ask about Bkash/Nagad deposits, withdrawals, or our active Aviator multiplier game!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [language]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  if (!isOpen) return null;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    const originalText = inputText.toLowerCase();
    setInputText('');
    setIsTyping(true);

    // Dynamic support answers depending on keywords and language
    setTimeout(() => {
      let replyText = "";
      
      if (language === 'bn') {
        replyText = "Zoro00 করপোরেট ভিআইপি সার্ভিসে যোগাযোগ করার জন্য আপনাকে ধন্যবাদ। আপনার অনুরোধটি লাইনে রয়েছে। আমাদের এজেন্টরা খুব শীঘ্রই সমাধান করবেন!";
        if (originalText.includes('ডিপোজিট') || originalText.includes('deposit') || originalText.includes('bkash') || originalText.includes('বিকাশ') || originalText.includes('nagad') || originalText.includes('নগদ')) {
          replyText = "ডিপোজিট করা অত্যন্ত তাৎক্ষণিক! ফাইন্যান্স ট্যাবে যান, বিকাশ/নগদ সিলেক্ট করুন এবং পরিমাপ সেট করে কনফার্ম করুন। আমি কি এখন ডিপোজিট স্ক্রিন ওপেন করব?";
        } else if (originalText.includes('এভিয়েটর') || originalText.includes('aviator') || originalText.includes('plane') || originalText.includes('crash') || originalText.includes('প্লেন')) {
          replyText = "আমাদের এভিয়েটর সিমুলেটরে বাজি ধরুন এবং বিমানের গুণক আরোহণ করতে দেখুন। বিমানটি উধাও হওয়ার আগে লাভ সংগ্রহ করতে 'ক্যাশ আউট'-এ ক্লিক করুন!";
        } else if (originalText.includes('উত্তোলন') || originalText.includes('withdraw') || originalText.includes('payout') || originalText.includes('cashout') || originalText.includes('ক্যাশআউট')) {
          replyText = "উত্তোলন করতে নিচের 'উত্তোলন' ট্যাব নির্বাচন করুন। লেনদেনের অনুরোধ ২ থেকে ২৪ ঘণ্টার মধ্যে আপনার বিকাশ/নগদ ওয়ালেটে পৌঁছে যাবে কোনো ফি ছাড়াই।";
        } else if (originalText.includes('বোনাস') || originalText.includes('bonus') || originalText.includes('উপহার') || originalText.includes('promo')) {
          replyText = "প্রতি বৃহস্পতিবার, সক্রিয় গোল্ড মেম্বাররা বিকাশ/নগদে ডিপোজিটের ওপর ১০০% রিলোড বোনাস পাবেন। আপনার সাপ্তাহিক অগ্রগতি বাড়িয়ে তুলুন!";
        }
      } else {
        replyText = "Thank you for contacting Zoro00 Corporate VIP Service. Your request has been queued. Our agents are processing payouts instantly!";
        if (originalText.includes('deposit') || originalText.includes('bkash') || originalText.includes('nagad') || originalText.includes('payment')) {
          replyText = `Depositing is instant! Navigate to our Finance Tab, set your custom Bkash/Nagad details, selection increments (from ${formatCurrency(100, true)} to ${formatCurrency(100000, true)}), and click Confirm. Would you like me to open the Deposit screen now?`;
        } else if (originalText.includes('aviator') || originalText.includes('plane') || originalText.includes('crash')) {
          replyText = "Our active Aviator simulator lets you bet virtual currency, watching a live 2D flight multiplier scale from 1.00x upwards. Be sure to click 'CASH OUT' to claim your earnings before the fuselage crashes down!";
        } else if (originalText.includes('withdraw') || originalText.includes('payout') || originalText.includes('cashout')) {
          replyText = "To withdraw, click 'Withdraw' tab in the navigation. Payout requests are verified on our audited blockchain, taking between 2 to 24 hours to secure in your external wallet with 0% fees.";
        } else if (originalText.includes('bonus') || originalText.includes('thursday') || originalText.includes('promo')) {
          replyText = "Every single Thursday, active Zoro00 Gold members receive a custom 100% Reload Bonus on any deposit through Bkash/Nagad. Keep active to maximize your weekly tier progress!";
        }
      }

      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: `support-${Date.now()}`,
          sender: 'support',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 font-sans select-none">
      <div className="bg-surface-deep border border-outline-variant/30 rounded-2xl w-full max-w-md h-[480px] flex flex-col overflow-hidden shadow-2xl animate-fade-in">
        {/* Chat Header */}
        <div className="bg-surface-container-high border-b border-surface-variant p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-primary">
                {language === 'bn' ? 'Zoro00 ভিআইপি সাপোর্ট' : 'Zoro00 VIP Support'}
              </h3>
              <p className="text-[10px] text-win-green font-semibold tracking-wider flex items-center gap-1 uppercase">
                <span className="w-1.5 h-1.5 bg-win-green rounded-full animate-pulse"></span> {language === 'bn' ? 'সরাসরি সক্রিয়' : 'Corporate Live'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-on-surface-variant hover:text-white p-1 hover:bg-surface-bright/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar">
          {messages.map(msg => (
            <div 
              key={msg.id} 
              className={`flex gap-2.5 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center border ${
                msg.sender === 'user' 
                  ? 'bg-primary-container/20 border-primary/30 text-primary' 
                  : 'bg-surface-container-high border-outline-variant/30 text-on-surface-variant'
              }`}>
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`rounded-xl p-3 text-sm ${
                msg.sender === 'user' 
                  ? 'bg-primary text-on-primary font-medium rounded-tr-none' 
                  : 'bg-surface-light border border-outline-variant/10 text-on-surface rounded-tl-none'
              }`}>
                <p>{msg.text}</p>
                <span className="text-[9px] block text-right mt-1 opacity-70 font-mono">
                  {msg.timestamp}
                </span>
                
                {/* Short action trigger inside welcome reply */}
                {msg.id === 'welcome' && (
                  <button 
                    onClick={() => { onClose(); onTriggerDeposit(); }}
                    className="mt-2 text-xs font-bold text-primary-fixed bg-surface-dim hover:bg-surface-bright px-3 py-1 rounded border border-primary/30 flex items-center gap-1 transition-all"
                  >
                    {language === 'bn' ? 'ডিপোজিট স্ক্রিনে যান →' : 'Go to Deposit Screen →'}
                  </button>
                )}
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex gap-2.5 max-w-[80%]">
              <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center bg-surface-container-high border border-outline-variant/30 text-on-surface-variant">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-surface-light border border-outline-variant/10 rounded-xl rounded-tl-none p-3 text-sm text-on-surface-variant flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSendMessage} className="p-3 bg-surface-container-high border-t border-surface-variant flex gap-2">
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={language === 'bn' ? 'বার্তা লিখুন...' : "Type a message..."}
            className="flex-1 bg-surface-dim border border-outline-variant/30 rounded-xl px-4 py-2 text-sm text-on-surface focus:outline-none focus:border-primary placeholder:text-on-surface-variant"
          />
          <button 
            type="submit"
            className="bg-primary text-on-primary font-bold p-2.5 rounded-xl active:scale-95 transition-all shadow-md flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
