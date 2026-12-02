import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  Shuffle,
  RotateCcw,
  Check,
  Sparkles,
  Ban,
} from 'lucide-react';
import {
  AvatarExpressionState,
  AvatarStudioConfig,
  Theme,
} from '../types';
import {
  AVATAR_ACCESSORIES,
  AVATAR_CHARACTERS,
  AVATAR_COLORS,
  AVATAR_GLASSES,
  AVATAR_HATS,
  DEFAULT_AVATAR_STUDIO_CONFIG,
  getAccessoryDef,
  getCharacterDef,
  getColorDef,
  getGlassesDef,
  getHatDef,
  isGlassesCompatibleWithCharacter,
  normalizeAvatarStudioConfig,
  randomizeAvatarStudioConfig,
} from '../data/avatarStudioCatalog';
import { AvatarCompanionStage } from '../components/AvatarCompanionStage';
import { useGlobalAvatar } from '../context/AvatarContext';

type StudioCategory =
  | 'characters'
  | 'hats'
  | 'glasses'
  | 'accessories'
  | 'colours';

interface AvatarStudioScreenProps {
  theme: Theme;
  initialConfig: AvatarStudioConfig;
  initialCompanionName: string;
  onBack: () => void;
  onSaveAvatar: (config: AvatarStudioConfig, companionName: string) => Promise<void> | void;
}

