import {
  AvatarAccessoryId,
  AvatarCharacterId,
  AvatarColorId,
  AvatarGlassesId,
  AvatarHatId,
  AvatarMotionStyle,
  AvatarStudioConfig,
} from '../types';

export interface AnchorBox {
  /** Horizontal center inside the rendered character image bounds (0..100%) */
  leftPct: number;
  /** Vertical anchor inside the rendered character image bounds (0..100%) */
  topPct: number;
  /** Width as percentage of the rendered character image width */
  widthPct: number;
  /** Optional tilt angle in degrees */
  rotateDeg?: number;
}

export interface CharacterAnimationProfile {
  /** Unique idle body movement signature */
  motionStyle: AvatarMotionStyle;
  /** CSS animation class name defined in index.css */
  idleMotionClass: string;
  /** Human-readable motion style label for Avatar Studio */
  styleLabel: string;
  /** Blink rhythm duration in seconds */
  blinkDurationSec: number;
  /** Eye-gaze drift rhythm in seconds */
  gazeDurationSec: number;
  /** Horizontal offset (+/- % of char width) from eyeAnchor.leftPct to each eye center */
  eyeSpreadPct: number;
  /** Relative diameter of each eye patch (% of char width) */
  eyeSizePct: number;
  /** Base face tone for natural eyelids (automatically inherits AvatarColorId hue filter) */
  eyelidToneHex: string;
  /** True for characters with glowing LED eyes behind dark visor glass */
  isVisorDisplay?: boolean;
  /** Mouth anchor inside the character image box for facial speaking/smile animations */
  mouthAnchor: {
    leftPct: number;
    topPct: number;
    widthPct: number;
    isLedMouth?: boolean;
  };
  /** Character-specific conversational lines */
  greetingLine: string;
  listeningLine: string;
  thinkingLine: string;
  speakingTone: string;
}

export interface CharacterDefinition {
  id: AvatarCharacterId;
  name: string;
  tagline: string;
  image: string;
  /** Exact natural pixel dimensions used to compute true contain-scaled bounds */
  naturalWidth: number;
  naturalHeight: number;
  hasBuiltInGlasses?: boolean;
  /** Eyewear options incompatible with this character's fixed artwork */
  unsupportedGlasses?: AvatarGlassesId[];
  /** Normalized visual stage scale inside the padded stage (default 1) */
  stageScale?: number;
  hatAnchor: AnchorBox;
  eyeAnchor: AnchorBox;
  bowAnchor: AnchorBox;
  haloAnchor: AnchorBox;
  headphoneAnchor: AnchorBox;
  /** Physically pinned chest/lapel accent anchor (never floating in empty air) */
  floatingDecorAnchor: AnchorBox;
  animation: CharacterAnimationProfile;
}

export interface HatDefinition {
  id: AvatarHatId;
  label: string;
  image?: string;
  /** Vertical translateY % relative to hat image height so brim/base seats flush on hatAnchor */
  brimAnchorYPct?: number;
  /** Per-hat vertical adjustment in % of character height (negative moves higher) */
  yOffsetPct?: number;
  /** Per-hat width multiplier relative to character hatAnchor */
  scaleFactor?: number;
}

export interface GlassesDefinition {
  id: AvatarGlassesId;
  label: string;
  image?: string;
  scaleFactor?: number;
  yOffsetPct?: number;
}

export interface AccessoryDefinition {
  id: AvatarAccessoryId;
  label: string;
  image?: string;
}

export interface ColorDefinition {
  id: AvatarColorId;
  label: string;
  swatchHex: string;
  secondaryHex: string;
  glowDark: string;
  glowLight: string;
  /** CSS filter applied cleanly to companion base & pastel accents */
  cssFilter: string;
}

export const DEFAULT_AVATAR_STUDIO_CONFIG: AvatarStudioConfig = {
  character: 'nix',
  hat: 'none',
  glasses: 'none',
  accessory: 'none',
  color: 'lavender',
};

