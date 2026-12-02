import React, { useState } from 'react';
import {
  Search,
  Mic,
  Camera,
  Languages,
  Volume2,
  ArrowRight,
  Zap,
  X,
} from 'lucide-react';
import { AvatarAppearance, AvatarStudioConfig, ScreenTab, Theme } from '../types';
import { AvatarCompanionStage } from '../components/AvatarCompanionStage';
import { useGlobalAvatar } from '../context/AvatarContext';

type DiscoverCategory = 'all' | 'vision' | 'audio' | 'controls';

interface ExploreScreenProps {
  theme: Theme;
  onNavigateTab: (tab: ScreenTab) => void;
  onOpenCapture: () => void;
  onOpenListen: () => void;
  onOpenTranslate: () => void;
  onOpenMore: () => void;
  avatarAppearance?: AvatarAppearance;
  avatarStudio?: AvatarStudioConfig;
}

export const ExploreScreen: React.FC<ExploreScreenProps> = ({
  theme,
  onNavigateTab,
  onOpenCapture,
  onOpenListen,
  onOpenTranslate,
  onOpenMore,
  avatarStudio: propAvatarStudio,
}) => {
  const isDark = theme === 'dark';
  const { avatarStudio: globalAvatarStudio } = useGlobalAvatar();
  const avatarStudio = propAvatarStudio || globalAvatarStudio;

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<DiscoverCategory>('all');

  const featureCards: Array<{
    id: string;
    category: Exclude<DiscoverCategory, 'all'>;
    title: string;
    subtitle: string;
    badge: string;
    icon: React.ElementType;
    onClick: () => void;
  }> = [
    {
      id: 'voice-assistant',
      category: 'audio',
      title: 'Voice Assistant',
      subtitle: 'Hands-free dialogue and smart responses.',
      badge: 'AI',
      icon: Mic,
      onClick: () => onNavigateTab('assistant'),
    },
    {
      id: 'camera',
      category: 'vision',
      title: 'Camera',
      subtitle: '4K POV viewfinder and instant snapshot HUD.',
      badge: 'OPTICS',
      icon: Camera,
      onClick: onOpenCapture,
    },
    {
      id: 'translation',
      category: 'vision',
      title: 'Translation',
      subtitle: 'Real-time visual text and sign translation.',
      badge: 'HUD',
      icon: Languages,
      onClick: onOpenTranslate,
    },
    {
      id: 'audio-controls',
      category: 'audio',
      title: 'Audio Controls',
      subtitle: 'Spatial 3D presets and ambient dB monitor.',
      badge: 'AUDIO',
      icon: Volume2,
      onClick: onOpenListen,
    },
  ];

  const query = searchQuery.trim().toLowerCase();

  const filteredCards = featureCards.filter((card) => {
    const matchesCategory = activeCategory === 'all' || card.category === activeCategory;
    const matchesQuery =
      !query ||
      card.title.toLowerCase().includes(query) ||
      card.subtitle.toLowerCase().includes(query) ||
      card.badge.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  const showMoreFeaturesCard =
    (activeCategory === 'all' || activeCategory === 'controls') &&
    (!query ||
      'more features lens tint oled controls brightness acoustic'.includes(query));

  return (
    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-5 pt-2 pb-10 select-none">
      {/* Header: Discover */}
      <div className="pt-1 pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <h2
            className={`text-2xl font-extrabold tracking-tight font-['Space_Grotesk'] ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}
          >
            Discover
          </h2>
          <span
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
              isDark
                ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                : 'bg-white/85 text-purple-700 border-white/95 shadow-2xs'
            }`}
          >
            NIX Suite
          </span>
        </div>
        <p className={`text-xs mt-1 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
          Explore smart optics, spatial audio, and live HUD controls.
        </p>
      </div>

      {/* Search Bar */}
      <div
        className={`flex items-center h-11 px-3.5 rounded-2xl border mb-3 shrink-0 transition-all ${
          isDark
            ? 'bg-[#150f24]/88 border-purple-500/25 text-white focus-within:border-purple-400'
            : 'bg-white/92 border-white/95 text-neutral-900 focus-within:border-purple-400 shadow-[0_4px_14px_rgba(124,58,237,0.08)]'
        }`}
      >
        <Search className="w-4 h-4 text-purple-500 mr-2.5 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search features, optics, audio..."
          className="w-full bg-transparent text-xs sm:text-sm focus:outline-hidden placeholder:text-neutral-400"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className={`p-1 rounded-full transition-colors ${
              isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-400 hover:text-neutral-700'
            }`}
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center space-x-2 mb-4 overflow-x-auto no-scrollbar shrink-0">
        {[
          { id: 'all', label: 'All' },
          { id: 'vision', label: 'Vision' },
          { id: 'audio', label: 'Audio' },
          { id: 'controls', label: 'Controls' },
        ].map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id as DiscoverCategory)}
              className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all active:scale-95 ${
                active
                  ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-[0_4px_12px_rgba(124,58,237,0.3)]'
                  : isDark
                  ? 'bg-white/6 border border-white/10 text-neutral-300 hover:bg-white/10'
                  : 'bg-white/85 border border-white/95 text-neutral-700 hover:bg-white shadow-2xs'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Two-Column Feature Grid */}
      {filteredCards.length > 0 && (
        <div className="grid grid-cols-2 gap-3 mb-3.5">
          {filteredCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                className={`min-h-[136px] p-4 rounded-[22px] border text-left flex flex-col justify-between transition-all duration-200 active:scale-[0.98] ${
                  isDark
                    ? 'bg-[#150f25]/85 hover:bg-[#1c1432] border-purple-500/20 hover:border-purple-400/40 shadow-md'
                    : 'bg-white/88 hover:bg-white border-white/95 hover:border-purple-200 shadow-[0_6px_20px_rgba(124,58,237,0.08)]'
                }`}
              >
                <div className="flex items-start justify-between w-full">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isDark
                        ? 'bg-purple-600/25 border border-purple-400/30 text-purple-300'
                        : 'bg-purple-100/90 text-purple-700'
                    }`}
                  >
                    <Icon className="w-[19px] h-[19px] stroke-[2]" />
                  </div>
                  <span
                    className={`text-[9.5px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      isDark
                        ? 'bg-purple-500/15 text-purple-300'
                        : 'bg-purple-50 text-purple-600'
                    }`}
                  >
                    {card.badge}
                  </span>
                </div>

                <div className="mt-3">
                  <h4
                    className={`text-sm font-bold font-['Space_Grotesk'] leading-snug ${
                      isDark ? 'text-white' : 'text-neutral-900'
                    }`}
                  >
                    {card.title}
                  </h4>
                  <p
                    className={`text-[11px] mt-1 leading-snug line-clamp-2 ${
                      isDark ? 'text-neutral-300' : 'text-neutral-600'
                    }`}
                  >
                    {card.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* More Features Section — Prominently Visible & Synchronized with Global Avatar */}
      {showMoreFeaturesCard && (
        <section className="mt-0.5">
          <div className="flex items-center justify-between mb-2 px-0.5">
            <h3
              className={`text-[11px] font-bold font-mono uppercase tracking-[0.14em] ${
                isDark ? 'text-purple-300' : 'text-purple-700'
              }`}
            >
              More Features
            </h3>
            <span className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
              Hardware & HUD
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenMore}
            className={`w-full p-4 rounded-[22px] border text-left flex items-center justify-between transition-all active:scale-[0.98] ${
              isDark
                ? 'bg-gradient-to-r from-[#21113c] via-[#180d2d] to-[#120924] border-purple-500/30 hover:border-purple-400/50 shadow-lg'
                : 'bg-gradient-to-r from-white via-[#faf5ff] to-[#f3e8ff] border-white/95 hover:border-purple-200 shadow-[0_8px_24px_rgba(124,58,237,0.1)]'
            }`}
          >
            <div className="flex-1 pr-3 min-w-0">
              <div className="flex items-center space-x-2 mb-1.5">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isDark
                      ? 'bg-purple-600/30 border border-purple-400/40 text-purple-300'
                      : 'bg-purple-100 text-purple-700'
                  }`}
                >
                  <Zap className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-500">
                  QUICK CONTROLS
                </span>
              </div>

              <h3
                className={`text-sm font-bold font-['Space_Grotesk'] ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}
              >
                Lens Tint, OLED & Controls
              </h3>
              <p
                className={`text-[11px] mt-0.5 leading-snug ${
                  isDark ? 'text-neutral-300' : 'text-neutral-600'
                }`}
              >
                Tune electrochromic tint, brightness, and acoustic profiles.
              </p>
              <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-purple-600 dark:text-purple-400 mt-2">
                <span>Open Quick Controls</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>

            <AvatarCompanionStage
              theme={theme}
              config={avatarStudio}
              size="sm"
              animateFloat
            />
          </button>
        </section>
      )}

      {filteredCards.length === 0 && !showMoreFeaturesCard && (
        <div
          className={`rounded-[22px] border p-6 text-center ${
            isDark
              ? 'bg-[#150f25]/80 border-purple-500/20 text-neutral-300'
              : 'bg-white/85 border-white/95 text-neutral-700 shadow-xs'
          }`}
        >
          <p className="text-sm font-bold font-['Space_Grotesk']">No matching features</p>
          <p className="text-xs opacity-75 mt-1 mb-3">
            Try clearing your filter or searching for Camera, Translation, or Audio.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
            }}
            className="px-4 py-1.5 rounded-full bg-purple-600 text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
