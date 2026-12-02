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
  /** Blink rhythm duration in seconds (gives each character its own natural cadence) */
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
  glasses: 'smart_black',
  accessory: 'none',
  color: 'lavender',
};

export const AVATAR_CHARACTERS: CharacterDefinition[] = [
  {
    id: 'nix',
    name: 'NIX',
    tagline: 'Signature black-hoodie smart companion',
    image: '/assets/avatar-studio/characters/nix.png',
    naturalWidth: 498,
    naturalHeight: 569,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 18, leftPct: 50, widthPct: 52, rotateDeg: 0 },
    eyeAnchor: { topPct: 41, leftPct: 50, widthPct: 64, rotateDeg: 0 },
    bowAnchor: { topPct: 56, leftPct: 50, widthPct: 24, rotateDeg: 0 },
    haloAnchor: { topPct: -5, leftPct: 50, widthPct: 58, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 18, leftPct: 86, widthPct: 23 },
    animation: {
      motionStyle: 'sleek_bob',
      idleMotionClass: 'animate-idle-sleek-bob',
      styleLabel: 'Calm Cyber Hover',
      blinkDurationSec: 4.8,
      gazeDurationSec: 5.2,
      eyeSpreadPct: 12,
      eyeSizePct: 11,
      eyelidToneHex: '#24143c',
      isVisorDisplay: true,
      mouthAnchor: { leftPct: 50, topPct: 50.5, widthPct: 10 },
      greetingLine: 'Online and locked in. Ready to roll!',
      listeningLine: 'Acoustics tuned. I hear you clearly.',
      thinkingLine: 'Scanning optics & context...',
      speakingTone: 'Crisp cyber-companion cadence',
    },
  },
  {
    id: 'ceaser',
    name: 'CEASER',
    tagline: 'Original smart-glasses companion',
    image: '/assets/mascot/ceaser_official.png',
    naturalWidth: 1213,
    naturalHeight: 871,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 20, leftPct: 50, widthPct: 36, rotateDeg: 0 },
    eyeAnchor: { topPct: 49, leftPct: 51, widthPct: 54, rotateDeg: 4 },
    bowAnchor: { topPct: 32, leftPct: 75, widthPct: 18, rotateDeg: 20 },
    haloAnchor: { topPct: -5, leftPct: 50, widthPct: 56, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 18, leftPct: 86, widthPct: 23 },
    animation: {
      motionStyle: 'orbit_sway',
      idleMotionClass: 'animate-idle-orbit-sway',
      styleLabel: 'Smooth Orbital Float',
      blinkDurationSec: 5.1,
      gazeDurationSec: 6.0,
      eyeSpreadPct: 11.5,
      eyeSizePct: 10,
      eyelidToneHex: '#1b0f30',
      isVisorDisplay: true,
      mouthAnchor: { leftPct: 55.5, topPct: 57, widthPct: 5.5 },
      greetingLine: 'Hey! Looking sharp today.',
      listeningLine: 'All ears and visor HUD active.',
      thinkingLine: 'Connecting the dots...',
      speakingTone: 'Confident orbital cadence',
    },
  },
  {
    id: 'bubble',
    name: 'BUBBLE',
    tagline: 'Soft & fluffy plush companion',
    image: '/assets/avatar-studio/characters/bubble.png',
    naturalWidth: 512,
    naturalHeight: 430,
    stageScale: 0.98,
    hatAnchor: { topPct: 15, leftPct: 50, widthPct: 40, rotateDeg: 0 },
    eyeAnchor: { topPct: 42, leftPct: 50, widthPct: 46, rotateDeg: 0 },
    bowAnchor: { topPct: 24, leftPct: 26, widthPct: 18, rotateDeg: -20 },
    haloAnchor: { topPct: -6, leftPct: 50, widthPct: 52, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 16, leftPct: 86, widthPct: 24 },
    animation: {
      motionStyle: 'plush_bounce',
      idleMotionClass: 'animate-idle-plush-bounce',
      styleLabel: 'Soft Cushion Float',
      blinkDurationSec: 4.3,
      gazeDurationSec: 4.9,
      eyeSpreadPct: 12,
      eyeSizePct: 11,
      eyelidToneHex: '#ceb4f2',
      mouthAnchor: { leftPct: 50, topPct: 48.5, widthPct: 8 },
      greetingLine: 'Floating in to say hi! ✦',
      listeningLine: 'Listening softly—tell me everything!',
      thinkingLine: 'Bubbling up an answer...',
      speakingTone: 'Gentle plush warmth',
    },
  },
  {
    id: 'nova',
    name: 'NOVA',
    tagline: 'Star-inspired cosmic buddy',
    image: '/assets/avatar-studio/characters/nova.png',
    naturalWidth: 512,
    naturalHeight: 503,
    stageScale: 0.96,
    hatAnchor: { topPct: 16, leftPct: 50, widthPct: 36, rotateDeg: 0 },
    eyeAnchor: { topPct: 46, leftPct: 50, widthPct: 50, rotateDeg: 0 },
    bowAnchor: { topPct: 24, leftPct: 30, widthPct: 18, rotateDeg: -22 },
    haloAnchor: { topPct: -6, leftPct: 50, widthPct: 50, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 20, leftPct: 85, widthPct: 22 },
    animation: {
      motionStyle: 'cosmic_drift',
      idleMotionClass: 'animate-idle-cosmic-drift',
      styleLabel: 'Zero-G Star Float',
      blinkDurationSec: 5.5,
      gazeDurationSec: 6.4,
      eyeSpreadPct: 14,
      eyeSizePct: 14,
      eyelidToneHex: '#c8a6f8',
      mouthAnchor: { leftPct: 50, topPct: 55, widthPct: 7.5 },
      greetingLine: 'Starlight calibrated! Ready to explore.',
      listeningLine: 'Receiving loud and luminous.',
      thinkingLine: 'Charting starlight signals...',
      speakingTone: 'Radiant cosmic shimmer',
    },
  },
  {
    id: 'pixel',
    name: 'PIXEL',
    tagline: 'Cute mini AI robot',
    image: '/assets/avatar-studio/characters/pixel.png',
    naturalWidth: 446,
    naturalHeight: 512,
    stageScale: 0.96,
    hatAnchor: { topPct: 11, leftPct: 50, widthPct: 45, rotateDeg: 0 },
    eyeAnchor: { topPct: 31, leftPct: 50, widthPct: 50, rotateDeg: 0 },
    bowAnchor: { topPct: 17, leftPct: 76, widthPct: 18, rotateDeg: 20 },
    haloAnchor: { topPct: -7, leftPct: 50, widthPct: 54, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 14, leftPct: 86, widthPct: 23 },
    animation: {
      motionStyle: 'servo_step',
      idleMotionClass: 'animate-idle-servo-step',
      styleLabel: 'Steady Servo Hover',
      blinkDurationSec: 3.9,
      gazeDurationSec: 4.5,
      eyeSpreadPct: 12.5,
      eyeSizePct: 10.5,
      eyelidToneHex: '#180c2e',
      isVisorDisplay: true,
      mouthAnchor: { leftPct: 50, topPct: 41.5, widthPct: 9, isLedMouth: true },
      greetingLine: 'Beep-boop! Optical array initialized.',
      listeningLine: 'Audio sensors peaked. Speak anytime!',
      thinkingLine: 'Computing fast response...',
      speakingTone: 'Playful LED micro-bot pulse',
    },
  },
  {
    id: 'cloud',
    name: 'CLOUD',
    tagline: 'Dreamy floating cloud creature',
    image: '/assets/avatar-studio/characters/cloud.png',
    naturalWidth: 512,
    naturalHeight: 400,
    stageScale: 0.98,
    hatAnchor: { topPct: 14, leftPct: 48, widthPct: 38, rotateDeg: -3 },
    eyeAnchor: { topPct: 45, leftPct: 56, widthPct: 44, rotateDeg: 0 },
    bowAnchor: { topPct: 24, leftPct: 24, widthPct: 18, rotateDeg: -20 },
    haloAnchor: { topPct: -6, leftPct: 48, widthPct: 52, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 16, leftPct: 86, widthPct: 24 },
    animation: {
      motionStyle: 'dreamy_billow',
      idleMotionClass: 'animate-idle-dreamy-billow',
      styleLabel: 'Serene Sky Float',
      blinkDurationSec: 6.1,
      gazeDurationSec: 7.0,
      eyeSpreadPct: 14.5,
      eyeSizePct: 13,
      eyelidToneHex: '#e3d8fb',
      mouthAnchor: { leftPct: 59, topPct: 56.5, widthPct: 7.5 },
      greetingLine: 'Floating gently by your side.',
      listeningLine: 'Listening softly right here.',
      thinkingLine: 'Gathering misty ideas...',
      speakingTone: 'Airy calm cloud rhythm',
    },
  },
  {
    id: 'mushi',
    name: 'MUSHI',
    tagline: 'Magical woodland mushroom companion',
    image: '/assets/avatar-studio/characters/mushi.png',
    naturalWidth: 1024,
    naturalHeight: 1024,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 15, leftPct: 50, widthPct: 48, rotateDeg: 0 },
    eyeAnchor: { topPct: 45, leftPct: 50, widthPct: 42, rotateDeg: 0 },
    bowAnchor: { topPct: 54, leftPct: 50, widthPct: 22, rotateDeg: 0 },
    haloAnchor: { topPct: 5, leftPct: 50, widthPct: 54, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 20, leftPct: 82, widthPct: 22 },
    animation: {
      motionStyle: 'woodland_wiggle',
      idleMotionClass: 'animate-idle-woodland-wiggle',
      styleLabel: 'Calm Woodland Hover',
      blinkDurationSec: 4.5,
      gazeDurationSec: 5.1,
      eyeSpreadPct: 10.5,
      eyeSizePct: 8.5,
      eyelidToneHex: '#d9c6ef',
      mouthAnchor: { leftPct: 50, topPct: 54.5, widthPct: 7.5 },
      greetingLine: 'Sprouting up to say hello!',
      listeningLine: 'Perked up and listening carefully.',
      thinkingLine: 'Foraging for a clever clue...',
      speakingTone: 'Warm woodland expression',
    },
  },
  {
    id: 'acoro',
    name: 'ACORO',
    tagline: 'Charming woodland acorn spirit',
    image: '/assets/avatar-studio/characters/acoro.png',
    naturalWidth: 1024,
    naturalHeight: 1024,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 14, leftPct: 50, widthPct: 46, rotateDeg: 0 },
    eyeAnchor: { topPct: 41, leftPct: 50, widthPct: 44, rotateDeg: 0 },
    bowAnchor: { topPct: 62, leftPct: 50, widthPct: 22, rotateDeg: 0 },
    haloAnchor: { topPct: 4, leftPct: 50, widthPct: 52, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 18, leftPct: 84, widthPct: 22 },
    animation: {
      motionStyle: 'jaunty_nod',
      idleMotionClass: 'animate-idle-jaunty-nod',
      styleLabel: 'Gentle Acorn Float',
      blinkDurationSec: 4.4,
      gazeDurationSec: 5.0,
      eyeSpreadPct: 12,
      eyeSizePct: 9,
      eyelidToneHex: '#eedbd0',
      mouthAnchor: { leftPct: 50, topPct: 47, widthPct: 8.5 },
      greetingLine: 'Ready for an adventure together!',
      listeningLine: 'Listening closely—go right ahead!',
      thinkingLine: 'Thinking on that thought...',
      speakingTone: 'Friendly expressive smile',
    },
  },
  {
    id: 'petali',
    name: 'PETALI',
    tagline: 'Soft blossoming flower spirit',
    image: '/assets/avatar-studio/characters/petali.png',
    naturalWidth: 1024,
    naturalHeight: 1024,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 0.98,
    hatAnchor: { topPct: 10, leftPct: 50, widthPct: 44, rotateDeg: 0 },
    eyeAnchor: { topPct: 40, leftPct: 50, widthPct: 44, rotateDeg: 0 },
    bowAnchor: { topPct: 65, leftPct: 50, widthPct: 22, rotateDeg: 0 },
    haloAnchor: { topPct: 2, leftPct: 50, widthPct: 52, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 18, leftPct: 84, widthPct: 22 },
    animation: {
      motionStyle: 'petal_sway',
      idleMotionClass: 'animate-idle-petal-sway',
      styleLabel: 'Blossom Levitation',
      blinkDurationSec: 5.3,
      gazeDurationSec: 5.8,
      eyeSpreadPct: 11.5,
      eyeSizePct: 9,
      eyelidToneHex: '#f5d9e6',
      mouthAnchor: { leftPct: 50, topPct: 46, widthPct: 9.5 },
      greetingLine: 'Blooming bright for you today!',
      listeningLine: 'Listening with gentle focus.',
      thinkingLine: 'Letting ideas blossom...',
      speakingTone: 'Graceful floral warmth',
    },
  },
  {
    id: 'dropi',
    name: 'DROPI',
    tagline: 'Translucent pearlescent dewdrop buddy',
    image: '/assets/avatar-studio/characters/dropi.png',
    naturalWidth: 1024,
    naturalHeight: 1024,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 12, leftPct: 50, widthPct: 44, rotateDeg: 0 },
    eyeAnchor: { topPct: 38, leftPct: 50, widthPct: 44, rotateDeg: 0 },
    bowAnchor: { topPct: 58, leftPct: 50, widthPct: 22, rotateDeg: 0 },
    haloAnchor: { topPct: 2, leftPct: 50, widthPct: 50, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 16, leftPct: 84, widthPct: 22 },
    animation: {
      motionStyle: 'liquid_jiggle',
      idleMotionClass: 'animate-idle-liquid-jiggle',
      styleLabel: 'Dewdrop Float',
      blinkDurationSec: 4.1,
      gazeDurationSec: 4.7,
      eyeSpreadPct: 12,
      eyeSizePct: 9.5,
      eyelidToneHex: '#cde4fa',
      mouthAnchor: { leftPct: 46, topPct: 46.5, widthPct: 10 },
      greetingLine: 'Sparkling fresh and crystal clear!',
      listeningLine: 'Listening smoothly—say the word.',
      thinkingLine: 'Filtering crystal-clear insight...',
      speakingTone: 'Clear pearlescent flow',
    },
  },
  {
    id: 'berri',
    name: 'BERRI',
    tagline: 'Plump and sweet berry companion',
    image: '/assets/avatar-studio/characters/berri.png',
    naturalWidth: 1024,
    naturalHeight: 1024,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 1.0,
    hatAnchor: { topPct: 12, leftPct: 50, widthPct: 42, rotateDeg: 0 },
    eyeAnchor: { topPct: 44, leftPct: 50, widthPct: 44, rotateDeg: 0 },
    bowAnchor: { topPct: 62, leftPct: 50, widthPct: 22, rotateDeg: 0 },
    haloAnchor: { topPct: 2, leftPct: 50, widthPct: 50, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 18, leftPct: 84, widthPct: 22 },
    animation: {
      motionStyle: 'berry_hop',
      idleMotionClass: 'animate-idle-berry-hop',
      styleLabel: 'Sweet Berry Hover',
      blinkDurationSec: 4.2,
      gazeDurationSec: 4.8,
      eyeSpreadPct: 12.5,
      eyeSizePct: 9.5,
      eyelidToneHex: '#c8b0e8',
      mouthAnchor: { leftPct: 50, topPct: 52.5, widthPct: 9.5 },
      greetingLine: 'Berry excited to hang out!',
      listeningLine: 'Locked in! What are we spotting?',
      thinkingLine: 'Ripening a great suggestion...',
      speakingTone: 'Cheerful upbeat expression',
    },
  },
  {
    id: 'puffi',
    name: 'PUFFI',
    tagline: 'Cozy cloud-like forest spirit',
    image: '/assets/avatar-studio/characters/puffi.png',
    naturalWidth: 1024,
    naturalHeight: 1024,
    hasBuiltInGlasses: false,
    unsupportedGlasses: [],
    stageScale: 0.96,
    hatAnchor: { topPct: 12, leftPct: 50, widthPct: 46, rotateDeg: 0 },
    eyeAnchor: { topPct: 42, leftPct: 50, widthPct: 44, rotateDeg: 0 },
    bowAnchor: { topPct: 64, leftPct: 50, widthPct: 22, rotateDeg: 0 },
    haloAnchor: { topPct: 2, leftPct: 50, widthPct: 52, rotateDeg: 0 },
    floatingDecorAnchor: { topPct: 18, leftPct: 84, widthPct: 22 },
    animation: {
      motionStyle: 'fluffy_float',
      idleMotionClass: 'animate-idle-fluffy-float',
      styleLabel: 'Cloud Puff Float',
      blinkDurationSec: 5.7,
      gazeDurationSec: 6.2,
      eyeSpreadPct: 8,
      eyeSizePct: 5.5,
      eyelidToneHex: '#ebe0f6',
      mouthAnchor: { leftPct: 50, topPct: 44.5, widthPct: 7 },
      greetingLine: 'Cozy, soft, and ready to assist!',
      listeningLine: 'Listening cozily right here.',
      thinkingLine: 'Fluffing up the right answer...',
      speakingTone: 'Soft soothing calm',
    },
  },
];