export const AVATAR_CHARACTERS: CharacterDefinition[] = [
  {
    id: 'nix',
    name: 'NIX',
    tagline: 'Signature smart-optics hoodie companion',
    image: '/assets/avatar-studio/characters/nix.png',
    naturalWidth: 996,
    naturalHeight: 1140,
    hasBuiltInGlasses: true,
    unsupportedGlasses: ['round', 'futuristic', 'purple_tinted'],
    stageScale: 1.0,
    hatAnchor: { topPct: 16, leftPct: 50, widthPct: 54, rotateDeg: 0 },
    eyeAnchor: { topPct: 40, leftPct: 50.3, widthPct: 64, rotateDeg: 0 },
    bowAnchor: { topPct: 58, leftPct: 50, widthPct: 20, rotateDeg: 0 },
    haloAnchor: { topPct: 2, leftPct: 50, widthPct: 56, rotateDeg: 0 },
    headphoneAnchor: { topPct: 28, leftPct: 50, widthPct: 78, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 67, leftPct: 64, widthPct: 15, rotateDeg: -8 },
    animation: {
      motionStyle: 'sleek_bob',
      idleMotionClass: 'animate-idle-sleek-bob',
      styleLabel: 'Calm Cyber Hover',
      blinkDurationSec: 4.8,
      gazeDurationSec: 5.2,
      eyeSpreadPct: 14.8,
      eyeSizePct: 11,
      eyelidToneHex: '#24143c',
      isVisorDisplay: true,
      mouthAnchor: { leftPct: 50, topPct: 50.5, widthPct: 9.5 },
      greetingLine: 'Online and locked in. Ready to roll.',
      listeningLine: 'Acoustics tuned. I hear you clearly.',
      thinkingLine: 'Scanning optics & context...',
      speakingTone: 'Crisp companion cadence',
    },
  },
  {
    id: 'ceaser',
    name: 'CEASER',
    tagline: 'Original orbital HUD companion',
    image: '/assets/mascot/ceaser_official.png',
    naturalWidth: 2426,
    naturalHeight: 1742,
    hasBuiltInGlasses: true,
    unsupportedGlasses: ['round', 'futuristic', 'purple_tinted'],
    stageScale: 1.02,
    hatAnchor: { topPct: 19, leftPct: 50, widthPct: 42, rotateDeg: 0 },
    eyeAnchor: { topPct: 49.3, leftPct: 50.8, widthPct: 54, rotateDeg: 4 },
    bowAnchor: { topPct: 65, leftPct: 55, widthPct: 17, rotateDeg: 4 },
    haloAnchor: { topPct: 2, leftPct: 50, widthPct: 54, rotateDeg: 0 },
    headphoneAnchor: { topPct: 36, leftPct: 50.5, widthPct: 86, rotateDeg: 3 },
    floatingDecorAnchor: { topPct: 66, leftPct: 66, widthPct: 13, rotateDeg: -6 },
    animation: {
      motionStyle: 'orbit_sway',
      idleMotionClass: 'animate-idle-orbit-sway',
      styleLabel: 'Smooth Orbital Float',
      blinkDurationSec: 5.1,
      gazeDurationSec: 6.0,
      eyeSpreadPct: 9.7,
      eyeSizePct: 9.5,
      eyelidToneHex: '#1b0f30',
      isVisorDisplay: true,
      mouthAnchor: { leftPct: 55.5, topPct: 57, widthPct: 5.5 },
      greetingLine: 'Optics calibrated. Ready when you are.',
      listeningLine: 'Audio array active and listening.',
      thinkingLine: 'Connecting the dots...',
      speakingTone: 'Confident orbital cadence',
    },
  },
  {
    id: 'mushi',
    name: 'MUSHI',
    tagline: 'Matte ceramic woodland figurine',
    image: '/assets/avatar-studio/characters/mushi.png',
    naturalWidth: 1024,
    naturalHeight: 1024,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.06,
    hatAnchor: { topPct: 14, leftPct: 50, widthPct: 46, rotateDeg: 0 },
    eyeAnchor: { topPct: 52.3, leftPct: 50.7, widthPct: 38, rotateDeg: 0 },
    bowAnchor: { topPct: 65, leftPct: 50, widthPct: 18, rotateDeg: 0 },
    haloAnchor: { topPct: 4, leftPct: 50, widthPct: 52, rotateDeg: 0 },
    headphoneAnchor: { topPct: 33, leftPct: 50, widthPct: 92, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 69, leftPct: 61, widthPct: 14, rotateDeg: -8 },
    animation: {
      motionStyle: 'woodland_wiggle',
      idleMotionClass: 'animate-idle-woodland-wiggle',
      styleLabel: 'Calm Studio Float',
      blinkDurationSec: 4.5,
      gazeDurationSec: 5.1,
      eyeSpreadPct: 9.5,
      eyeSizePct: 7.5,
      eyelidToneHex: '#d9c6ef',
      mouthAnchor: { leftPct: 50.2, topPct: 57.5, widthPct: 6.8 },
      greetingLine: 'Calmly tuned and ready beside you.',
      listeningLine: 'Listening carefully to every detail.',
      thinkingLine: 'Gathering thoughtful context...',
      speakingTone: 'Warm matte expression',
    },
  },
  {
    id: 'nova',
    name: 'NOVA',
    tagline: 'Orbital pearl-ceramic astro companion',
    image: '/assets/avatar-studio/characters/nova.png',
    naturalWidth: 780,
    naturalHeight: 1152,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 7, leftPct: 50, widthPct: 56, rotateDeg: 0 },
    eyeAnchor: { topPct: 34.2, leftPct: 50.0, widthPct: 64, rotateDeg: 0 },
    bowAnchor: { topPct: 59, leftPct: 50, widthPct: 21, rotateDeg: 0 },
    haloAnchor: { topPct: -3, leftPct: 50, widthPct: 58, rotateDeg: 0 },
    headphoneAnchor: { topPct: 22, leftPct: 50, widthPct: 96, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 68, leftPct: 62, widthPct: 15, rotateDeg: -8 },
    animation: {
      motionStyle: 'cosmic_drift',
      idleMotionClass: 'animate-idle-cosmic-drift',
      styleLabel: 'Zero-G Orbital Drift',
      blinkDurationSec: 5.5,
      gazeDurationSec: 6.4,
      eyeSpreadPct: 18.4,
      eyeSizePct: 12.5,
      eyelidToneHex: '#edeae6',
      mouthAnchor: { leftPct: 50.0, topPct: 42.0, widthPct: 7.5 },
      greetingLine: 'Telemetry nominal. Ready to explore.',
      listeningLine: 'Receiving loud and clear.',
      thinkingLine: 'Charting spatial signals...',
      speakingTone: 'Poised telemetry cadence',
    },
  },
  {
    id: 'pixel',
    name: 'PIXEL',
    tagline: 'Modular optical desk companion',
    image: '/assets/avatar-studio/characters/pixel.png',
    naturalWidth: 704,
    naturalHeight: 1076,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 10, leftPct: 50, widthPct: 68, rotateDeg: 0 },
    eyeAnchor: { topPct: 28.7, leftPct: 49.9, widthPct: 66, rotateDeg: 0 },
    bowAnchor: { topPct: 58, leftPct: 50, widthPct: 21, rotateDeg: 0 },
    haloAnchor: { topPct: -3, leftPct: 50, widthPct: 58, rotateDeg: 0 },
    headphoneAnchor: { topPct: 19, leftPct: 50, widthPct: 98, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 67, leftPct: 63, widthPct: 15, rotateDeg: -8 },
    animation: {
      motionStyle: 'servo_step',
      idleMotionClass: 'animate-idle-servo-step',
      styleLabel: 'Precision Hover',
      blinkDurationSec: 3.9,
      gazeDurationSec: 4.5,
      eyeSpreadPct: 18.9,
      eyeSizePct: 13.5,
      eyelidToneHex: '#aba1c4',
      mouthAnchor: { leftPct: 49.9, topPct: 37.2, widthPct: 7.5, isLedMouth: true },
      greetingLine: 'Optical array synchronized and ready.',
      listeningLine: 'Acoustic sensors locked onto your voice.',
      thinkingLine: 'Processing visual context...',
      speakingTone: 'Crisp modular voice pulse',
    },
  },
  {
    id: 'bubble',
    name: 'BUBBLE',
    tagline: 'Frosted acoustic pod figurine',
    image: '/assets/avatar-studio/characters/bubble.png',
    naturalWidth: 688,
    naturalHeight: 1172,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 14, leftPct: 50, widthPct: 58, rotateDeg: 0 },
    eyeAnchor: { topPct: 36.0, leftPct: 50.3, widthPct: 64, rotateDeg: 0 },
    bowAnchor: { topPct: 59, leftPct: 50, widthPct: 20, rotateDeg: 0 },
    haloAnchor: { topPct: -1, leftPct: 50, widthPct: 56, rotateDeg: 0 },
    headphoneAnchor: { topPct: 24, leftPct: 50, widthPct: 96, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 67, leftPct: 62, widthPct: 15, rotateDeg: -8 },
    animation: {
      motionStyle: 'plush_bounce',
      idleMotionClass: 'animate-idle-plush-bounce',
      styleLabel: 'Soft Acoustic Float',
      blinkDurationSec: 4.3,
      gazeDurationSec: 4.9,
      eyeSpreadPct: 18.7,
      eyeSizePct: 11.5,
      eyelidToneHex: '#f1eff5',
      mouthAnchor: { leftPct: 50.2, topPct: 43.4, widthPct: 7.5 },
      greetingLine: 'Here beside you with a calm acoustic field.',
      listeningLine: 'Listening closely—speak anytime.',
      thinkingLine: 'Tuning the clearest insight...',
      speakingTone: 'Gentle frosted clarity',
    },
  },
  {
    id: 'cloud',
    name: 'CLOUD',
    tagline: 'Nimbus porcelain studio companion',
    image: '/assets/avatar-studio/characters/cloud.png',
    naturalWidth: 970,
    naturalHeight: 1258,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 10.5, leftPct: 50, widthPct: 54, rotateDeg: 0 },
    eyeAnchor: { topPct: 37.0, leftPct: 50.0, widthPct: 46, rotateDeg: 0 },
    bowAnchor: { topPct: 60, leftPct: 50, widthPct: 19, rotateDeg: 0 },
    haloAnchor: { topPct: -3, leftPct: 50, widthPct: 54, rotateDeg: 0 },
    headphoneAnchor: { topPct: 23, leftPct: 50, widthPct: 96, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 68, leftPct: 61, widthPct: 14, rotateDeg: -8 },
    animation: {
      motionStyle: 'dreamy_billow',
      idleMotionClass: 'animate-idle-dreamy-billow',
      styleLabel: 'Serene Nimbus Float',
      blinkDurationSec: 6.1,
      gazeDurationSec: 7.0,
      eyeSpreadPct: 12.2,
      eyeSizePct: 9,
      eyelidToneHex: '#dcd3ea',
      mouthAnchor: { leftPct: 50.0, topPct: 43.5, widthPct: 6.5 },
      greetingLine: 'Floating quietly alongside your view.',
      listeningLine: 'Listening steadily—no rush.',
      thinkingLine: 'Filtering ambient ideas...',
      speakingTone: 'Airy calm studio rhythm',
    },
  },
  {
    id: 'acoro',
    name: 'ACORO',
    tagline: 'Nordic fluted-cap ceramic figurine',
    image: '/assets/avatar-studio/characters/acoro.png',
    naturalWidth: 862,
    naturalHeight: 1264,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 11, leftPct: 50, widthPct: 52, rotateDeg: 0 },
    eyeAnchor: { topPct: 44.8, leftPct: 49.7, widthPct: 62, rotateDeg: 0 },
    bowAnchor: { topPct: 62, leftPct: 50, widthPct: 20, rotateDeg: 0 },
    haloAnchor: { topPct: -2, leftPct: 50, widthPct: 56, rotateDeg: 0 },
    headphoneAnchor: { topPct: 22, leftPct: 50, widthPct: 105, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 68, leftPct: 62, widthPct: 15, rotateDeg: -8 },
    animation: {
      motionStyle: 'jaunty_nod',
      idleMotionClass: 'animate-idle-jaunty-nod',
      styleLabel: 'Grounded Ceramic Float',
      blinkDurationSec: 4.4,
      gazeDurationSec: 5.0,
      eyeSpreadPct: 18.3,
      eyeSizePct: 12,
      eyelidToneHex: '#ded5e9',
      mouthAnchor: { leftPct: 49.8, topPct: 51.5, widthPct: 7.5 },
      greetingLine: 'Composed and ready for your day.',
      listeningLine: 'Listening with full attention.',
      thinkingLine: 'Refining a concise answer...',
      speakingTone: 'Measured Scandinavian warmth',
    },
  },
  {
    id: 'petali',
    name: 'PETALI',
    tagline: 'Sculpted porcelain flora companion',
    image: '/assets/avatar-studio/characters/petali.png',
    naturalWidth: 772,
    naturalHeight: 1210,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 10, leftPct: 50, widthPct: 58, rotateDeg: 0 },
    eyeAnchor: { topPct: 35.7, leftPct: 50.3, widthPct: 48, rotateDeg: 0 },
    bowAnchor: { topPct: 62, leftPct: 50, widthPct: 19, rotateDeg: 0 },
    haloAnchor: { topPct: -3, leftPct: 50, widthPct: 54, rotateDeg: 0 },
    headphoneAnchor: { topPct: 24, leftPct: 50, widthPct: 96, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 69, leftPct: 61, widthPct: 14, rotateDeg: -8 },
    animation: {
      motionStyle: 'petal_sway',
      idleMotionClass: 'animate-idle-petal-sway',
      styleLabel: 'Graceful Levitation',
      blinkDurationSec: 5.3,
      gazeDurationSec: 5.8,
      eyeSpreadPct: 12.8,
      eyeSizePct: 9.5,
      eyelidToneHex: '#efedf0',
      mouthAnchor: { leftPct: 50.3, topPct: 43.2, widthPct: 7 },
      greetingLine: 'Clear optics and calm studio poise.',
      listeningLine: 'Listening gently right here.',
      thinkingLine: 'Composing your answer...',
      speakingTone: 'Graceful porcelain clarity',
    },
  },
  {
    id: 'dropi',
    name: 'DROPI',
    tagline: 'Frosted glacier teardrop figurine',
    image: '/assets/avatar-studio/characters/dropi.png',
    naturalWidth: 790,
    naturalHeight: 1142,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 15, leftPct: 50, widthPct: 44, rotateDeg: 0 },
    eyeAnchor: { topPct: 44.8, leftPct: 50.1, widthPct: 50, rotateDeg: 0 },
    bowAnchor: { topPct: 64, leftPct: 50, widthPct: 19, rotateDeg: 0 },
    haloAnchor: { topPct: -7, leftPct: 50, widthPct: 54, rotateDeg: 0 },
    headphoneAnchor: { topPct: 31, leftPct: 50, widthPct: 78, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 73, leftPct: 61, widthPct: 14, rotateDeg: -8 },
    animation: {
      motionStyle: 'liquid_jiggle',
      idleMotionClass: 'animate-idle-liquid-jiggle',
      styleLabel: 'Prism Horizon Float',
      blinkDurationSec: 4.1,
      gazeDurationSec: 4.7,
      eyeSpreadPct: 14.5,
      eyeSizePct: 9,
      eyelidToneHex: '#efefec',
      mouthAnchor: { leftPct: 50.1, topPct: 51.8, widthPct: 7 },
      greetingLine: 'Crystal clear and ready to assist.',
      listeningLine: 'Listening smoothly—go ahead.',
      thinkingLine: 'Distilling clear insight...',
      speakingTone: 'Crisp frosted tone',
    },
  },
  {
    id: 'berri',
    name: 'BERRI',
    tagline: 'Velvet plum & sage botanical companion',
    image: '/assets/avatar-studio/characters/berri.png',
    naturalWidth: 608,
    naturalHeight: 1192,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.02,
    hatAnchor: { topPct: 21, leftPct: 50, widthPct: 58, rotateDeg: 0 },
    eyeAnchor: { topPct: 46.8, leftPct: 49.8, widthPct: 62, rotateDeg: 0 },
    bowAnchor: { topPct: 66, leftPct: 50, widthPct: 20, rotateDeg: 0 },
    haloAnchor: { topPct: 1, leftPct: 50, widthPct: 54, rotateDeg: 0 },
    headphoneAnchor: { topPct: 37, leftPct: 50, widthPct: 86, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 74, leftPct: 61, widthPct: 14, rotateDeg: -8 },
    animation: {
      motionStyle: 'berry_hop',
      idleMotionClass: 'animate-idle-berry-hop',
      styleLabel: 'Balanced Studio Hover',
      blinkDurationSec: 4.2,
      gazeDurationSec: 4.8,
      eyeSpreadPct: 19.2,
      eyeSizePct: 10.5,
      eyelidToneHex: '#dfd4ee',
      mouthAnchor: { leftPct: 49.8, topPct: 53.8, widthPct: 7.5 },
      greetingLine: 'Tuned in and ready to explore.',
      listeningLine: 'Locked in. What are we looking at?',
      thinkingLine: 'Synthesizing what matters...',
      speakingTone: 'Warm balanced clarity',
    },
  },
  {
    id: 'puffi',
    name: 'PUFFI',
    tagline: 'Soft-flock cashmere nimbus figurine',
    image: '/assets/avatar-studio/characters/puffi.png',
    naturalWidth: 1204,
    naturalHeight: 1656,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 9.5, leftPct: 50, widthPct: 64, rotateDeg: 0 },
    eyeAnchor: { topPct: 37.3, leftPct: 50.6, widthPct: 50, rotateDeg: 0 },
    bowAnchor: { topPct: 57, leftPct: 50, widthPct: 19, rotateDeg: 0 },
    haloAnchor: { topPct: -3, leftPct: 50, widthPct: 56, rotateDeg: 0 },
    headphoneAnchor: { topPct: 22, leftPct: 50, widthPct: 98, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 66, leftPct: 40, widthPct: 14, rotateDeg: 8 },
    animation: {
      motionStyle: 'fluffy_float',
      idleMotionClass: 'animate-idle-fluffy-float',
      styleLabel: 'Velvet Hover',
      blinkDurationSec: 5.7,
      gazeDurationSec: 6.2,
      eyeSpreadPct: 13.7,
      eyeSizePct: 9.5,
      eyelidToneHex: '#f1eee9',
      mouthAnchor: { leftPct: 50.6, topPct: 43.8, widthPct: 7 },
      greetingLine: 'Quietly standing by whenever you need.',
      listeningLine: 'Listening softly right here.',
      thinkingLine: 'Shaping a thoughtful answer...',
      speakingTone: 'Soft composed calm',
    },
  },
];

