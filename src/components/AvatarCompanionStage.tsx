import React, { useEffect, useState } from 'react';
import { AvatarExpressionState, AvatarStudioConfig, Theme } from '../types';
import {
  DEFAULT_AVATAR_STUDIO_CONFIG,
  getAccessoryDef,
  getCharacterDef,
  getColorDef,
  getGlassesDef,
  getHatDef,
  isGlassesCompatibleWithCharacter,
  normalizeAvatarStudioConfig,
} from '../data/avatarStudioCatalog';

interface AvatarCompanionStageProps {
  theme: Theme;
  config?: AvatarStudioConfig;
  size?: 'chat' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'studio';
  animateFloat?: boolean;
  expression?: AvatarExpressionState;
  className?: string;
}

const STAGE_SIZE_CLASSES: Record<NonNullable<AvatarCompanionStageProps['size']>, string> = {
  chat: 'w-9 h-9',
  xs: 'w-14 h-14',
  sm: 'w-28 h-28 sm:w-32 sm:h-32',
  md: 'w-44 h-44 sm:w-48 sm:h-48',
  lg: 'w-52 h-52 sm:w-60 sm:h-60',
  xl: 'w-64 h-64 sm:w-72 sm:h-72',
  studio: 'w-60 h-60 sm:w-68 sm:h-68',
};

/**
 * Inner contain box percentage of the square stage (14% padding per side -> 72% core)
 * so hats, halos, and floating ornaments above/beside the head never clip.
 */
const BASE_CONTAIN_BOX_PCT = 72;

