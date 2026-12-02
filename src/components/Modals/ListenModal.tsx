import React, { useState, useEffect } from 'react';
import { X, Volume2, Mic, Music, Waves, ShieldCheck } from 'lucide-react';

interface ListenModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
}

export const ListenModal: React.FC<ListenModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [decibels, setDecibels] = useState(48);
  const [activeProfile, setActiveProfile] = useState<'clarity' | 'music' | 'ambient'>('clarity');

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setDecibels(Math.floor(45 + Math.random() * 25));
    }, 400);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-2xl flex flex-col justify-between text-white p-5 animate-fade-in">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 text-white/90 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center space-x-2 text-purple-300 font-semibold text-sm">
          <Waves className="w-4 h-4 text-purple-400" />
          <span>Audio Controls (Demo)</span>
        </div>
        <div className="w-9" />
      </div>

      {/* Live Equalizer / Waveform Visualization */}
      <div className="flex-1 flex flex-col items-center justify-center space-y-6">
        <div className="text-center">
          <div className="text-5xl font-mono font-bold tracking-tight text-purple-300 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]">
            {decibels} <span className="text-xl font-normal text-purple-400">dB</span>
          </div>
          <span className="text-xs text-neutral-400 uppercase tracking-widest mt-1 block">
            Simulated Ambient Preview
          </span>
        </div>

        {/* Dynamic Equalizer Bars */}
        <div className="flex items-center justify-center space-x-1.5 h-28 w-full max-w-xs px-4">
          {[40, 65, 80, 45, 95, 75, 55, 90, 60, 85, 50, 70, 92, 48, 62].map((height, i) => (
            <div
              key={i}
              className="w-2.5 rounded-full bg-gradient-to-t from-violet-600 via-purple-500 to-fuchsia-400 transition-all duration-300 shadow-[0_0_8px_rgba(168,85,247,0.4)]"
              style={{
                height: `${Math.max(12, (height * (decibels / 60)) % 100)}%`,
                animationDelay: `${i * 60}ms`
              }}
            />
          ))}
        </div>

        {/* Identified Audio Card */}
        <div className="w-full max-w-xs p-4 rounded-2xl bg-neutral-900/90 border border-purple-500/25 flex items-center space-x-3.5 shadow-xl">
          <div className="w-11 h-11 rounded-xl bg-purple-600/30 border border-purple-400/30 flex items-center justify-center text-purple-300">
            <Music className="w-6 h-6 animate-pulse" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] text-purple-400 font-mono uppercase tracking-wider block">
              Sample Audio Preview
            </span>
            <p className="text-sm font-semibold text-white truncate">
              Neon Horizon — Starlight Express
            </p>
            <span className="text-xs text-neutral-400">Demo preset • {activeProfile}</span>
          </div>
        </div>

        {/* Audio Mode Selectors */}
        <div className="grid grid-cols-3 gap-2 w-full max-w-xs">
          <button
            onClick={() => setActiveProfile('clarity')}
            className={`p-3 rounded-xl border text-center transition-all ${
              activeProfile === 'clarity'
                ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-600/40'
                : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white'
            }`}
          >
            <Mic className="w-4 h-4 mx-auto mb-1 text-inherit" />
            <span className="text-[11px] font-semibold block">Voice Clarity</span>
          </button>
          <button
            onClick={() => setActiveProfile('music')}
            className={`p-3 rounded-xl border text-center transition-all ${
              activeProfile === 'music'
                ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-600/40'
                : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white'
            }`}
          >
            <Music className="w-4 h-4 mx-auto mb-1 text-inherit" />
            <span className="text-[11px] font-semibold block">Bass Boost</span>
          </button>
          <button
            onClick={() => setActiveProfile('ambient')}
            className={`p-3 rounded-xl border text-center transition-all ${
              activeProfile === 'ambient'
                ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-600/40'
                : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4 mx-auto mb-1 text-inherit" />
            <span className="text-[11px] font-semibold block">Wind Shield</span>
          </button>
        </div>
      </div>

      {/* Done Button */}
      <button
        onClick={onClose}
        className="w-full py-3 rounded-2xl bg-neutral-800 hover:bg-neutral-700 font-semibold text-sm text-neutral-200 transition-colors"
      >
        Close Audio HUD
      </button>
    </div>
  );
};