export const AvatarStudioScreen: React.FC<AvatarStudioScreenProps> = ({
  theme,
  initialConfig,
  initialCompanionName,
  onBack,
  onSaveAvatar,
}) => {
  const isDark = theme === 'dark';
  const {
    avatarStudio: globalAvatarStudio,
    companionName: globalCompanionName,
    setLiveAvatar,
    resetGlobalAvatar,
  } = useGlobalAvatar();

  const [draftConfig, setDraftConfig] = useState<AvatarStudioConfig>(() =>
    normalizeAvatarStudioConfig(globalAvatarStudio || initialConfig)
  );
  const [companionName, setCompanionName] = useState(
    globalCompanionName || initialCompanionName || 'CEASER'
  );
  const [activeCategory, setActiveCategory] = useState<StudioCategory>('characters');
  const [saveState, setSaveState] = useState<'saved' | 'unsaved' | 'saving'>('saved');
  const [previewExpression, setPreviewExpression] =
    useState<AvatarExpressionState>('greeting');

  useEffect(() => {
    setPreviewExpression('greeting');
    const timer = setTimeout(() => {
      setPreviewExpression((prev) => (prev === 'greeting' ? 'idle' : prev));
    }, 1500);
    return () => clearTimeout(timer);
  }, [draftConfig.character]);

  const updateDraft = (patch: Partial<AvatarStudioConfig>) => {
    const next = normalizeAvatarStudioConfig({ ...draftConfig, ...patch });
    setDraftConfig(next);
    setLiveAvatar(next, companionName);
    setSaveState('unsaved');
  };

  const handleSelectCharacter = (characterId: AvatarStudioConfig['character']) => {
    const next = normalizeAvatarStudioConfig({ ...draftConfig, character: characterId });
    setDraftConfig(next);
    setLiveAvatar(next, companionName);
    setPreviewExpression('greeting');
    setSaveState('unsaved');
  };

  const handleRandomize = () => {
    const next = randomizeAvatarStudioConfig();
    setDraftConfig(next);
    setLiveAvatar(next, companionName);
    setPreviewExpression('happy');
    setSaveState('unsaved');
  };

  const handleReset = () => {
    setDraftConfig(DEFAULT_AVATAR_STUDIO_CONFIG);
    setCompanionName('CEASER');
    resetGlobalAvatar();
    setPreviewExpression('greeting');
    setSaveState('unsaved');
  };

  const handleSave = async () => {
    setSaveState('saving');
    try {
      const cleanName = companionName.trim() || 'CEASER';
      setLiveAvatar(draftConfig, cleanName);
      await onSaveAvatar(draftConfig, cleanName);
      setPreviewExpression('happy');
      setSaveState('saved');
    } catch {
      setSaveState('unsaved');
    }
  };

  const activeChar = getCharacterDef(draftConfig.character);
  const activeHat = getHatDef(draftConfig.hat);
  const activeGlasses = getGlassesDef(draftConfig.glasses);
  const activeAccessory = getAccessoryDef(draftConfig.accessory);
  const activeColor = getColorDef(draftConfig.color);

  const categories: Array<{ id: StudioCategory; label: string }> = [
    { id: 'characters', label: 'Characters' },
    { id: 'hats', label: 'Hats' },
    { id: 'glasses', label: 'Glasses' },
    { id: 'accessories', label: 'Accessories' },
    { id: 'colours', label: 'Colours' },
  ];

  const cardBase = (selected: boolean, unavailable = false) =>
    `relative rounded-2xl border p-2.5 flex flex-col items-center justify-between transition-all min-h-[104px] ${
      unavailable
        ? isDark
          ? 'bg-white/3 border-white/8 text-neutral-500 opacity-50 cursor-not-allowed'
          : 'bg-neutral-100/70 border-neutral-200 text-neutral-400 opacity-55 cursor-not-allowed'
        : selected
        ? isDark
          ? 'bg-purple-600/25 border-purple-400 shadow-[0_0_16px_rgba(168,85,247,0.35)] text-white active:scale-95'
          : 'bg-purple-100/90 border-purple-500 shadow-sm text-purple-950 active:scale-95'
        : isDark
        ? 'bg-[#160f28]/85 border-purple-500/20 hover:border-purple-400/40 text-neutral-300 active:scale-95'
        : 'bg-white/90 border-purple-100 hover:border-purple-300 text-neutral-700 shadow-2xs active:scale-95'
    }`;

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden min-h-0 select-none">
      {/* Top Section: Back button, Title, Save status */}
      <div
        className={`px-5 py-2.5 flex items-center justify-between border-b shrink-0 z-20 ${
          isDark ? 'border-purple-500/15' : 'border-purple-200/70'
        }`}
      >
        <button
          onClick={onBack}
          className={`min-w-[44px] min-h-[44px] -ml-2 rounded-full flex items-center justify-center transition-colors active:scale-95 ${
            isDark ? 'text-white hover:bg-white/10' : 'text-neutral-900 hover:bg-purple-100/60'
          }`}
          aria-label="Back to Profile"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.2]" />
        </button>

        <div className="flex items-center space-x-1.5">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <h2
            className={`text-base font-bold tracking-tight font-['Space_Grotesk'] ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}
          >
            Avatar Studio
          </h2>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-colors ${
            saveState === 'saved'
              ? isDark
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : saveState === 'saving'
              ? isDark
                ? 'bg-purple-500/20 border-purple-400/40 text-purple-200'
                : 'bg-purple-100 border-purple-300 text-purple-700'
              : isDark
              ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
              : 'bg-amber-50 border-amber-200 text-amber-700'
          }`}
        >
          {saveState === 'saved' ? 'Saved' : saveState === 'saving' ? 'Saving...' : 'Unsaved'}
        </span>
      </div>

      {/* Scrollable Studio Workspace */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-3 pb-6 space-y-4">
        {/* Main Section: Large Live 3D Avatar Preview Stage */}
        <div
          className={`relative rounded-3xl border p-4 flex flex-col items-center justify-center overflow-hidden ${
            isDark
              ? 'bg-gradient-to-b from-[#1a1033]/90 via-[#120a24]/95 to-[#0b0516] border-purple-500/25 shadow-[0_14px_36px_rgba(0,0,0,0.5)]'
              : 'bg-gradient-to-b from-white via-[#f7f0fd] to-[#efe4fa] border-purple-200 shadow-sm'
          }`}
        >
          {/* Quick Top Corner Info */}
          <div className="w-full flex items-center justify-between text-[10.5px] mb-1 z-10">
            <span
              className={`font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                isDark ? 'bg-white/8 text-purple-300' : 'bg-purple-100 text-purple-800'
              }`}
            >
              {activeChar.name}
            </span>
            <span className={isDark ? 'text-purple-200/80' : 'text-purple-700/85 font-medium'}>
              {activeChar.animation.styleLabel} • {activeColor.label}
            </span>
          </div>

          <AvatarCompanionStage
            theme={theme}
            config={draftConfig}
            size="studio"
            animateFloat
            expression={previewExpression}
          />

          {/* Interactive Expression Preview Strip */}
          <div className="flex items-center justify-center flex-wrap gap-1.5 mt-1.5 mb-1.5 z-10">
            {(
              [
                { id: 'idle', label: 'Idle' },
                { id: 'greeting', label: 'Greet' },
                { id: 'listening', label: 'Listen' },
                { id: 'thinking', label: 'Think' },
                { id: 'speaking', label: 'Speak' },
              ] as Array<{ id: AvatarExpressionState; label: string }>
            ).map((expr) => {
              const active = previewExpression === expr.id;
              return (
                <button
                  key={expr.id}
                  type="button"
                  onClick={() => setPreviewExpression(expr.id)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all active:scale-95 ${
                    active
                      ? 'bg-purple-600 text-white shadow-xs'
                      : isDark
                      ? 'bg-white/8 text-neutral-300 hover:bg-white/15'
                      : 'bg-white/90 text-purple-800 border border-purple-200/70 hover:bg-white'
                  }`}
                >
                  {expr.label}
                </button>
              );
            })}
          </div>

          {/* Live Summary Line */}
          <div className="text-center mt-0.5 z-10">
            <p className={`text-xs font-semibold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              {companionName.trim() || activeChar.name}
            </p>
            <p className={`text-[11px] mt-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              {previewExpression === 'listening'
                ? activeChar.animation.listeningLine
                : previewExpression === 'thinking'
                ? activeChar.animation.thinkingLine
                : previewExpression === 'greeting' || previewExpression === 'happy'
                ? activeChar.animation.greetingLine
                : previewExpression === 'speaking'
                ? activeChar.animation.speakingTone
                : [
                    activeHat.id !== 'none' ? activeHat.label : null,
                    activeChar.hasBuiltInGlasses
                      ? 'Signature Smart Glasses'
                      : activeGlasses.id !== 'none'
                      ? activeGlasses.label
                      : null,
                    activeAccessory.id !== 'none' ? activeAccessory.label : null,
                  ]
                    .filter(Boolean)
                    .join(' • ') || activeChar.tagline}
            </p>
          </div>
        </div>

        {/* Companion Nickname + Quick Utility Row (Randomize / Reset) */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={companionName}
            maxLength={32}
            onChange={(e) => {
              const nextName = e.target.value;
              setCompanionName(nextName);
              setLiveAvatar(draftConfig, nextName);
              setSaveState('unsaved');
            }}
            placeholder="Companion name..."
            aria-label="Companion name"
            className={`flex-1 min-w-0 h-11 px-3.5 rounded-2xl border text-xs font-semibold focus:outline-hidden transition-colors ${
              isDark
                ? 'bg-[#150f25]/90 border-purple-500/25 text-white focus:border-purple-400 placeholder:text-neutral-500'
                : 'bg-white border-purple-200 text-neutral-900 focus:border-purple-500 placeholder:text-neutral-400'
            }`}
          />
          <button
            type="button"
            onClick={handleRandomize}
            className={`h-11 px-3.5 rounded-2xl border text-xs font-semibold flex items-center space-x-1.5 transition-all active:scale-95 shrink-0 ${
              isDark
                ? 'bg-[#1a1130] border-purple-500/30 text-purple-200 hover:bg-purple-900/40'
                : 'bg-white border-purple-200 text-purple-800 hover:bg-purple-50 shadow-2xs'
            }`}
            title="Randomize look"
          >
            <Shuffle className="w-3.5 h-3.5 text-purple-400" />
            <span>Randomize</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className={`h-11 w-11 rounded-2xl border flex items-center justify-center transition-all active:scale-95 shrink-0 ${
              isDark
                ? 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                : 'bg-white border-purple-200 text-neutral-700 hover:bg-purple-50 shadow-2xs'
            }`}
            title="Reset to defaults"
            aria-label="Reset avatar customization"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Category Selector Carousel */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all active:scale-95 shrink-0 ${
                  active
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/35'
                    : isDark
                    ? 'bg-white/6 border border-white/10 text-neutral-300 hover:bg-white/10'
                    : 'bg-white border border-purple-100 text-neutral-700 hover:bg-purple-50'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Category Grid */}
        {activeCategory === 'characters' && (
          <div className="grid grid-cols-3 gap-2.5">
            {AVATAR_CHARACTERS.map((char) => {
              const selected = draftConfig.character === char.id;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => handleSelectCharacter(char.id)}
                  className={cardBase(selected)}
                >
                  <div className="w-14 h-14 flex items-center justify-center p-1">
                    <img
                      src={char.image}
                      alt={char.name}
                      className="w-full h-full object-contain"
                      style={{
                        filter: activeColor.cssFilter === 'none' ? undefined : activeColor.cssFilter,
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-bold font-['Space_Grotesk'] mt-1">
                    {char.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {activeCategory === 'hats' && (
          <div className="grid grid-cols-3 gap-2.5">
            {AVATAR_HATS.map((hat) => {
              const selected = draftConfig.hat === hat.id;
              return (
                <button
                  key={hat.id}
                  type="button"
                  onClick={() => updateDraft({ hat: hat.id })}
                  className={cardBase(selected)}
                >
                  <div className="w-14 h-14 flex items-center justify-center p-1">
                    {hat.image ? (
                      <img
                        src={hat.image}
                        alt={hat.label}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Ban className="w-6 h-6 opacity-45" />
                    )}
                  </div>
                  <span className="text-[10.5px] font-semibold text-center leading-tight mt-1">
                    {hat.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {activeCategory === 'glasses' && (
          <div className="space-y-2.5">
            {activeChar.hasBuiltInGlasses && (
              <div
                className={`px-3 py-2 rounded-xl border text-[11px] leading-snug ${
                  isDark
                    ? 'bg-purple-950/35 border-purple-500/25 text-purple-200'
                    : 'bg-purple-50 border-purple-200 text-purple-900'
                }`}
              >
                {activeChar.name} has built-in signature smart glasses. Other frames are unavailable for {activeChar.name}—select Bubble, Nova, Pixel, or Cloud to wear custom eyewear.
              </div>
            )}
            <div className="grid grid-cols-3 gap-2.5">
              {AVATAR_GLASSES.map((item) => {
                const compatible = isGlassesCompatibleWithCharacter(activeChar.id, item.id);
                const selected = activeChar.hasBuiltInGlasses
                  ? item.id === 'smart_black'
                  : draftConfig.glasses === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!compatible}
                    onClick={() => {
                      if (!compatible) return;
                      updateDraft({ glasses: item.id });
                    }}
                    className={cardBase(selected, !compatible)}
                  >
                    {!compatible && (
                      <span
                        className={`absolute top-1.5 right-1.5 text-[8.5px] font-semibold px-1.5 py-0.5 rounded-full ${
                          isDark
                            ? 'bg-white/10 text-neutral-400'
                            : 'bg-neutral-200 text-neutral-600'
                        }`}
                      >
                        Unavailable
                      </span>
                    )}
                    <div className="w-14 h-14 flex items-center justify-center p-1">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.label}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Ban className="w-6 h-6 opacity-45" />
                      )}
                    </div>
                    <span className="text-[10.5px] font-semibold text-center leading-tight mt-1">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeCategory === 'accessories' && (
          <div className="grid grid-cols-3 gap-2.5">
            {AVATAR_ACCESSORIES.map((acc) => {
              const selected = draftConfig.accessory === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => updateDraft({ accessory: acc.id })}
                  className={cardBase(selected)}
                >
                  <div className="w-14 h-14 flex items-center justify-center p-1">
                    {acc.image ? (
                      <img
                        src={acc.image}
                        alt={acc.label}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Ban className="w-6 h-6 opacity-45" />
                    )}
                  </div>
                  <span className="text-[10.5px] font-semibold text-center leading-tight mt-1">
                    {acc.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {activeCategory === 'colours' && (
          <div className="grid grid-cols-3 gap-2.5">
            {AVATAR_COLORS.map((col) => {
              const selected = draftConfig.color === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => updateDraft({ color: col.id })}
                  className={cardBase(selected)}
                >
                  <div
                    className="w-11 h-11 rounded-full border-2 border-white/60 shadow-lg flex items-center justify-center mt-1"
                    style={{
                      background: `linear-gradient(135deg, ${col.secondaryHex}, ${col.swatchHex})`,
                    }}
                  >
                    {selected && <Check className="w-5 h-5 text-white drop-shadow" />}
                  </div>
                  <span className="text-[11px] font-semibold mt-2">{col.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Save CTA */}
        <button
          type="button"
          onClick={handleSave}
          disabled={saveState === 'saving'}
          className="w-full h-12 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white font-bold text-sm shadow-[0_6px_22px_rgba(147,51,234,0.42)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 disabled:opacity-60"
        >
          <Check className="w-4 h-4" />
          <span>{saveState === 'saving' ? 'Saving Avatar...' : 'Save My Avatar'}</span>
        </button>
      </div>
    </div>
  );
};