export const AVATAR_HATS: HatDefinition[] = [
  { id: 'none', label: 'No Hat' },
  {
    id: 'beret',
    label: 'Wool Studio Beret',
    image: '/assets/avatar-studio/hats/beret.png',
    brimAnchorYPct: -84,
    yOffsetPct: 0,
    scaleFactor: 1.08,
  },
  {
    id: 'beanie',
    label: 'Ribbed Knit Beanie',
    image: '/assets/avatar-studio/hats/beanie.png',
    brimAnchorYPct: -84,
    yOffsetPct: 1,
    scaleFactor: 1.02,
  },
  {
    id: 'bucket',
    label: 'Nylon Bucket Hat',
    image: '/assets/avatar-studio/hats/bucket.png',
    brimAnchorYPct: -82,
    yOffsetPct: 1,
    scaleFactor: 1.08,
  },
  {
    id: 'party',
    label: 'Acoustic Halo Visor',
    image: '/assets/avatar-studio/hats/party.png',
    brimAnchorYPct: -62,
    yOffsetPct: 3,
    scaleFactor: 1.06,
  },
  {
    id: 'baseball',
    label: 'Architectural Cap',
    image: '/assets/avatar-studio/hats/baseball.png',
    brimAnchorYPct: -80,
    yOffsetPct: 1,
    scaleFactor: 1.05,
  },
  {
    id: 'flower_crown',
    label: 'Botanical Crown',
    image: '/assets/avatar-studio/hats/flower_crown.png',
    brimAnchorYPct: -56,
    yOffsetPct: 8,
    scaleFactor: 1.02,
  },
  {
    id: 'cowboy',
    label: 'Studio Wide-Brim',
    image: '/assets/avatar-studio/hats/cowboy.png',
    brimAnchorYPct: -76,
    yOffsetPct: 0,
    scaleFactor: 1.14,
  },
  {
    id: 'wizard',
    label: 'Sculpted Spire Hat',
    image: '/assets/avatar-studio/hats/wizard.png',
    brimAnchorYPct: -86,
    yOffsetPct: 0,
    scaleFactor: 0.96,
  },
];