export const AVATAR_HATS: HatDefinition[] = [
  { id: 'none', label: 'No Hat' },
  {
    id: 'beret',
    label: 'Lavender Beret',
    image: '/assets/avatar-studio/hats/beret.png',
    brimAnchorYPct: -82,
    yOffsetPct: 0,
    scaleFactor: 1.05,
  },
  {
    id: 'beanie',
    label: 'Pink Beanie',
    image: '/assets/avatar-studio/hats/beanie.png',
    brimAnchorYPct: -84,
    yOffsetPct: 1,
    scaleFactor: 1.0,
  },
  {
    id: 'bucket',
    label: 'Pastel Bucket Hat',
    image: '/assets/avatar-studio/hats/bucket.png',
    brimAnchorYPct: -80,
    yOffsetPct: 1,
    scaleFactor: 1.06,
  },
  {
    id: 'wizard',
    label: 'Tiny Wizard Hat',
    image: '/assets/avatar-studio/hats/wizard.png',
    brimAnchorYPct: -88,
    yOffsetPct: 0,
    scaleFactor: 0.95,
  },
  {
    id: 'flower_crown',
    label: 'Flower Crown',
    image: '/assets/avatar-studio/hats/flower_crown.png',
    brimAnchorYPct: -55,
    yOffsetPct: 10,
    scaleFactor: 1.04,
  },
  {
    id: 'party',
    label: 'Party Hat',
    image: '/assets/avatar-studio/hats/party.png',
    brimAnchorYPct: -90,
    yOffsetPct: -1,
    scaleFactor: 0.72,
  },
  {
    id: 'cowboy',
    label: 'Cowboy Hat',
    image: '/assets/avatar-studio/hats/cowboy.png',
    brimAnchorYPct: -76,
    yOffsetPct: 0,
    scaleFactor: 1.15,
  },
  {
    id: 'baseball',
    label: 'Baseball Cap',
    image: '/assets/avatar-studio/hats/baseball.png',
    brimAnchorYPct: -78,
    yOffsetPct: 1,
    scaleFactor: 1.02,
  },
];