export const AvatarCompanionStage: React.FC<AvatarCompanionStageProps> = ({
  theme,
  config = DEFAULT_AVATAR_STUDIO_CONFIG,
  size = 'studio',
  animateFloat = true,
  expression = 'idle',
  className = '',
}) => {
  const isDark = theme === 'dark';
  const normalized = normalizeAvatarStudioConfig(config);
  const charDef = getCharacterDef(normalized.character);
  const hatDef = getHatDef(normalized.hat);
  const glassesDef = getGlassesDef(normalized.glasses);
  const accessoryDef = getAccessoryDef(normalized.accessory);
  const colorDef = getColorDef(normalized.color);
  const anim = charDef.animation;

  const isMicroSize = size === 'chat' || size === 'xs';
  const shouldFloat = animateFloat;

  // Measure natural aspect ratio (initialized from catalog, confirmed on image load)
  const [measuredRatio, setMeasuredRatio] = useState<number>(
    charDef.naturalWidth / charDef.naturalHeight
  );

  useEffect(() => {
    setMeasuredRatio(charDef.naturalWidth / charDef.naturalHeight);
  }, [charDef.id, charDef.naturalWidth, charDef.naturalHeight]);

  const stageScale = charDef.stageScale ?? 1;
  const effectiveBoxPct = BASE_CONTAIN_BOX_PCT * stageScale;

  // Exact contain-scaled character image bounds inside the 1:1 outer stage container
  const dispWidthPct =
    measuredRatio >= 1 ? effectiveBoxPct : effectiveBoxPct * measuredRatio;
  const dispHeightPct =
    measuredRatio >= 1 ? effectiveBoxPct / measuredRatio : effectiveBoxPct;
  const dispLeftPct = (100 - dispWidthPct) / 2;
  const dispTopPct = (100 - dispHeightPct) / 2;

  const canRenderExternalGlasses =
    !charDef.hasBuiltInGlasses &&
    Boolean(glassesDef.image) &&
    glassesDef.id !== 'none' &&
    isGlassesCompatibleWithCharacter(charDef.id, glassesDef.id);

  const hasOpaqueEyewear =
    canRenderExternalGlasses &&
    (glassesDef.id === 'smart_black' || glassesDef.id === 'purple_tinted');

  // Character remains naturally stationary when idle; animates meaningfully only during active states
  const bodyMotionClass =
    expression === 'greeting'
      ? 'animate-expr-greeting'
      : expression === 'listening'
      ? 'animate-expr-listening'
      : expression === 'thinking'
      ? 'animate-expr-thinking'
      : expression === 'speaking'
      ? 'animate-expr-listening'
      : expression === 'happy'
      ? 'animate-expr-success'
      : '';

  const gazeShift =
    expression === 'thinking'
      ? 'translate3d(-1.2px, -1.4px, 0px)'
      : expression === 'listening'
      ? 'translate3d(0px, -0.3px, 0px) scale(1.06)'
      : expression === 'speaking'
      ? 'translate3d(0px, -0.2px, 0px) scale(1.04)'
      : expression === 'greeting' || expression === 'happy'
      ? 'translate3d(0px, -0.4px, 0px) scale(1.1)'
      : undefined;

  const renderEyeSystem = () => {
    const leftEyeX = charDef.eyeAnchor.leftPct - anim.eyeSpreadPct;
    const rightEyeX = charDef.eyeAnchor.leftPct + anim.eyeSpreadPct;
    const eyeY = charDef.eyeAnchor.topPct;
    const eyeW = anim.eyeSizePct;
    const filterCss = colorDef.cssFilter === 'none' ? undefined : colorDef.cssFilter;

    if (anim.isVisorDisplay || hasOpaqueEyewear) {
      // Sleek dark visor shutter blink + smart optical gaze glint
      return (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none select-none z-[26]"
          style={
            {
              '--blink-duration': `${anim.blinkDurationSec}s`,
              '--gaze-duration': `${anim.gazeDurationSec}s`,
            } as React.CSSProperties
          }
        >
          {[leftEyeX, rightEyeX].map((cx, idx) => (
            <div
              key={idx}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${cx}%`,
                top: `${eyeY}%`,
                width: `${eyeW}%`,
                height: `${eyeW * 0.85}%`,
              }}
            >
              {/* Visor shutter blink */}
              <div
                className="w-full h-full rounded-full animate-eyelid-blink"
                style={{
                  background: anim.isVisorDisplay
                    ? anim.eyelidToneHex
                    : 'rgba(18, 8, 34, 0.86)',
                  animationDelay: `${idx * 25}ms`,
                }}
              />
              {/* Expressive LED / optical glint inside visor */}
              <div
                className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-out ${
                  expression === 'idle' ? 'animate-eye-gaze' : ''
                }`}
                style={{ transform: gazeShift }}
              >
                <span
                  className={`rounded-full transition-all duration-300 ${
                    expression === 'listening' || expression === 'speaking'
                      ? 'bg-purple-200/85 shadow-[0_0_6px_rgba(192,132,252,0.9)]'
                      : 'bg-white/65'
                  }`}
                  style={{
                    width: isMicroSize ? '2.5px' : '4px',
                    height: isMicroSize ? '2.5px' : '4px',
                    transform: 'translate(-22%, -25%)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      );
    }

    // Open-eye characters: color-matched natural blinking eyelids + subtle moving catchlights
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none z-[15]"
        style={
          {
            '--blink-duration': `${anim.blinkDurationSec}s`,
            '--gaze-duration': `${anim.gazeDurationSec}s`,
          } as React.CSSProperties
        }
      >
        {[leftEyeX, rightEyeX].map((cx, idx) => (
          <div
            key={idx}
            className="absolute -translate-x-1/2 -translate-y-1/2 overflow-visible"
            style={{
              left: `${cx}%`,
              top: `${eyeY}%`,
              width: `${eyeW}%`,
              height: `${eyeW}%`,
            }}
          >
            {/* Moving eye specular catchlight simulating natural eye gaze */}
            <div
              className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-out ${
                expression === 'idle' ? 'animate-eye-gaze' : ''
              }`}
              style={{ transform: gazeShift }}
            >
              <span
                className={`rounded-full bg-white/85 transition-all duration-300 ${
                  expression === 'greeting' || expression === 'happy' || expression === 'listening'
                    ? 'shadow-[0_0_6px_rgba(255,255,255,0.95)]'
                    : 'shadow-[0_0_3px_rgba(255,255,255,0.75)]'
                }`}
                style={{
                  width: isMicroSize ? '2px' : '3.5px',
                  height: isMicroSize ? '2px' : '3.5px',
                  transform: 'translate(-35%, -40%)',
                }}
              />
            </div>

            {/* Smooth downward-closing natural eyelid matched to face tone */}
            <div
              className="w-full h-[106%] -mt-[3%] rounded-t-[45%] rounded-b-[42%] animate-eyelid-blink"
              style={{
                background: `linear-gradient(180deg, ${anim.eyelidToneHex} 0%, ${anim.eyelidToneHex} 88%, rgba(42,20,68,0.68) 100%)`,
                filter: filterCss,
                boxShadow: 'inset 0 -1px 2px rgba(42, 20, 68, 0.28)',
                animationDelay: `${idx * 20}ms`,
              }}
            />
          </div>
        ))}
      </div>
    );
  };

  const renderMouthSystem = () => {
    const m = anim.mouthAnchor;
    if (!m) return null;

    if (expression === 'speaking') {
      if (m.isLedMouth) {
        return (
          <div
            aria-hidden="true"
            className="absolute pointer-events-none select-none z-[27] animate-mouth-led-talk rounded-full"
            style={{
              left: `${m.leftPct}%`,
              top: `${m.topPct}%`,
              width: `${m.widthPct}%`,
              height: `${Math.max(4.5, m.widthPct * 0.56)}%`,
              background: 'radial-gradient(circle, #f3e8ff 0%, #c084fc 65%, rgba(168,85,247,0.35) 100%)',
              boxShadow: '0 0 8px rgba(192,132,252,0.95)',
            }}
          />
        );
      }

      return (
        <div
          aria-hidden="true"
          className="absolute pointer-events-none select-none z-[18] animate-mouth-talk rounded-b-full rounded-t-[40%] overflow-hidden flex items-end justify-center"
          style={{
            left: `${m.leftPct}%`,
            top: `${m.topPct}%`,
            width: `${m.widthPct}%`,
            height: `${Math.max(4.5, m.widthPct * 0.62)}%`,
            background: '#2b133d',
            boxShadow: '0 1px 2px rgba(255,255,255,0.2)',
          }}
        >
          <span className="w-[62%] h-[42%] rounded-t-full bg-[#e879a8]/80 mb-[2%]" />
        </div>
      );
    }

    if (expression === 'greeting' || expression === 'happy') {
      return (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none select-none z-[17]"
        >
          <span
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-400/35 blur-[3px] animate-cheek-glow"
            style={{
              left: `${m.leftPct - 15}%`,
              top: `${m.topPct - 2}%`,
              width: `${Math.max(6, m.widthPct * 0.85)}%`,
              height: `${Math.max(3.5, m.widthPct * 0.5)}%`,
            }}
          />
          <span
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-400/35 blur-[3px] animate-cheek-glow"
            style={{
              left: `${m.leftPct + 15}%`,
              top: `${m.topPct - 2}%`,
              width: `${Math.max(6, m.widthPct * 0.85)}%`,
              height: `${Math.max(3.5, m.widthPct * 0.5)}%`,
            }}
          />
        </div>
      );
    }

    return null;
  };

  const renderExpressionOverlays = () => {
    if (expression === 'idle') return null;

    if (expression === 'listening') {
      return (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none select-none z-40 flex items-center justify-center"
        >
          <span className="w-[82%] h-[82%] rounded-full border border-purple-400/60 animate-ring-pulse" />
          {!isMicroSize && (
            <span className="absolute top-[8%] right-[8%] px-2 py-0.5 rounded-full bg-purple-600/85 text-white text-[9px] font-semibold shadow-sm backdrop-blur-md">
              Listening
            </span>
          )}
        </div>
      );
    }

    if (expression === 'thinking') {
      if (isMicroSize) {
        return (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none select-none z-40 flex items-center justify-center"
          >
            <span className="w-[84%] h-[84%] rounded-full border border-purple-400/65 animate-pulse-glow" />
          </div>
        );
      }

      return (
        <div
          aria-hidden="true"
          className="absolute -top-1 right-0 z-40 pointer-events-none select-none flex items-center space-x-1 px-2 py-1 rounded-full bg-white/90 dark:bg-[#1b1130]/90 border border-purple-300/60 shadow-sm"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" />
          <span
            className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce"
            style={{ animationDelay: '140ms' }}
          />
          <span
            className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce"
            style={{ animationDelay: '280ms' }}
          />
        </div>
      );
    }

    if (expression === 'speaking') {
      return (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none select-none z-40 flex items-center justify-center"
        >
          <span className="w-[86%] h-[86%] rounded-full border-2 border-fuchsia-400/45 animate-pulse-glow" />
          {!isMicroSize && (
            <div className="absolute bottom-[6%] flex items-end space-x-1 px-2 py-1 rounded-full bg-purple-600/85 backdrop-blur-md shadow-sm">
              <span className="w-0.5 h-2 bg-white rounded-full animate-voice-wave" />
              <span
                className="w-0.5 h-3 bg-white rounded-full animate-voice-wave"
                style={{ animationDelay: '120ms' }}
              />
              <span
                className="w-0.5 h-2 bg-white rounded-full animate-voice-wave"
                style={{ animationDelay: '240ms' }}
              />
            </div>
          )}
        </div>
      );
    }

    if (expression === 'greeting' || expression === 'happy') {
      return (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none select-none z-40 flex items-center justify-center"
        >
          <span className="w-[82%] h-[82%] rounded-full border border-purple-300/35 animate-pulse-glow" />
        </div>
      );
    }

    return null;
  };

  const renderAccessoryLayer = () => {
    if (!accessoryDef.image || accessoryDef.id === 'none') return null;

    if (accessoryDef.id === 'headphones') {
      const a = charDef.headphoneAnchor;
      return (
        <img
          src={accessoryDef.image}
          alt={accessoryDef.label}
          decoding="async"
          draggable={false}
          className="absolute pointer-events-none select-none h-auto z-[24]"
          style={{
            top: `${a.topPct}%`,
            left: `${a.leftPct}%`,
            width: `${a.widthPct}%`,
            transform: `translate(-50%, -50%) rotate(${a.rotateDeg ?? 0}deg)`,
          }}
        />
      );
    }

    if (accessoryDef.id === 'bow') {
      const a = charDef.bowAnchor;
      return (
        <img
          src={accessoryDef.image}
          alt={accessoryDef.label}
          decoding="async"
          draggable={false}
          className="absolute pointer-events-none select-none h-auto z-[35]"
          style={{
            top: `${a.topPct}%`,
            left: `${a.leftPct}%`,
            width: `${a.widthPct}%`,
            transform: `translate(-50%, -50%) rotate(${a.rotateDeg ?? 0}deg)`,
          }}
        />
      );
    }

    if (accessoryDef.id === 'halo') {
      const a = charDef.haloAnchor;
      const hasHatOffset = hatDef.id !== 'none' ? -8 : 0;
      return (
        <img
          src={accessoryDef.image}
          alt={accessoryDef.label}
          decoding="async"
          draggable={false}
          className="absolute pointer-events-none select-none h-auto z-20 opacity-95"
          style={{
            top: `${a.topPct + hasHatOffset}%`,
            left: `${a.leftPct}%`,
            width: `${a.widthPct}%`,
            transform: `translate(-50%, -50%) rotate(${a.rotateDeg ?? 0}deg)`,
          }}
        />
      );
    }

    // Botanical pin attaches cleanly onto the companion's chest/lapel (never floating in mid-air)
    const a = charDef.floatingDecorAnchor;
    return (
      <img
        src={accessoryDef.image}
        alt={accessoryDef.label}
        decoding="async"
        draggable={false}
        className="absolute pointer-events-none select-none h-auto z-[35]"
        style={{
          top: `${a.topPct}%`,
          left: `${a.leftPct}%`,
          width: `${a.widthPct}%`,
          transform: `translate(-50%, -50%) rotate(${a.rotateDeg ?? 0}deg)`,
        }}
      />
    );
  };

  return (
    <div
      data-testid="avatar-companion-stage"
      data-character={charDef.id}
      data-motion-style={anim.motionStyle}
      data-expression={expression}
      data-hat={hatDef.id}
      data-glasses={glassesDef.id}
      data-accessory={accessoryDef.id}
      data-color={colorDef.id}
      className={`relative flex items-center justify-center shrink-0 overflow-visible ${STAGE_SIZE_CLASSES[size]} ${className}`}
    >
      {/* Dynamic Ambient Companion Glow */}
      <div
        className="absolute inset-3 rounded-full blur-2xl pointer-events-none transition-all duration-500 animate-pulse-glow"
        style={{
          background: isDark ? colorDef.glowDark : colorDef.glowLight,
        }}
      />

      {/* Synchronized Soft Ground Shadow for Floating Depth */}
      {shouldFloat && !isMicroSize && (
        <div
          aria-hidden="true"
          className={`absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[52%] h-[10%] rounded-full blur-md pointer-events-none animate-shadow-breathe ${
            isDark ? 'bg-purple-950/60' : 'bg-purple-400/35'
          }`}
        />
      )}

      {/* Expressive Audio / Thinking / Greeting Visual Halo */}
      {renderExpressionOverlays()}

      {/* Animated Layered Character & Accessories Stage (Unique Motion Per Avatar + Live Expression) */}
      <div className={`relative w-full h-full overflow-visible ${bodyMotionClass}`}>
        {/*
          Exact Contain-Scaled Character Bounds Wrapper:
          Width & height match the rendered character image pixel bounds 1:1,
          so every eye, eyelid, hat, eyewear & accessory overlay stays locked to the character at all sizes.
        */}
        <div
          className="absolute overflow-visible"
          style={{
            left: `${dispLeftPct}%`,
            top: `${dispTopPct}%`,
            width: `${dispWidthPct}%`,
            height: `${dispHeightPct}%`,
          }}
        >
          {/* Base Character Layer */}
          <img
            src={charDef.image}
            alt={`${charDef.name} 3D companion`}
            decoding="async"
            draggable={false}
            onLoad={(e) => {
              const img = e.currentTarget;
              if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                setMeasuredRatio(img.naturalWidth / img.naturalHeight);
              }
            }}
            className="w-full h-full object-fill pointer-events-none select-none"
            style={{
              filter: colorDef.cssFilter === 'none' ? undefined : colorDef.cssFilter,
            }}
          />

          {/* Natural Blinking Eyelids & Gaze Catchlights */}
          {renderEyeSystem()}

          {/* Facial Mouth & Blush Expression Layer (Speaking mouth & happy cheeks without moving body) */}
          {renderMouthSystem()}

          {/* Layered Eyewear Overlay (only for characters without fixed built-in smart visor) */}
          {canRenderExternalGlasses && glassesDef.image && (
            <img
              src={glassesDef.image}
              alt={glassesDef.label}
              decoding="async"
              draggable={false}
              className="absolute pointer-events-none select-none h-auto z-20"
              style={{
                top: `${charDef.eyeAnchor.topPct + (glassesDef.yOffsetPct ?? 0)}%`,
                left: `${charDef.eyeAnchor.leftPct}%`,
                width: `${charDef.eyeAnchor.widthPct * (glassesDef.scaleFactor ?? 1)}%`,
                transform: `translate(-50%, -50%) rotate(${charDef.eyeAnchor.rotateDeg ?? 0}deg)`,
              }}
            />
          )}

          {/* Layered Hat Overlay positioned with brim anchored on character head crown */}
          {hatDef.image && hatDef.id !== 'none' && (
            <img
              src={hatDef.image}
              alt={hatDef.label}
              decoding="async"
              draggable={false}
              className="absolute pointer-events-none select-none h-auto z-30"
              style={{
                top: `${charDef.hatAnchor.topPct + (hatDef.yOffsetPct ?? 0)}%`,
                left: `${charDef.hatAnchor.leftPct}%`,
                width: `${charDef.hatAnchor.widthPct * (hatDef.scaleFactor ?? 1)}%`,
                transform: `translate(-50%, ${hatDef.brimAnchorYPct ?? -76}%) rotate(${
                  charDef.hatAnchor.rotateDeg ?? 0
                }deg)`,
              }}
            />
          )}

          {/* Layered Floating / Accent Accessory Overlay */}
          {renderAccessoryLayer()}
        </div>
      </div>
    </div>
  );
};
