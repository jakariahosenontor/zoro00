import React, { useState } from 'react';
import { LOBBY_GAMES } from '../data/games';
import { Game } from '../types';
import { Search, Play, Trophy, Sparkles } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

interface GamesLobbyProps {
  onPlayGame: (game: Game) => void;
}

export default function GamesLobby({ onPlayGame }: GamesLobbyProps) {
  const { t, language } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<'all' | 'slots' | 'live' | 'sports'>('all');
  const [searchQuery, setSearchInput] = useState('');

  const CATEGORIES = [
    { id: 'all', label: language === 'bn' ? 'সব গেম' : 'ALL GAMES', icon: 'apps' },
    { id: 'slots', label: t('lobbySlots'), icon: 'split_scene' },
    { id: 'live', label: t('lobbyLive'), icon: 'casino' },
    { id: 'sports', label: t('lobbySports'), icon: 'sports_soccer' }
  ] as const;

  const filteredGames = LOBBY_GAMES.filter(game => {
    const matchesCategory = activeCategory === 'all' || game.category === activeCategory;
    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Hot featured game for headers
  const featuredGame = LOBBY_GAMES.find(g => g.featured && (activeCategory === 'all' || g.category === activeCategory)) || LOBBY_GAMES.find(g => g.featured);

  return (
    <div className="space-y-4">
      {/* Search Input field */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-on-surface-variant" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="w-full bg-surface-container-high border border-outline-variant/30 rounded-xl py-3 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant font-display font-semibold text-xs focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all uppercase tracking-wider outline-none"
        />
      </div>

      {/* Horizontal Sticky Category Tabs selector */}
      <nav className="flex gap-2 overflow-x-auto hide-scrollbar py-2 -mx-4 px-4 sticky top-16 bg-surface-dim z-10">
        {CATEGORIES.map(category => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(category.id)}
            className={`px-6 py-2.5 rounded-xl font-display font-extrabold text-xs tracking-wider whitespace-nowrap active:scale-95 transition-all outline-none ${
              activeCategory === category.id
                ? 'bg-primary-container text-on-primary-container shadow-md shadow-primary-container/20'
                : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-variant/40'
            }`}
          >
            {category.label}
          </button>
        ))}
      </nav>

      {/* Featured Banner component */}
      {featuredGame && (
        <div 
          onClick={() => onPlayGame(featuredGame)}
          className="relative h-48 rounded-2xl overflow-hidden group cursor-pointer border border-outline-variant/20 shadow-2xl active:scale-[0.99] transition-transform"
        >
          <img
            alt={featuredGame.title}
            src={featuredGame.image}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-deep via-surface-deep/30 to-transparent"></div>
          
          <div className="absolute bottom-0 left-0 p-4 w-full">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse-red"></span>
              <span className="text-secondary text-[10px] font-display font-extrabold uppercase tracking-widest">
                {featuredGame.tag || 'Live Now'}
              </span>
            </div>
            <h2 className="font-display font-black text-xl text-white leading-none uppercase italic tracking-tighter mb-1">
              {featuredGame.title}
            </h2>
            <p className="text-on-surface-variant font-sans text-xs flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-primary text-body-sm" /> HIGH ODDS • INSTANT VIP SIMULATOR
            </p>
          </div>
          
          <div className="absolute top-4 right-4 bg-primary text-on-primary px-3 py-1 rounded-full font-display font-bold text-[10px] tracking-widest shadow-lg flex items-center gap-1 uppercase">
            <Sparkles className="w-3 h-3 animate-spin [animation-duration:8s]" /> HOT
          </div>
        </div>
      )}

      {/* Dynamic Grid layout */}
      <h3 className="font-display font-extrabold text-sm text-on-surface px-1 uppercase tracking-wider mt-4">
        {activeCategory === 'all' ? (language === 'bn' ? 'সব গেম কালেকশন' : 'All Games Collection') : activeCategory.toUpperCase()} ({filteredGames.length})
      </h3>

      <div className="grid grid-cols-2 gap-3.5 pb-8">
        {filteredGames.length === 0 ? (
          <div className="col-span-2 text-center text-xs text-on-surface-variant font-medium py-12 italic bg-surface-container rounded-xl p-4 border border-outline-variant/10">
            No matched game titles found. Reset search strings.
          </div>
        ) : (
          filteredGames.map(game => (
            <div
              key={game.id}
              onClick={() => onPlayGame(game)}
              className="bg-surface-container-high rounded-xl overflow-hidden flex flex-col border border-outline-variant/20 hover:border-primary/50 cursor-pointer shadow-md select-none group active:scale-[0.98] transition-all"
            >
              <div className="aspect-[3/4] relative overflow-hidden">
                <img
                  alt={game.title}
                  src={game.image}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                
                <div className="absolute bottom-2 left-2.5 right-2 flex flex-col justify-end">
                  <span className="text-primary-fixed font-display font-bold text-xs uppercase text-white truncate max-w-[120px] tracking-wide mb-0.5 leading-tight">
                    {game.title}
                  </span>
                  <span className="text-on-surface-variant font-sans text-[9px] font-bold uppercase tracking-widest opacity-85">
                    {game.category}
                  </span>
                </div>
              </div>

              {/* Action play strip */}
              <div className="p-2.5 bg-surface-container-high border-t border-outline-variant/10">
                <button 
                  className="w-full bg-gradient-to-r from-gold-gradient-start to-gold-gradient-end text-on-primary font-display font-black py-1.5 rounded-lg text-[10px] tracking-wider uppercase flex items-center justify-center gap-1"
                >
                  <Play className="w-3 h-3 fill-current shrink-0" /> {t('playNow')}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