export const AVATAR_GLASSES: GlassesDefinition[] = [
  { id: 'none', label: 'No Glasses' },
  {
    id: 'smart_black',
    label: 'CEASER Vision HUD',
    image: '/assets/avatar-studio/glasses/smart_black.png',
    scaleFactor: 1.02,
    yOffsetPct: 0,
  },
  {
    id: 'round',
    label: 'Minimalist Round',
    image: '/assets/avatar-studio/glasses/round.png',
    scaleFactor: 1.0,
    yOffsetPct: 0,
  },
  {
    id: 'futuristic',
    label: 'Frosted Shield',
    image: '/assets/avatar-studio/glasses/futuristic.png',
    scaleFactor: 1.02,
    yOffsetPct: 0,
  },
  {
    id: 'purple_tinted',
    label: 'Violet Acetate',
    image: '/assets/avatar-studio/glasses/purple_tinted.png',
    scaleFactor: 1.0,
    yOffsetPct: 0,
  },
];

export const AVATAR_ACCESSORIES: AccessoryDefinition[] = [
  { id: 'none', label: 'None' },
  {
    id: 'headphones',
    label: 'Studio Headphones',
    image: '/assets/avatar-studio/accessories/headphones.png',
  },
  {
    id: 'bow',
    label: 'Satin Collar Bow',
    image: '/assets/avatar-studio/accessories/bow.png',
  },
  {
    id: 'flowers',
    label: 'Botanical Lapel Pin',
    image: '/assets/avatar-studio/accessories/flowers.png',
  },
  {
    id: 'halo',
    label: 'Orbital Halo Band',
    image: '/assets/avatar-studio/accessories/halo.png',
  },
];

