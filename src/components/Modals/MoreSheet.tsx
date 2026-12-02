import React from 'react';
import { X, SunMedium, Eye, Volume2, Shield, Bluetooth, Sparkles, Sliders } from 'lucide-react';
import { GlassesSettings, Theme } from '../../types';

interface MoreSheetProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GlassesSettings;
  onUpdateSettings: (newSettings: Partial<GlassesSettings>) => void;
  theme: Theme;
}

export const MoreSheet: React.FC<MoreSheetProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  theme,
}) => {
  const isDark = theme === 'dark';

  if (!isOpen) return null;

  const tintOptions: GlassesSettings['tintLevel'][] = [
    'Clear',
    '20% Violet',
    '50% Sunglass',
    '80% Polarized',
  ];

  const audioOptions: GlassesSettings['audioMode'][] = [
    'Spatial 3D',
    'Active Noise Cancellation',
    'Transparency',
  ];

  return (
    <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-md flex flex-col justify-end animate-fade-in">
      <div
        className={`w-full max-h-[85%] rounded-t-[32px] p-6 overflow-y-auto no-scrollbar shadow-2xl transition-all ${
          isDark
            ? 'bg-[#130e22] text-white border-t border-purple-500/30'
            : 'bg-white text-neutral-900 border-t border-purple-100'
        }`}
      >
        {/* Handle bar */}
        <div className="w-12 h-1.5 rounded-full bg-neutral-500/40 mx-auto mb-4" />

        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-lg font-['Space_Grotesk']">Quick Glasses Controls</h3>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-full ${isDark ? 'bg-white/10 hover:bg-white/20' : 'bg-neutral-100 hover:bg-neutral-200'}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Electrochromic Lens Tint Selector */}
        <div className="mb-5">
          <label className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
            <Eye className="w-3.5 h-3.5" />
            <span>Electrochromic Lens Tint</span>
          </label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {tintOptions.map((tint) => (
              <button
                key={tint}
                onClick={() => onUpdateSettings({ tintLevel: tint })}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all text-left flex items-center justify-between ${
                  settings.tintLevel === tint
                    ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-600/30'
                    : isDark
                    ? 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                    : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span>{tint}</span>
                {settings.tintLevel === tint && <span className="w-2 h-2 rounded-full bg-white" />}
              </button>
            ))}
          </div>
        </div>

        {/* HUD Brightness Slider */}
        <div className="mb-5">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-purple-400 uppercase tracking-wider flex items-center space-x-1.5">
              <SunMedium className="w-3.5 h-3.5" />
              <span>Micro-OLED Brightness</span>
            </span>
            <span className="font-mono">{settings.hudBrightness}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={settings.hudBrightness}
            onChange={(e) => onUpdateSettings({ hudBrightness: Number(e.target.value) })}
            className="w-full accent-purple-500 h-2 bg-neutral-700/50 rounded-lg cursor-pointer"
          />
        </div>

        {/* Audio Mode */}
        <div className="mb-5">
          <label className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
            <Volume2 className="w-3.5 h-3.5" />
            <span>Acoustic Profile</span>
          </label>
          <div className="flex flex-col gap-2 mt-2">
            {audioOptions.map((mode) => (
              <button
                key={mode}
                onClick={() => onUpdateSettings({ audioMode: mode })}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all text-left flex items-center justify-between ${
                  settings.audioMode === mode
                    ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-600/30'
                    : isDark
                    ? 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                    : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span>{mode}</span>
                {settings.audioMode === mode && <span className="text-xs">Active</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Connectivity info */}
        <div
          className={`p-3.5 rounded-2xl flex items-center justify-between border ${
            isDark ? 'bg-purple-950/20 border-purple-500/20 text-neutral-300' : 'bg-purple-50 border-purple-200 text-neutral-700'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <Bluetooth className="w-5 h-5 text-purple-400" />
            <div>
              <p className="text-xs font-bold font-['Space_Grotesk']">{settings.name}</p>
              <span className="text-[10px] opacity-75">Demo Hardware Preview • {settings.firmware}</span>
            </div>
          </div>
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
              settings.isConnected
                ? 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30'
                : 'text-amber-400 bg-amber-950/40 border-amber-500/30'
            }`}
          >
            {settings.isConnected ? 'Demo Link' : 'Paused'}
          </span>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-5 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 font-bold text-sm text-white shadow-lg shadow-purple-600/30 active:scale-98 transition-all"
        >
          Save & Return
        </button>
      </div>
    </div>
  );
};
