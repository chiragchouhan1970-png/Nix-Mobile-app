import React, { useState } from 'react';
import { X, ArrowRightLeft, Mic, Volume2, Globe, Sparkles } from 'lucide-react';

interface TranslateModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
}

export const TranslateModal: React.FC<TranslateModalProps> = ({
  isOpen,
  onClose,
  isDark,
}) => {
  const [sourceLang, setSourceLang] = useState('Japanese');
  const [targetLang, setTargetLang] = useState('English');
  const [isTranslating, setIsTranslating] = useState(false);
  const [currentText, setCurrentText] = useState('ラーメン・いらっしゃいませ！特製豚骨スープ');
  const [translatedText, setTranslatedText] = useState('Ramen • Welcome! Special Tonkotsu Rich Broth');

  if (!isOpen) return null;

  const handleSwap = () => {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
  };

  const samplePhrases = [
    { orig: 'ラーメン・いらっしゃいませ！特製豚骨スープ', trans: 'Ramen • Welcome! Special Tonkotsu Rich Broth', lang: 'Japanese' },
    { orig: 'Sortie de secours vers le terminal 2B', trans: 'Emergency exit toward Terminal 2B', lang: 'French' },
    { orig: '¿A qué distancia está la estación de metro?', trans: 'How far is the metro station?', lang: 'Spanish' },
    { orig: 'Gleis 4: ICE Express nach München Hbf', trans: 'Platform 4: ICE Express to Munich Central', lang: 'German' },
  ];

  return (
    <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-xl flex flex-col justify-between text-white p-5 animate-fade-in">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 text-white/90 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center space-x-2 text-purple-300 font-semibold text-sm">
          <Globe className="w-4 h-4 text-purple-400" />
          <span>HUD Translate (Demo)</span>
        </div>
        <div className="w-9" />
      </div>

      {/* Language Selector Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-white/10 border border-white/10 my-4">
        <span className="text-sm font-semibold text-purple-300">{sourceLang}</span>
        <button
          onClick={handleSwap}
          className="p-1.5 rounded-full bg-purple-600/40 text-purple-200 hover:bg-purple-600/60 active:scale-95 transition-transform"
        >
          <ArrowRightLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-semibold text-emerald-300">{targetLang}</span>
      </div>

      {/* Live AR Glasses Optical Overlay Simulation */}
      <div className="flex-1 flex flex-col justify-center space-y-4">
        <div className="p-4 rounded-3xl bg-neutral-900/90 border border-purple-500/30 relative shadow-2xl">
          <div className="text-[11px] font-mono text-purple-400 flex items-center justify-between mb-2">
            <span>[SAMPLE OCR PREVIEW]</span>
            <span className="text-amber-300">DEMO MODE</span>
          </div>

          <p className="text-sm text-neutral-300 font-mono tracking-wide mb-3">
            "{currentText}"
          </p>

          <div className="border-t border-purple-500/20 pt-3">
            <div className="text-[11px] font-mono text-emerald-400 mb-1 flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span>AR HUD PROJECTION PREVIEW</span>
            </div>
            <p className="text-base font-semibold text-white">
              {translatedText}
            </p>
          </div>
        </div>

        {/* Quick Sample Presets */}
        <div className="space-y-1.5">
          <span className="text-xs text-neutral-400 font-medium px-1">Sample Signage Presets:</span>
          <div className="flex flex-col gap-1.5">
            {samplePhrases.map((phrase, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSourceLang(phrase.lang);
                  setCurrentText(phrase.orig);
                  setTranslatedText(phrase.trans);
                }}
                className="text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs border border-white/5 text-neutral-300 transition-colors"
              >
                <span className="text-purple-400 font-medium mr-1.5">[{phrase.lang}]</span>
                {phrase.orig}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Microphone trigger */}
      <div className="pt-4 flex items-center justify-between gap-2">
        <div className="text-xs text-neutral-400 flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span>Simulated HUD preview</span>
        </div>
        <button
          onClick={() => {
            setIsTranslating(!isTranslating);
          }}
          className="px-4 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold text-xs flex items-center space-x-2 shadow-lg shadow-purple-600/30 active:scale-95"
        >
          <Mic className="w-4 h-4 animate-pulse" />
          <span>{isTranslating ? 'Preview Active...' : 'Simulate Mic'}</span>
        </button>
      </div>
    </div>
  );
};
