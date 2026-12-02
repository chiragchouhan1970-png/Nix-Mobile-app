import { Theme } from '../types';

export const DESIGN_TOKENS = {
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  radii: {
    card: 'rounded-2xl',
    hero: 'rounded-3xl',
    pill: 'rounded-full',
  },
  iconSizes: {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  },
  touchTarget: 'min-h-[44px]',
  maxContainerWidth: 'max-w-[420px]',
};

export function getThemeClasses(theme: Theme) {
  const isDark = theme === 'dark';
  return {
    isDark,
    shellBg: isDark ? 'bg-[#030107]' : 'bg-[#e9e2f0]',
    deviceBg: isDark
      ? 'bg-radial-[at_top_center] from-[#140b26] via-[#090412] to-[#040108] text-white'
      : 'bg-gradient-to-b from-[#fbf8f5] via-[#f5eefb] to-[#eee5f8] text-neutral-900',
    cardSurface: isDark
      ? 'bg-[#150f25]/85 border-purple-500/20 text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
      : 'bg-white/85 border-purple-200/80 text-neutral-900 shadow-[0_4px_16px_rgba(147,51,234,0.08)]',
    cardInteractive: isDark
      ? 'bg-[#150f25]/85 hover:bg-[#1d1533] border-purple-500/20 hover:border-purple-400/40'
      : 'bg-white/85 hover:bg-purple-50/90 border-purple-200/80 hover:border-purple-300',
    inputSurface: isDark
      ? 'bg-[#150f24]/90 border-purple-500/30 text-white focus-within:border-purple-400'
      : 'bg-white/95 border-purple-200 text-neutral-900 focus-within:border-purple-500',
    primaryText: isDark ? 'text-white' : 'text-neutral-900',
    secondaryText: isDark ? 'text-neutral-300' : 'text-neutral-600',
    mutedText: isDark ? 'text-neutral-400' : 'text-neutral-500',
    accentText: isDark ? 'text-purple-300' : 'text-purple-700',
    primaryButton:
      'bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white shadow-[0_6px_22px_rgba(147,51,234,0.42)] hover:brightness-110 active:scale-[0.98]',
    subtleButton: isDark
      ? 'bg-white/6 border border-white/12 text-neutral-200 hover:bg-white/10 hover:text-white'
      : 'bg-white/85 border border-purple-200 text-neutral-700 hover:bg-white',
  };
}