export const AVATAR_COLORS: ColorDefinition[] = [
  {
    id: 'lavender',
    label: 'Lavender',
    swatchHex: '#c084fc',
    secondaryHex: '#e9d5ff',
    glowDark: 'rgba(192, 132, 252, 0.34)',
    glowLight: 'rgba(168, 85, 247, 0.25)',
    cssFilter: 'none',
  },
  {
    id: 'violet',
    label: 'Violet',
    swatchHex: '#7c3aed',
    secondaryHex: '#a78bfa',
    glowDark: 'rgba(124, 58, 237, 0.42)',
    glowLight: 'rgba(124, 58, 237, 0.28)',
    cssFilter: 'hue-rotate(-14deg) saturate(1.18) brightness(0.97)',
  },
  {
    id: 'pink',
    label: 'Rose Quartz',
    swatchHex: '#f472b6',
    secondaryHex: '#fbcfe8',
    glowDark: 'rgba(244, 114, 182, 0.36)',
    glowLight: 'rgba(236, 72, 153, 0.24)',
    cssFilter: 'hue-rotate(38deg) saturate(1.08)',
  },
  {
    id: 'baby_blue',
    label: 'Glacier Blue',
    swatchHex: '#7dd3fc',
    secondaryHex: '#bae6fd',
    glowDark: 'rgba(125, 211, 252, 0.34)',
    glowLight: 'rgba(56, 189, 248, 0.24)',
    cssFilter: 'hue-rotate(-52deg) saturate(1.02) brightness(1.03)',
  },
  {
    id: 'mint',
    label: 'Sage Mint',
    swatchHex: '#6ee7b7',
    secondaryHex: '#a7f3d0',
    glowDark: 'rgba(110, 231, 183, 0.32)',
    glowLight: 'rgba(52, 211, 153, 0.24)',
    cssFilter: 'hue-rotate(-108deg) saturate(0.92) brightness(1.04)',
  },
  {
    id: 'soft_peach',
    label: 'Warm Sand',
    swatchHex: '#fdba74',
    secondaryHex: '#fed7aa',
    glowDark: 'rgba(253, 186, 116, 0.34)',
    glowLight: 'rgba(251, 146, 60, 0.24)',
    cssFilter: 'hue-rotate(84deg) saturate(0.95) brightness(1.05)',
  },
];

