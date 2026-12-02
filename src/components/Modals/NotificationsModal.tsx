import React from 'react';
import { X, Bell, Bluetooth, BatteryCharging, CheckCircle2, Headphones, Sparkles } from 'lucide-react';
import { GlassesSettings, Theme } from '../../types';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GlassesSettings;
  onUpdateSettings: (newSettings: Partial<GlassesSettings>) => void;
  theme: Theme;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  theme,
}) => {
  const isDark = theme === 'dark';

  if (!isOpen) return null;

  const deviceNotifications = [
    {
      id: 'conn',
      title: settings.isConnected ? `${settings.name} Connected` : `${settings.name} Disconnected`,
      detail: settings.isConnected
        ? 'Bluetooth & HUD telemetry link active'
        : 'Tap Connect above to resume device sync',
      time: 'Just now',
      icon: Bluetooth,
      accent: settings.isConnected ? 'text-emerald-400 bg-emerald-500/15' : 'text-amber-400 bg-amber-500/15',
    },
    {
      id: 'battery',
      title: 'Device Power Status',
      detail: `Glasses at ${settings.battery}% • Charging Case at ${settings.caseBattery}%`,
      time: '2m ago',
      icon: BatteryCharging,
      accent: 'text-purple-400 bg-purple-500/15',
    },
    {
      id: 'audio',
      title: 'Audio & Optics Synced',
      detail: `${settings.audioMode} • Lens tint set to ${settings.tintLevel}`,
      time: '12m ago',
      icon: Headphones,
      accent: 'text-violet-400 bg-violet-500/15',
    },
    {
      id: 'firmware',
      title: 'System Firmware Ready',
      detail: `${settings.firmware} verified with no pending updates`,
      time: '1h ago',
      icon: Sparkles,
      accent: 'text-indigo-400 bg-indigo-500/15',
    },
  ];

  return (
    <div
      className="absolute inset-0 z-50 bg-black/60 backdrop-blur-md flex flex-col justify-end animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-h-[82%] rounded-t-[32px] p-6 overflow-y-auto no-scrollbar shadow-2xl transition-all ${
          isDark
            ? 'bg-[#130e22] text-white border-t border-purple-500/30'
            : 'bg-white text-neutral-900 border-t border-purple-100'
        }`}
      >
        {/* Handle bar */}
        <div className="w-12 h-1.5 rounded-full bg-neutral-500/40 mx-auto mb-4" />

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center space-x-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isDark ? 'bg-purple-600/20 text-purple-300' : 'bg-purple-100 text-purple-700'
              }`}
            >
              <Bell className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="font-bold text-base font-['Space_Grotesk'] leading-tight">
                Notifications
              </h3>
              <p className={`text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                Connected devices & system alerts
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-full transition-colors ${
              isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
            }`}
            aria-label="Close notifications"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Connected Devices Section */}
        <div className="mb-5">
          <h4 className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-purple-400 mb-2">
            Connected Devices
          </h4>
          <div
            className={`p-3.5 rounded-2xl border transition-all ${
              isDark
                ? 'bg-gradient-to-br from-[#1b1133] to-[#120a24] border-purple-500/30'
                : 'bg-purple-50/70 border-purple-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center space-x-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    settings.isConnected
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  <Bluetooth className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center space-x-1.5">
                    <h5 className="text-xs font-bold font-['Space_Grotesk'] truncate">
                      {settings.name}
                    </h5>
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        settings.isConnected ? 'text-emerald-400' : 'text-neutral-500'
                      }`}
                    />
                  </div>
                  <p className={`text-[11px] truncate ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                    {settings.isConnected ? 'Connected' : 'Disconnected'} • {settings.battery}% Glasses • {settings.caseBattery}% Case
                  </p>
                </div>
              </div>

              <button
                onClick={() => onUpdateSettings({ isConnected: !settings.isConnected })}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all shrink-0 active:scale-95 ${
                  settings.isConnected
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                    : 'bg-purple-600 text-white border-purple-400 hover:bg-purple-500'
                }`}
              >
                {settings.isConnected ? 'Connected' : 'Connect'}
              </button>
            </div>
          </div>
        </div>

        {/* Device Alerts List */}
        <div>
          <h4 className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-purple-400 mb-2">
            Recent Device Activity
          </h4>
          <div className="space-y-2">
            {deviceNotifications.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-2xl border flex items-start space-x-3 ${
                    isDark
                      ? 'bg-white/5 border-white/10'
                      : 'bg-neutral-50 border-purple-100'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${item.accent}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="text-xs font-semibold truncate">{item.title}</h5>
                      <span className={`text-[10px] font-mono shrink-0 ${isDark ? 'text-neutral-500' : 'text-neutral-400'}`}>
                        {item.time}
                      </span>
                    </div>
                    <p className={`text-[11px] mt-0.5 leading-snug ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
