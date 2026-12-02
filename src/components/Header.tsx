import React from 'react';
import { Bell, Wifi, Sun, Moon } from 'lucide-react';
import { Theme } from '../types';

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  batteryLevel?: number;
  isConnected?: boolean;
  isGuest?: boolean;
  showDeviceSync?: boolean;
  onOpenNotifications?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  batteryLevel = 92,
  isConnected = true,
  isGuest = false,
  showDeviceSync = false,
  onOpenNotifications,
}) => {
  const isDark = theme === 'dark';

  return (
    <header className="w-full pt-2.5 px-5 pb-2 shrink-0 select-none z-30">
      {/* Native Mobile Status Bar (9:41, Island, Icons) */}
      <div className="flex items-center justify-between text-xs tracking-tight mb-2.5">
        <span
          className={`font-semibold text-[13px] tracking-wide tabular-nums ${
            isDark ? 'text-white' : 'text-neutral-900'
          }`}
        >
          9:41
        </span>
        {/* Dynamic Island pill */}
        <div
          className={`h-4 w-24 rounded-full ${
            isDark
              ? 'bg-black/90 ring-1 ring-white/10'
              : 'bg-neutral-900/95 ring-1 ring-black/5'
          } shadow-inner flex items-center justify-end px-2 space-x-1`}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-purple-500/80 animate-pulse" />
          <div className="w-1 h-1 rounded-full bg-emerald-400" />
        </div>
        <div className="flex items-center space-x-1.5">
          {/* Cellular */}
          <div className="flex items-end space-x-0.5 h-2.5">
            <span className={`w-0.5 h-1 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
            <span className={`w-0.5 h-1.5 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
            <span className={`w-0.5 h-2 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
            <span className={`w-0.5 h-2.5 rounded-xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`} />
          </div>
          {/* Wifi */}
          <Wifi className={`w-3 h-3 ${isDark ? 'text-white' : 'text-neutral-900'}`} />
          {/* Battery Icon */}
          <div
            className={`w-5 h-2.5 rounded-xs border p-0.5 flex items-center relative ${
              isDark ? 'border-white/80' : 'border-neutral-800'
            }`}
          >
            <div
              className={`h-full rounded-2xs ${isDark ? 'bg-white' : 'bg-neutral-900'}`}
              style={{ width: `${Math.min(100, batteryLevel)}%` }}
            />
            <span
              className={`absolute -right-1 top-0.5 w-0.5 h-1 rounded-r-xs ${
                isDark ? 'bg-white/80' : 'bg-neutral-800'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Main Brand & Action Header */}
      <div className="flex items-center justify-between mt-1">
        {/* CEASER Wordmark with elegant sparkle */}
        <div className="flex items-center space-x-1">
          <h1
            className={`text-[21px] font-bold tracking-[0.22em] uppercase font-['Space_Grotesk'] leading-none ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}
          >
            CEASER
          </h1>
          <span
            className={`text-[13px] -mt-3 font-black ${
              isDark
                ? 'text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.75)]'
                : 'text-purple-500 drop-shadow-[0_0_6px_rgba(168,85,247,0.45)]'
            }`}
          >
            ✦
          </span>
        </div>

        {/* Top Right Controls: Theme Switcher & Notification Bell */}
        <div className="flex items-center space-x-2">
          {/* Theme Switcher Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 ${
              isDark
                ? 'bg-white/[0.06] text-purple-300 border border-purple-500/25 hover:bg-white/10 shadow-[0_2px_10px_rgba(0,0,0,0.35)]'
                : 'bg-white/85 backdrop-blur-md text-purple-600 border border-white/90 hover:bg-white shadow-[0_4px_14px_rgba(124,58,237,0.1)]'
            }`}
          >
            {isDark ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
          </button>

          {/* Notification Bell */}
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Open notifications"
            className={`w-9 h-9 rounded-full flex items-center justify-center relative transition-all duration-200 active:scale-95 ${
              isDark
                ? 'bg-white/[0.06] text-neutral-200 border border-white/10 hover:bg-white/10 shadow-[0_2px_10px_rgba(0,0,0,0.35)]'
                : 'bg-white/85 backdrop-blur-md text-neutral-800 border border-white/90 hover:bg-white hover:text-neutral-950 shadow-[0_4px_14px_rgba(124,58,237,0.1)]'
            }`}
          >
            <Bell className="w-[18px] h-[18px] stroke-[1.85]" />
            <span
              className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_6px_rgba(168,85,247,0.85)] ring-2 ${
                isDark ? 'ring-[#140b26]' : 'ring-white'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Status Pill: Connected & Battery */}
      {showDeviceSync && (
        <div className="flex items-center mt-2.5">
          <div
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide backdrop-blur-md transition-all ${
              isDark
                ? 'bg-white/[0.06] border border-white/12 text-neutral-200 shadow-[0_2px_12px_rgba(0,0,0,0.45)]'
                : 'bg-white/80 border border-white/90 text-neutral-700 shadow-[0_4px_14px_rgba(124,58,237,0.08)]'
            }`}
          >
            {/* Status Dot with Soft Mint Halo */}
            <span
              className={`flex items-center justify-center h-4 w-4 rounded-full relative mr-1.5 ${
                isConnected
                  ? isDark
                    ? 'bg-emerald-400/15'
                    : 'bg-emerald-400/20'
                  : 'bg-amber-400/20'
              }`}
            >
              {isConnected && (
                <span className="animate-ping absolute inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 opacity-65" />
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  isConnected ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
            </span>
            <span className="font-medium">
              {isConnected ? (isGuest ? 'Demo Sync' : 'Synced') : 'Disconnected'}
            </span>

            <span
              className={`w-px h-3 mx-2.5 ${isDark ? 'bg-white/15' : 'bg-purple-200/80'}`}
              aria-hidden="true"
            />

            {/* Sample Battery status */}
            <span
              className={`font-semibold tabular-nums mr-1.5 ${
                isDark ? 'text-purple-300' : 'text-purple-600'
              }`}
              title="Sample demo battery telemetry"
            >
              {batteryLevel}%
            </span>
            <div
              className={`w-4 h-2 rounded-xs border p-px flex items-center relative ${
                isDark ? 'border-neutral-400/80' : 'border-neutral-500/80'
              }`}
            >
              <div
                className="h-full rounded-2xs bg-gradient-to-r from-purple-500 to-fuchsia-400"
                style={{ width: `${Math.min(100, batteryLevel)}%` }}
              />
              <span
                className={`absolute -right-0.5 top-0.5 w-0.5 h-1 rounded-r-2xs ${
                  isDark ? 'bg-neutral-400/80' : 'bg-neutral-500/80'
                }`}
              />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