export function isGlassesCompatibleWithCharacter(
  characterId: AvatarCharacterId,
  glassesId: AvatarGlassesId
): boolean {
  const char = getCharacterDef(characterId);
  if (!char.unsupportedGlasses || char.unsupportedGlasses.length === 0) {
    return true;
  }
  return !char.unsupportedGlasses.includes(glassesId);
}

export function normalizeAvatarStudioConfig(
  raw?: Partial<AvatarStudioConfig> | null
): AvatarStudioConfig {
  const rawAccessory = (raw as { accessory?: string } | undefined)?.accessory;
  const mappedAccessory = rawAccessory === 'stars' ? 'headphones' : rawAccessory;
  const validAccessory = AVATAR_ACCESSORIES.some((a) => a.id === mappedAccessory)
    ? (mappedAccessory as AvatarAccessoryId)
    : DEFAULT_AVATAR_STUDIO_CONFIG.accessory;

  return {
    character: AVATAR_CHARACTERS.some((c) => c.id === raw?.character)
      ? (raw!.character as AvatarCharacterId)
      : DEFAULT_AVATAR_STUDIO_CONFIG.character,
    hat: 'none',
    glasses: 'none',
    accessory: 'none',
    color: AVATAR_COLORS.some((c) => c.id === raw?.color)
      ? (raw!.color as AvatarColorId)
      : DEFAULT_AVATAR_STUDIO_CONFIG.color,
  };
}

