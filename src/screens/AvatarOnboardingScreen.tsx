import React, { useState } from 'react';
import { Sparkles, Check, ArrowRight, Sun, Moon, Wifi } from 'lucide-react';
import { AvatarAppearance, AvatarStudioConfig, GlassesSettings, Theme } from '../types';
import { AvatarCompanionStage } from '../components/AvatarCompanionStage';
import { useGlobalAvatar } from '../context/AvatarContext';

interface AvatarOnboardingScreenProps {
  theme: Theme;
  onToggleTheme: () => void;
  initialCompanionName: string;
  initialAppearance: AvatarAppearance;
  initialHat: GlassesSettings['avatarHat'];
  initialGlasses: GlassesSettings['avatarGlasses'];
  avatarStudio?: AvatarStudioConfig;
  onSavePreferences: (prefs: {
    companionName: string;
    avatarAppearance: AvatarAppearance;
    avatarHat: GlassesSettings['avatarHat'];
    avatarGlasses: GlassesSettings['avatarGlasses'];
  }) => Promise<void> | void;
  onSkip: () => void;
}

const APPEARANCES: Array<{ id: AvatarAppearance; label: string }> = [
  { id: 'Classic Lavender', label: 'Classic Lavender' },
  { id: 'Cosmic Violet', label: 'Cosmic Violet' },
  { id: 'Prism Aura', label: 'Prism Aura' },
];

const HAT_STYLES: GlassesSettings['avatarHat'][] = [
  'Classic Halo',
  'Cyber Star',
  'Neon Wings',
  'None',
];

const GLASSES_STYLES: GlassesSettings['avatarGlasses'][] = [
  'Black Vision Pro',
  'Neon Violet Visor',
  'Titanium Minimal',
];

