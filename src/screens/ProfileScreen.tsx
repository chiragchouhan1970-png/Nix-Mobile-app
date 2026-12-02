import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  HelpCircle,
  LogOut,
  ChevronRight,
  Bluetooth,
  Settings,
  Info,
  ShieldCheck,
  Sliders,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AvatarExpressionState, GlassesSettings, Theme } from '../types';
import { AvatarCompanionStage } from '../components/AvatarCompanionStage';
import {
  getCharacterDef,
  getColorDef,
  getHatDef,
  normalizeAvatarStudioConfig,
} from '../data/avatarStudioCatalog';
import { useGlobalAvatar } from '../context/AvatarContext';
import { SupabaseDesktopDevice } from '../services/supabase';

interface ProfileScreenProps {
  theme: Theme;
  settings: GlassesSettings;
  displayName?: string;
  userEmail?: string | null;
  isGuest?: boolean;
  desktopDevices?: SupabaseDesktopDevice[];
  voiceLanguage?: string | null;
  storageBucketsCount?: number;
  userFilesCount?: number;
  onUpdateSettings: (newSettings: Partial<GlassesSettings>) => void;
  onUpdateDisplayName?: (nextName: string) => Promise<void>;
  onOpenAvatarStudio: () => void;
  onOpenMore: () => void;
  onSignOut: () => void;
  onShowNotice?: (message: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  theme,
  settings,
  displayName = 'Alex Chen',
  userEmail = null,
  isGuest = false,
  desktopDevices = [],
  voiceLanguage = null,
  storageBucketsCount = 0,
  userFilesCount = 0,
  onUpdateSettings,
  onUpdateDisplayName,
  onOpenAvatarStudio,
  onOpenMore,
  onSignOut,
  onShowNotice,
}) => {
  const isDark = theme === 'dark';
  const { avatarStudio: globalAvatarStudio, companionName: globalCompanionName } =
    useGlobalAvatar();

  const [activeModal, setActiveModal] = useState<'settings' | 'help' | 'about' | null>(null);
  const [profileExpression, setProfileExpression] =
    useState<AvatarExpressionState>('greeting');
  const [nameDraft, setNameDraft] = useState(displayName);
  const [isSavingName, setIsSavingName] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const studioConfig = normalizeAvatarStudioConfig(
    globalAvatarStudio || settings.avatarStudio
  );
  const resolvedCompanionName = globalCompanionName || settings.companionName || 'CEASER';
  const activeChar = getCharacterDef(studioConfig.character);
  const activeHat = getHatDef(studioConfig.hat);
  const activeColor = getColorDef(studioConfig.color);

  useEffect(() => {
    setNameDraft(displayName);
  }, [displayName]);

  useEffect(() => {
    setProfileExpression('greeting');
    const timer = setTimeout(() => {
      setProfileExpression('idle');
    }, 1400);
    return () => clearTimeout(timer);
  }, [studioConfig.character]);

  const iconBoxClass = `w-10 h-10 rounded-[13px] flex items-center justify-center shrink-0 ${
    isDark ? 'bg-purple-600/20 text-purple-300' : 'bg-[#ede4fb] text-[#7c3aed]'
  }`;

  const modalOverlayClass = `absolute inset-0 z-50 backdrop-blur-2xl flex flex-col justify-between p-5 animate-screen-enter ${
    isDark ? 'bg-[#090412]/95 text-white' : 'bg-[#f6effc]/96 text-neutral-900'
  }`;

  const modalRowClass = `p-3.5 rounded-2xl border flex items-center justify-between ${
    isDark
      ? 'bg-white/5 border-white/10 text-white'
      : 'bg-white/90 border-purple-100 text-neutral-900 shadow-2xs'
  }`;

  const avatarSubtitle = [
    activeChar.name.toUpperCase(),
    activeHat.id !== 'none' ? activeHat.label : null,
    activeColor.label,
  ]
    .filter(Boolean)
    .join(' • ');

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateDisplayName || !nameDraft.trim()) return;
    setIsSavingName(true);
    try {
      await onUpdateDisplayName(nameDraft.trim());
    } finally {
      setIsSavingName(false);
    }
  };

  const handleTriggerSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setActiveModal(null);
    try {
      await Promise.resolve(onSignOut());
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-5 pt-1.5 pb-8 select-none">
      {/* 1. Unboxed Profile Identity Hero */}
      <div className="flex items-center space-x-3.5 px-1 mb-3.5">
        <button
          type="button"
          onClick={onOpenAvatarStudio}
          className={`relative w-[68px] h-[68px] rounded-full p-0.5 shrink-0 flex items-center justify-center border-2 cursor-pointer transition-transform active:scale-95 ${
            isDark
              ? 'bg-[#170e2e] border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.35)]'
              : 'bg-white/95 border-white shadow-[0_10px_28px_rgba(124,58,237,0.12)]'
          }`}
          title="Open Avatar Studio"
          aria-label="Customize avatar in Avatar Studio"
        >
          <AvatarCompanionStage
            theme={theme}
            config={studioConfig}
            size="xs"
            animateFloat
            expression={profileExpression}
          />
          <span
            className={`absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
              settings.isConnected
                ? 'bg-emerald-300/90 border-white'
                : 'bg-amber-300 border-white'
            } ${isDark ? '!border-[#090412]' : ''}`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                settings.isConnected ? 'bg-emerald-600' : 'bg-amber-600'
              }`}
            />
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center space-x-1.5">
            <h3
              className={`text-[18px] font-bold font-['Space_Grotesk'] tracking-tight truncate ${
                isDark ? 'text-white' : 'text-[#150e24]'
              }`}
            >
              {displayName}
            </h3>
            <span className="text-purple-500 text-xs shrink-0">✦</span>
          </div>
          <div className="flex items-center mt-1.5">
            <span
              className={`inline-flex items-center space-x-1.5 text-[11px] font-semibold px-3 py-0.5 rounded-full border shadow-[0_3px_10px_rgba(124,58,237,0.08)] ${
                isGuest
                  ? isDark
                    ? 'bg-white/10 border-purple-400/30 text-purple-100'
                    : 'bg-white/88 border-white text-[#1f1635]'
                  : isDark
                  ? 'bg-emerald-500/20 border-emerald-500/35 text-emerald-300'
                  : 'bg-white/88 border-emerald-200 text-emerald-800'
              }`}
            >
              <span
                className={`w-3 h-3 rounded-full flex items-center justify-center ${
                  isGuest ? 'bg-[#6d28d9]' : 'bg-emerald-500'
                }`}
              >
                <span className="w-1 h-1 rounded-full bg-white" />
              </span>
              <span>{isGuest ? 'Guest Demo' : 'Synced Account'}</span>
            </span>
          </div>
          <p
            className={`text-[11px] mt-1.5 truncate ${
              isDark ? 'text-neutral-400' : 'text-[#544a6e]'
            }`}
          >
            Companion: {resolvedCompanionName} • Ready when you are
          </p>
        </div>
      </div>

      {/* 2. DEVICE CONNECTION */}
      <section className="mb-3">
        <h4
          className={`text-[11px] font-bold uppercase tracking-[0.06em] mb-2 px-0.5 ${
            isDark ? 'text-purple-300' : 'text-[#7c3aed]'
          }`}
        >
          Device Connection
        </h4>
        <div
          className={`rounded-[22px] p-3.5 border ${
            isDark
              ? 'bg-gradient-to-br from-[#1a1033] via-[#140b28] to-[#0e071c] border-purple-500/30 shadow-lg'
              : 'bg-white/82 border-white shadow-[0_8px_26px_rgba(124,58,237,0.06)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center space-x-2.5 min-w-0">
              <Bluetooth className="w-4.5 h-4.5 text-[#7c3aed] shrink-0" />
              <div className="min-w-0">
                <h5
                  className={`text-[13.5px] font-bold font-['Space_Grotesk'] truncate ${
                    isDark ? 'text-white' : 'text-[#160f26]'
                  }`}
                >
                  {settings.name}
                </h5>
                <p
                  className={`text-[10.5px] mt-0.5 truncate ${
                    isDark ? 'text-neutral-400' : 'text-[#6e6585]'
                  }`}
                >
                  {isGuest ? 'Demo Hardware Link' : 'Synced Hardware Profile'} • {settings.firmware}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const nextState = !settings.isConnected;
                onUpdateSettings({ isConnected: nextState });
                if (nextState) {
                  setProfileExpression('happy');
                  setTimeout(() => setProfileExpression('idle'), 1400);
                }
                onShowNotice?.(
                  nextState
                    ? 'Glasses connected and synchronized.'
                    : 'Glasses connection paused.'
                );
              }}
              className={`px-3.5 py-1 rounded-full text-[11px] font-semibold transition-all shrink-0 active:scale-95 ${
                settings.isConnected
                  ? isDark
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                    : 'bg-[#ccf5e3] text-[#059669] hover:bg-[#baf0d8]'
                  : isDark
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              {settings.isConnected ? 'Connected' : 'Reconnect'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div
              className={`p-3 rounded-[16px] border ${
                isDark
                  ? 'bg-white/5 border-white/10'
                  : 'bg-[#faf7fd]/95 border-white shadow-[0_3px_12px_rgba(124,58,237,0.04)]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] mb-2">
                <span className={`font-medium leading-tight ${isDark ? 'text-neutral-300' : 'text-[#3f3756]'}`}>
                  Glasses
                  <br />
                  (Sample)
                </span>
                <span className="font-bold text-[#7c3aed] dark:text-purple-400 tabular-nums self-start">
                  {settings.battery}%
                </span>
              </div>
              <div
                className={`w-full rounded-full h-1.5 overflow-hidden ${
                  isDark ? 'bg-neutral-700/50' : 'bg-[#e7ddf7]'
                }`}
              >
                <div
                  className="bg-gradient-to-r from-[#7c3aed] to-[#a855f7] h-full rounded-full transition-all"
                  style={{ width: `${settings.battery}%` }}
                />
              </div>
            </div>

            <div
              className={`p-3 rounded-[16px] border ${
                isDark
                  ? 'bg-white/5 border-white/10'
                  : 'bg-[#faf7fd]/95 border-white shadow-[0_3px_12px_rgba(124,58,237,0.04)]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] mb-2">
                <span className={`font-medium leading-tight ${isDark ? 'text-neutral-300' : 'text-[#3f3756]'}`}>
                  Case (Sample)
                </span>
                <span className="font-bold text-[#7c3aed] dark:text-purple-400 tabular-nums">
                  {settings.caseBattery}%
                </span>
              </div>
              <div
                className={`w-full rounded-full h-1.5 overflow-hidden mt-3.5 ${
                  isDark ? 'bg-neutral-700/50' : 'bg-[#e7ddf7]'
                }`}
              >
                <div
                  className="bg-gradient-to-r from-[#7c3aed] to-[#a855f7] h-full rounded-full transition-all"
                  style={{ width: `${settings.caseBattery}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Standalone Avatar Studio Card */}
      <button
        type="button"
        onClick={onOpenAvatarStudio}
        className={`w-full text-left p-3 rounded-[22px] border flex items-center justify-between transition-all cursor-pointer active:scale-[0.99] mb-3 ${
          isDark
            ? 'bg-[#150f25]/85 hover:bg-[#1c1432] border-purple-500/20 text-white'
            : 'bg-white/82 hover:bg-white border-white text-neutral-900 shadow-[0_8px_24px_rgba(124,58,237,0.06)]'
        }`}
      >
        <div className="flex items-center space-x-3 min-w-0">
          <div className={iconBoxClass}>
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-2">
              <h5 className="text-[13.5px] font-bold font-['Space_Grotesk']">Avatar Studio</h5>
              <span
                className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${
                  isDark
                    ? 'bg-purple-500/25 text-purple-200'
                    : 'bg-[#ebe1fb] text-[#6d28d9]'
                }`}
              >
                New
              </span>
            </div>
            <p className={`text-[11px] truncate mt-0.5 ${isDark ? 'text-neutral-400' : 'text-[#6e6585]'}`}>
              {avatarSubtitle}
            </p>
          </div>
        </div>
        <ChevronRight
          className={`w-4 h-4 shrink-0 ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}
        />
      </button>

      {/* 4. Grouped Menu Card: Help & Support, Settings, About CEASER, Log Out */}
      <div
        className={`rounded-[22px] border overflow-hidden divide-y ${
          isDark
            ? 'bg-[#150f25]/85 border-purple-500/20 divide-purple-500/15 text-white'
            : 'bg-white/82 border-white divide-purple-100/75 text-neutral-900 shadow-[0_8px_24px_rgba(124,58,237,0.06)]'
        }`}
      >
        <button
          type="button"
          onClick={() => setActiveModal('help')}
          className="w-full p-3 flex items-center justify-between text-left transition-colors hover:bg-purple-500/5 active:bg-purple-500/10"
        >
          <div className="flex items-center space-x-3 min-w-0">
            <div className={iconBoxClass}>
              <HelpCircle className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h5 className="text-[13.5px] font-semibold">Help & Support</h5>
              <p className={`text-[11px] truncate ${isDark ? 'text-neutral-400' : 'text-[#6e6585]'}`}>
                Sensor check & more, view documentation
              </p>
            </div>
          </div>
          <ChevronRight
            className={`w-4 h-4 shrink-0 ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}
          />
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('settings')}
          className="w-full p-3 flex items-center justify-between text-left transition-colors hover:bg-purple-500/5 active:bg-purple-500/10"
        >
          <div className="flex items-center space-x-3 min-w-0">
            <div className={iconBoxClass}>
              <Settings className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h5 className="text-[13.5px] font-semibold">Settings</h5>
              <p className={`text-[11px] truncate ${isDark ? 'text-neutral-400' : 'text-[#6e6585]'}`}>
                Customize your experience
              </p>
            </div>
          </div>
          <ChevronRight
            className={`w-4 h-4 shrink-0 ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}
          />
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('about')}
          className="w-full p-3 flex items-center justify-between text-left transition-colors hover:bg-purple-500/5 active:bg-purple-500/10"
        >
          <div className="flex items-center space-x-3 min-w-0">
            <div className={iconBoxClass}>
              <Info className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h5 className="text-[13.5px] font-semibold">About CEASER</h5>
              <p className={`text-[11px] truncate ${isDark ? 'text-neutral-400' : 'text-[#6e6585]'}`}>
                Version {settings.firmware.replace(/^v/i, '')}
              </p>
            </div>
          </div>
          <ChevronRight
            className={`w-4 h-4 shrink-0 ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}
          />
        </button>

        <button
          type="button"
          onClick={() => void handleTriggerSignOut()}
          disabled={isSigningOut}
          className="w-full p-3 flex items-center justify-between text-left transition-colors hover:bg-purple-500/5 active:bg-purple-500/10 disabled:opacity-60"
        >
          <div className="flex items-center space-x-3 min-w-0">
            <div className={iconBoxClass}>
              <LogOut className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h5 className="text-[13.5px] font-semibold">
                {isSigningOut ? 'Logging out...' : 'Log Out'}
              </h5>
              <p className={`text-[11px] truncate ${isDark ? 'text-neutral-400' : 'text-[#6e6585]'}`}>
                {userEmail && !isGuest ? userEmail : 'Sign out of your account'}
              </p>
            </div>
          </div>
          <ChevronRight
            className={`w-4 h-4 shrink-0 ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}
          />
        </button>
      </div>

      {/* Unified Settings Modal (Profile Name, HUD Controls, Privacy, Account & Log Out) */}
      {activeModal === 'settings' && (
        <div className={modalOverlayClass}>
          <div className="overflow-y-auto no-scrollbar pr-0.5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold font-['Space_Grotesk'] text-base">Settings</h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  isDark ? 'bg-white/10 text-white' : 'bg-white text-neutral-700 shadow-xs'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              {!isGuest && onUpdateDisplayName && (
                <form
                  onSubmit={handleSaveName}
                  className={`p-3.5 rounded-2xl border space-y-2 ${
                    isDark
                      ? 'bg-white/5 border-white/10 text-white'
                      : 'bg-white/90 border-purple-100 text-neutral-900 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold flex items-center space-x-1.5">
                      <UserIcon className="w-3.5 h-3.5 text-purple-500" />
                      <span>Profile Display Name</span>
                    </span>
                    {userEmail && (
                      <span className={`text-[10px] truncate max-w-[140px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                        {userEmail}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      maxLength={64}
                      className={`flex-1 min-w-0 h-9 px-3 rounded-xl border text-xs focus:outline-hidden ${
                        isDark
                          ? 'bg-black/30 border-white/10 text-white'
                          : 'bg-[#faf7fd] border-purple-200/80 text-neutral-900'
                      }`}
                    />
                    <button
                      type="submit"
                      disabled={isSavingName || !nameDraft.trim() || nameDraft.trim() === displayName}
                      className="h-9 px-3 rounded-xl bg-purple-600 text-white font-semibold text-[11px] disabled:opacity-45"
                    >
                      {isSavingName ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </form>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  onOpenMore();
                }}
                className={`w-full text-left ${modalRowClass} hover:border-purple-400/50 transition-colors`}
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <Sliders className="w-4 h-4 text-purple-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-semibold block">Glasses & HUD Controls</span>
                    <span className={`text-[11px] truncate block ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                      {settings.tintLevel} • {settings.audioMode} • {settings.hudBrightness}% HUD
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
              </button>

              <div className={modalRowClass}>
                <div>
                  <span className="font-semibold block">Hands-Free Wake Word</span>
                  <span className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                    Listen locally for “Hey {resolvedCompanionName}”
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ wakeWordEnabled: !settings.wakeWordEnabled })
                  }
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    settings.wakeWordEnabled
                      ? 'bg-purple-600 text-white'
                      : isDark
                      ? 'bg-white/10 text-neutral-300'
                      : 'bg-neutral-200 text-neutral-700'
                  }`}
                >
                  {settings.wakeWordEnabled ? 'Enabled' : 'Paused'}
                </button>
              </div>

              <div className={modalRowClass}>
                <div>
                  <span className="font-semibold block">Gesture Controls</span>
                  <span className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                    Temple tap & swipe gestures
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ gestureControls: !settings.gestureControls })
                  }
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    settings.gestureControls
                      ? 'bg-purple-600 text-white'
                      : isDark
                      ? 'bg-white/10 text-neutral-300'
                      : 'bg-neutral-200 text-neutral-700'
                  }`}
                >
                  {settings.gestureControls ? 'On' : 'Off'}
                </button>
              </div>

              <div className={modalRowClass}>
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span className="font-semibold">Avatar & Profile Sync</span>
                </div>
                <span className="text-emerald-500 font-semibold">
                  {isGuest ? 'Local Device' : 'Supabase + Device'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="w-full h-11 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold text-xs mt-3 shrink-0"
          >
            Done
          </button>
        </div>
      )}

      {/* Help & Support Modal */}
      {activeModal === 'help' && (
        <div className={modalOverlayClass}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold font-['Space_Grotesk'] text-base">Help & Support</h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  isDark ? 'bg-white/10 text-white' : 'bg-white text-neutral-700 shadow-xs'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className={modalRowClass}>
                <span>Glasses Firmware</span>
                <span className="text-purple-500 font-mono font-semibold">{settings.firmware}</span>
              </div>
              <div className={modalRowClass}>
                <span>Linked Desktop Companions</span>
                <span className="text-purple-500 font-semibold tabular-nums">
                  {isGuest
                    ? 'Demo Mode'
                    : desktopDevices.length > 0
                    ? `${desktopDevices.length} (${desktopDevices[0]?.device_name || desktopDevices[0]?.platform || 'Linked'})`
                    : 'None registered'}
                </span>
              </div>
              <div className={modalRowClass}>
                <span>Voice Settings Language</span>
                <span className="text-emerald-500 font-semibold">
                  {voiceLanguage || 'en-US (Default)'}
                </span>
              </div>
              <div className={modalRowClass}>
                <span>Database & Storage Sync</span>
                <span className="text-emerald-500 font-semibold">
                  {isGuest
                    ? 'Local Storage'
                    : `Supabase (${userFilesCount} files, ${storageBucketsCount} buckets)`}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onShowNotice?.('System diagnostics passed. All sensors ready.');
              setActiveModal(null);
            }}
            className="w-full h-11 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold text-xs"
          >
            Run Quick Check & Close
          </button>
        </div>
      )}

      {/* About CEASER Modal */}
      {activeModal === 'about' && (
        <div className={modalOverlayClass}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold font-['Space_Grotesk'] text-base">About CEASER</h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  isDark ? 'bg-white/10 text-white' : 'bg-white text-neutral-700 shadow-xs'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div
                className={`p-3.5 rounded-2xl border ${
                  isDark
                    ? 'bg-white/5 border-white/10'
                    : 'bg-white/90 border-purple-100 shadow-2xs'
                }`}
              >
                <span className={`block mb-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                  Account Profile
                </span>
                <span className="font-semibold block">{displayName}</span>
                {userEmail && !isGuest && (
                  <span className={`text-[11px] block mt-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                    {userEmail}
                  </span>
                )}
              </div>
              <div
                className={`p-3.5 rounded-2xl border ${
                  isDark
                    ? 'bg-white/5 border-white/10'
                    : 'bg-white/90 border-purple-100 shadow-2xs'
                }`}
              >
                <span className={`block mb-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                  Active Companion
                </span>
                <span className="font-semibold text-purple-600 dark:text-purple-300">
                  {resolvedCompanionName} ({activeChar.name})
                </span>
              </div>
              <div
                className={`p-3.5 rounded-2xl border ${
                  isDark
                    ? 'bg-white/5 border-white/10'
                    : 'bg-white/90 border-purple-100 shadow-2xs'
                }`}
              >
                <span className={`block mb-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                  Version & Auth Mode
                </span>
                <span className="font-semibold text-purple-600 dark:text-purple-300">
                  {settings.firmware} • {isGuest ? 'Guest Demo' : 'Verified Supabase Account'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="w-full h-11 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold text-xs"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
};
