import React, { useState } from 'react';
import { X, Code2, QrCode, Terminal, Layers, Check, Copy, ExternalLink, Smartphone } from 'lucide-react';

interface ExpoDevMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExpoDevMenuModal: React.FC<ExpoDevMenuModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'router' | 'command'>('info');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const expoRouterTree = [
    { name: 'app.json', desc: 'Expo SDK 52 configuration, permissions & bundle ID' },
    { name: 'app/_layout.tsx', desc: 'Root Expo Stack navigation & ThemeProvider' },
    { name: 'app/(tabs)/_layout.tsx', desc: 'Expo Router 5-tab floating bottom navigation dock' },
    { name: 'app/(tabs)/index.tsx', desc: 'Home screen with 3D mascot, status pill & quick actions' },
    { name: 'app/(tabs)/assistant.tsx', desc: 'Assistant chat screen with waveform & voice mic' },
    { name: 'app/(tabs)/explore.tsx', desc: 'Discover & feature cards' },
    { name: 'app/(tabs)/moments.tsx', desc: 'Photographic gallery & POV AR telemetry' },
    { name: 'app/(tabs)/profile.tsx', desc: 'Hardware battery & glasses preferences' },
  ];

  const handleCopyCommand = () => {
    navigator.clipboard.writeText('npx expo start --clear');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-xl flex flex-col justify-end animate-fade-in p-4 sm:p-6">
      <div className="bg-[#120a22] border border-purple-500/30 rounded-3xl p-5 text-white max-h-[90%] overflow-y-auto no-scrollbar shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-purple-500/20 mb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-sm font-['Space_Grotesk']">Expo Mobile Applet</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  SDK 52
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">React Native 0.76.9 • Expo Router</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-neutral-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center space-x-2 mb-4">
          <button
            onClick={() => setActiveTab('info')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'info'
                ? 'bg-purple-600 text-white'
                : 'bg-white/5 text-neutral-400 hover:text-white'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('router')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'router'
                ? 'bg-purple-600 text-white'
                : 'bg-white/5 text-neutral-400 hover:text-white'
            }`}
          >
            Expo Router Files
          </button>
          <button
            onClick={() => setActiveTab('command')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'command'
                ? 'bg-purple-600 text-white'
                : 'bg-white/5 text-neutral-400 hover:text-white'
            }`}
          >
            Run on Device
          </button>
        </div>

        {/* Content */}
        {activeTab === 'info' && (
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <span className="text-[10px] uppercase font-mono font-bold text-purple-400">
                Native App Architecture
              </span>
              <p className="text-neutral-300 leading-relaxed">
                CEASER NIX is configured as a mobile application running with Expo SDK 52 and Expo Router file-based navigation, supporting iOS, Android, and Web preview with native touch targets, gestures, and safe area insets.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/20">
                <span className="text-[10px] text-neutral-400 block">Framework</span>
                <span className="font-semibold text-purple-300">Expo SDK 52.0</span>
              </div>
              <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/20">
                <span className="text-[10px] text-neutral-400 block">Runtime</span>
                <span className="font-semibold text-purple-300">React Native 0.76.9</span>
              </div>
              <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/20">
                <span className="text-[10px] text-neutral-400 block">Navigation</span>
                <span className="font-semibold text-purple-300">Expo Router v4</span>
              </div>
              <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/20">
                <span className="text-[10px] text-neutral-400 block">App Scheme</span>
                <span className="font-semibold text-purple-300">ceasernix://</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'router' && (
          <div className="space-y-2">
            <span className="text-[11px] text-neutral-400 font-medium px-1 block mb-1">
              File-based route structure:
            </span>
            {expoRouterTree.map((item, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-start space-x-2.5"
              >
                <Code2 className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs font-semibold text-purple-200 truncate">
                    /{item.name}
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'command' && (
          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-black/60 border border-purple-500/30">
              <span className="text-[10px] uppercase font-mono text-neutral-400 block mb-1">
                Start Expo Development Server
              </span>
              <div className="flex items-center justify-between bg-black/90 p-2.5 rounded-xl border border-white/10 font-mono text-xs text-purple-300">
                <span>npx expo start</span>
                <button
                  onClick={handleCopyCommand}
                  className="p-1 rounded bg-white/10 hover:bg-white/20 text-neutral-300 ml-2"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/20 text-xs text-neutral-300 space-y-1">
              <p className="font-semibold text-purple-300">📱 Testing with Expo Go App:</p>
              <p className="text-[11px] text-neutral-400">
                Install Expo Go from iOS App Store or Google Play Store, run the command above, and scan the QR code to run directly on your mobile device.
              </p>
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full mt-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors"
        >
          Return to Mobile App
        </button>
      </div>
    </div>
  );
};