export const AvatarOnboardingScreen: React.FC<AvatarOnboardingScreenProps> = ({
  theme,
  onToggleTheme,
  initialCompanionName,
  initialAppearance,
  initialHat,
  initialGlasses,
  avatarStudio: propAvatarStudio,
  onSavePreferences,
  onSkip,
}) => {
  const isDark = theme === 'dark';
  const { avatarStudio: globalAvatarStudio } = useGlobalAvatar();
  const avatarStudio = propAvatarStudio || globalAvatarStudio;
  const [companionName, setCompanionName] = useState(initialCompanionName || 'CEASER');
  const [appearance, setAppearance] = useState<AvatarAppearance>(initialAppearance || 'Classic Lavender');
  const [hatStyle, setHatStyle] = useState<GlassesSettings['avatarHat']>(initialHat || 'Classic Halo');
  const [glassesStyle, setGlassesStyle] = useState<GlassesSettings['avatarGlasses']>(
    initialGlasses || 'Black Vision Pro'
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSavePreferences({
        companionName: companionName.trim() || 'CEASER',
        avatarAppearance: appearance,
        avatarHat: hatStyle,
        avatarGlasses: glassesStyle,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between relative overflow-hidden select-none">
      {/* Native Mobile Status Bar */}
      <header className="w-full pt-2 px-5 pb-1 shrink-0 z-30">
        <div className="flex items-center justify-between text-xs tracking-tight mb-2">
          <span className={`font-semibold text-[13px] tracking-wide ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            9:41
          </span>
          <div
            className={`h-4 w-24 rounded-full ${
              isDark ? 'bg-black/90 ring-1 ring-white/10' : 'bg-neutral-900/90 ring-1 ring-black/5'
            } shadow-inner flex items-center justify-end px-2 space-x-1`}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-purple-500/80 animate-pulse" />
            <div className="w-1 h-1 rounded-full bg-emerald-400" />
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="flex items-end space-x-0.5 h-2.5">
              <span className={`w-0.5 h-1 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
              <span className={`w-0.5 h-1.5 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
              <span className={`w-0.5 h-2 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
              <span className={`w-0.5 h-2.5 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
            </div>
            <Wifi className={`w-3 h-3 ${isDark ? 'text-white' : 'text-neutral-900'}`} />
            <div
              className={`w-5 h-2.5 rounded-xs border p-0.5 flex items-center relative ${
                isDark ? 'border-white/80' : 'border-neutral-800'
              }`}
            >
              <div className={`h-full rounded-2xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} style={{ width: '92%' }} />
              <span className={`absolute -right-1 top-0.5 w-0.5 h-1 rounded-r-xs ${isDark ? 'bg-white/80' : 'bg-neutral-800'}`} />
            </div>
          </div>
        </div>

        {/* Top Row */}
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center space-x-1">
            <h1
              className={`text-[19px] font-bold tracking-[0.2em] uppercase font-['Space_Grotesk'] ${
                isDark ? 'text-white' : 'text-neutral-900'
              }`}
            >
              CEASER
            </h1>
            <span className="text-purple-400 text-sm -mt-3 font-black">✦</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onToggleTheme}
              title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              className={`p-2 rounded-full transition-all duration-300 ${
                isDark
                  ? 'bg-neutral-900/80 text-purple-300 border border-purple-500/30 hover:bg-neutral-800'
                  : 'bg-white/80 text-purple-700 border border-purple-200 hover:bg-purple-50 shadow-xs'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={onSkip}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                isDark ? 'text-neutral-300 hover:text-white hover:bg-white/10' : 'text-neutral-600 hover:text-neutral-900 hover:bg-purple-100/60'
              }`}
            >
              Skip
            </button>
          </div>
        </div>
      </header>

      {/* Main Personalization Flow */}
      <div className="flex-1 flex flex-col justify-between px-5 pb-5 overflow-y-auto no-scrollbar z-10">
        <div className="text-center pt-1">
          <h2
            className={`text-[22px] font-extrabold tracking-tight font-['Space_Grotesk'] ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}
          >
            Personalize Your Companion
          </h2>
          <p className={`text-xs mt-1 ${isDark ? 'text-neutral-300' : 'text-neutral-600'}`}>
            Customize CEASER's vibe while keeping the official look.
          </p>
        </div>

        {/* Live Uncropped Official Mascot Preview */}
        <div className="relative flex flex-col items-center justify-center my-2">
          <AvatarCompanionStage
            theme={theme}
            config={avatarStudio}
            size="md"
            animateFloat
          />

          <div
            className={`mt-1 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-medium border backdrop-blur-md ${
              isDark
                ? 'bg-white/5 border-purple-500/30 text-purple-200'
                : 'bg-white/85 border-purple-200 text-purple-900 shadow-2xs'
            }`}
          >
            <Sparkles className="w-3 h-3 text-purple-400" />
            <span className="font-semibold">{companionName.trim() || 'CEASER'}</span>
            <span className="opacity-40">•</span>
            <span className="text-[10px] opacity-80">{glassesStyle}</span>
          </div>
        </div>

        {/* Customization Controls */}
        <div className="space-y-3">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-purple-400 block mb-1.5">
              Companion Name
            </label>
            <input
              type="text"
              value={companionName}
              onChange={(e) => setCompanionName(e.target.value)}
              maxLength={32}
              placeholder="CEASER"
              className={`w-full h-11 px-3.5 rounded-2xl border text-xs sm:text-sm font-medium focus:outline-hidden transition-colors ${
                isDark
                  ? 'bg-[#150f24]/90 border-purple-500/30 text-white focus:border-purple-400'
                  : 'bg-white/95 border-purple-200 text-neutral-900 focus:border-purple-500'
              }`}
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-purple-400 block mb-1.5">
              Avatar Appearance
            </label>
            <div className="grid grid-cols-3 gap-2">
              {APPEARANCES.map((item) => {
                const selected = appearance === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAppearance(item.id)}
                    className={`min-h-[40px] py-2 px-2 rounded-xl border text-[11px] font-semibold transition-all text-center ${
                      selected
                        ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-600/30'
                        : isDark
                        ? 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                        : 'bg-white/85 border-purple-100 text-neutral-700 hover:bg-purple-50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-purple-400 block mb-1.5">
              Avatar Style
            </label>
            <div className="grid grid-cols-2 gap-2 mb-2">
              {HAT_STYLES.map((hat) => {
                const selected = hatStyle === hat;
                return (
                  <button
                    key={hat}
                    type="button"
                    onClick={() => setHatStyle(hat)}
                    className={`min-h-[38px] py-1.5 px-3 rounded-xl border text-[11px] font-semibold flex items-center justify-between transition-all ${
                      selected
                        ? 'bg-purple-600 text-white border-purple-400'
                        : isDark
                        ? 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                        : 'bg-white/85 border-purple-100 text-neutral-700 hover:bg-purple-50'
                    }`}
                  >
                    <span>{hat}</span>
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {GLASSES_STYLES.map((style) => {
                const selected = glassesStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setGlassesStyle(style)}
                    className={`min-h-[38px] py-1.5 px-2 rounded-xl border text-[10.5px] font-semibold transition-all text-center ${
                      selected
                        ? 'bg-purple-600 text-white border-purple-400'
                        : isDark
                        ? 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                        : 'bg-white/85 border-purple-100 text-neutral-700 hover:bg-purple-50'
                    }`}
                  >
                    {style}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-3">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full h-12 px-4 rounded-2xl font-semibold text-sm bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white shadow-[0_6px_22px_rgba(147,51,234,0.42)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 disabled:opacity-60"
          >
            <span>{isSaving ? 'Saving preferences...' : 'Save & Meet CEASER'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