export const AVATAR_GLASSES: GlassesDefinition[] = [
  { id: 'none', label: 'No Glasses' },
  {
    id: 'smart_black',
    label: 'Black Smart Glasses',
    image: '/assets/avatar-studio/glasses/smart_black.png',
    scaleFactor: 1.04,
    yOffsetPct: 0,
  },
  {
    id: 'round',
    label: 'Round Glasses',
    image: '/assets/avatar-studio/glasses/round.png',
    scaleFactor: 1.02,
    yOffsetPct: 0,
  },
  {
    id: 'futuristic',
    label: 'Transparent Futuristic',
    image: '/assets/avatar-studio/glasses/futuristic.png',
    scaleFactor: 1.04,
    yOffsetPct: 0,
  },
  {
    id: 'purple_tinted',
    label: 'Purple Tinted',
    image: '/assets/avatar-studio/glasses/purple_tinted.png',
    scaleFactor: 1.03,
    yOffsetPct: 0,
  },
];

export const AVATAR_ACCESSORIES: AccessoryDefinition[] = [
  { id: 'none', label: 'None' },
  {
    id: 'bow',
    label: 'Tiny Bow',
    image: '/assets/avatar-studio/accessories/bow.png',
  },
  {
    id: 'stars',
    label: 'Sparkle Stars',
    image: '/assets/avatar-studio/accessories/stars.png',
  },
  {
    id: 'flowers',
    label: 'Blossom Flowers',
    image: '/assets/avatar-studio/accessories/flowers.png',
  },
  {
    id: 'halo',
    label: 'Floating Orbital',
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
    label: 'Pink',
    swatchHex: '#f472b6',
    secondaryHex: '#fbcfe8',
    glowDark: 'rgba(244, 114, 182, 0.36)',
    glowLight: 'rgba(236, 72, 153, 0.24)',
    cssFilter: 'hue-rotate(38deg) saturate(1.08)',
  },
  {
    id: 'baby_blue',
    label: 'Baby Blue',
    swatchHex: '#7dd3fc',
    secondaryHex: '#bae6fd',
    glowDark: 'rgba(125, 211, 252, 0.34)',
    glowLight: 'rgba(56, 189, 248, 0.24)',
    cssFilter: 'hue-rotate(-52deg) saturate(1.02) brightness(1.03)',
  },
  {
    id: 'mint',
    label: 'Mint',
    swatchHex: '#6ee7b7',
    secondaryHex: '#a7f3d0',
    glowDark: 'rgba(110, 231, 183, 0.32)',
    glowLight: 'rgba(52, 211, 153, 0.24)',
    cssFilter: 'hue-rotate(-108deg) saturate(0.92) brightness(1.04)',
  },
  {
    id: 'soft_peach',
    label: 'Soft Peach',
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
  const validAccessory = AVATAR_ACCESSORIES.some((a) => a.id === rawAccessory)
    ? (rawAccessory as AvatarAccessoryId)
    : DEFAULT_AVATAR_STUDIO_CONFIG.accessory;

  return {
    character: AVATAR_CHARACTERS.some((c) => c.id === raw?.character)
      ? (raw!.character as AvatarCharacterId)
      : DEFAULT_AVATAR_STUDIO_CONFIG.character,
    hat: AVATAR_HATS.some((h) => h.id === raw?.hat)
      ? (raw!.hat as AvatarHatId)
      : DEFAULT_AVATAR_STUDIO_CONFIG.hat,
    glasses: AVATAR_GLASSES.some((g) => g.id === raw?.glasses)
      ? (raw!.glasses as AvatarGlassesId)
      : DEFAULT_AVATAR_STUDIO_CONFIG.glasses,
    accessory: validAccessory,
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
