import React from 'react';
import { Home, Image as ImageIcon, Sparkles, Compass, User } from 'lucide-react';
import { ScreenTab, Theme } from '../types';

interface NavigationProps {
  currentTab: ScreenTab;
  onSelectTab: (tab: ScreenTab) => void;
  theme: Theme;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onSelectTab,
  theme,
}) => {
  const isDark = theme === 'dark';

  const navItems: Array<{
    id: ScreenTab;
    label: string;
    icon: React.ElementType;
    isCenter?: boolean;
  }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'moments', label: 'Moments', icon: ImageIcon },
    { id: 'assistant', label: 'Assistant', icon: Sparkles, isCenter: true },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="w-full shrink-0 px-4 pb-2 pt-3.5 z-30 select-none">
      <div
        className={`relative grid grid-cols-5 items-center px-2.5 py-2 rounded-[30px] backdrop-blur-2xl transition-all duration-300 ${
          isDark
            ? 'bg-[#120d20]/90 border border-purple-500/20 shadow-[0_10px_32px_rgba(0,0,0,0.65)]'
            : 'bg-white/86 border border-white/95 shadow-[0_12px_32px_rgba(124,58,237,0.13),0_2px_10px_rgba(17,24,39,0.04)]'
        }`}
      >
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          const Icon = item.icon;

          if (item.isCenter) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="relative -mt-5 group flex flex-col items-center justify-center focus:outline-hidden min-h-[44px] active:scale-95 transition-transform duration-200"
              >
                {/* Center glowing 3D Assistant button with crisp frosted outer halo */}
                <div
                  className={`w-[52px] h-[52px] rounded-full flex items-center justify-center transition-all duration-300 ${
                    isActive
                      ? isDark
                        ? 'bg-gradient-to-tr from-violet-600 via-purple-500 to-fuchsia-400 text-white shadow-[0_0_24px_rgba(168,85,247,0.78)] ring-4 ring-[#120d20]/90'
                        : 'bg-gradient-to-tr from-violet-600 via-purple-500 to-fuchsia-400 text-white shadow-[0_6px_22px_rgba(124,58,237,0.45)] ring-4 ring-white/90'
                      : isDark
                      ? 'bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-600 text-purple-50 shadow-[0_4px_18px_rgba(147,51,234,0.48)] ring-4 ring-[#120d20]/90 group-hover:shadow-[0_4px_22px_rgba(168,85,247,0.68)]'
                      : 'bg-gradient-to-tr from-[#7c3aed] via-[#8b5cf6] to-[#a855f7] text-white shadow-[0_6px_20px_rgba(124,58,237,0.36)] ring-4 ring-white/90 group-hover:shadow-[0_8px_24px_rgba(124,58,237,0.46)]'
                  }`}
                >
                  <Sparkles className="w-[20px] h-[20px] stroke-[2] drop-shadow-[0_1px_4px_rgba(255,255,255,0.45)]" />
                </div>
                <span
                  className={`text-[10.5px] mt-1 tracking-tight ${
                    isActive
                      ? isDark
                        ? 'font-semibold text-purple-300 drop-shadow-[0_0_6px_rgba(168,85,247,0.75)]'
                        : 'font-semibold text-purple-600'
                      : isDark
                      ? 'font-medium text-neutral-400'
                      : 'font-medium text-purple-600/90'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center py-0.5 rounded-2xl transition-all duration-200 min-h-[44px] active:scale-95 ${
                isActive
                  ? isDark
                    ? 'text-purple-300'
                    : 'text-purple-600'
                  : isDark
                  ? 'text-neutral-400 hover:text-neutral-200'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <div
                className={`px-2.5 py-1.5 rounded-2xl transition-all duration-200 ${
                  isActive
                    ? isDark
                      ? 'bg-purple-500/20 shadow-[0_0_12px_rgba(168,85,247,0.28)]'
                      : 'bg-purple-100/90 shadow-[0_2px_8px_rgba(124,58,237,0.1)]'
                    : ''
                }`}
              >
                <Icon
                  className={`w-[19px] h-[19px] transition-transform duration-200 ${
                    isActive ? 'scale-105 stroke-[2.2]' : 'stroke-[1.75]'
                  }`}
                />
              </div>
              <span
                className={`text-[10.5px] mt-0.5 tracking-tight ${
                  isActive ? 'font-semibold' : 'font-medium opacity-85'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
