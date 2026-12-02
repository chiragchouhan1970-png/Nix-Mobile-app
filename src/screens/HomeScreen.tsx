import React, { useEffect, useState } from 'react';
import {
  AvatarAppearance,
  AvatarExpressionState,
  AvatarStudioConfig,
  ScreenTab,
  Theme,
} from '../types';
import { CEASER_HOME_REACTIONS } from '../data/ceaserPersonality';
import { AvatarCompanionStage } from '../components/AvatarCompanionStage';
import { useGlobalAvatar } from '../context/AvatarContext';

interface HomeScreenProps {
  theme: Theme;
  onNavigateTab: (tab: ScreenTab) => void;
  batteryLevel?: number;
  companionName?: string;
  avatarAppearance?: AvatarAppearance;
  avatarStudio?: AvatarStudioConfig;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  theme,
  onNavigateTab,
  batteryLevel = 92,
  companionName: propCompanionName,
  avatarStudio: propAvatarStudio,
}) => {
  const isDark = theme === 'dark';
  const { avatarStudio: globalAvatarStudio, companionName: globalCompanionName } = useGlobalAvatar();
  const avatarStudio = propAvatarStudio || globalAvatarStudio;
  const companionName = propCompanionName || globalCompanionName || 'CEASER';

  const [mascotReaction, setMascotReaction] = useState<string | null>(null);
  const [reactionIndex, setReactionIndex] = useState(0);
  const [voicePhase, setVoicePhase] = useState<'idle' | 'listening' | 'processing'>('idle');
  const [companionExpression, setCompanionExpression] =
    useState<AvatarExpressionState>('greeting');

  // Greet automatically whenever user opens Home or switches companion character
  useEffect(() => {
    setCompanionExpression('greeting');
    const timer = setTimeout(() => {
      setCompanionExpression((prev) => (prev === 'greeting' ? 'idle' : prev));
    }, 1400);
    return () => clearTimeout(timer);
  }, [avatarStudio.character]);

  const handleMascotClick = () => {
    const reactions = CEASER_HOME_REACTIONS(
      batteryLevel,
      companionName,
      avatarStudio.character
    );
    const picked = reactions[reactionIndex % reactions.length];
    setReactionIndex((prev) => prev + 1);
    setMascotReaction(picked);
    setCompanionExpression('speaking');
    setTimeout(() => {
      setCompanionExpression((prev) => (prev === 'speaking' ? 'happy' : prev));
    }, 950);
    setTimeout(() => {
      setMascotReaction(null);
      setCompanionExpression((prev) => (prev === 'happy' ? 'idle' : prev));
    }, 2400);
  };

  const handleVoiceTrigger = () => {
    if (voicePhase !== 'idle') return;
    setVoicePhase('listening');
    setCompanionExpression('listening');
    setTimeout(() => {
      setVoicePhase('processing');
      setCompanionExpression('thinking');
    }, 220);
    setTimeout(() => {
      setVoicePhase('idle');
      setCompanionExpression('idle');
      onNavigateTab('assistant');
    }, 460);
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-6 pt-2.5 pb-4 select-none relative overflow-hidden">
      {/* Subtle planetary orbital glow effect in background */}
      <div
        className={`absolute -top-12 -right-16 w-72 h-72 rounded-full pointer-events-none blur-3xl opacity-45 transition-colors duration-500 ${
          isDark ? 'bg-purple-600/30' : 'bg-purple-300/40'
        }`}
      />
      <div
        className={`absolute top-1/2 -left-20 w-64 h-64 rounded-full pointer-events-none blur-3xl opacity-35 transition-colors duration-500 ${
          isDark ? 'bg-indigo-700/25' : 'bg-pink-300/30'
        }`}
      />

      {/* Greeting Section */}
      <div className="relative z-10 pt-1 shrink-0">
        <h2
          className={`text-[31px] sm:text-[33px] leading-[1.12] font-extrabold tracking-[-0.03em] font-['Space_Grotesk'] ${
            isDark ? 'text-white' : 'text-[#171124]'
          }`}
        >
          {isDark ? 'Hey there.' : 'Good morning.'}
        </h2>
        <div className="flex items-center space-x-1.5 mt-1.5">
          <p
            className={`text-[14.5px] sm:text-[15px] font-medium tracking-[-0.01em] ${
              isDark ? 'text-neutral-300/90' : 'text-[#5b3fa8]'
            }`}
          >
            {isDark ? 'Welcome back. Missed a few interesting things?' : 'Your glasses are ready. Are you?'}
          </p>
          <span
            className={`text-[13px] font-black ${
              isDark
                ? 'text-purple-400 drop-shadow-[0_0_6px_rgba(168,85,247,0.8)]'
                : 'text-purple-500 drop-shadow-[0_0_5px_rgba(168,85,247,0.45)]'
            }`}
          >
            ✦
          </span>
        </div>
      </div>

      {/* Central Hero Companion Section — Synced with Shared Avatar Studio State */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center min-h-0 py-1">
        {mascotReaction && (
          <div
            className={`absolute top-1 z-30 px-4 py-1.5 rounded-full backdrop-blur-xl text-xs font-semibold animate-fade-slide text-center max-w-[90%] border ${
              isDark
                ? 'bg-[#21133b]/90 border-purple-400/40 text-purple-50 shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
                : 'bg-white/90 border-purple-200/80 text-purple-950 shadow-[0_8px_24px_rgba(124,58,237,0.14)]'
            }`}
          >
            {mascotReaction}
          </div>
        )}

        {/* Soft Radial Stage Luminance Behind Mascot */}
        <div
          aria-hidden="true"
          className={`absolute w-64 h-64 rounded-full blur-3xl pointer-events-none ${
            isDark ? 'bg-purple-600/15' : 'bg-white/60'
          }`}
        />

        {/* Subtle Tilted Orbital Ring & Sparkles Framing the Existing Mascot */}
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <svg
            viewBox="0 0 320 260"
            className="w-[300px] sm:w-[320px] h-[240px] overflow-visible opacity-90"
          >
            <defs>
              <linearGradient id="mascotOrbitRing" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor={isDark ? '#a855f7' : '#c084fc'} stopOpacity="0.48" />
                <stop offset="45%" stopColor="#ffffff" stopOpacity={isDark ? '0.2' : '0.65'} />
                <stop offset="100%" stopColor={isDark ? '#c084fc' : '#a855f7'} stopOpacity="0.45" />
              </linearGradient>
            </defs>
            <ellipse
              cx="160"
              cy="144"
              rx="124"
              ry="42"
              transform="rotate(-14 160 144)"
              fill="none"
              stroke="url(#mascotOrbitRing)"
              strokeWidth="2.2"
            />
          </svg>
          {/* Delicate floating sparkles */}
          <span
            className={`absolute top-[22%] right-[16%] text-[12px] animate-pulse-glow ${
              isDark ? 'text-purple-300/75' : 'text-purple-500/70'
            }`}
          >
            ✦
          </span>
          <span
            className={`absolute top-[42%] left-[12%] text-[10px] animate-pulse-glow ${
              isDark ? 'text-purple-300/60' : 'text-purple-400/70'
            }`}
            style={{ animationDelay: '900ms' }}
          >
            ✦
          </span>
          <span
            className={`absolute bottom-[20%] right-[14%] text-[10px] animate-pulse-glow ${
              isDark ? 'text-fuchsia-300/60' : 'text-purple-500/55'
            }`}
            style={{ animationDelay: '1500ms' }}
          >
            ✦
          </span>
        </div>

        <button
          type="button"
          onClick={handleMascotClick}
          className="relative cursor-pointer group flex items-center justify-center focus:outline-hidden active:scale-[0.97] transition-transform duration-200"
          aria-label={`Tap ${companionName} companion`}
        >
          <AvatarCompanionStage
            theme={theme}
            config={avatarStudio}
            size="xl"
            animateFloat
            expression={companionExpression}
          />
        </button>
      </div>

      {/* Central Voice Assistant Microphone & Waveform */}
      <div className="relative z-10 flex flex-col items-center justify-center pt-1.5 pb-3 shrink-0">
        <button
          type="button"
          onClick={handleVoiceTrigger}
          className="relative group p-2.5 focus:outline-hidden transform active:scale-95 transition-transform duration-200 flex items-center justify-center"
          title="Open CEASER Voice Assistant"
          aria-label="Open CEASER Voice Assistant"
        >
          <div className="relative flex items-center justify-center w-[52px] h-[52px]">
            {/* Ambient glow, delicate orbital ring & staggered concentric pulsing listening rings */}
            <span
              aria-hidden="true"
              className={`absolute -inset-2 rounded-full blur-lg animate-pulse-glow pointer-events-none transition-transform duration-200 ${
                voicePhase !== 'idle' ? 'scale-125 opacity-95' : ''
              } ${isDark ? 'bg-purple-600/35' : 'bg-purple-400/35'}`}
            />
            <span
              aria-hidden="true"
              className={`absolute -inset-1.5 rounded-full border pointer-events-none animate-ring-pulse ${
                isDark ? 'border-purple-400/50' : 'border-white/90'
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute -inset-3 rounded-full border pointer-events-none animate-ring-pulse-delayed ${
                isDark ? 'border-fuchsia-400/30' : 'border-purple-300/60'
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90px] h-[28px] rounded-full border pointer-events-none -rotate-12 ${
                isDark ? 'border-purple-300/20' : 'border-white/75'
              }`}
            />

            {/* Subtle rotating processing shimmer arc around the orb */}
            <span
              aria-hidden="true"
              className={`absolute -inset-[2.5px] rounded-full pointer-events-none animate-process-spin transition-opacity ${
                voicePhase !== 'idle' ? 'opacity-100' : 'opacity-75 group-hover:opacity-100'
              }`}
              style={{
                background: isDark
                  ? 'conic-gradient(from 0deg, transparent 0deg, rgba(192,132,252,0.75) 65deg, rgba(240,171,252,0.85) 95deg, transparent 145deg)'
                  : 'conic-gradient(from 0deg, transparent 0deg, rgba(168,85,247,0.6) 65deg, rgba(255,255,255,0.95) 95deg, transparent 145deg)',
              }}
            />

            <div
              className={`relative w-[52px] h-[52px] rounded-full flex items-center justify-center transition-all duration-300 ring-2 ${
                voicePhase !== 'idle' ? 'scale-105' : ''
              } ${
                isDark
                  ? 'bg-[radial-gradient(circle_at_35%_28%,#2f1857_0%,#1c0e35_58%,#100620_100%)] ring-purple-400/45 shadow-[0_0_24px_rgba(168,85,247,0.55),0_6px_18px_rgba(0,0,0,0.5)] group-hover:ring-purple-300/75'
                  : 'bg-[radial-gradient(circle_at_35%_28%,#311859_0%,#190a30_58%,#0d041a_100%)] ring-white/90 shadow-[0_10px_24px_rgba(124,58,237,0.34),0_0_18px_rgba(255,255,255,0.8)] group-hover:shadow-[0_12px_28px_rgba(124,58,237,0.45)] text-white'
              }`}
            >
              {/* Subtle top glass specular highlight */}
              <span
                aria-hidden="true"
                className="absolute inset-x-2.5 top-1 h-2.5 rounded-full bg-gradient-to-b from-white/22 to-transparent pointer-events-none"
              />
              <div className="flex items-center space-x-[2.5px] h-5.5">
                <span
                  className="w-[1.8px] h-2 bg-purple-300/85 rounded-full animate-voice-wave"
                  style={{ animationDelay: '0ms' }}
                />
                <span
                  className="w-[1.8px] h-3.5 bg-purple-200/95 rounded-full animate-voice-wave"
                  style={{ animationDelay: '120ms' }}
                />
                <span
                  className="w-[1.8px] h-4.5 bg-white/95 rounded-full animate-voice-wave"
                  style={{ animationDelay: '240ms' }}
                />
                <span
                  className="w-[2px] h-5.5 bg-white rounded-full animate-voice-wave"
                  style={{ animationDelay: '360ms' }}
                />
                <span
                  className="w-[1.8px] h-4.5 bg-white/95 rounded-full animate-voice-wave"
                  style={{ animationDelay: '240ms' }}
                />
                <span
                  className="w-[1.8px] h-3.5 bg-purple-200/95 rounded-full animate-voice-wave"
                  style={{ animationDelay: '120ms' }}
                />
                <span
                  className="w-[1.8px] h-2 bg-purple-300/85 rounded-full animate-voice-wave"
                  style={{ animationDelay: '0ms' }}
                />
              </div>
            </div>
          </div>
        </button>

        <span
          className={`text-[11.5px] font-medium mt-1.5 tracking-[0.01em] transition-colors ${
            isDark ? 'text-purple-300/85' : 'text-purple-600'
          }`}
        >
          {voicePhase === 'listening'
            ? `Listening for ${companionName}...`
            : voicePhase === 'processing'
            ? `Connecting to ${companionName}...`
            : `Tap to speak with ${companionName}`}
        </span>
      </div>
    </div>
  );
};