export function getCharacterDef(id?: AvatarCharacterId): CharacterDefinition {
  return AVATAR_CHARACTERS.find((c) => c.id === id) || AVATAR_CHARACTERS[0];
}

export function getHatDef(id?: AvatarHatId): HatDefinition {
  return AVATAR_HATS.find((h) => h.id === id) || AVATAR_HATS[0];
}

export function getGlassesDef(id?: AvatarGlassesId): GlassesDefinition {
  return AVATAR_GLASSES.find((g) => g.id === id) || AVATAR_GLASSES[0];
}

export function getAccessoryDef(id?: AvatarAccessoryId): AccessoryDefinition {
  return AVATAR_ACCESSORIES.find((a) => a.id === id) || AVATAR_ACCESSORIES[0];
}

export function getColorDef(id?: AvatarColorId): ColorDefinition {
  return AVATAR_COLORS.find((c) => c.id === id) || AVATAR_COLORS[0];
}

export function randomizeAvatarStudioConfig(): AvatarStudioConfig {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const char = pick(AVATAR_CHARACTERS);
  const hats = AVATAR_HATS.filter((h) => h.id !== 'none').map((h) => h.id);
  const compatibleGlasses = AVATAR_GLASSES.filter((g) =>
    isGlassesCompatibleWithCharacter(char.id, g.id)
  ).map((g) => g.id);
  const accessories = AVATAR_ACCESSORIES.filter((a) => a.id !== 'none').map((a) => a.id);
  const colors = AVATAR_COLORS.map((c) => c.id);

  return {
    character: char.id,
    hat: pick(hats),
    glasses: compatibleGlasses.length > 0 ? pick(compatibleGlasses) : 'smart_black',
    accessory: pick(accessories),
    color: pick(colors),
  };
}
